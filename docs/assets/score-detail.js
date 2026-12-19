// 总榜矩阵「点击分数查看明细」抽屉。
// 数据来源：state.matrixContext（最近一次矩阵渲染的列、得分与统计），
// 以及子项 CSV（仅实时月榜的列有；历史快照列只有当月得分）。

import { createOverlayButton } from "./overlay.js?v=20261218-frontend-v1beta";

const MODEL_HEADER_CANDIDATES = ["模型", "Model", "方案", "最佳方案"];

function medianOf(values) {
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function createScoreDetail(ctx) {
  const {
    t,
    state,
    overlay,
    fetchCsvDataset,
    getHeaderLabel,
    formatCellForDisplay,
    translateDatasetTitle,
    getModelLogoImage,
    createModelLogoSlot,
    isMissingCell,
    openDatasetByKey,
  } = ctx;
  // compare / shareCard 在模块创建之后才注入，按调用时读取
  const getCompare = () => ctx.compare;
  const getShareCard = () => ctx.shareCard;

  function formatScore(value, fullScore) {
    if (!Number.isFinite(value)) return "—";
    return fullScore ? `${((value / fullScore) * 100).toFixed(1)}%` : String(value);
  }

  // 与表格当前口径一致：百分制模式显示折算值，原始分模式显示原始分
  function scoreFormatter(col) {
    const percentMode = state.scoreScale !== "raw" || !col.fullScore;
    return (value) => {
      if (!Number.isFinite(value)) return "—";
      if (!col.fullScore) return String(value);
      return percentMode ? `${((value / col.fullScore) * 100).toFixed(1)}%` : String(value);
    };
  }

  // 列内统计：名次 / 最优 / 差距 / 中位，以及每个模型的相对位置
  function collectColumnStats(model, col) {
    const context = state.matrixContext;
    const entries = context.scopedModels
      .map((name) => ({
        model: name,
        value: parseFloat(context.modelRawScores.get(name)?.[col.label]),
      }))
      .filter((entry) => Number.isFinite(entry.value))
      .sort((a, b) => b.value - a.value);

    const ownIndex = entries.findIndex((entry) => entry.model === model);
    const values = entries.map((entry) => entry.value);
    return {
      entries,
      own: ownIndex >= 0 ? entries[ownIndex].value : null,
      rank: ownIndex >= 0 ? ownIndex + 1 : null,
      total: entries.length,
      best: values.length ? values[0] : null,
      worst: values.length ? values[values.length - 1] : null,
      median: medianOf(values),
    };
  }

  function buildHero(model, col, stats) {
    const hero = document.createElement("section");
    hero.className = "detail-hero";
    const fmt = scoreFormatter(col);

    const scoreBox = document.createElement("div");
    scoreBox.className = "detail-hero-score";

    const scoreValue = document.createElement("strong");
    scoreValue.className = "detail-score-value";
    scoreValue.textContent = fmt(stats.own);
    scoreBox.appendChild(scoreValue);

    const scoreRaw = document.createElement("span");
    scoreRaw.className = "detail-score-raw";
    if (Number.isFinite(stats.own)) {
      const percentMode = state.scoreScale !== "raw" || !col.fullScore;
      const parts = [
        percentMode
          ? t("detail.rawScore", { value: stats.own })
          : t("detail.percentValue", { value: formatScore(stats.own, col.fullScore) }),
      ];
      if (col.fullScore) parts.push(t("detail.fullScore", { value: col.fullScore }));
      scoreRaw.textContent = parts.join(" · ");
    } else {
      const raw = state.matrixContext.modelRawScores.get(model)?.[col.label] || "";
      scoreRaw.textContent = raw || t("detail.noScore");
    }
    scoreBox.appendChild(scoreRaw);
    hero.appendChild(scoreBox);

    const list = document.createElement("dl");
    list.className = "detail-stats";
    const items = [
      [t("detail.rank"), stats.rank ? `#${stats.rank} / ${stats.total}` : "—"],
      [t("detail.best"), fmt(stats.best)],
      [
        t("detail.gap"),
        Number.isFinite(stats.own) && Number.isFinite(stats.best)
          ? stats.best - stats.own < 0.005
            ? t("detail.bestTag")
            : `-${fmt(stats.best - stats.own)}`
          : "—",
      ],
      [t("detail.median"), fmt(stats.median)],
    ];
    items.forEach(([label, value]) => {
      const cell = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      cell.appendChild(dt);
      cell.appendChild(dd);
      list.appendChild(cell);
    });
    hero.appendChild(list);
    return hero;
  }

  function buildDistribution(model, col, stats) {
    const section = document.createElement("section");
    section.className = "detail-section";

    const heading = document.createElement("h3");
    heading.className = "detail-section-title";
    heading.textContent = t("detail.distribution");
    section.appendChild(heading);

    if (!stats.entries.length || !Number.isFinite(stats.best)) {
      const empty = document.createElement("p");
      empty.className = "detail-hint";
      empty.textContent = t("detail.noScore");
      section.appendChild(empty);
      return section;
    }

    const track = document.createElement("div");
    track.className = "dist-track";
    const span = stats.best - stats.worst || 1;
    const fmt = scoreFormatter(col);
    stats.entries.forEach((entry) => {
      const dot = document.createElement("span");
      dot.className = "dist-dot";
      if (entry.model === model) dot.classList.add("is-current");
      dot.style.left = `${((entry.value - stats.worst) / span) * 100}%`;
      dot.title = `${entry.model}: ${fmt(entry.value)}`;
      track.appendChild(dot);
    });
    section.appendChild(track);

    const scale = document.createElement("div");
    scale.className = "dist-scale";
    const low = document.createElement("span");
    low.textContent = fmt(stats.worst);
    const high = document.createElement("span");
    high.textContent = fmt(stats.best);
    scale.appendChild(low);
    scale.appendChild(high);
    section.appendChild(scale);

    const hint = document.createElement("p");
    hint.className = "detail-hint";
    hint.textContent = t("detail.distributionHint");
    section.appendChild(hint);
    return section;
  }

  async function buildFields(model, col) {
    const section = document.createElement("section");
    section.className = "detail-section";

    const heading = document.createElement("h3");
    heading.className = "detail-section-title";
    heading.textContent = t("detail.fields");
    section.appendChild(heading);

    if (!col.csv) {
      const note = document.createElement("p");
      note.className = "detail-hint";
      note.textContent = t("detail.archived");
      section.appendChild(note);
      return section;
    }

    let fields = [];
    try {
      const { headers, rows } = await fetchCsvDataset(col.csv);
      const modelIndex = headers.findIndex((header) =>
        MODEL_HEADER_CANDIDATES.includes(header)
      );
      const row =
        modelIndex >= 0
          ? rows.find((cells) => String(cells[modelIndex] || "").trim() === model)
          : null;
      if (row) {
        fields = headers
          .map((header, index) => ({
            header,
            value: String(row[index] ?? "").trim(),
          }))
          .filter(
            (field) =>
              field.header &&
              field.header !== headers[modelIndex] &&
              !isMissingCell(field.value)
          )
          .map((field) => ({
            label: getHeaderLabel(field.header),
            value: formatCellForDisplay(field.header, field.value),
          }));
      }
      // 现行子项额外补充前端计算的性价比 / 性效比（不写在 CSV 里）
      if (row && typeof ctx.buildIndexFields === "function") {
        const extra = ctx.buildIndexFields(headers, row, col.datasetKey);
        if (extra.length) {
          fields = fields.concat(
            extra.map((field) => ({
              label: getHeaderLabel(field.header),
              value: field.value,
            }))
          );
        }
      }
    } catch (error) {
      console.warn("Unable to load sub-item detail:", error);
    }

    if (!fields.length) {
      const note = document.createElement("p");
      note.className = "detail-hint";
      note.textContent = t("detail.noFields");
      section.appendChild(note);
      return section;
    }

    const list = document.createElement("dl");
    list.className = "detail-fields";
    fields.forEach((field) => {
      const row = document.createElement("div");
      row.className = "detail-field";
      const dt = document.createElement("dt");
      dt.textContent = field.label;
      const dd = document.createElement("dd");
      dd.textContent = field.value;
      row.appendChild(dt);
      row.appendChild(dd);
      list.appendChild(row);
    });
    section.appendChild(list);
    return section;
  }

  function buildActions(model, col) {
    const actions = [];
    const context = state.matrixContext;
    const compare = getCompare();
    const shareCard = getShareCard();

    if (col.datasetKey) {
      const openButton = createOverlayButton(t("detail.openDataset"), {
        variant: "primary",
        onClick: () => {
          overlay.close();
          openDatasetByKey(col.datasetKey, { search: model, focusModel: model });
        },
      });
      openButton.classList.add("is-block");
      actions.push(openButton);
    }
    const page = col.page || context.datasetEntry?.page;
    if (page) {
      const link = document.createElement("a");
      link.className = "overlay-button overlay-button--ghost is-grow";
      link.href = page;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = col.page ? t("detail.openPage") : t("detail.openSnapshot");
      actions.push(link);
    }

    if (compare) {
      const compareButton = createOverlayButton(
        compare.has(model) ? t("detail.compareRemove") : t("detail.compareAdd"),
        {
          onClick: () => {
            compare.toggle(model);
            compareButton.textContent = compare.has(model)
              ? t("detail.compareRemove")
              : t("detail.compareAdd");
          },
        }
      );
      compareButton.classList.add("is-grow");
      actions.push(compareButton);
    }

    if (shareCard) {
      const shareButton = createOverlayButton(t("detail.share"), {
        onClick: () => shareCard.openSingle(model),
      });
      shareButton.classList.add("is-grow");
      actions.push(shareButton);
    }
    return actions;
  }

  async function open({ model, col }) {
    const context = state.matrixContext;
    if (!context) return;

    const stats = collectColumnStats(model, col);
    const body = document.createElement("div");
    body.className = "detail-body";

    const head = document.createElement("div");
    head.className = "detail-model";
    head.appendChild(createModelLogoSlot(getModelLogoImage(model)));
    const name = document.createElement("div");
    name.className = "detail-model-text";
    const title = document.createElement("strong");
    title.textContent = model;
    const sub = document.createElement("span");
    sub.textContent = [
      col.baseLabel || translateDatasetTitle(col.title || col.label),
      col.tier === "advanced" ? t("table.matrix.advancedBadge") : "",
      context.datasetEntry?.reportDate || "",
    ]
      .filter(Boolean)
      .join(" · ");
    name.appendChild(title);
    name.appendChild(sub);
    head.appendChild(name);
    body.appendChild(head);

    body.appendChild(buildHero(model, col, stats));
    body.appendChild(buildDistribution(model, col, stats));
    body.appendChild(await buildFields(model, col));

    overlay.open({
      variant: "drawer",
      size: "md",
      title: t("detail.title", { item: col.baseLabel || col.label }),
      body,
      actions: buildActions(model, col),
    });
  }

  return { open };
}
