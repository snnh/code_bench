// 分享卡片：把单模型成绩或 2–4 个模型的对比渲染成 1200×675（2× 导出）的 PNG。
// 卡片始终使用浅色「纸感」配色，便于直接贴到社交平台；数据来自 compare.collectItems。

import { createOverlayButton } from "./overlay.js?v=20261206-archive-cat";

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 675;
const EXPORT_SCALE = 2;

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

export function createShareCard(ctx) {
  const { t, state, overlay } = ctx;

  function setFont(context, size, { serif = false, weight = 400 } = {}) {
    context.font = `${weight} ${size}px ${serif ? SERIF : SANS}`;
  }

  function fitText(context, text, maxWidth) {
    const value = String(text ?? "");
    if (context.measureText(value).width <= maxWidth) return value;
    let trimmed = value;
    while (trimmed.length > 1 && context.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    return `${trimmed}…`;
  }

  function roundRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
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
    context.fillText("LLM Bench", 64, 86);

    context.textAlign = "right";
    setFont(context, 18);
    context.fillStyle = COLORS.muted;
    context.fillText(subtitle, CARD_WIDTH - 64, 84);

    context.fillStyle = COLORS.rule;
    context.fillRect(64, 104, CARD_WIDTH - 128, 2);
  }

  // 卡片内的表头细线 + 小节标签（学术表格的 booktabs 风格）
  function drawSectionRule(context, y, label) {
    context.fillStyle = COLORS.border;
    context.fillRect(64, y, CARD_WIDTH - 128, 1);
    if (!label) return;
    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    setFont(context, 12.5, { weight: 600 });
    context.fillStyle = COLORS.muted;
    context.fillText(label, 64, y - 8);
  }

  function drawFooter(context) {
    context.fillStyle = COLORS.border;
    context.fillRect(64, CARD_HEIGHT - 78, CARD_WIDTH - 128, 1);

    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    setFont(context, 16);
    context.fillStyle = COLORS.muted;
    context.fillText(t("share.footer"), 64, CARD_HEIGHT - 46);

    context.textAlign = "right";
    const today = new Date().toISOString().slice(0, 10);
    context.fillText(t("share.generated", { date: today }), CARD_WIDTH - 64, CARD_HEIGHT - 46);
  }

  function drawScoreBar(context, x, y, width, ratio, color, alpha = 1) {
    const height = 14;
    roundRect(context, x, y, width, height, 7);
    context.fillStyle = COLORS.track;
    context.fill();
    const filled = Math.max(0, Math.min(1, ratio)) * width;
    if (filled <= 0) return;
    context.save();
    context.globalAlpha = alpha;
    roundRect(context, x, y, Math.max(filled, height), height, 7);
    context.fillStyle = color;
    context.fill();
    context.restore();
  }

  function formatPercent(value) {
    return Number.isFinite(value) ? `${value.toFixed(1)}%` : "—";
  }

  function datasetSubtitle() {
    const dataset = state.manifest.find(
      (entry) => ctx.buildDatasetKey(entry) === state.currentDatasetKey
    );
    if (!dataset) return "code_bench";
    const title = dataset.title ? ctx.translateDatasetTitle(dataset.title) : "";
    return ["code_bench", dataset.reportDate, title].filter(Boolean).join(" · ");
  }

  function resolveRank(model) {
    if (typeof ctx.resolveRank === "function") return ctx.resolveRank(model);
    return null;
  }

  // ---------------- 单模型成绩卡 ----------------

  function drawSingle(model, items) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH * EXPORT_SCALE;
    canvas.height = CARD_HEIGHT * EXPORT_SCALE;
    const context = canvas.getContext("2d");
    context.scale(EXPORT_SCALE, EXPORT_SCALE);

    drawFrame(context, datasetSubtitle());

    const logo = ctx.getModelLogoImage(model);
    drawLogo(context, logo, 108, 176, 40, model);

    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    setFont(context, 40, { serif: true, weight: 600 });
    context.fillStyle = COLORS.text;
    context.fillText(fitText(context, model, 760), 168, 178);

    const rank = resolveRank(model);
    setFont(context, 18);
    context.fillStyle = COLORS.muted;
    const metaParts = [];
    if (rank) metaParts.push(`${rank.label} ${rank.value}`);
    metaParts.push(t("share.items", { count: items.length }));
    context.fillText(metaParts.join(" · "), 168, 212);

    drawSectionRule(context, 250, t("share.section.scores"));

    // 行高按条数自适应，并整体垂直居中，避免条数少时卡片下方大片留白
    const maxRows = 6;
    const rows = items.slice(0, maxRows);
    const areaTop = 262;
    const areaHeight = 326;
    const rowHeight = Math.min(84, Math.floor(areaHeight / Math.max(rows.length, 1)));
    const startY = areaTop + Math.max(0, (areaHeight - rows.length * rowHeight) / 2);
    rows.forEach((item, index) => {
      const entry = item.values[model];
      const y = startY + index * rowHeight;

      context.textAlign = "left";
      setFont(context, 20, { weight: 600 });
      context.fillStyle = COLORS.text;
      const label = fitText(context, item.title, 230);
      context.fillText(label, 64, y + 18);

      if (item.tier === "advanced") {
        const labelWidth = context.measureText(label).width;
        setFont(context, 13, { weight: 500 });
        const badgeText = t("table.matrix.advancedBadge");
        const badgeWidth = context.measureText(badgeText).width + 16;
        roundRect(context, 64 + labelWidth + 10, y + 2, badgeWidth, 22, 11);
        context.strokeStyle = COLORS.border;
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = COLORS.muted;
        context.fillText(badgeText, 64 + labelWidth + 18, y + 18);
      }

      const barX = 320;
      const barWidth = 520;
      const ratio = Number.isFinite(entry?.percent)
        ? entry.percent / 100
        : Number.isFinite(entry?.numeric) && item.fullScore
          ? entry.numeric / item.fullScore
          : 0;
      drawScoreBar(context, barX, y + 6, barWidth, ratio, COLORS.accent);

      context.textAlign = "right";
      setFont(context, 24, { weight: 700 });
      context.fillStyle = entry && entry.numeric !== null ? COLORS.text : COLORS.muted;
      context.fillText(
        item.fullScore ? formatPercent(entry?.percent) : String(entry?.raw ?? "—"),
        960,
        y + 22
      );
      setFont(context, 16);
      context.fillStyle = COLORS.muted;
      context.fillText(entry?.raw || "—", 1040, y + 21);

      if (entry?.meta?.length) {
        context.textAlign = "left";
        setFont(context, 13);
        context.fillStyle = COLORS.muted;
        context.fillText(fitText(context, entry.meta.join(" · "), 520), barX, y + 38);
      }
    });

    if (items.length > maxRows) {
      setFont(context, 15);
      context.fillStyle = COLORS.muted;
      context.textAlign = "left";
      context.fillText(
        t("share.moreItems", { count: items.length - maxRows }),
        64,
        startY + rows.length * rowHeight + 6
      );
    }

    drawFooter(context);
    return canvas;
  }

  // ---------------- 多模型对比卡 ----------------

  function drawCompare(models, items) {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH * EXPORT_SCALE;
    canvas.height = CARD_HEIGHT * EXPORT_SCALE;
    const context = canvas.getContext("2d");
    context.scale(EXPORT_SCALE, EXPORT_SCALE);

    drawFrame(context, datasetSubtitle());

    const labelWidth = 218;
    const contentLeft = 64 + labelWidth;
    const contentWidth = CARD_WIDTH - 64 - contentLeft;
    const columnWidth = contentWidth / models.length;
    // 每列右侧留出百分数宽度，避免与下一列的 logo 挤在一起
    const percentGutter = 86;

    models.forEach((model, index) => {
      const x = contentLeft + index * columnWidth;
      const logo = ctx.getModelLogoImage(model);
      drawLogo(context, logo, x + 22, 158, 20, model);

      context.textAlign = "left";
      context.textBaseline = "alphabetic";
      setFont(context, 17, { weight: 600 });
      context.fillStyle = COLORS.text;
      context.fillText(fitText(context, model, columnWidth - 54), x + 50, 165);

      const rank = resolveRank(model);
      if (rank) {
        setFont(context, 13);
        context.fillStyle = COLORS.muted;
        context.fillText(fitText(context, `${rank.label} ${rank.value}`, columnWidth - 56), x + 50, 186);
      }
    });

    // 对比卡表头（logo + 名称 + 名次）已经占满一行，这里只画分隔线
    drawSectionRule(context, 210, "");

    const maxRows = 6;
    const rows = items.slice(0, maxRows);
    const areaTop = 222;
    const areaHeight = 366;
    const rowHeight = Math.min(84, Math.floor(areaHeight / Math.max(rows.length, 1)));
    const startY = areaTop + Math.max(0, (areaHeight - rows.length * rowHeight) / 2);

    rows.forEach((item, index) => {
      const y = startY + index * rowHeight;

      context.textAlign = "left";
      setFont(context, 19, { weight: 600 });
      context.fillStyle = COLORS.text;
      const label = fitText(context, item.title, labelWidth - 26);
      context.fillText(label, 64, y + 24);

      if (item.tier === "advanced") {
        const textWidth = context.measureText(label).width;
        setFont(context, 12, { weight: 500 });
        const badgeText = t("table.matrix.advancedBadge");
        const badgeWidth = context.measureText(badgeText).width + 14;
        roundRect(context, 64 + textWidth + 8, y + 10, badgeWidth, 20, 10);
        context.strokeStyle = COLORS.border;
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = COLORS.muted;
        context.textAlign = "left";
        context.fillText(badgeText, 64 + textWidth + 15, y + 24);
      }

      const best = Math.max(
        ...models.map((model) => item.values[model]?.numeric ?? Number.NEGATIVE_INFINITY)
      );

      models.forEach((model, modelIndex) => {
        const entry = item.values[model];
        const x = contentLeft + modelIndex * columnWidth;
        const barWidth = Math.max(60, columnWidth - percentGutter);
        const ratio = Number.isFinite(entry?.percent) ? entry.percent / 100 : 0;
        const isBest =
          models.length > 1 &&
          Number.isFinite(best) &&
          entry &&
          entry.numeric !== null &&
          entry.numeric === best;
        drawScoreBar(
          context,
          x,
          y + 10,
          barWidth,
          ratio,
          SERIES[modelIndex % SERIES.length],
          isBest ? 1 : 0.5
        );

        context.textAlign = "right";
        setFont(context, isBest ? 21 : 19, { weight: isBest ? 700 : 500 });
        context.fillStyle = entry && entry.numeric !== null ? COLORS.text : COLORS.muted;
        context.fillText(
          item.fullScore ? formatPercent(entry?.percent) : String(entry?.raw ?? "—"),
          x + columnWidth - 12,
          y + 24
        );
      });
    });

    if (items.length > maxRows) {
      setFont(context, 15);
      context.fillStyle = COLORS.muted;
      context.textAlign = "left";
      context.fillText(
        t("share.moreItems", { count: items.length - maxRows }),
        64,
        startY + rows.length * rowHeight + 10
      );
    }

    drawFooter(context);
    return canvas;
  }

  // ---------------- 导出与预览 ----------------

  function slugify(models) {
    return models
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

  async function present(canvas, { models, title }) {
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
          link.download = `llm-bench-${slugify(models) || "card"}.png`;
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

  return { openSingle, openCompare };
}
