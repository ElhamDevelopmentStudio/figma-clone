/**
 * Safe expression & template interpolation engine for Projex Automations.
 * Zero eval() / Function() — pure dot-path lookup with optional fallback (`||`).
 */

export type ExpressionScope = {
  trigger: Record<string, any>;
  nodes: Record<string, { output: Record<string, any> }>;
  workspace: {
    subAccountId: string;
    automationId: string;
    automationName: string;
  };
};

export function getByPath(obj: unknown, path: string): unknown {
  if (!obj || typeof obj !== "object") return undefined;
  const parts = path
    .trim()
    .split(".")
    .filter(Boolean);

  let current: any = obj;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== "object") return undefined;
    current = current[part];
  }
  return current;
}

/**
 * Resolves an expression like `trigger.email` or `trigger.name || "Guest"`
 */
export function resolveExpression(
  expr: string,
  scope: ExpressionScope
): unknown {
  const [rawPath, rawFallback] = expr.split("||").map((s) => s.trim());
  const val = getByPath(scope, rawPath);

  if (val !== undefined && val !== null && val !== "") {
    return val;
  }

  if (rawFallback !== undefined) {
    // Strip matching quotes if present
    if (
      (rawFallback.startsWith('"') && rawFallback.endsWith('"')) ||
      (rawFallback.startsWith("'") && rawFallback.endsWith("'"))
    ) {
      return rawFallback.slice(1, -1);
    }
    if (rawFallback === "true") return true;
    if (rawFallback === "false") return false;
    const asNum = Number(rawFallback);
    if (!Number.isNaN(asNum) && rawFallback !== "") return asNum;
    return rawFallback;
  }

  return "";
}

/**
 * Interpolates `{{ ... }}` placeholders inside a string.
 */
export function interpolateTemplate(
  template: string,
  scope: ExpressionScope
): string {
  if (typeof template !== "string") return String(template ?? "");
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, expr) => {
    const resolved = resolveExpression(expr, scope);
    if (resolved === undefined || resolved === null) return "";
    if (typeof resolved === "object") {
      try {
        return JSON.stringify(resolved);
      } catch {
        return "";
      }
    }
    return String(resolved);
  });
}

/**
 * Recursively interpolates all string values in an object or array.
 */
export function interpolateObject<T>(value: T, scope: ExpressionScope): T {
  if (typeof value === "string") {
    return interpolateTemplate(value, scope) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateObject(item, scope)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = interpolateObject(v, scope);
    }
    return out as T;
  }
  return value;
}

export type ConditionOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "not_contains"
  | "greater_than"
  | "less_than"
  | "exists";

export function evaluateCondition(
  leftRaw: string,
  operator: ConditionOperator,
  rightRaw: string,
  scope: ExpressionScope
): { passed: boolean; leftValue: string; rightValue: string } {
  const leftValue = interpolateTemplate(leftRaw || "", scope).trim();
  const rightValue = interpolateTemplate(rightRaw || "", scope).trim();

  let passed = false;
  switch (operator) {
    case "equals":
      passed = leftValue.toLowerCase() === rightValue.toLowerCase();
      break;
    case "not_equals":
      passed = leftValue.toLowerCase() !== rightValue.toLowerCase();
      break;
    case "contains":
      passed = leftValue.toLowerCase().includes(rightValue.toLowerCase());
      break;
    case "not_contains":
      passed = !leftValue.toLowerCase().includes(rightValue.toLowerCase());
      break;
    case "greater_than": {
      const l = parseFloat(leftValue.replace(/[^0-9.-]/g, ""));
      const r = parseFloat(rightValue.replace(/[^0-9.-]/g, ""));
      passed = Number.isFinite(l) && Number.isFinite(r) && l > r;
      break;
    }
    case "less_than": {
      const l = parseFloat(leftValue.replace(/[^0-9.-]/g, ""));
      const r = parseFloat(rightValue.replace(/[^0-9.-]/g, ""));
      passed = Number.isFinite(l) && Number.isFinite(r) && l < r;
      break;
    }
    case "exists":
      passed = leftValue.length > 0;
      break;
  }

  return { passed, leftValue, rightValue };
}
