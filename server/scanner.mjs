import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".json", ".yml", ".yaml", ".sql", ".xml", ".plist", ".env"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".env";
  const sqlComment = ext === ".sql";
  if (!hashComment && !sqlComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => {
    if (hashComment) return line.replace(/(^|\s)#.*$/, "$1");
    if (sqlComment) return line.replace(/(^|\s)--.*$/, "$1");
    return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
  });
}

export function scanText(rawText, fileLabel = "models/marts/fct_orders.sql") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/(?:FROM|JOIN)\s+(?:prod|raw|analytics)\.[a-zA-Z0-9_]+\.[a-zA-Z0-9_]+/i.test(code)) {
      push("DBT_HARDCODED_PROD_TABLE_BYPASS_REF", "HIGH", i, 0,
        "Hardcoding physical 3-part table names bypasses dbt {{ ref() }}/{{ source() }} DAG lineage and staging isolation.",
        "Replace hardcoded relations with {{ source('raw', 'table') }} or {{ ref('stg_model') }}.");
    }
    if (/SELECT\s+\*\s+FROM\b/i.test(code)) {
      push("DBT_SELECT_STAR_IN_MART_MODEL", "MEDIUM", i, 0,
        "SELECT * in dbt models propagates unexpected upstream column additions and breaks downstream contracts.",
        "Project explicit named columns.");
    }
    if (/materialized\s*=\s*["']incremental["']/.test(code)) {
      if (!/unique_key\s*=/.test(full)) {
        push("DBT_INCREMENTAL_MISSING_UNIQUE_KEY", "HIGH", i, 0,
          "Incremental dbt model omits unique_key, causing duplicate rows on reruns and backfills.",
          "Specify unique_key='id' in {{ config(...) }}.");
      }
      if (!/is_incremental\s*\(\s*\)/.test(full)) {
        push("DBT_INCREMENTAL_MISSING_IS_INCREMENTAL_GUARD", "HIGH", i, 0,
          "Incremental dbt model lacks {% if is_incremental() %} filtering and rescans full history every run.",
          "Filter by watermark column inside {% if is_incremental() %} ... {% endif %}.");
      }
    }
    if (/^\s*models\s*:/.test(code) && (ext === ".yml" || ext === ".yaml") && !/(?:\bunique\b[\s\S]*\bnot_null\b|\bnot_null\b[\s\S]*\bunique\b)/.test(full)) {
      push("DBT_SCHEMA_MISSING_PK_TESTS", "MEDIUM", i, 0,
        "dbt schema.yml defines models without primary-key unique + not_null data tests.",
        "Add unique and not_null tests to each model's primary key column.");
    }
  }
  return findings;
}
