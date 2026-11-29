// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { RuleTester } from "oxlint/plugins-dev";
import { afterAll, describe, it } from "vitest";

import plugin from "./architecture-plugin.js";

RuleTester.describe = describe;
RuleTester.it = it;

// The rule only looks at paths, so linted files need not exist, but their
// project root needs a tsconfig.json for the `~/*` alias.
const project = fs.mkdtempSync(path.join(os.tmpdir(), "architecture-plugin-"));
fs.writeFileSync(
  path.join(project, "tsconfig.json"),
  JSON.stringify({ compilerOptions: { paths: { "~/*": ["./app/*"] } } }),
);
fs.mkdirSync(path.join(project, "app/features/b"), { recursive: true });
fs.mkdirSync(path.join(project, "app/shared/utils"), { recursive: true });
fs.symlinkSync("../../features/b", path.join(project, "app/shared/utils/linked"));
afterAll(() => fs.rmSync(project, { recursive: true, force: true }));

const file = (relative: string) => path.join(project, relative);
const inFeatureA = file("app/features/a/ui/widget/widget.tsx");
const inShared = file("app/shared/ui/button/button.tsx");

new RuleTester().run("feature-boundaries", plugin.rules["feature-boundaries"], {
  valid: [
    { filename: inFeatureA, code: 'import { x } from "../../services/api/api.server";' },
    { filename: inFeatureA, code: 'import { x } from "~/features/a/utils/format";' },
    { filename: inFeatureA, code: 'import type { Route } from "./+types/widget";' },
    { filename: inFeatureA, code: 'import { x } from "~/shared/utils/format";' },
    { filename: inFeatureA, code: 'import { useState } from "react";' },
    { filename: inFeatureA, code: "const pages = import.meta.glob('../../**/*.route.tsx');" },
    { filename: inShared, code: 'import { x } from "../../utils/format";' },
    // The app shell may wire features together.
    { filename: file("app/root.tsx"), code: 'import { x } from "~/features/b/x";' },
  ],
  invalid: [
    ...[
      'import { x } from "~/features/b/x";',
      'import { x } from "../../../b/x";',
      'export * from "../../../b/x";',
      'import type { X } from "~/features/b/x";',
      'const m = import("~/features/b/x");',
      "const m = import(`~/features/b/x`);",
      "const m = import(`../../../${name}/x`);",
      'const m = require("~/features/b/x");',
      'import x = require("~/features/b/x");',
      'type M = typeof import("~/features/b/x");',
      "const pages = import.meta.glob('../../../b/*.route.tsx');",
      'import { x } from "/app/features/b/x";',
      'import { x } from "~/features";',
      // Features may not reach the app shell, which would let it relay other features.
      'import { x } from "~/lib/relay";',
    ].map((code) => ({ filename: inFeatureA, code, errors: [{ messageId: "feature" }] })),
    {
      filename: inShared,
      code: 'import { x } from "~/features/b/x";',
      errors: [{ messageId: "shared" }],
    },
    {
      filename: inShared,
      code: 'import { x } from "~/shared/utils/linked/x";',
      errors: [{ messageId: "shared" }],
    },
    {
      filename: file("app/features/index.ts"),
      code: "export {};",
      errors: [{ messageId: "looseFile" }],
    },
  ],
});
