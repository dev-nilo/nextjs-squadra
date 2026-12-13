import nextConfig from "eslint-config-next";
import prettierConfig from "eslint-config-prettier/flat";
import { fronteiras, uiSemSupabase } from "./eslint.fronteiras.mjs";

// DESIGN.md: only design tokens. Bans raw Tailwind palette colors, arbitrary hex
// colors, arbitrary pixel font sizes, soft radii and soft shadows in class strings.
const RAW_PALETTE =
  "(bg|text|border|ring|ring-offset|from|via|to|fill|stroke|outline|divide|placeholder|shadow|accent|caret|decoration)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\\b";
const ARBITRARY_HEX = "-\\[#[0-9a-fA-F]{3,8}\\]";
const ARBITRARY_FONT_SIZE = "text-\\[\\d+(\\.\\d+)?(px|rem)\\]";
// Neobrutalism (#183): radius 0 and hard shadows. A named radius below rounded-full is
// banned (rounded-full stays for avatars; the figurinha's cqw radii are arbitrary values),
// and so are Tailwind's soft shadows (shadow-duro-sm, shadow-duro, shadow-duro-lg instead).
const SOFT_RADIUS = "(^|[\\s:])rounded(-(t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?(-(xs|sm|md|lg|xl|2xl|3xl|4xl))?($|\\s)";
const SOFT_SHADOW = "(^|[\\s:])shadow(-(2xs|xs|sm|md|lg|xl|2xl))?($|\\s)";

const designTokenRule = (pattern, message) => [
  { selector: `Literal[value=/${pattern}/]`, message },
  { selector: `TemplateElement[value.raw=/${pattern}/]`, message },
];

const eslintConfig = [
  // Files that break the dependency rule on purpose: tests/fronteiras lints
  // them with that rule alone and checks that each one fails.
  { ignores: ["tests/fronteiras/projeto/**"] },
  ...nextConfig,
  {
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
    // Test names are prose ("the rounded mean"), and tests don't style anything.
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...designTokenRule(RAW_PALETTE, "Use a design token (see DESIGN.md), not a raw Tailwind palette color."),
        ...designTokenRule(ARBITRARY_HEX, "Use a design token (see DESIGN.md), not an arbitrary hex color."),
        ...designTokenRule(
          ARBITRARY_FONT_SIZE,
          "Use the type scale (see DESIGN.md), e.g. text-2xs, not an arbitrary font size.",
        ),
        ...designTokenRule(SOFT_RADIUS, "Radius is 0 (see DESIGN.md): drop rounded-*; only avatars are rounded-full."),
        ...designTokenRule(
          SOFT_SHADOW,
          "Use a hard shadow (shadow-duro-sm, shadow-duro, shadow-duro-lg; see DESIGN.md).",
        ),
      ],
    },
  },
  {
    // Unused code is checked here, not with tsc's noUnusedLocals: tsconfig
    // includes the route types Next generates (.next/types), and those import
    // names they don't always use. A leading underscore marks one on purpose.
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "after-used",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  fronteiras,
  uiSemSupabase,
  // Last, so it turns off any style rule above that Prettier now owns.
  prettierConfig,
];

export default eslintConfig;
