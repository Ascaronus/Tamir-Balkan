import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

// Medusa has no extension zone for replacing these built-in fields. Transform
// only the audited sections of its pinned dashboard, without editing node_modules.
// Exact replacement counts and a preflight make upstream changes fail the build.
function replace(source: string, pattern: string | RegExp, replacement: string, count: number) {
  const matches = typeof pattern === "string" ? source.split(pattern).length - 1 : [...source.matchAll(pattern)].length
  if (matches !== count) throw new Error(`Admin decimal patch: expected ${count} matches for ${pattern}, got ${matches}`)
  return typeof pattern === "string" ? source.split(pattern).join(replacement) : source.replace(pattern, replacement)
}

const textInputs = (s: string) => replace(s, 'type: "number"', 'type: "text", inputMode: "decimal"', 4)
const dimensionSchemas = (s: string) => replace(s, /(width|height|length|weight): optionalInt/g, "$1: tamirOptionalDecimal", 4)
const rawChanges = (s: string) => {
  s = replace(s, /onChange\((?:parseFloat|Number)\((value\d*)\)\)/g, "onChange($1)", 4)
  return replace(s, 'value: value || ""', 'value: value ?? ""', 4)
}

export const decimalRules = [
  {
    suffix: "product-attributes-form/product-attributes-form.tsx", anchor: "var dimension =",
    apply(s: string) {
      s = replace(s, /var dimension = [\s\S]*?\.optional\(\)\.nullable\(\);/g, "var dimension = tamirNullableDecimal;", 1)
      s = replace(s, /(product|data)\.(height|width|length|weight) \? \1\.\2 : null/g, "$1.$2 ?? null", 8)
      return rawChanges(textInputs(s))
    },
  },
  {
    suffix: "product-edit-variant-form.tsx", anchor: "var ProductEditVariantSchema",
    apply(s: string) {
      s = replace(s, /variant\.(weight|width|height|length) \|\| ""/g, 'variant.$1 ?? ""', 4)
      return textInputs(dimensionSchemas(s))
    },
  },
  {
    suffix: "product-create/constants.ts", anchor: "var ProductCreateVariantSchema",
    apply(s: string) {
      return replace(dimensionSchemas(s), /(width|height|length|weight): z\.string\(\)\.optional\(\)/g, "$1: tamirOptionalDecimal", 4)
    },
  },
  {
    suffix: "product-create/utils.ts", anchor: "var normalizeProductFormValues",
    apply(s: string) {
      return replace(s, /parseFloat\(values\.(width|height|length|weight)\)/g, "tamirParseDecimal(values.$1)", 4)
    },
  },
  { suffix: "inventory-create-form/schema.ts", anchor: "var CreateInventoryItemSchema", apply: dimensionSchemas },
  { suffix: "inventory-create-form/inventory-create-form.tsx", anchor: 'type: "number"', apply: textInputs },
  {
    suffix: "edit-item-attributes-form.tsx", anchor: "var EditInventoryItemAttributesSchema",
    apply(s: string) {
      s = replace(s, /(height|width|length|weight): z\.number\(\)\.positive\(\)\.optional\(\)/g, "$1: tamirNullableDecimal", 4)
      return rawChanges(textInputs(s))
    },
  },
  {
    suffix: "percentage-input/percentage-input.tsx", anchor: "var DeprecatedPercentageInput",
    apply(s: string) { return replace(s, /jsx\(\s+Input,/g, "jsx(TamirLegacyDecimalInput,", 1) },
  },
  {
    suffix: "create-campaign-form-fields.tsx", anchor: "parseInt(value",
    apply(s: string) { return replace(s, /parseInt\((value\d*)\)/g, "Number($1)", 1) },
  },
  {
    suffix: "edit-campaign-budget-form.tsx", anchor: "var EditCampaignSchema",
    apply(s: string) {
      s = replace(s, /parseInt\((value\d*)\)/g, "Number($1)", 1)
      return replace(s, "data.limit ? data.limit : null", "data.limit ?? null", 1)
    },
  },
  {
    suffix: "use-data-grid-form-handlers.tsx", anchor: "function convertToNumber",
    apply(s: string) { return replace(s, "const converted = Number(value);", "const converted = tamirParseDecimal(value);", 1) },
  },
  {
    suffix: "metadata-form/metadata-form.tsx", anchor: "const isNumeric =",
    apply(s: string) {
      s = replace(s, /const isNumeric = .*?\.test\(value\);/g, "const isNumeric = Number.isFinite(tamirParseDecimal(value));", 1)
      return replace(s, "update[key] = parseFloat(value);", "update[key] = tamirParseDecimal(value);", 1)
    },
  },
]

// These built-in login and order controls have no dashboard extension zone either.
const accessibilityRules = [
  {
    suffix: "columns/use-customer-table-columns.tsx", anchor: "var useCustomerTableColumns",
    apply(code: string) {
      return replace(code, "cell: ({ getValue }) => /* @__PURE__ */ jsx5(EmailCell, { email: getValue() })",
        "cell: ({ getValue, row }) => jsx5(TamirBadgeEmail, { id: row.original.id, children: jsx5(EmailCell, { email: getValue() }) })", 1)
    },
  },
  {
    suffix: "user-list-table/user-list-table.tsx", anchor: "var UserListTable",
    apply(code: string) {
      code = replace(code, 'return /* @__PURE__ */ jsx(Container, { className: "divide-y p-0"', 'return jsx(TamirBadgeScope, { kind: "users", rows: users, children: jsx(Container, { className: "divide-y p-0"', 1)
      code = replace(code, "  ) });\n};", "  ) }) });\n};", 1)
      return replace(code, "return row.original.email;", "return jsx(TamirBadgeEmail, { id: row.original.id, children: row.original.email });", 1)
    },
  },
  {
    suffix: "user-general-section/user-general-section.tsx", anchor: "var UserGeneralSection",
    apply(code: string) {
      return replace(code, "children: user.email }", 'children: jsx2(TamirDetailEmail, { kind: "users", record: user }) }', 1)
    },
  },
  {
    suffix: "authentication/protected-route/protected-route.tsx", anchor: "var ProtectedRoute =",
    apply(code: string) {
      code = replace(code, "  if (!user) {", `  if (tamirAppointed(user?.id) && tamirRestrictedSettings(location.pathname)) {
    return jsx7(Navigate, { to: "/settings/profile", replace: true });
  }
  if (!user) {`, 1)
      return replace(code, /(return )(\/\* @__PURE__ \*\/ jsx7\(SidebarProvider, [^\n]+\));/g,
        "$1jsx7(TamirStaffBoundary, { id: user.id, path: location.pathname, children: $2 });", 1)
    },
  },
  {
    suffix: "customer-general-section/customer-general-section.tsx", anchor: "var CustomerGeneralSection",
    apply(code: string) {
      code = replace(code, "children: customer.email }", 'children: jsx4(TamirDetailEmail, { kind: "customers", record: customer }) }', 1)
      code = replace(code, "const prompt = usePrompt2();", "const limited = useTamirStaff(); const prompt = usePrompt2();", 1)
      return replace(code, /jsx4\(\s+ActionMenu,/g, "limited ? null : jsx4(ActionMenu,", 1)
    },
  },
  {
    suffix: "customer-list-table/customer-list-table.tsx", anchor: "var CustomerListTable",
    apply(code: string) {
      code = replace(code, 'return /* @__PURE__ */ jsxs(Container, { className: "divide-y p-0"', 'return jsx(TamirBadgeScope, { kind: "customers", rows: customers, children: jsxs(Container, { className: "divide-y p-0"', 1)
      code = replace(code, "  ] });\n};\nvar CustomerActions", "  ] }) });\n};\nvar CustomerActions", 1)
      code = replace(code, "var CustomerListTable = () => {", "var CustomerListTable = () => { const limited = useTamirStaff();", 1)
      code = replace(code, 'jsx(Link, { to: "/customers/create"', 'limited ? null : jsx(Link, { to: "/customers/create"', 1)
      return replace(code, /return \/\* @__PURE__ \*\/ jsx\(\s+ActionMenu,/g,
        "const limited = useTamirStaff(); return limited ? null : jsx(ActionMenu,", 1)
    },
  },
  {
    suffix: "layout/settings-layout/settings-layout.tsx", anchor: "var SettingsSidebar",
    apply(code: string) {
      code = replace(code, "const routes = useSettingRoutes();",
        "const limited = tamirAppointed(useMe().user?.id); const routes = useSettingRoutes().filter(r => !limited || !tamirRestrictedSettings(r.to));", 1)
      return replace(code, "const developerRoutes = useDeveloperRoutes();",
        "const developerRoutes = useDeveloperRoutes().filter(r => !limited || !tamirRestrictedSettings(r.to));", 1)
    },
  },
  {
    suffix: "routes/login/login.tsx", anchor: "useSignInWithEmailPass();",
    apply(code: string) {
      // mutate invokes the existing onError/onSuccess handlers without rejecting the form promise.
      code = replace(code, "const { mutateAsync, isPending } = useSignInWithEmailPass()", "const { mutate, isPending } = useSignInWithEmailPass()", 1)
      code = replace(code, "await mutateAsync(", "mutate(", 1)
      code = replace(code, 'className: "text-center", children:', 'role: "alert", className: "text-center", children:', 1)
      return replace(code, 'className: "bg-ui-bg-base items-center p-2"', 'role: "alert", className: "bg-ui-bg-base items-center p-2"', 1)
    },
  },
  {
    suffix: "action-menu/action-menu.tsx", anchor: "var ActionMenu =",
    apply(code: string) {
      code = replace(code, 'variant = "transparent",', 'variant = "transparent", triggerTestId,', 1)
      return replace(code, 'jsx(IconButton, { size: "small", variant,', 'jsx(IconButton, { "aria-label": groups.flatMap(group => group.actions.map(action => action.label)).join(", "), "data-testid": triggerTestId, size: "small", variant,', 1)
    },
  },
  ...Object.entries({
    customer: ["order-customer-actions"], fulfillment: ["order-fulfillment-actions", "order-shipment-actions"],
    general: ["order-general-actions"], payment: ["order-payment-actions"],
    summary: ["order-return-actions", "order-summary-actions"],
  }).map(([section, ids]) => ({
    suffix: `order-${section}-section/order-${section}-section.tsx`, anchor: "ActionMenu,",
    apply(code: string) {
      const pattern = /(\bActionMenu,\s*\{\s*)(groups:)/g
      if ([...code.matchAll(pattern)].length !== ids.length) throw new Error(`Unexpected order menu structure: ${section}`)
      let index = 0
      return code.replace(pattern, (_, prefix, groups) => `${prefix}triggerTestId: "${ids[index++]}", ${groups}`)
    },
  })),
]

export function transformDecimalDashboard(code: string, helperDir: string, seen?: Set<string>) {
  let changed = false
  const transformed = code.split(/(?=^\/\/ src\/)/m).map(section => {
    const firstLine = section.split("\n", 1)[0]
    const rule = [...decimalRules, ...accessibilityRules].find(rule => firstLine.endsWith(rule.suffix) && section.includes(rule.anchor))
    if (!rule) return section
    changed = true
    seen?.add(rule.suffix)
    return rule.apply(section)
  }).join("")
  if (!changed) return null
  return `import { BadgeEmail as TamirBadgeEmail, DetailEmail as TamirDetailEmail, BadgeScope as TamirBadgeScope } from ${JSON.stringify(path.join(helperDir, "../components/assigned-admin-badge.tsx"))};\n` +
    `import { StaffBoundary as TamirStaffBoundary, useAppointedStaff as useTamirStaff } from ${JSON.stringify(path.join(helperDir, "../components/staff-role.tsx"))};\n` +
    `import { isAppointed as tamirAppointed, restrictedSettings as tamirRestrictedSettings } from ${JSON.stringify(path.join(helperDir, "../../utils/staff-access-policy.ts"))};\n` +
    `import { optionalDecimal as tamirOptionalDecimal, nullableDecimal as tamirNullableDecimal, parseDecimal as tamirParseDecimal } from ${JSON.stringify(path.join(helperDir, "number.ts"))};\n` +
    `import { LegacyDecimalInput as TamirLegacyDecimalInput } from ${JSON.stringify(path.join(helperDir, "currency-input.tsx"))};\n` + transformed
}

export function decimalAdminConfig(backendRoot: string) {
  const helperDir = path.join(backendRoot, "src/admin/decimal")
  const dashboardDir = path.dirname(require.resolve("@medusajs/dashboard/package.json"))
  const currencyDir = path.dirname(require.resolve("react-currency-input-field/package.json"))
  return {
    resolve: { alias: [
      { find: /^react-currency-input-field$/, replacement: path.join(helperDir, "currency-input.tsx") },
      { find: /^tamir-original-currency-input$/, replacement: path.join(currencyDir, "dist/index.esm.js") },
    ] },
    optimizeDeps: { exclude: ["@medusajs/dashboard", "react-currency-input-field"] },
    plugins: [{
      name: "tamir-admin-decimals", enforce: "pre" as const,
      buildStart() {
        const version = JSON.parse(readFileSync(path.join(dashboardDir, "package.json"), "utf8")).version
        if (version !== "2.13.6") throw new Error("Review decimal field compatibility before upgrading Medusa dashboard")
        const seen = new Set<string>()
        for (const file of readdirSync(path.join(dashboardDir, "dist"))) {
          if (file.endsWith(".mjs")) transformDecimalDashboard(readFileSync(path.join(dashboardDir, "dist", file), "utf8"), helperDir, seen)
        }
        for (const rule of [...decimalRules, ...accessibilityRules]) if (!seen.has(rule.suffix)) throw new Error(`Missing admin decimal patch target: ${rule.suffix}`)
      },
      transform(code: string, id: string) {
        if (!id.replace(/\\/g, "/").includes("/@medusajs/dashboard/dist/") || !id.endsWith(".mjs")) return null
        const transformed = transformDecimalDashboard(code, helperDir)
        return transformed ? { code: transformed, map: null } : null
      },
    }],
  }
}
