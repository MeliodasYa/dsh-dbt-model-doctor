/**
 * dsh-dbt-model-doctor — Browser UI (Apple HIG dbt Model Doctor Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-dbt-model-doctor",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-dbt-model-doctor-panel";
    const SIDE_ID = "dsh-dbt-model-doctor-side";
    const API_BASE = "/dsh-dbt-model-doctor/api";
    const STYLE_ID = "dsh-dbt-model-doctor-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "dbt Model Doctor",
        "subtitle": "Hardcoded Table Ref · SELECT * Drift · No unique_key · No is_incremental · No PK Test",
        "auditTab": "dbt Flaws",
        "guardTab": "Model + Contract Gen",
        "hits": "dbt Flaws",
        "scanBtn": "Audit dbt Models",
        "genBtn": "Generate dbt Model",
        "noScan": "Click Audit dbt Models to catch broken DAG lineage and duplicate incremental rows.",
        "cleanMsg": "dbt models use ref()/source(), explicit columns, safe incrementals, and PK tests."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "dbt Model Doctor 数仓血缘与增量诊断",
        "subtitle": "硬写物理表名 · SELECT * 漂移 · 缺 unique_key · 漏增量过滤 · 缺主键测试",
        "auditTab": "建模隐患",
        "guardTab": "增量模型与契约生成",
        "hits": "dbt 隐患",
        "scanBtn": "审计 dbt 模型",
        "genBtn": "生成规范增量模型",
        "noScan": "点击「审计 dbt 模型」，抓出破坏 DAG 依赖和让增量事实表不断翻倍重复的隐患。",
        "cleanMsg": "血缘引用 ref/source、显式列投影、增量唯一键与主键测试契约均已完备！"
      }
    };

    const CSS = `
.db-root { --db-bg:#f5f5f7; --db-surface:#ffffff; --db-glass:rgba(255,255,255,0.78); --db-fill:rgba(118,118,128,0.12); --db-border:rgba(60,60,67,0.12); --db-text:#1d1d1f; --db-text-2:rgba(29,29,31,0.68); --db-blue:#0071e3; --db-green:#248a3d; --db-red:#d70015; --db-red-tint:rgba(255,59,48,0.14); --db-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --db-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--db-font); color:var(--db-text); background:var(--db-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .db-root,[data-theme="dark"] .db-root,[data-color-mode="dark"] .db-root { --db-bg:#000000; --db-surface:#1c1c1e; --db-glass:rgba(28,28,30,0.78); --db-fill:rgba(118,118,128,0.24); --db-border:rgba(255,255,255,0.12); --db-text:#f5f5f7; --db-text-2:rgba(245,245,247,0.70); --db-blue:#0a84ff; --db-green:#30d158; --db-red:#ff453a; --db-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .db-root { --db-bg:#000000; --db-surface:#1c1c1e; --db-glass:rgba(28,28,30,0.78); --db-fill:rgba(118,118,128,0.24); --db-border:rgba(255,255,255,0.12); --db-text:#f5f5f7; --db-text-2:rgba(245,245,247,0.70); --db-blue:#0a84ff; --db-green:#30d158; --db-red:#ff453a; --db-red-tint:rgba(255,69,58,0.18); } }
.db-num { font-variant-numeric:tabular-nums; }
.db-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--db-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--db-border); flex-wrap:wrap; }
.db-seg { display:inline-flex; padding:2px; gap:2px; background:var(--db-fill); border-radius:10px; }
.db-seg button { border:0; background:transparent; color:var(--db-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.db-seg button[aria-selected="true"] { background:var(--db-surface); color:var(--db-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.db-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--db-fill); color:var(--db-text); }
.db-btn-primary { background:var(--db-blue); color:#fff; }
.db-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.db-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.db-card { background:var(--db-surface); border:1px solid var(--db-border); border-radius:14px; padding:13px 15px; }
.db-kpi-label { font-size:11px; color:var(--db-text-2); font-weight:500; }
.db-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.db-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--db-border); background:var(--db-fill); cursor:pointer; }
.db-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.db-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--db-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--db-text); font-family:var(--db-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M5 5L19 19M19 5L5 19M12 3L12 7M12 17L12 21" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "db-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("modelName=fct_orders uniqueKey=order_id updatedCol=updated_at");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "db-root" },
        h("div", { className: "db-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--db-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "db-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "db-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "db-btn db-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "db-body" },
          h("div", { className: "db-bento db-num" },
            h("div", { className: "db-card" }, h("div", { className: "db-kpi-label" }, t.filesScanned), h("div", { className: "db-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "db-card" }, h("div", { className: "db-kpi-label" }, t.hits), h("div", { className: "db-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--db-red)" : "var(--db-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "db-card" }, h("div", { className: "db-kpi-label" }, t.critical), h("div", { className: "db-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--db-red)" : "var(--db-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "db-card" }, h("div", { className: "db-kpi-label" }, t.liveAlerts), h("div", { className: "db-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "db-card", style: { color: "var(--db-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "db-card", style: { color: "var(--db-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "db-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--db-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "db-badge", style: { background: "var(--db-red-tint)", color: "var(--db-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--db-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--db-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "db-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "db-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "db-btn db-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--db-mono)", fontSize: 11.5, background: "var(--db-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "db-pill db-num", onClick, title: "Open dbt Model Doctor" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `DBT · ${c} flaws` : "DBT · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 225, label: () => "dbt Model Doctor" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "dbt Model Doctor",
          guide: [{ id: "dbguide", order: 215, title: () => "dbt Model Doctor", description: () => "dbt DAG Lineage, Incremental Idempotency & Contract Auditor" }],
        }), "dsh-dbt-model-doctor: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-dbt-model-doctor-hdr", order: 197 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
