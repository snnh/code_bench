// 模型对比：勾选 2–4 个模型 → 底部对比条 → 侧边对比面板。
// 面板包含「各子项得分」（总榜跨子项；当前为矩阵时取矩阵实际列）与「当前数据集」两张表，
// 以及一张按子项分组的百分制条形图。

import { createOverlayButton } from "./overlay.js?v=20261219-frontend-v2beta";

const MAX_MODELS = 4;
const MODEL_HEADER_CANDIDATES = ["模型", "Model", "方案", "最佳方案"];
const SCORE_HEADER_CANDIDATES = ["积分", "总积分", "最终积分"];
const META_HEADER_PATTERNS = [/成本/, /token/i, /缓存/];
const COST_HEADER_PATTERN = /^成本/;
const TOKEN_HEADER_PATTERN = /token/i;
const SERIES_COLORS = ["#1f4e79", "#9e3b32", "#3a6b4f", "#8a6d1f"];

// 成本可能是区间（如「3.28-6.56元」），与象限图口径一致取区间下界
function parseCostText(value) {
  const text = String(value ?? "").replace(/,/g, "");
  const match = text.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

// token 支持 k / m 后缀（如「243k」「1.2m」）
function parseTokenText(value) {
  const text = String(value ?? "").replace(/,/g, "").trim();
  const match = text.match(/(-?\d+(?:\.\d+)?)\s*([kmb]?)/i);
  if (!match) return null;
  const unit = match[2].toLowerCase();
  const scale = unit === "k" ? 1e3 : unit === "m" ? 1e6 : unit === "b" ? 1e9 : 1;
  return Number(match[1]) * scale;
}

export function createModelCompare(ctx) {
  const {
    t,
    state,
    overlay,
    fetchCsvDataset,
    getDatasetsForCategory,
    buildDatasetKey,
    translateDatasetTitle,
    getHeaderLabel,
    formatCellForDisplay,
    isMissingCell,
    getModelLogoImage,
    createModelLogoSlot,
    onChange,
  } = ctx;

  let selected = [];
  let bar = null;
  let panelChart = null;

  function has(model) {
    return selected.includes(model);
  }

  function list() {
    return selected.slice();
  }

  function notify() {
    refreshToggles();
    renderBar();
    if (typeof onChange === "function") onChange(list());
  }

  function toggle(model) {
    if (!model) return;
    if (has(model)) {
      selected = selected.filter((name) => name !== model);
    } else {
      if (selected.length >= MAX_MODELS) {
        overlay.toast(t("compare.limit", { max: MAX_MODELS }));
        return;
      }
      selected = [...selected, model];
    }
    notify();
  }

  function clear() {
    if (!selected.length) return;
    selected = [];
    notify();
  }

  function setFromList(names) {
    const next = [];
    (Array.isArray(names) ? names : []).forEach((name) => {
      const trimmed = String(name || "").trim();
      if (trimmed && !next.includes(trimmed) && next.length < MAX_MODELS) {
        next.push(trimmed);
      }
    });
    selected = next;
    notify();
  }

  // ---------------- 表格里的勾选按钮 ----------------

  function createToggle(model) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "compare-toggle";
    button.dataset.compareModel = model;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      toggle(model);
    });
    syncToggle(button);
    return button;
  }

  function syncToggle(button) {
    const model = button.dataset.compareModel;
    const active = has(model);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.textContent = active ? "✓" : "+";
    button.title = active ? t("compare.toggle.remove") : t("compare.toggle.add");
    button.setAttribute("aria-label", `${button.title}：${model}`);
  }

  function refreshToggles() {
    document.querySelectorAll(".compare-toggle").forEach(syncToggle);
  }

  // ---------------- 底部对比条 ----------------

  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement("div");
    bar.className = "compare-bar";
    bar.hidden = true;

    const label = document.createElement("span");
    label.className = "compare-bar-label";

    const chips = document.createElement("div");
    chips.className = "compare-bar-chips";

    const openButton = createOverlayButton(t("compare.open"), {
      variant: "primary",
      onClick: () => openPanel(),
    });
    openButton.classList.add("compare-bar-open");

    const clearButton = createOverlayButton(t("compare.clear"), {
      onClick: () => clear(),
    });

    bar.appendChild(label);
    bar.appendChild(chips);
    bar.appendChild(openButton);
    bar.appendChild(clearButton);
    document.body.appendChild(bar);
    return bar;
  }

  function renderBar() {
    const node = ensureBar();
    node.hidden = selected.length === 0;
    document.body.classList.toggle("compare-active", selected.length > 0);
    node.querySelector(".compare-bar-label").textContent = t("compare.bar.label", {
      count: selected.length,
      max: MAX_MODELS,
    });

    const chips = node.querySelector(".compare-bar-chips");
    chips.textContent = "";
    selected.forEach((model) => {
      const chip = document.createElement("span");
      chip.className = "compare-bar-chip";
      const name = document.createElement("span");
      name.textContent = model;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "compare-bar-remove";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `${t("compare.toggle.remove")}：${model}`);
      remove.addEventListener("click", () => toggle(model));
      chip.appendChild(name);
      chip.appendChild(remove);
      chips.appendChild(chip);
    });

    node.querySelector(".compare-bar-open").disabled = selected.length < 2;
  }

  // ---------------- 数据收集 ----------------

  function extractMeta(headers, row, skipIndex) {
    const meta = [];
    headers.forEach((header, index) => {
      if (index === skipIndex) return;
      if (!META_HEADER_PATTERNS.some((pattern) => pattern.test(header))) return;
      const value = String(row[index] ?? "").trim();
      if (isMissingCell(value)) return;
      meta.push(`${getHeaderLabel(header)} ${formatCellForDisplay(header, value)}`);
    });
    // 性价比 / 性效比是前端派生值，CSV 里没有对应列，这里补进同一行备注
    const indices = computeIndices(headers, row);
    indices.forEach((item) => {
      if (item.value !== "—") meta.push(`${item.label} ${item.value}`);
    });
    return meta;
  }

  // 两个指数的展示文本（基于原始 CSV 行计算，随成本口径变化）
  function computeIndices(headers, row) {
    if (!row || typeof ctx.computeRowIndexes !== "function") return [];
    const parsed = ctx.computeRowIndexes(headers, row);
    return [
      { label: t("table.header.perfIndex"), value: ctx.formatIndexValue(parsed.perf) },
      { label: t("table.header.effIndex"), value: ctx.formatIndexValue(parsed.eff) },
    ];
  }

  // 成本 / token 的数值版本：分享卡片要把各子项按模型求和
  function extractStats(headers, row, skipIndex) {
    const stats = { cost: null, tokens: null, indices: [] };
    headers.forEach((header, index) => {
      if (index === skipIndex) return;
      const value = String(row[index] ?? "").trim();
      if (!value || isMissingCell(value)) return;
      if (!stats.cost && COST_HEADER_PATTERN.test(header)) {
        const numeric = parseCostText(value);
        if (Number.isFinite(numeric)) {
          stats.cost = {
            raw: value,
            numeric,
            header,
            display: formatCellForDisplay(header, value),
          };
        }
        return;
      }
      if (!stats.tokens && TOKEN_HEADER_PATTERN.test(header)) {
        const numeric = parseTokenText(value);
        if (Number.isFinite(numeric)) {
          // 输出 token 本身就是不含缓存命中的量，跨子项不再区分口径
          stats.tokens = {
            raw: value,
            numeric,
            header,
            display: formatCellForDisplay(header, value),
          };
        }
      }
    });
    // 分享卡第二行要带两个指数（缺失的置空，由绘制层跳过）
    stats.indices = computeIndices(headers, row).map((item) => ({
      label: item.label,
      value: item.value === "—" ? "" : item.value,
    }));
    return stats;
  }

  function buildRankMap(entries) {
    const rankMap = new Map();
    entries
      .slice()
      .sort((a, b) => b.value - a.value)
      .forEach((entry, index) => {
        if (!rankMap.has(entry.model)) rankMap.set(entry.model, index + 1);
      });
    return rankMap;
  }

  // 当前是矩阵：直接用矩阵上下文（历史快照也能用），子项 CSV 存在时补充成本/token
  async function collectFromMatrix(models) {
    const context = state.matrixContext;
    return Promise.all(
      context.cols.map(async (col) => {
        const entries = context.scopedModels
          .map((model) => ({
            model,
            value: parseFloat(context.modelRawScores.get(model)?.[col.label]),
          }))
          .filter((entry) => Number.isFinite(entry.value));
        const rankMap = buildRankMap(entries);

        let csvIndex = null;
        if (col.csv) {
          try {
            const { headers, rows } = await fetchCsvDataset(col.csv);
            const modelIndex = headers.findIndex((header) =>
              MODEL_HEADER_CANDIDATES.includes(header)
            );
            if (modelIndex >= 0) {
              csvIndex = new Map(
                rows.map((row) => [String(row[modelIndex] || "").trim(), { headers, row, modelIndex }])
              );
            }
          } catch (error) {
            console.warn("compare: unable to load sub-item CSV", error);
          }
        }

        const values = {};
        models.forEach((model) => {
          const raw = String(context.modelRawScores.get(model)?.[col.label] ?? "").trim();
          const numeric = parseFloat(raw);
          const record = csvIndex?.get(model);
          values[model] = {
            raw,
            numeric: Number.isFinite(numeric) ? numeric : null,
            percent:
              Number.isFinite(numeric) && col.fullScore
                ? (numeric / col.fullScore) * 100
                : null,
            rank: rankMap.get(model) ?? null,
            meta: record ? extractMeta(record.headers, record.row, record.modelIndex) : [],
            stats: record ? extractStats(record.headers, record.row, record.modelIndex) : null,
          };
        });

        return {
          key: col.label,
          title: col.baseLabel || translateDatasetTitle(col.title || col.label),
          tier: col.tier,
          fullScore: col.fullScore,
          total: entries.length,
          values,
        };
      })
    );
  }

  // 当前是子项/其他数据集：跨同一类别的子项取分
  // （代码明细 → 现行子项；归档类别 → 各归档子项）
  async function collectFromSubItems(models) {
    const category = ["code_detail", "code_archive"].includes(state.currentCategory)
      ? state.currentCategory
      : "code_detail";
    const datasets = getDatasetsForCategory(category).filter((dataset) => dataset.csv);
    const collected = await Promise.all(
      datasets.map(async (dataset) => {
        try {
          const { headers, rows } = await fetchCsvDataset(dataset.csv);
          const modelIndex = headers.findIndex((header) =>
            MODEL_HEADER_CANDIDATES.includes(header)
          );
          const scoreIndex = headers.findIndex((header) =>
            SCORE_HEADER_CANDIDATES.includes(header)
          );
          if (modelIndex < 0 || scoreIndex < 0) return null;

          const fullScore = Number(dataset.fullScore) || null;
          const entries = rows
            .map((row) => ({
              model: String(row[modelIndex] || "").trim(),
              value: parseFloat(row[scoreIndex]),
            }))
            .filter((entry) => entry.model && Number.isFinite(entry.value));
          const rankMap = buildRankMap(entries);
          const rowByModel = new Map(
            rows.map((row) => [String(row[modelIndex] || "").trim(), row])
          );

          const values = {};
          models.forEach((model) => {
            const row = rowByModel.get(model);
            const raw = row ? String(row[scoreIndex] ?? "").trim() : "";
            const numeric = parseFloat(raw);
            values[model] = {
              raw,
              numeric: Number.isFinite(numeric) ? numeric : null,
              percent:
                Number.isFinite(numeric) && fullScore ? (numeric / fullScore) * 100 : null,
              rank: rankMap.get(model) ?? null,
              meta: row ? extractMeta(headers, row, modelIndex) : [],
              stats: row ? extractStats(headers, row, modelIndex) : null,
            };
          });

          return {
            key: dataset.title,
            title: translateDatasetTitle(dataset.title),
            tier: dataset.tier,
            fullScore,
            total: entries.length,
            values,
          };
        } catch (error) {
          console.warn("compare: skipping dataset", dataset.csv, error);
          return null;
        }
      })
    );
    return collected.filter(Boolean);
  }

  function collectItems(models) {
    const current = state.manifest.find(
      (entry) => buildDatasetKey(entry) === state.currentDatasetKey
    );
    if (current && current.type === "matrix" && state.matrixContext) {
      return collectFromMatrix(models);
    }
    return collectFromSubItems(models);
  }

  // ---------------- 面板渲染 ----------------

  function formatPercent(value) {
    return Number.isFinite(value) ? `${value.toFixed(1)}%` : "—";
  }

  function buildSubItemTable(models, items) {
    const table = document.createElement("table");
    table.className = "compare-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const corner = document.createElement("th");
    corner.textContent = t("compare.column.item");
    headRow.appendChild(corner);

    models.forEach((model) => {
      const th = document.createElement("th");
      const inner = document.createElement("div");
      inner.className = "compare-th-inner";
      inner.appendChild(createModelLogoSlot(getModelLogoImage(model)));
      const name = document.createElement("span");
      name.className = "compare-th-name";
      name.textContent = model;
      inner.appendChild(name);
      th.appendChild(inner);
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    items.forEach((item) => {
      const tr = document.createElement("tr");
      const label = document.createElement("th");
      label.scope = "row";
      label.className = "compare-row-label";
      const name = document.createElement("span");
      name.textContent = item.title;
      label.appendChild(name);
      if (item.tier === "advanced") {
        const badge = document.createElement("span");
        badge.className = "matrix-th-badge";
        badge.textContent = t("table.matrix.advancedBadge");
        label.appendChild(badge);
      }
      tr.appendChild(label);

      const best = Math.max(
        ...models.map((model) => item.values[model]?.numeric ?? Number.NEGATIVE_INFINITY)
      );

      models.forEach((model) => {
        const entry = item.values[model];
        const td = document.createElement("td");
        td.className = "compare-cell";
        if (!entry || entry.numeric === null) {
          td.classList.add("is-empty");
          td.textContent = entry?.raw || "—";
          tr.appendChild(td);
          return;
        }
        if (Number.isFinite(best) && entry.numeric === best && models.length > 1) {
          td.classList.add("is-best");
        }

        const score = document.createElement("div");
        score.className = "compare-cell-score";
        const percent = document.createElement("strong");
        percent.textContent = item.fullScore
          ? formatPercent(entry.percent)
          : String(entry.numeric);
        score.appendChild(percent);
        if (item.fullScore) {
          const raw = document.createElement("span");
          raw.textContent = entry.raw;
          score.appendChild(raw);
        }
        if (entry.rank) {
          const rank = document.createElement("span");
          rank.className = "compare-cell-rank";
          rank.textContent = `#${entry.rank}/${item.total}`;
          score.appendChild(rank);
        }
        td.appendChild(score);

        if (item.fullScore) {
          const track = document.createElement("div");
          track.className = "compare-bar-track";
          const fill = document.createElement("span");
          fill.style.width = `${Math.max(0, Math.min(100, entry.percent))}%`;
          track.appendChild(fill);
          td.appendChild(track);
        }

        if (entry.meta.length) {
          const meta = document.createElement("div");
          meta.className = "compare-cell-meta";
          meta.textContent = entry.meta.join(" · ");
          td.appendChild(meta);
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function buildCurrentDatasetTable(models) {
    const current = state.manifest.find(
      (entry) => buildDatasetKey(entry) === state.currentDatasetKey
    );
    if (!current || current.type === "matrix" || !state.headers.length) return null;

    const modelIndex = state.headers.findIndex((header) =>
      MODEL_HEADER_CANDIDATES.includes(header)
    );
    if (modelIndex < 0) return null;

    const rowByModel = new Map(
      state.rows.map((row) => [String(row.cells[modelIndex] || "").trim(), row])
    );
    const rows = models.map((model) => rowByModel.get(model) || null);
    if (rows.every((row) => !row)) return null;

    const table = document.createElement("table");
    table.className = "compare-table compare-table--fields";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const corner = document.createElement("th");
    corner.textContent = t("compare.column.field");
    headRow.appendChild(corner);
    models.forEach((model) => {
      const th = document.createElement("th");
      th.textContent = model;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    state.headers.forEach((header, index) => {
      if (index === modelIndex) return;
      const values = rows.map((row) => (row ? String(row.cells[index] ?? "").trim() : ""));
      if (values.every((value) => isMissingCell(value))) return;

      const numerics = values.map((value) =>
        isMissingCell(value) ? null : parseFloat(value)
      );
      const valid = numerics.filter((value) => Number.isFinite(value));
      const best = valid.length > 1 ? Math.max(...valid) : null;

      const tr = document.createElement("tr");
      const label = document.createElement("th");
      label.scope = "row";
      label.className = "compare-row-label";
      label.textContent = getHeaderLabel(header);
      tr.appendChild(label);

      values.forEach((value, position) => {
        const td = document.createElement("td");
        td.className = "compare-cell";
        if (isMissingCell(value)) {
          td.classList.add("is-empty");
          td.textContent = "—";
        } else {
          td.textContent = formatCellForDisplay(header, value);
          if (best !== null && numerics[position] === best) td.classList.add("is-best");
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function buildChart(models, items) {
    if (typeof window === "undefined" || typeof window.Chart === "undefined") return null;
    const withPercent = items.filter((item) =>
      models.some((model) => Number.isFinite(item.values[model]?.percent))
    );
    if (!withPercent.length) return null;

    const wrapper = document.createElement("div");
    wrapper.className = "compare-chart";
    const canvas = document.createElement("canvas");
    wrapper.appendChild(canvas);

    const textColor = getCssVariableValue("--color-text", "#212428");
    const gridColor = getCssVariableValue("--color-border", "#e3e1d9");

    panelChart = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: withPercent.map((item) => item.title),
        datasets: models.map((model, index) => ({
          label: model,
          data: withPercent.map((item) => {
            const value = item.values[model]?.percent;
            return Number.isFinite(value) ? Number(value.toFixed(1)) : null;
          }),
          backgroundColor: SERIES_COLORS[index % SERIES_COLORS.length],
          borderRadius: 3,
          maxBarThickness: 28,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: textColor, boxWidth: 10, font: { size: 11 } },
          },
          tooltip: {
            callbacks: {
              label: (context) =>
                `${context.dataset.label}: ${
                  context.raw === null ? "—" : `${context.raw}%`
                }`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              font: { size: 11 },
              callback: (value) => `${value}%`,
            },
          },
        },
      },
    });
    return wrapper;
  }

  function getCssVariableValue(name, fallback) {
    const value = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    return value || fallback;
  }

  function buildSection(title, content, note) {
    const section = document.createElement("section");
    section.className = "compare-section";
    const heading = document.createElement("h3");
    heading.className = "detail-section-title";
    heading.textContent = title;
    section.appendChild(heading);
    if (note) {
      const hint = document.createElement("p");
      hint.className = "detail-hint";
      hint.textContent = note;
      section.appendChild(hint);
    }
    if (content instanceof HTMLTableElement) {
      // 窄屏下多列对比需要横向滚动，避免列被压扁或溢出面板
      const wrap = document.createElement("div");
      wrap.className = "compare-table-wrap";
      wrap.appendChild(content);
      section.appendChild(wrap);
    } else {
      section.appendChild(content);
    }
    return section;
  }

  async function openPanel() {
    const models = list();
    if (models.length < 2) {
      overlay.toast(t("compare.needTwo"));
      return;
    }

    if (panelChart) {
      panelChart.destroy();
      panelChart = null;
    }

    const body = document.createElement("div");
    body.className = "compare-body";
    const loading = document.createElement("p");
    loading.className = "detail-hint";
    loading.textContent = t("placeholders.loadingTable");
    body.appendChild(loading);

    overlay.open({
      variant: "drawer",
      size: "lg",
      title: t("compare.title", { count: models.length }),
      body,
      actions: [
        createOverlayButton(t("compare.share"), {
          variant: "primary",
          onClick: () => ctx.shareCard?.openCompare(list()),
        }),
        createOverlayButton(t("compare.clear"), {
          onClick: () => {
            clear();
            overlay.close();
          },
        }),
      ],
      onClose: () => {
        if (panelChart) {
          panelChart.destroy();
          panelChart = null;
        }
      },
    });

    let items = [];
    try {
      items = await collectItems(models);
    } catch (error) {
      console.error(error);
    }

    body.textContent = "";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "detail-hint";
      empty.textContent = t("compare.empty");
      body.appendChild(empty);
      return;
    }

    const chart = buildChart(models, items);
    if (chart) {
      body.appendChild(buildSection(t("compare.section.chart"), chart));
    }
    body.appendChild(
      buildSection(
        t("compare.section.subItems"),
        buildSubItemTable(models, items),
        t("compare.section.subItemsHint")
      )
    );

    const currentTable = buildCurrentDatasetTable(models);
    if (currentTable) {
      body.appendChild(buildSection(t("compare.section.current"), currentTable));
    }
  }

  return {
    has,
    list,
    toggle,
    clear,
    setFromList,
    createToggle,
    collectItems,
    refresh: () => {
      refreshToggles();
      renderBar();
    },
    openPanel,
    max: MAX_MODELS,
  };
}
