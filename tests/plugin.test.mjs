import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 dbt modeling flaws", () => {
  const sql = [
    "{{ config(materialized='incremental') }}",
    "SELECT * FROM prod.raw.orders",
  ].join("\n");
  const yml = "version: 2\nmodels:\n  - name: fct_orders\n";
  const rules = new Set([...scanText(sql, "fct_orders.sql"), ...scanText(yml, "schema.yml")].map((f) => f.ruleId));
  assert.equal(rules.size, 5);
  assert.equal(scanText("SELECT id FROM {{ ref('stg_orders') }}\n", "ok.sql").length, 0);
});

test("generator validates identifier and emits safe incremental model", () => {
  assert.equal(generate({ input: "modelName=bad-name!" }).ok, false);
  const res = generate({ input: "modelName=fct_orders uniqueKey=order_id updatedCol=updated_at" });
  assert.equal(res.ok, true);
  assert.equal(res.code.includes("unique_key='order_id'"), true);
  assert.equal(res.code.includes("is_incremental()"), true);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({
    inject: (deps, fn) => {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
      if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  let status = 0;
  const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-dbt-model-doctor/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-dbt-model-doctor/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
