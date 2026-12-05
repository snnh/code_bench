// 分享卡片：成绩卡 / 对比卡 / 榜单卡，统一渲染成 1200×675（2× 导出）的 PNG。
// 卡片固定使用浅色「纸感」配色，便于直接贴到社交平台；数据分别来自
// compare.collectItems（模型对比）与当前数据集（榜单，含搜索/国家筛选后的顺序）。

import { createOverlayButton } from "./overlay.js?v=20261207-share-cards";

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 675;
const EXPORT_SCALE = 2;
const PADDING = 64;
const RIGHT = CARD_WIDTH - PADDING;
// 榜单卡最多展示的模型数（其余在副标题里说明）
const BOARD_LIMIT = 10;

const SANS =
  '"Inter","PingFang SC","Hiragino Sans GB","Source Han Sans SC","Microsoft YaHei","Helvetica Neue",Arial,sans-serif';
const SERIF =
  '"Noto Serif SC","Source Han Serif SC","Songti SC",STSong,SimSun,Georgia,"Times New Roman",serif';

const COLORS = {
  paper: "#f7f6f2",
  panel: "#ffffff",
  border: "#e3e1d9",
  rule: "#2a2d33",
  text: "#212428",
  muted: "#6f6c65",
  track: "#efede7",
  accent: "#1f4e79",
};
const SERIES = ["#1f4e79", "#9e3b32", "#3a6b4f", "#8a6d1f"];

// 与 app.js 的模型/得分列名保持一致（跨版本 CSV 列名不统一）
const MODEL_HEADERS = ["模型", "Model", "方案", "最佳方案"];
const SCORE_HEADERS = ["积分", "总积分", "最终积分"];
const COST_HEADER_PATTERN = /^成本/;
const TOKEN_HEADER_PATTERN = /token/i;
const OUTPUT_TOKEN_PATTERN = /输出\s*token/i;

export function createShareCard(ctx) {
  const { t, state, overlay } = ctx;

  // ---------------- 基础绘制 ----------------

  function setFont(context, size, { serif = false, weight = 400 } = {}) {
    context.font = `${weight} ${size}px ${serif ? SERIF : SANS}`;
  }

  function fitText(context, value, maxWidth) {
    const text = String(value ?? "");
    if (!maxWidth || context.measureText(text).width <= maxWidth) return text;
    let trimmed = text;
    while (trimmed.length > 1 && context.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    return `${trimmed}…`;
  }

  // 统一的文字绘制入口：字号/字重/颜色/对齐一处设置，返回实际绘制的宽度
  function drawText(context, value, x, y, options = {}) {
    const {
      size = 16,
      weight = 400,
      color = COLORS.text,
      align = "left",
      serif = false,
      maxWidth = 0,
    } = options;
    setFont(context, size, { serif, weight });
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = "alphabetic";
    const content = maxWidth ? fitText(context, value, maxWidth) : String(value ?? "");
    context.fillText(content, x, y);
    return context.measureText(content).width;
  }

  function roundRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawLogo(context, image, centerX, centerY, radius, name) {
    context.save();
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.fillStyle = "#ffffff";
    context.fill();

    if (image && image.naturalWidth) {
      context.save();
      context.beginPath();
      context.arc(centerX, centerY, radius - 2, 0, Math.PI * 2);
      context.clip();
      const maxSize = (radius - 2) * 2;
      const scale = Math.min(maxSize / image.naturalWidth, maxSize / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, centerX - width / 2, centerY - height / 2, width, height);
      context.restore();
    } else {
      // 无 logo 时用首字母占位，保持卡片版式稳定
      const initial = String(name || "?").trim().charAt(0).toUpperCase() || "?";
      setFont(context, Math.round(radius * 0.9), { serif: true, weight: 600 });
      context.fillStyle = COLORS.muted;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(initial, centerX, centerY + 1);
    }

    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.strokeStyle = "rgba(111, 108, 101, 0.35)";
    context.lineWidth = 1.5;
    context.stroke();
    context.restore();
  }

  function drawFrame(context, subtitle) {
    context.fillStyle = COLORS.paper;
    context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    roundRect(context, 24, 24, CARD_WIDTH - 48, CARD_HEIGHT - 48, 10);
    context.fillStyle = COLORS.panel;
    context.fill();
    context.strokeStyle = COLORS.border;
    context.lineWidth = 1.5;
    context.stroke();

    context.textBaseline = "alphabetic";
    context.textAlign = "left";
    setFont(context, 34, { serif: true, weight: 600 });
    context.fillStyle = COLORS.text;
    context.fillText("LLM Bench", PADDING, 86);

    context.textAlign = "right";
    setFont(context, 18);
    context.fillStyle = COLORS.muted;
    context.fillText(subtitle, RIGHT, 84);

    context.fillStyle = COLORS.rule;
    context.fillRect(PADDING, 104, CARD_WIDTH - PADDING * 2, 2);
  }

  // 表格横线（booktabs 风格：只用细线分隔，不画竖线）
  function drawRule(context, y, { color = COLORS.border, height = 1 } = {}) {
    context.fillStyle = color;
    context.fillRect(PADDING, y, CARD_WIDTH - PADDING * 2, height);
  }

  function drawFooter(context) {
    drawRule(context, CARD_HEIGHT - 78);

    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    setFont(context, 16);
    context.fillStyle = COLORS.muted;
    context.fillText(t("share.footer"), PADDING, CARD_HEIGHT - 46);

    context.textAlign = "right";
    const today = new Date().toISOString().slice(0, 10);
    context.fillText(t("share.generated", { date: today }), RIGHT, CARD_HEIGHT - 46);
  }

  function drawBar(context, x, y, width, height, ratio, color, alpha = 1) {
    const radius = height / 2;
    roundRect(context, x, y, width, height, radius);
    context.fillStyle = COLORS.track;
    context.fill();
    const filled = Math.max(0, Math.min(1, ratio)) * width;
    if (filled <= 0) return;
    context.save();
    context.globalAlpha = alpha;
    roundRect(context, x, y, Math.max(filled, height), height, radius);
    context.fillStyle = color;
    context.fill();
    context.restore();
  }

  function formatPercent(value) {
    return Number.isFinite(value) ? `${value.toFixed(1)}%` : "—";
  }

  // token 合计：按 k / m 紧凑显示（与榜单里的写法一致）
  function formatTokens(value) {
    if (!Number.isFinite(value)) return "—";
    if (value >= 1e6) return `${(value / 1e6).toFixed(2).replace(/\.?0+$/, "")}m`;
    if (value >= 1e3) return `${Math.round(value / 1e3)}k`;
    return String(Math.round(value));
  }

  function formatCost(value) {
    return Number.isFinite(value) ? `${value.toFixed(2)} 元` : "—";
  }

  function datasetSubtitle() {
    const dataset = currentDataset();
    if (!dataset) return "code_bench";
    const title = dataset.title ? ctx.translateDatasetTitle(dataset.title) : "";
    return ["code_bench", dataset.reportDate, title].filter(Boolean).join(" · ");
  }

  function currentDataset() {
    return (
      state.manifest.find((entry) => ctx.buildDatasetKey(entry) === state.currentDatasetKey) || null
    );
  }

  function resolveRank(model) {
    if (typeof ctx.resolveRank === "function") return ctx.resolveRank(model);
    return null;
  }

  function createCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH * EXPORT_SCALE;
    canvas.height = CARD_HEIGHT * EXPORT_SCALE;
    const context = canvas.getContext("2d");
    context.scale(EXPORT_SCALE, EXPORT_SCALE);
    return { canvas, context };
  }

  // ---------------- 成本 / token 数据 ----------------

  // 把各子项的成本与 token 按模型求和（缺失子项不计，区间成本取下界）
  function aggregateStats(models, items) {
    const result = new Map();
    models.forEach((model) => {
      const costs = [];
      const tokenGroups = new Map();
      items.forEach((item) => {
        const stats = item.values?.[model]?.stats;
        if (!stats) return;
        if (stats.cost && Number.isFinite(stats.cost.numeric)) costs.push(stats.cost);
        const tokens = stats.tokens;
        if (tokens && Number.isFinite(tokens.numeric)) {
          const kind = tokens.kind === "output" ? "output" : "tokens";
          if (!tokenGroups.has(kind)) tokenGroups.set(kind, []);
          tokenGroups.get(kind).push(tokens);
        }
      });
      result.set(model, {
        cost: costs.length ? costs.reduce((sum, item) => sum + item.numeric, 0) : null,
        costCount: costs.length,
        tokens: Array.from(tokenGroups.entries()).map(([kind, list]) => ({
          kind,
          total: list.reduce((sum, item) => sum + item.numeric, 0),
          count: list.length,
        })),
      });
    });
    return result;
  }

  // 对比卡的指标行：成本一行 + token（按口径分组，通常只有一行）
  function buildMetricRows(models, items) {
    const stats = aggregateStats(models, items);
    const rows = [];
    if (models.some((model) => Number.isFinite(stats.get(model)?.cost))) {
      rows.push({
        label: t("share.metric.cost"),
        values: models.map((model) => formatCost(stats.get(model)?.cost)),
      });
    }
    // token 口径可能跨子项不一致（输出token / token(不算缓存)），只保留覆盖最多的那一种，
    // 避免同一张卡片里并排出现两种口径的数字
    const kinds = [];
    models.forEach((model) => {
      (stats.get(model)?.tokens || []).forEach((entry) => {
        const found = kinds.find((item) => item.kind === entry.kind);
        if (found) found.coverage += entry.count;
        else kinds.push({ kind: entry.kind, coverage: entry.count });
      });
    });
    const chosen = kinds.sort((a, b) => b.coverage - a.coverage)[0];
    if (chosen) {
      rows.push({
        label:
          chosen.kind === "output" ? t("share.metric.outputTokens") : t("share.metric.tokens"),
        values: models.map((model) => {
          const entry = (stats.get(model)?.tokens || []).find((item) => item.kind === chosen.kind);
          return entry ? formatTokens(entry.total) : "—";
        }),
      });
    }
    return rows;
  }

  // ---------------- 单模型成绩卡 ----------------

  function drawSingle(model, items) {
    const { canvas, context } = createCanvas();
    drawFrame(context, datasetSubtitle());

    const logo = ctx.getModelLogoImage(model);
    drawLogo(context, logo, 108, 176, 40, model);

    drawText(context, model, 168, 178, { size: 40, serif: true, weight: 600, maxWidth: 760 });

    const rank = resolveRank(model);
    const metaParts = [];
    if (rank) metaParts.push(`${rank.label} ${rank.value}`);
    metaParts.push(t("share.items", { count: items.length }));
    drawText(context, metaParts.join(" · "), 168, 212, { size: 18, color: COLORS.muted });

    drawText(context, t("share.section.scores"), PADDING, 244, {
      size: 12.5,
      weight: 600,
      color: COLORS.muted,
    });
    drawRule(context, 252);

    // 行高按条数自适应，并整体垂直居中，避免条数少时卡片下方大片留白
    const maxRows = 6;
    const rows = items.slice(0, maxRows);
    const areaTop = 266;
    const areaHeight = 320;
    const rowHeight = Math.min(84, Math.floor(areaHeight / Math.max(rows.length, 1)));
    const startY = areaTop + Math.max(0, (areaHeight - rows.length * rowHeight) / 2);
    rows.forEach((item, index) => {
      const entry = item.values[model];
      const y = startY + index * rowHeight;

      const labelWidth = drawText(context, item.title, PADDING, y + 18, {
        size: 20,
        weight: 600,
        maxWidth: 230,
      });

      if (item.tier === "advanced") {
        setFont(context, 13, { weight: 500 });
        const badgeText = t("table.matrix.advancedBadge");
        const badgeWidth = context.measureText(badgeText).width + 16;
        roundRect(context, PADDING + labelWidth + 10, y + 2, badgeWidth, 22, 11);
        context.strokeStyle = COLORS.border;
        context.lineWidth = 1;
        context.stroke();
        drawText(context, badgeText, PADDING + labelWidth + 18, y + 18, {
          size: 13,
          weight: 500,
          color: COLORS.muted,
        });
      }

      const barX = 320;
      const barWidth = 520;
      const ratio = Number.isFinite(entry?.percent)
        ? entry.percent / 100
        : Number.isFinite(entry?.numeric) && item.fullScore
          ? entry.numeric / item.fullScore
          : 0;
      drawBar(context, barX, y + 6, barWidth, 14, ratio, COLORS.accent);

      drawText(
        context,
        item.fullScore ? formatPercent(entry?.percent) : String(entry?.raw ?? "—"),
        960,
        y + 22,
        {
          size: 24,
          weight: 700,
          align: "right",
          color: entry && entry.numeric !== null ? COLORS.text : COLORS.muted,
        }
      );
      drawText(context, entry?.raw || "—", 1040, y + 21, {
        size: 16,
        align: "right",
        color: COLORS.muted,
      });

      if (entry?.meta?.length) {
        drawText(context, entry.meta.join(" · "), barX, y + 38, {
          size: 13,
          color: COLORS.muted,
          maxWidth: 520,
        });
      }
    });

    if (items.length > maxRows) {
      drawText(
        context,
        t("share.moreItems", { count: items.length - maxRows }),
        PADDING,
        startY + rows.length * rowHeight + 6,
        { size: 15, color: COLORS.muted }
      );
    }

    drawFooter(context);
    return canvas;
  }

  // ---------------- 多模型对比卡 ----------------

  function drawCompare(models, items) {
    const { canvas, context } = createCanvas();
    drawFrame(context, datasetSubtitle());

    const labelWidth = 206;
    const colLeft = PADDING + labelWidth;
    const colWidth = (RIGHT - colLeft) / models.length;
    const compact = colWidth < 236;

    // 表头：左列是卡片标题，右侧每列一个模型（logo + 名称 + 名次 + 系列色下划线）
    drawText(context, t("share.compare.heading"), PADDING, 154, {
      size: 22,
      serif: true,
      weight: 600,
      maxWidth: labelWidth - 18,
    });
    drawText(
      context,
      t("share.compare.meta", { models: models.length, items: items.length }),
      PADDING,
      179,
      { size: 13, color: COLORS.muted, maxWidth: labelWidth - 26 }
    );

    models.forEach((model, index) => {
      const x = colLeft + index * colWidth;
      const color = SERIES[index % SERIES.length];
      const logoRadius = compact ? 15 : 20;
      const logoCx = x + 6 + logoRadius;
      drawLogo(context, ctx.getModelLogoImage(model), logoCx, 148, logoRadius, model);

      const nameX = logoCx + logoRadius + 10;
      const nameMax = colWidth - (nameX - x) - 10;
      drawText(context, model, nameX, 146, {
        size: compact ? 15 : 17.5,
        weight: 600,
        maxWidth: nameMax,
      });
      const rank = resolveRank(model);
      if (rank) {
        drawText(context, `${rank.label} ${rank.value}`, nameX, 168, {
          size: 12,
          color: COLORS.muted,
          maxWidth: nameMax,
        });
      }

      roundRect(context, x + 2, 186, Math.max(24, colWidth - 12), 3, 1.5);
      context.fillStyle = color;
      context.fill();
    });

    drawRule(context, 204);

    // 指标区（成本 / token 合计）先定位，剩下的纵向空间留给子项成绩
    const metricRows = buildMetricRows(models, items);
    const metricRowHeight = 25;
    const metricBottom = CARD_HEIGHT - 78 - 10;
    const metricTop = metricBottom - metricRows.length * metricRowHeight;
    const metricRuleY = metricTop - 26;
    const subBottom = metricRows.length ? metricRuleY - 8 : metricBottom;

    const areaTop = 214;
    const areaHeight = Math.max(80, subBottom - areaTop);
    // 子项过多时截断（按 38px 最小行距估算），避免行压到成本/token 区
    const maxVisible = Math.max(1, Math.floor(areaHeight / 38));
    const rows = items.slice(0, maxVisible);
    // 行高优先铺满可用高度：子项少时表格更舒展，子项多时自动压缩
    const rowHeight = Math.min(96, Math.max(34, Math.floor(areaHeight / rows.length)));
    const startY = areaTop + Math.max(0, (areaHeight - rows.length * rowHeight) / 2);

    rows.forEach((item, index) => {
      const y = startY + index * rowHeight;
      const contentHeight = 42;
      const offset = Math.max(0, (rowHeight - contentHeight) / 2);
      const valueBaseline = y + offset + 20;

      const labelTextWidth = drawText(context, item.title, PADDING, valueBaseline, {
        size: 17.5,
        weight: 600,
        maxWidth: labelWidth - 40,
      });

      if (item.tier === "advanced") {
        setFont(context, 12, { weight: 500 });
        const badgeText = t("table.matrix.advancedBadge");
        const badgeWidth = context.measureText(badgeText).width + 14;
        roundRect(context, PADDING + labelTextWidth + 8, y + offset + 6, badgeWidth, 20, 10);
        context.strokeStyle = COLORS.border;
        context.lineWidth = 1;
        context.stroke();
        drawText(context, badgeText, PADDING + labelTextWidth + 15, valueBaseline, {
          size: 12,
          weight: 500,
          color: COLORS.muted,
        });
      }

      const best = Math.max(
        ...models.map((model) => item.values[model]?.numeric ?? Number.NEGATIVE_INFINITY)
      );

      models.forEach((model, modelIndex) => {
        const entry = item.values[model];
        const x = colLeft + modelIndex * colWidth;
        const hasScore = Boolean(entry) && Number.isFinite(entry?.numeric);
        const isBest =
          models.length > 1 && hasScore && Number.isFinite(best) && entry.numeric === best;
        const ratio = Number.isFinite(entry?.percent)
          ? entry.percent / 100
          : hasScore && item.fullScore
            ? entry.numeric / item.fullScore
            : 0;

        drawText(
          context,
          item.fullScore ? formatPercent(entry?.percent) : String(entry?.raw ?? "—"),
          x + colWidth - 10,
          valueBaseline,
          {
            size: isBest ? 20 : 18,
            weight: isBest ? 700 : 500,
            align: "right",
            color: hasScore ? COLORS.text : COLORS.muted,
          }
        );
        drawBar(
          context,
          x + 8,
          valueBaseline + 7,
          colWidth - 20,
          5,
          ratio,
          SERIES[modelIndex % SERIES.length],
          isBest ? 1 : 0.42
        );
      });

      // 行分隔线（booktabs 风格：只用细横线，给多行数据呼吸节奏）
      if (index < rows.length - 1) {
        context.fillStyle = "rgba(227, 225, 217, 0.75)";
        context.fillRect(PADDING, y + rowHeight - 1, CARD_WIDTH - PADDING * 2, 1);
      }
    });

    if (items.length > rows.length) {
      drawText(
        context,
        t("share.moreItems", { count: items.length - rows.length }),
        PADDING,
        subBottom - 2,
        { size: 12, color: COLORS.muted }
      );
    }

    if (metricRows.length) {
      drawRule(context, metricRuleY);
      drawText(context, t("share.section.metrics"), PADDING, metricTop - 8, {
        size: 12,
        weight: 600,
        color: COLORS.muted,
      });
      metricRows.forEach((row, rowIndex) => {
        const baseline = metricTop + rowIndex * metricRowHeight + 18;
        drawText(context, row.label, PADDING, baseline, { size: 13.5, color: COLORS.muted });
        models.forEach((model, modelIndex) => {
          const x = colLeft + modelIndex * colWidth;
          drawText(context, row.values[modelIndex], x + colWidth - 10, baseline, {
            size: 15.5,
            weight: 500,
            align: "right",
          });
        });
      });
    }

    drawFooter(context);
    return canvas;
  }

  // ---------------- 榜单卡 ----------------

  // 从当前（已筛选、已排序）的榜单里取前 N 名；矩阵取各子项列
  function collectBoard() {
    const dataset = currentDataset();
    if (!dataset) return null;

    const context = state.matrixContext;
    if (dataset.type === "matrix") {
      if (!context || !context.cols?.length || !context.visibleModels?.length) return null;
      const models = context.visibleModels.slice(0, BOARD_LIMIT);
      return {
        kind: "matrix",
        dataset,
        total: context.visibleModels.length,
        columns: context.cols.map((col) => ({
          label: col.baseLabel || col.title || col.label,
          markBest: true,
        })),
        rows: models.map((model) => {
          const values = context.cols.map((col) => {
            const rawText = String(context.modelScores.get(model)?.[col.label] ?? "").trim();
            const numeric = parseFloat(context.modelRawScores.get(model)?.[col.label]);
            return {
              text: !rawText || /^[-—–]+$/.test(rawText) ? "—" : rawText,
              numeric: Number.isFinite(numeric) ? numeric : null,
              ratio:
                Number.isFinite(numeric) && col.fullScore ? numeric / Number(col.fullScore) : null,
            };
          });
          // 背景条取「有成绩列」的均值，避免只看第一列造成偏差
          const ratios = values
            .map((value) => value.ratio)
            .filter((value) => Number.isFinite(value));
          if (ratios.length) {
            const mean = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
            values[0].ratio = mean;
          }
          return { model, values };
        }),
      };
    }

    if (!state.headers.length || !state.filteredRows.length) return null;
    const modelIndex = state.headers.findIndex((header) => MODEL_HEADERS.includes(header));
    const scoreIndex = state.headers.findIndex((header) => SCORE_HEADERS.includes(header));
    if (modelIndex < 0 || scoreIndex < 0) return null;

    const costIndex = state.headers.findIndex((header) => COST_HEADER_PATTERN.test(header));
    const tokenIndex = state.headers.findIndex((header) => TOKEN_HEADER_PATTERN.test(header));
    const fullScore = Number(dataset.fullScore) || Number(state.activeFullScore) || null;

    const columns = [
      {
        index: scoreIndex,
        label: ctx.getHeaderLabel(state.headers[scoreIndex]),
        markBest: true,
      },
    ];
    if (costIndex >= 0) {
      columns.push({
        index: costIndex,
        label: ctx.getHeaderLabel(state.headers[costIndex]),
        markBest: false,
      });
    }
    if (tokenIndex >= 0) {
      columns.push({
        index: tokenIndex,
        label: ctx.getHeaderLabel(state.headers[tokenIndex]),
        markBest: false,
      });
    }

    const rows = state.filteredRows.slice(0, BOARD_LIMIT).map((row) => {
      const cells = Array.isArray(row.cells) ? row.cells : [];
      const model = String(cells[modelIndex] ?? "").trim();
      return {
        model,
        values: columns.map((column) => {
          const raw = String(cells[column.index] ?? "").trim();
          const numeric = parseFloat(raw);
          return {
            text: ctx.isMissingCell(raw)
              ? "—"
              : ctx.formatCellForDisplay(state.headers[column.index], raw),
            numeric: Number.isFinite(numeric) ? numeric : null,
            ratio:
              column.index === scoreIndex && Number.isFinite(numeric) && fullScore
                ? numeric / fullScore
                : null,
          };
        }),
      };
    });

    const visible = rows.filter((row) => row.model);

    // 没有满分的榜单（如 OCR）用列内最高分归一，让背景条依然可比
    if (!fullScore) {
      const scores = visible
        .map((row) => row.values[0]?.numeric)
        .filter((value) => Number.isFinite(value));
      const max = scores.length ? Math.max(...scores) : 0;
      if (max > 0) {
        visible.forEach((row) => {
          const value = row.values[0]?.numeric;
          if (Number.isFinite(value)) row.values[0].ratio = value / max;
        });
      }
    }

    return {
      kind: "table",
      dataset,
      total: state.filteredRows.length,
      columns,
      rows: visible,
    };
  }

  function drawBoard(board) {
    const { canvas, context } = createCanvas();
    drawFrame(context, datasetSubtitle());

    const datasetTitle = board.dataset.title
      ? ctx.translateDatasetTitle(board.dataset.title)
      : t("share.board.defaultTitle");

    drawText(context, datasetTitle, PADDING, 152, {
      size: 30,
      serif: true,
      weight: 600,
      maxWidth: 720,
    });

    const metaParts = [];
    if (board.dataset.category) {
      metaParts.push(t(`category.${board.dataset.category}`, undefined, ""));
    }
    if (board.dataset.reportDate) metaParts.push(board.dataset.reportDate);
    metaParts.push(t("share.board.total", { count: board.total }));
    metaParts.push(t("share.board.ranked", { count: board.rows.length }));
    drawText(context, metaParts.filter(Boolean).join(" · "), PADDING, 178, {
      size: 13.5,
      color: COLORS.muted,
    });

    drawRule(context, 196);

    // 列宽：名次 + 模型名 + 若干指标列（右对齐）
    const metricCount = board.columns.length;
    const metricWidth = Math.max(
      128,
      Math.min(206, (RIGHT - PADDING - 430) / Math.max(metricCount, 1))
    );
    const metricLeft = RIGHT - metricWidth * metricCount;
    const modelRight = metricLeft - 26;

    // 表头
    drawText(context, t("share.board.rank"), PADDING + 34, 216, {
      size: 12,
      weight: 600,
      align: "right",
      color: COLORS.muted,
    });
    drawText(context, t("share.board.model"), PADDING + 78, 216, {
      size: 12,
      weight: 600,
      color: COLORS.muted,
    });
    board.columns.forEach((column, index) => {
      drawText(context, column.label, RIGHT - metricWidth * (metricCount - 1 - index), 216, {
        size: 12,
        weight: 600,
        align: "right",
        color: COLORS.muted,
        maxWidth: metricWidth - 6,
      });
    });
    drawRule(context, 226);

    const rows = board.rows;
    const areaTop = 238;
    const areaBottom = CARD_HEIGHT - 78 - 14;
    const rowHeight = Math.min(
      58,
      Math.max(24, Math.floor((areaBottom - areaTop) / Math.max(rows.length, 1)))
    );

    // 每列的最优值（仅得分列）：用于加粗
    const bestByColumn = board.columns.map((column, index) => {
      if (!column.markBest) return null;
      const values = rows
        .map((row) => row.values[index]?.numeric)
        .filter((value) => Number.isFinite(value));
      return values.length ? Math.max(...values) : null;
    });

    rows.forEach((row, rowIndex) => {
      const y = areaTop + rowIndex * rowHeight;
      const centerY = y + rowHeight / 2;
      const baseline = centerY + 6;
      const isTop = rowIndex < 3;

      drawText(context, String(rowIndex + 1), PADDING + 40, baseline, {
        size: isTop ? 19 : 17,
        serif: true,
        weight: isTop ? 700 : 500,
        align: "right",
        color: isTop ? COLORS.accent : COLORS.muted,
      });

      const score = row.values.find((value) => Number.isFinite(value.ratio))?.ratio;
      if (Number.isFinite(score) && score > 0) {
        roundRect(
          context,
          PADDING + 56,
          centerY - 11,
          (modelRight - PADDING - 56) * Math.min(1, score),
          22,
          3
        );
        context.fillStyle = isTop ? "rgba(31, 78, 121, 0.10)" : "rgba(31, 78, 121, 0.05)";
        context.fill();
      }

      drawLogo(context, ctx.getModelLogoImage(row.model), PADDING + 68, centerY, 13, row.model);
      drawText(context, row.model, PADDING + 90, baseline, {
        size: 16.5,
        weight: isTop ? 600 : 500,
        maxWidth: modelRight - PADDING - 96,
      });

      board.columns.forEach((column, index) => {
        const value = row.values[index];
        const isBest =
          column.markBest &&
          Number.isFinite(bestByColumn[index]) &&
          value?.numeric === bestByColumn[index];
        drawText(
          context,
          value?.text ?? "—",
          RIGHT - metricWidth * (metricCount - 1 - index),
          baseline,
          {
            size: 16,
            weight: isBest ? 700 : 500,
            align: "right",
            color: isBest ? COLORS.text : COLORS.muted,
            maxWidth: metricWidth - 6,
          }
        );
      });

      if (rowIndex < rows.length - 1) {
        context.fillStyle = "rgba(227, 225, 217, 0.75)";
        context.fillRect(PADDING + 56, y + rowHeight - 0.5, CARD_WIDTH - PADDING * 2 - 56, 1);
      }
    });

    drawFooter(context);
    return canvas;
  }

  // ---------------- 导出与预览 ----------------

  function slugify(values) {
    return values
      .join("_")
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  async function copyImage(canvas) {
    if (!navigator.clipboard || typeof window.ClipboardItem === "undefined") return false;
    const blob = await canvasToBlob(canvas);
    if (!blob) return false;
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
      return true;
    } catch (error) {
      console.warn("Unable to copy image:", error);
      return false;
    }
  }

  async function copyText(text) {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.warn("Unable to copy text:", error);
      return false;
    }
  }

  async function present(canvas, { models, title, slug }) {
    const dataUrl = canvas.toDataURL("image/png");
    const shareUrl = typeof ctx.buildShareUrl === "function" ? ctx.buildShareUrl(models) : "";

    const body = document.createElement("div");
    body.className = "share-card-body";

    const image = document.createElement("img");
    image.className = "share-card-preview";
    image.src = dataUrl;
    image.alt = title;
    body.appendChild(image);

    const hint = document.createElement("p");
    hint.className = "detail-hint";
    hint.textContent = t("share.hint");
    body.appendChild(hint);

    const actions = [
      createOverlayButton(t("share.download"), {
        variant: "primary",
        onClick: async () => {
          const blob = await canvasToBlob(canvas);
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `llm-bench-${slugify([slug || models.join("_")]) || "card"}.png`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
      }),
      createOverlayButton(t("share.copyImage"), {
        onClick: async () => {
          const ok = await copyImage(canvas);
          overlay.toast(ok ? t("share.copiedImage") : t("share.copyImageUnsupported"));
        },
      }),
    ];

    if (shareUrl) {
      actions.push(
        createOverlayButton(t("share.copyLink"), {
          onClick: async () => {
            const ok = await copyText(shareUrl);
            overlay.toast(ok ? t("share.copiedLink") : t("share.copyLinkUnsupported"));
          },
        })
      );
    }

    overlay.open({
      variant: "modal",
      size: "lg",
      title,
      body,
      actions,
    });
  }

  async function openSingle(model) {
    const models = [model];
    let items = [];
    try {
      items = await ctx.compare.collectItems(models);
    } catch (error) {
      console.error(error);
    }
    const withScore = items.filter((item) => item.values[model]?.numeric !== null);
    if (!withScore.length) {
      overlay.toast(t("share.noData"));
      return;
    }
    await present(drawSingle(model, withScore), {
      models,
      title: t("share.title.single", { model }),
    });
  }

  async function openCompare(models) {
    const names = (models || []).filter(Boolean);
    if (names.length < 2) {
      overlay.toast(t("compare.needTwo"));
      return;
    }
    let items = [];
    try {
      items = await ctx.compare.collectItems(names);
    } catch (error) {
      console.error(error);
    }
    const withScore = items.filter((item) =>
      names.some((model) => item.values[model]?.numeric !== null)
    );
    if (!withScore.length) {
      overlay.toast(t("share.noData"));
      return;
    }
    await present(drawCompare(names, withScore), {
      models: names,
      title: t("share.title.compare", { count: names.length }),
    });
  }

  // 当前榜单能否生成分享卡（矩阵恒可用；明细表需要模型列 + 得分列）
  function canShareBoard() {
    const dataset = currentDataset();
    if (!dataset) return false;
    if (dataset.type === "matrix") {
      return Boolean(state.matrixContext && state.matrixContext.visibleModels?.length);
    }
    if (!state.headers.length || !state.filteredRows.length) return false;
    return (
      state.headers.some((header) => MODEL_HEADERS.includes(header)) &&
      state.headers.some((header) => SCORE_HEADERS.includes(header))
    );
  }

  async function openBoard() {
    const board = collectBoard();
    if (!board || !board.rows.length) {
      overlay.toast(t("share.noData"));
      return;
    }
    const datasetTitle = board.dataset.title
      ? ctx.translateDatasetTitle(board.dataset.title)
      : t("share.board.defaultTitle");
    await present(drawBoard(board), {
      models: [],
      slug: [datasetTitle, board.dataset.reportDate].filter(Boolean).join("-"),
      title: t("share.title.board", { dataset: datasetTitle }),
    });
  }

  return { openSingle, openCompare, openBoard, canShareBoard };
}