// Oxlint JS plugin enforcing the feature-based architecture (see README):
// - a file in `app/features/<name>/` may only import from its own feature,
//   from `app/shared/` or from packages;
// - a file in `app/shared/` may only import from `app/shared/` or packages;
// - `app/features/` contains only feature folders, no loose files.
// The app shell (`root.tsx`, `routes.ts`, ...) is not restricted.
import fs from "node:fs";
import path from "node:path";

const GLOB_CHAR = /[*?{[]/;

/** Resolves symlinks and path casing, even for paths that do not exist (yet). */
function realpath(file) {
  const missing = [];
  let current = file;
  while (!fs.existsSync(current)) {
    const parent = path.dirname(current);
    if (parent === current) return file;
    missing.unshift(path.basename(current));
    current = parent;
  }
  return path.join(fs.realpathSync.native(current), ...missing);
}

function isInside(dir, file) {
  const relative = path.relative(dir, file);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

/** Path aliases (e.g. `~/*`) from tsconfig `compilerOptions.paths`. */
function readAliases(root) {
  const file = path.join(root, "tsconfig.json");
  let tsconfig;
  try {
    tsconfig = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`architecture plugin: cannot parse ${file} as JSON`, { cause: error });
  }
  const { baseUrl = ".", paths = {} } = tsconfig.compilerOptions ?? {};
  const base = path.resolve(root, baseUrl);
  return Object.entries(paths)
    .map(([pattern, [target]]) => ({
      prefix: pattern.replace(/\*$/, ""),
      wildcard: pattern.endsWith("*"),
      target: path.resolve(base, target.replace(/\*$/, "")),
    }))
    .toSorted((a, b) => b.prefix.length - a.prefix.length);
}

const projects = new Map();

/** The project (nearest directory with a tsconfig.json) that `file` belongs to. */
function projectOf(file) {
  const dir = path.dirname(file);
  if (projects.has(dir)) return projects.get(dir);
  let project;
  if (fs.existsSync(path.join(dir, "tsconfig.json"))) {
    const appDir = path.join(dir, "app");
    project = {
      root: dir,
      aliases: readAliases(dir),
      featuresDir: path.join(appDir, "features"),
      sharedDir: path.join(appDir, "shared"),
    };
  } else {
    project = dir === path.dirname(dir) ? undefined : projectOf(dir);
  }
  projects.set(dir, project);
  return project;
}

/** Absolute path an app-local specifier points to, or undefined for packages. */
function resolveSpecifier(specifier, importer, project) {
  const [request] = specifier.split("?");
  if (request.startsWith(".")) return realpath(path.resolve(path.dirname(importer), request));
  if (request.startsWith("/")) {
    // Vite resolves root-absolute specifiers against the project root.
    const absolute = isInside(project.root, request) ? request : path.join(project.root, request);
    return realpath(absolute);
  }
  for (const { prefix, wildcard, target } of project.aliases) {
    if (wildcard ? request.startsWith(prefix) : request === prefix) {
      return realpath(path.join(target, request.slice(prefix.length)));
    }
  }
  return undefined;
}

/** Directory part of a specifier, up to (excluding) its first dynamic segment. */
function staticDir(value) {
  const slash = value.lastIndexOf("/");
  return slash === -1 ? undefined : value.slice(0, slash + 1);
}

/** Statically known part of a module specifier node, or undefined. */
function specifierOf(node) {
  if (node?.type === "Literal" && typeof node.value === "string") return node.value;
  if (node?.type === "TemplateLiteral") {
    const head = node.quasis[0].value.cooked ?? "";
    return node.expressions.length === 0 ? head : staticDir(head);
  }
  return undefined;
}

function isImportMetaGlob(callee) {
  return (
    callee.type === "MemberExpression" &&
    callee.object.type === "MetaProperty" &&
    callee.object.meta.name === "import" &&
    callee.object.property.name === "meta" &&
    !callee.computed &&
    (callee.property.name === "glob" || callee.property.name === "globEager")
  );
}

const featureBoundaries = {
  meta: {
    type: "problem",
    messages: {
      feature:
        'Feature "{{feature}}" may only import from itself, app/shared or packages, but "{{specifier}}" points to {{target}}. Move code used by 2+ features to app/shared.',
      shared:
        'app/shared may only import from app/shared or packages, but "{{specifier}}" points to {{target}}.',
      looseFile:
        "app/features may only contain feature folders. Move this file into a feature or app/shared.",
    },
  },
  create(context) {
    const importer = realpath(context.physicalFilename ?? context.filename);
    const project = projectOf(importer);
    if (!project) return {};

    const inFeatures = isInside(project.featuresDir, importer);
    const feature = inFeatures ? path.relative(project.featuresDir, importer).split(path.sep) : [];
    const inShared = isInside(project.sharedDir, importer);
    if (!inFeatures && !inShared) return {};

    if (feature.length === 1) {
      return { Program: (node) => context.report({ node, messageId: "looseFile" }) };
    }

    const allowedDirs = inShared
      ? [project.sharedDir]
      : [path.join(project.featuresDir, feature[0]), project.sharedDir];

    function check(node, specifier = specifierOf(node)) {
      if (!specifier) return;
      const target = resolveSpecifier(specifier, importer, project);
      if (!target || allowedDirs.some((dir) => isInside(dir, target))) return;
      context.report({
        node,
        messageId: inShared ? "shared" : "feature",
        data: {
          feature: feature[0],
          specifier,
          target: path.relative(project.root, target).split(path.sep).join("/") || ".",
        },
      });
    }

    function checkGlob(node) {
      const pattern = specifierOf(node);
      if (!pattern || pattern.startsWith("!")) return;
      const match = GLOB_CHAR.exec(pattern);
      check(node, match ? staticDir(pattern.slice(0, match.index)) : pattern);
    }

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      // `import x = require("...")`
      TSExternalModuleReference: (node) => check(node.expression),
      // `typeof import("...")`
      TSImportType: (node) => check(node.source ?? node.argument?.literal ?? node.argument),
      CallExpression(node) {
        const [first] = node.arguments;
        if (node.callee.type === "Identifier" && node.callee.name === "require") check(first);
        if (isImportMetaGlob(node.callee)) {
          const patterns = first?.type === "ArrayExpression" ? first.elements : [first];
          patterns.forEach(checkGlob);
        }
      },
    };
  },
};

export default {
  meta: { name: "architecture" },
  rules: { "feature-boundaries": featureBoundaries },
};
