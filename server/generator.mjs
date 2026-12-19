function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "modelName=fct_orders uniqueKey=order_id updatedCol=updated_at" } = {}) {
  const kv = parseKv(input);
  const modelName = kv.modelName || "fct_orders";
  const uniqueKey = kv.uniqueKey || "order_id";
  const updatedCol = kv.updatedCol || "updated_at";
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(modelName) || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(uniqueKey)) {
    return { ok: false, error: "modelName and uniqueKey must be valid identifiers." };
  }
  const lines = [
    "{{ config(materialized='incremental', unique_key='" + uniqueKey + "', on_schema_change='fail') }}",
    "SELECT " + uniqueKey + ", " + updatedCol,
    "FROM {{ ref('stg_" + modelName + "') }}",
    "{% if is_incremental() %}",
    "WHERE " + updatedCol + " >= (SELECT COALESCE(MAX(" + updatedCol + "), '1970-01-01') FROM {{ this }})",
    "{% endif %}",
    "",
    "# schema.yml",
    "# models:",
    "#   - name: " + modelName,
    "#     columns:",
    "#       - name: " + uniqueKey,
    "#         data_tests: [unique, not_null]",
  ];
  return { ok: true, modelName, uniqueKey, updatedCol, code: lines.join("\n") + "\n" };
}
