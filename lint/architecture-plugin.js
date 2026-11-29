// Oxlint JS plugin enforcing the feature-based architecture (see README):
// a feature may import from itself and from `app/shared`, never from another
// feature; `app/shared` may never import from a feature.
import path from "node:path";

const APP_DIR = path.resolve(import.meta.dirname, "../app");
const FEATURES_DIR = path.join(APP_DIR, "features");
const SHARED_DIR = path.join(APP_DIR, "shared");

/** Name of the feature `file` belongs to, or undefined when outside features. */
function featureOf(file) {
  const relative = path.relative(FEATURES_DIR, file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return undefined;
  return relative.split(path.sep)[0];
}

function isInside(dir, file) {
  const relative = path.relative(dir, file);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

/** Absolute path an app-local specifier points to, or undefined for packages. */
function resolveSpecifier(specifier, importer) {
  if (specifier.startsWith("~/")) return path.join(APP_DIR, specifier.slice(2));
  if (specifier.startsWith(".")) return path.resolve(path.dirname(importer), specifier);
  return undefined;
}

const featureBoundaries = {
  meta: {
    type: "problem",
    messages: {
      crossFeature:
        'Feature "{{importer}}" must not import from feature "{{target}}". Move code used by 2+ features to app/shared.',
      sharedToFeature:
        'app/shared must not import from feature "{{target}}". Shared code must not depend on features.',
    },
  },
  create(context) {
    const importer = context.filename;
    const importerFeature = featureOf(importer);
    const importerIsShared = isInside(SHARED_DIR, importer);
    if (!importerFeature && !importerIsShared) return {};

    function check(source) {
      if (source?.type !== "Literal" || typeof source.value !== "string") return;
      const target = resolveSpecifier(source.value, importer);
      const targetFeature = target && featureOf(target);
      if (!targetFeature || targetFeature === importerFeature) return;
      context.report({
        node: source,
        messageId: importerIsShared ? "sharedToFeature" : "crossFeature",
        data: { importer: importerFeature, target: targetFeature },
      });
    }

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
    };
  },
};

export default {
  meta: { name: "architecture" },
  rules: { "feature-boundaries": featureBoundaries },
};
