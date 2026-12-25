import {
  FALLBACK_LOCALE,
  SUPPORTED_LOCALES,
  getCurrentLocale,
  getLocaleLabel,
  onLocaleChange,
  setLocale,
  t,
} from "./i18n.js?v=20261219-frontend-v2beta";
import { createOverlay } from "./overlay.js?v=20261219-frontend-v2beta";
import { createScoreDetail } from "./score-detail.js?v=20261219-frontend-v2beta";
import { createModelCompare } from "./model-compare.js?v=20261219-frontend-v2beta";
import { createShareCard } from "./share-card.js?v=20261219-frontend-v2beta";

const DATASET_TITLE_KEYS = {
  月榜: "dataset.title.monthly",
  "各语言平均成绩": "dataset.title.averageByLanguage",
  "基础题总分": "dataset.title.total",
  "core": "dataset.title.core",
  "server": "dataset.title.server",
  "web": "dataset.title.web",
  "web v2": "dataset.title.webV2",
  "高阶题总分": "dataset.title.advancedTotal",
  "高阶题": "dataset.title.full",
  "full": "dataset.title.full",
  "full_v2": "dataset.title.fullV2",
  "full_v3": "dataset.title.fullV3",
  "full_v3.2": "dataset.title.fullV32",
  "rust": "dataset.title.rust",
  "rust v2.1": "dataset.title.rustV21",
  "rust v3": "dataset.title.rustV3",
  "rust v3.3": "dataset.title.rustV33",
  cowork: "dataset.title.cowork",
  "frontend v2beta": "dataset.title.frontendV2Beta",
  "历史模型": "dataset.title.history",
  "短提示榜": "dataset.title.shortPrompt",
  "官方推荐提示词榜": "dataset.title.officialPrompt",
  "类别诊断": "dataset.title.categoryDiagnosis",
  "难度诊断": "dataset.title.difficultyDiagnosis",
};

const DEFAULT_DATASET_TITLE_KEY = "dataset.title.default";

const HEADER_TRANSLATIONS = {
  报告日期: "table.header.reportDate",
  模型: "table.header.model",
  原始分数: "table.header.rawScore",
  原始中位: "table.header.rawMedian",
  运行异常: "table.header.runtimeErrors",
  语法错误: "table.header.syntaxErrors",
  "0分率": "table.header.zeroRate",
  总异常: "table.header.totalErrors",
  极限分数: "table.header.maxScore",
  中位分数: "table.header.medianScore",
  中位差距: "table.header.medianGap",
  "平均耗时(秒)": "table.header.avgTimeSeconds",
  平均代码行: "table.header.avgLines",
  "成本(元)": "table.header.costCny",
  备注: "table.header.notes",
  "使用成本(元)": "table.header.usageCostCny",
  修复后异常: "table.header.errorsAfterFix",
  修正极限: "table.header.adjustedMaxScore",
  分差: "table.header.scoreDelta",
  发布时间: "table.header.releaseDate",
  变更: "table.header.change",
  多轮总分: "table.header.multiTurnScore",
  平均Token: "table.header.avgTokens",
  "平均耗时/s": "table.header.avgTimePerSecond",
  平均长度: "table.header.avgLength",
  "平均长度(字)": "table.header.avgLengthChars",
  异常率: "table.header.errorRate",
  总轮数: "table.header.totalRounds",
  成本: "table.header.cost",
  "价格(元/百万)": "table.header.pricePerMillion",
  最终不可用: "table.header.finalUnavailable",
  "测试成本(元)": "table.header.testCostCny",
  测试时间: "table.header.testTime",
  百分制: "table.header.percentScale",
  较上次变更: "table.header.changeSinceLast",
  首轮总分: "table.header.firstRoundScore",
  使用成本: "table.header.usageCost",
  总积分: "table.header.totalScore",
  积分: "table.header.score",
  "成本(折算API价格)": "table.header.costApiPrice",
  订阅折算: "table.header.subscriptionEquivalent",
  "token(不算缓存)": "table.header.tokensExclCache",
  输出token: "table.header.outputTokens",
  缓存: "table.header.cache",
  性价比: "table.header.perfIndex",
  性效比: "table.header.effIndex",
  接入渠道: "table.header.accessChannel",
  接入方式: "table.header.accessMethod",
  排名: "table.header.rank",
  方案: "table.header.scheme",
  最佳方案: "table.header.bestScheme",
  记录: "table.header.records",
  最终积分: "table.header.finalScore",
  原始积分: "table.header.rawScore",
  类别加权: "table.header.categoryWeighted",
  全局均值: "table.header.globalMean",
  最弱类别: "table.header.weakestCategory",
  最弱难度: "table.header.weakestDifficulty",
  严格可用率: "table.header.strictUsableRate",
  完成率: "table.header.completionRate",
  安全分: "table.header.safetyScore",
  "平均 NED": "table.header.avgNed",
  报告: "table.header.report",
  类别: "table.header.category",
  类别分: "table.header.categoryScore",
  难度: "table.header.difficulty",
  难度分: "table.header.difficultyScore",
  severe: "table.header.severe",
};

const CATEGORY_ORDER = [
  "code_total",
  "code_detail",
  "code_archive",
  "code_history",
  "ocr_bench",
  "logic",
  "code",
  "vision",
];
const DEFAULT_INFERENCE_FILTER = "all";
const VALID_INFERENCE_FILTERS = new Set(["all", "think", "non-think"]);
const DEFAULT_COUNTRY_FILTER = "all";
const VALID_COUNTRY_FILTERS = new Set(["all", "china", "usa", "other"]);
// 分数显示方式：raw = 原始分（如 26.2/30），percent = 按数据集满分折算百分制并加 %（如 87.3%）
// 默认百分制（子项满分不同，百分制更利于横向比较）；URL 用 percent=0 记录“原始分”
const DEFAULT_SCORE_SCALE = "percent";
const VALID_SCORE_SCALES = new Set(["raw", "percent"]);

/* ---------------- 性价比 / 性效比（仅 code_detail 现行子项） ----------------
 * 含金量曲线：越往上越值钱，但增速分段变化
 *   0~40   斜率 0.9  基础分大体人人都有，不计满额
 *   40~70  斜率 2    实力区间，拉开差距
 *   70+    起始斜率 1.5 的对数，继续增值但逐渐放缓（避免顶尖分线性膨胀）
 * 两个指数都以“含金量”为分子，分母分别是成本（元）与输出 token。
 */
const SCORE_VALUE_BASE = 40;
const SCORE_VALUE_RAMP = 70;
const SCORE_VALUE_BASE_RATIO = 0.9;
const SCORE_VALUE_RAMP_SLOPE = 2;
const SCORE_VALUE_LOG_SLOPE = 1.5;
const SCORE_VALUE_LOG_SCALE = 5;
// 断点处的锚定值：f(40)=36、f(70)=96，保证曲线连续、无跳变
const SCORE_VALUE_BASE_ANCHOR = SCORE_VALUE_BASE * SCORE_VALUE_BASE_RATIO;
const SCORE_VALUE_RAMP_ANCHOR =
  SCORE_VALUE_BASE_ANCHOR + SCORE_VALUE_RAMP_SLOPE * (SCORE_VALUE_RAMP - SCORE_VALUE_BASE);

const INDEX_CATEGORY = "code_detail";
const INDEX_PERF_HEADER = "性价比";
const INDEX_EFF_HEADER = "性效比";
const INDEX_COST_HEADER = "成本(折算API价格)";
const INDEX_SUBSCRIPTION_HEADER = "订阅折算";
const INDEX_TOKEN_HEADER = "输出token";
// 性效比分母要扣掉“每个模型都必然消耗”的基础 token，否则啰嗦模型占便宜
const INDEX_TOKEN_BASELINE = 10000;
const INDEX_PERF_DIVISOR = 100;
const INDEX_EFF_DIVISOR = 10;
// 无订阅价时按 API 价 0.4x 推定（与 md 中 mplan 订阅倍率一致）
const INDEX_SUBSCRIPTION_FALLBACK = 0.4;
const DEFAULT_COST_BASE = "api";
const VALID_COST_BASES = new Set(["api", "sub"]);
// 对数色阶的映射区间：0.001 ~ 1（含金量量级横跨两个数量级）
const INDEX_COLOR_MIN = 0.001;
const INDEX_COLOR_MAX = 1;

function scoreValue(score) {
  if (!Number.isFinite(score)) return null;
  const value = Math.max(0, score);
  if (value <= SCORE_VALUE_BASE) return SCORE_VALUE_BASE_RATIO * value;
  if (value <= SCORE_VALUE_RAMP) {
    return SCORE_VALUE_BASE_ANCHOR + SCORE_VALUE_RAMP_SLOPE * (value - SCORE_VALUE_BASE);
  }
  return (
    SCORE_VALUE_RAMP_ANCHOR +
    SCORE_VALUE_LOG_SLOPE *
      SCORE_VALUE_LOG_SCALE *
      Math.log(1 + (value - SCORE_VALUE_RAMP) / SCORE_VALUE_LOG_SCALE)
  );
}

// 从一行原始单元格里取出计算指数所需的分母（成本口径随 state.costBasis 切换）
function readIndexInputs(headers, cells) {
  const read = (header) => {
    const index = headers.indexOf(header);
    return index === -1 ? null : String(cells[index] ?? "").trim();
  };
  return {
    score: parseFloat(read(SCORE_HEADER_NAME)),
    apiCost: parseCostValue(read(INDEX_COST_HEADER)),
    subscription: parseCostValue(read(INDEX_SUBSCRIPTION_HEADER)),
    tokens: parseTokenValue(read(INDEX_TOKEN_HEADER)),
  };
}

// 性价比 = 含金量 / 成本 / 100；性效比 = 含金量 × 100 / (输出token − 10k)
// 返回 null 表示该分母不可用（缺测 / 低于基础 token），界面显示 “—”
function computeRowIndexes(headers, cells) {
  const { score, apiCost, subscription, tokens } = readIndexInputs(headers, cells);
  const value = scoreValue(score);

  let cost = state.costBasis === "sub" ? subscription : apiCost;
  let estimated = false;
  if (!Number.isFinite(cost) && state.costBasis === "sub" && Number.isFinite(apiCost)) {
    cost = apiCost * INDEX_SUBSCRIPTION_FALLBACK;
    estimated = cost > 0;
  }

  const perf =
    Number.isFinite(value) && Number.isFinite(cost) && cost > 0
      ? {
          value: value / INDEX_PERF_DIVISOR / cost,
          estimated,
        }
      : null;
  const eff =
    Number.isFinite(value) && Number.isFinite(tokens) && tokens > INDEX_TOKEN_BASELINE
      ? {
          // 先算“每千 token 的含金量”，再除以 10 收敛到与性价比同一量级
          value:
            value / ((tokens - INDEX_TOKEN_BASELINE) / 1000) / INDEX_EFF_DIVISOR,
          estimated: false,
        }
      : null;

  return { perf, eff };
}

// 统一展示格式：3 位小数，推定值（0.4x 兜底）前缀 ≈
function formatIndexValue(entry) {
  if (!entry || !Number.isFinite(entry.value)) return "—";
  return `${entry.estimated ? "≈" : ""}${entry.value.toFixed(3)}`;
}

// 对数色阶：把 0.001~1 的指数映射到 0~1 的背景浓度
function indexColorWeight(value) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const clamped = Math.min(Math.max(value, INDEX_COLOR_MIN), INDEX_COLOR_MAX);
  const ratio =
    (Math.log10(clamped) - Math.log10(INDEX_COLOR_MIN)) /
    (Math.log10(INDEX_COLOR_MAX) - Math.log10(INDEX_COLOR_MIN));
  return Math.min(1, Math.max(0, ratio));
}
const SCORE_HEADER_NAME = "积分";
const MOBILE_BREAKPOINT_PX = 768;
const MODEL_HEADER_CANDIDATES = ["模型", "Model", "方案", "最佳方案", "Language"];
const MODEL_COUNTRY_HEADER_CANDIDATES = ["模型", "Model", "方案", "最佳方案"];
const CHINA_MODEL_PATTERNS = [
  /[\u4e00-\u9fff]/,
  /^k2(?:\b|[.\s-])/i,
  /\b(?:baichuan|chatglm|deepseek|dots|doubao|ernie|erine|glm|hunyuan|hy|kat|kimi|ling|longcat|minimax|mimo|openpangu|pangu|qwen|qwn|qvq|qwq|ring|seed|sensechat|sensenova|spark|step|tencent|tiangong|yi)(?=$|[^a-z0-9]|[0-9])/i,
];
const US_MODEL_PATTERNS = [
  /\b(?:anthropic|chatgpt|claude|fable|gemini|gemm3|gemma|gpt|grok|haiku|llama|muse|o1|o3|o4|openai|opus|sonnet)(?=$|[^a-z0-9]|[0-9])/i,
];
const THEME_STORAGE_KEY = "llm-dashboard-theme";
const THEME_MODES = ["system", "light", "dark"];
const prefersDarkQuery =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

// 暂时在类别下拉中隐藏的分类（数据仍在 manifest 中，仅不展示）
const HIDDEN_CATEGORIES = new Set(["code"]);

// 各榜单类别的数值列配置：趋势视图与象限图共用。
// v1 为等级制（Pass/A+…），不在此列。
// scoreFallbacks 供趋势视图使用：评分体系迭代过，早期月份用旧列名，
// 排名只要求当月分数单调可比，跨月不做绝对比较。
const CATEGORY_CHART_CONFIG = {
  logic: {
    score: "极限分数",
    cost: "测试成本(元)",
    time: "平均耗时(秒)",
    scoreFallbacks: ["极限分数", "百分制", "原始分数"],
    // 推理类别交换横纵坐标：横轴 = 指标（成本/耗时），纵轴 = 分数
    swapAxes: true,
  },
  code: {
    score: "多轮总分",
    cost: "测试成本(元)",
    time: "平均耗时(秒)",
    scoreFallbacks: ["多轮总分"],
  },
  // code_bench 子项榜单：积分 × 成本 / token 效率象限图（无耗时列，故不提供“平均耗时”轴）
  code_detail: {
    score: "积分",
    scoreLabelKey: "chart.axis.points",
    cost: "成本(折算API价格)",
    token: "token(不算缓存)",
    tokenFallbacks: ["输出token"],
    // 子项榜单不是月度榜单，不参与趋势视图，仅用于象限图
    trends: false,
  },
  vision: {
    score: "极限分数",
    cost: "成本",
    time: "平均耗时/s",
    scoreFallbacks: ["极限分数", "原始分数"],
    // 与推理类别一致：横轴 = 指标（成本/耗时），纵轴 = 分数
    swapAxes: true,
  },
  // 归档子项：列名跨版本不统一（成本 / 成本(折算API价格)，token / 输出token），靠 fallback 兼容
  code_archive: {
    score: "积分",
    scoreLabelKey: "chart.axis.points",
    cost: "成本(折算API价格)",
    costFallbacks: ["成本"],
    token: "token(不算缓存)",
    tokenFallbacks: ["输出token", "token"],
    trends: false,
  },
};
const TRENDS_SUPPORTED = new Set(
  Object.keys(CATEGORY_CHART_CONFIG).filter(
    (category) =>
      !HIDDEN_CATEGORIES.has(category) && CATEGORY_CHART_CONFIG[category].trends !== false
  )
);
// 趋势视图只取相对最新数据集的最近 18 期（动态计算，随数据更新滚动）
const TRENDS_MAX_MONTHS = 18;
const TRENDS_RECENT_MONTHS = 6;
const TRENDS_DEFAULT_SELECTED = 6;
const MODEL_LOGO_MAP_PATH = "data/model-logo-map.json";
// 站点底部说明（由 scripts/sync_md.py 从 md 的「分析/声明/致谢」小节生成）
const NOTES_PATH = "data/notes.json";
const MODEL_LOGO_POINT_SIZE = 17;
const SERIES_PALETTE_LIGHT = [
  "#1f4e79", "#9e3b32", "#3a6b4f", "#8a6d1f",
  "#6b4f8a", "#2f6b6b", "#a2543a", "#5a5f6b",
];
const SERIES_PALETTE_DARK = [
  "#93b8dc", "#d9907f", "#8fbf9f", "#c9a94f",
  "#b39ddb", "#7fb3b3", "#cf8a6f", "#9aa0ab",
];
const VALID_VIEWS = new Set(["board", "trends"]);

function median(values) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// 货币本地化：数据层始终是人民币，仅展示层在英文界面按固定汇率换算。
const CNY_PER_USD = 6.9;

function formatUsd(usd) {
  const decimals = Math.abs(usd) >= 1 ? 2 : 3;
  return `$${usd.toFixed(decimals)}`;
}

function formatCurrencyForLocale(value) {
  if (state.locale !== "en-US") return value;
  const match = String(value).match(/^[¥￥]\s*(-?[\d,]+(?:\.\d+)?)$/);
  if (!match) return value;
  const cny = Number(match[1].replace(/,/g, ""));
  if (Number.isNaN(cny)) return value;
  return formatUsd(cny / CNY_PER_USD);
}

// 纯数字计数字段展示时加千分位（原始数据不变，排序/搜索不受影响）
const THOUSANDS_SEPARATOR_HEADERS = new Set(["Token", "平均Token"]);

// 百分制折算：把得分按满分换算为 0-100 并加 %（如 26.2/30 -> 87.3%）。
// 带括号注释的得分（如 41.36(疑似优势区间)）折算后保留注释：82.7%(疑似优势区间)。
// 其余非纯数字单元格（未测试 / "-" / "22.7/24.7" 等）原样返回。
function scaleScoreText(value, fullScore) {
  if (!fullScore || fullScore <= 0) return value;
  const text = String(value ?? "").trim();
  const match = text.match(/^(\d+(?:\.\d+)?)(\s*[（(].*[）)])?$/);
  if (!match) return value;
  const percent = `${((Number(match[1]) / fullScore) * 100).toFixed(1)}%`;
  return match[2] ? `${percent}${match[2]}` : percent;
}

// 榜单明细表（非矩阵）中按表头决定是否折算：仅“积分”列
function applyScoreScaleDisplay(header, value) {
  if (state.scoreScale !== "percent") return value;
  if (header !== SCORE_HEADER_NAME) return value;
  return scaleScoreText(value, state.activeFullScore);
}

function formatCellForDisplay(header, value) {
  const scaled = applyScoreScaleDisplay(header, value);
  const formatted = formatCurrencyForLocale(scaled);
  if (header && THOUSANDS_SEPARATOR_HEADERS.has(header) && /^\d+$/.test(formatted)) {
    return Number(formatted).toLocaleString("en-US");
  }
  return formatted;
}

// 象限区域矩形：按屏幕方位（tl/tr/bl/br）给出 [x, y, w, h]
function quadrantRegions(chartArea, midX, midY) {
  const { top, bottom, left, right } = chartArea;
  return {
    tl: [left, top, midX - left, midY - top],
    tr: [midX, top, right - midX, midY - top],
    bl: [left, midY, midX - left, bottom - midY],
    br: [midX, midY, right - midX, bottom - midY],
  };
}

// Chart.js 自定义插件：象限底色、中位分割线（含数值标注）与象限角标。
// 底色按语义着色：最优象限（高分 + 低成本/低耗时/低 token）淡绿、最差象限淡暖灰，
// 由调用方给出 bestRegion / worstRegion 的屏幕方位，避免“把高成本低分区域标绿”。
const quadrantPlugin = {
  id: "quadrants",
  beforeDatasetsDraw(chart, args, opts) {
    if (!opts || typeof opts.medianX !== "number" || typeof opts.medianY !== "number") return;
    const { ctx, chartArea, scales } = chart;
    if (!chartArea) return;
    const midX = scales.x.getPixelForValue(opts.medianX);
    const midY = scales.y.getPixelForValue(opts.medianY);
    const { top, bottom, left, right } = chartArea;
    const regions = quadrantRegions(chartArea, midX, midY);

    ctx.save();
    const fill = (key, color) => {
      if (!key || !color || !regions[key]) return;
      const [x, y, w, h] = regions[key];
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    fill(opts.worstRegion, opts.worstBg);
    fill(opts.bestRegion, opts.bestBg);

    if (opts.lineColor) {
      ctx.strokeStyle = opts.lineColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(midX, top);
      ctx.lineTo(midX, bottom);
      ctx.moveTo(left, midY);
      ctx.lineTo(right, midY);
      ctx.stroke();
    }
    ctx.restore();
  },
  afterDatasetsDraw(chart, args, opts) {
    if (!opts || !opts.labels) return;
    const { ctx, chartArea, scales } = chart;
    if (!chartArea) return;
    const { top, bottom, left, right } = chartArea;
    const pad = 8;
    const fontFamily = getComputedStyle(document.body).fontFamily;
    const counts = opts.counts || {};

    ctx.save();
    ctx.font = `12px ${fontFamily}`;
    ctx.textBaseline = "top";
    const drawCorner = (key, alignRight, alignBottom) => {
      const text = opts.labels[key];
      if (!text) return;
      const count = Number(counts[key]);
      const label = Number.isFinite(count) ? `${text} · ${count}` : text;
      ctx.textAlign = alignRight ? "right" : "left";
      const x = alignRight ? right - pad : left + pad;
      const y = alignBottom ? bottom - pad - 14 : top + pad;
      ctx.fillStyle = opts.labelColor || "#999";
      ctx.fillText(label, x, y);
    };
    drawCorner("tr", true, false);
    drawCorner("tl", false, false);
    drawCorner("br", true, true);
    drawCorner("bl", false, true);

    // 中位数线标注：竖线标在底部、横线标在左侧，带底色保证压住网格线时仍可读
    const drawMedianTag = (text, x, y, align) => {
      if (!text) return;
      ctx.font = `10.5px ${fontFamily}`;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const width = ctx.measureText(text).width + 10;
      const boxX = align === "left" ? x : align === "right" ? x - width : x - width / 2;
      ctx.fillStyle = opts.tagBg || "rgba(255,255,255,0.86)";
      ctx.fillRect(boxX, y - 8, width, 16);
      ctx.fillStyle = opts.labelColor || "#999";
      ctx.fillText(text, boxX + 5, y + 0.5);
    };
    if (typeof opts.medianX === "number" && scales.x) {
      const midX = scales.x.getPixelForValue(opts.medianX);
      drawMedianTag(opts.medianXLabel, midX, bottom - 12, "center");
    }
    if (typeof opts.medianY === "number" && scales.y) {
      const midY = scales.y.getPixelForValue(opts.medianY);
      drawMedianTag(opts.medianYLabel, left + 6, midY - 10, "left");
    }
    ctx.restore();
  },
};

// 直接把高分辨率源图绘制到 Chart.js 的高 DPI 画布。
// 避免先缩成 20px 位图、再被 devicePixelRatio 放大造成的模糊。
const modelLogoPointsPlugin = {
  id: "modelLogoPoints",
  afterDatasetsDraw(chart, args, opts) {
    if (!opts || opts.display === false) return;
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];
    if (!meta || !dataset) return;

    const { ctx } = chart;
    const size = opts.size || MODEL_LOGO_POINT_SIZE;
    const padding = 1;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    dataset.data.forEach((point, index) => {
      const element = meta.data[index];
      const image = point?.logoImage;
      if (!element || !image) return;

      const radius = size / 2;
      ctx.beginPath();
      ctx.arc(element.x, element.y, radius - 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(element.x, element.y, radius - padding, 0, Math.PI * 2);
      ctx.clip();

      const maxSize = size - padding * 2;
      const scale = Math.min(maxSize / image.naturalWidth, maxSize / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      ctx.drawImage(image, element.x - width / 2, element.y - height / 2, width, height);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(element.x, element.y, radius - 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(111, 108, 101, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    ctx.restore();
  },
};

// Chart.js 自定义插件：在散点旁直接标注模型名。
// 防重叠：散点本身（logo 圆）与其他已放置标签都算障碍物；
// 依次尝试 右→左→上→下 与四个斜向，并逐级加大偏移，全部冲突才放弃该标签。
// 数据顺序即优先级（排名靠前的模型优先获得标注位）；高亮模式下其余标签降透明度。
const pointLabelsPlugin = {
  id: "pointLabels",
  afterDatasetsDraw(chart, args, opts) {
    if (!opts || !opts.display) return;
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];
    if (!meta || !dataset) return;

    const fontSize = opts.fontSize || 11;
    const padX = 3;
    const boxH = fontSize + 4;
    const highlight = opts.highlight instanceof Set ? opts.highlight : null;
    const placed = [];

    const intersects = (a, b) =>
      a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const inside = (box) =>
      box.x >= chartArea.left &&
      box.x + box.w <= chartArea.right &&
      box.y >= chartArea.top &&
      box.y + box.h <= chartArea.bottom;

    // 散点圆本身也是障碍物，标签不能压在别的模型 logo 上
    const pointBoxes = dataset.data.map((point, index) => {
      const element = meta.data[index];
      if (!element) return null;
      const radius = point?.logoImage ? MODEL_LOGO_POINT_SIZE / 2 + 1 : 6;
      return {
        index,
        box: {
          x: element.x - radius,
          y: element.y - radius,
          w: radius * 2,
          h: radius * 2,
        },
      };
    });

    ctx.save();
    ctx.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    const order = dataset.data.map((_, index) => index);
    if (highlight) {
      // 高亮模型先放，保证它一定拿到标注位
      order.sort((a, b) => {
        const aLit = highlight.has(dataset.data[a]?.label) ? 0 : 1;
        const bLit = highlight.has(dataset.data[b]?.label) ? 0 : 1;
        return aLit - bLit || a - b;
      });
    }

    order.forEach((index) => {
      const point = dataset.data[index];
      const element = meta.data[index];
      if (!element || !point || !point.label) return;

      const boxW = ctx.measureText(point.label).width + padX * 2;
      const base = point.logoImage ? MODEL_LOGO_POINT_SIZE / 2 + 5 : 8;
      const candidates = [];
      // 八个方向 × 三档距离
      [base, base + 12, base + 24].forEach((distance) => {
        const diagonal = distance * 0.72;
        candidates.push(
          { x: element.x + distance, y: element.y - boxH / 2 },
          { x: element.x - distance - boxW, y: element.y - boxH / 2 },
          { x: element.x - boxW / 2, y: element.y - distance - boxH },
          { x: element.x - boxW / 2, y: element.y + distance },
          { x: element.x + diagonal, y: element.y - diagonal - boxH },
          { x: element.x - diagonal - boxW, y: element.y - diagonal - boxH },
          { x: element.x + diagonal, y: element.y + diagonal },
          { x: element.x - diagonal - boxW, y: element.y + diagonal }
        );
      });

      for (const candidate of candidates) {
        const box = { x: candidate.x, y: candidate.y, w: boxW, h: boxH };
        if (!inside(box)) continue;
        if (placed.some((other) => intersects(box, other))) continue;
        if (
          pointBoxes.some(
            (entry) => entry && entry.index !== index && intersects(box, entry.box)
          )
        ) {
          continue;
        }
        const dimmed = highlight && !highlight.has(point.label);
        ctx.globalAlpha = dimmed ? 0.28 : 1;
        // 先描一圈底色，压住网格线与其他标签的边角
        ctx.lineWidth = 3;
        ctx.strokeStyle = opts.haloColor || "rgba(255, 255, 255, 0.85)";
        ctx.strokeText(point.label, candidate.x + padX, candidate.y + boxH / 2);
        ctx.fillStyle = point.isThink ? opts.thinkColor : opts.defaultColor;
        ctx.fillText(point.label, candidate.x + padX, candidate.y + boxH / 2);
        ctx.globalAlpha = 1;
        placed.push(box);
        return;
      }
    });

    ctx.restore();
  },
};

// Chart.js 自定义插件：悬停十字参考线 + 高亮环。
// - 当前 hover 的点：加十字虚线与强调环，便于读出双轴数值；
// - 表格行 hover / 图例 hover 指定的高亮点：加描边环（可多个）。
const hoverGuidePlugin = {
  id: "hoverGuide",
  afterDatasetsDraw(chart, args, opts) {
    if (!opts || opts.display === false) return;
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    const meta = chart.getDatasetMeta(0);
    const dataset = chart.data.datasets[0];
    if (!meta || !dataset) return;

    const drawRing = (element, point, color, lineWidth) => {
      if (!element || !point) return;
      const radius = point.logoImage ? MODEL_LOGO_POINT_SIZE / 2 + 3 : 8;
      ctx.save();
      ctx.beginPath();
      ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = opts.haloColor || "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = lineWidth + 2;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      ctx.restore();
    };

    const highlight = opts.highlight instanceof Set ? opts.highlight : null;
    if (highlight && highlight.size) {
      dataset.data.forEach((point, index) => {
        if (!point || !highlight.has(point.label)) return;
        drawRing(meta.data[index], point, opts.highlightColor || "#1f4e79", 2);
      });
    }

    const active = typeof chart.getActiveElements === "function" ? chart.getActiveElements() : [];
    if (!active.length) return;
    const { index } = active[0];
    const element = meta.data[index];
    const point = dataset.data[index];
    if (!element || !point) return;

    ctx.save();
    ctx.strokeStyle = opts.guideColor || "rgba(111, 108, 101, 0.55)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(element.x, chartArea.top);
    ctx.lineTo(element.x, chartArea.bottom);
    ctx.moveTo(chartArea.left, element.y);
    ctx.lineTo(chartArea.right, element.y);
    ctx.stroke();
    ctx.restore();

    drawRing(element, point, opts.activeColor || "#1f4e79", 2);
  },
};

// Chart.js 自定义插件：在每条趋势线的最后一个有效点附近标注模型名。
// 优先放在点的上方；发生碰撞时允许小幅左右移动或放到点下方。
const trendEndLabelsPlugin = {
  id: "trendEndLabels",
  afterDatasetsDraw(chart, args, opts) {
    if (!opts || !opts.display) return;
    const { ctx, chartArea } = chart;
    if (!chartArea) return;

    const fontSize = opts.fontSize || 11;
    const padX = 4;
    const boxH = fontSize + 6;
    const offset = 8;
    const placed = [];
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const intersects = (a, b) =>
      a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const inside = (box) =>
      box.x >= chartArea.left &&
      box.x + box.w <= chartArea.right &&
      box.y >= chartArea.top &&
      box.y + box.h <= chartArea.bottom;

    ctx.save();
    ctx.font = "600 " + fontSize + "px " + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    chart.data.datasets.forEach((dataset, datasetIndex) => {
      let lastIndex = dataset.data.length - 1;
      while (lastIndex >= 0 && dataset.data[lastIndex] === null) lastIndex -= 1;
      if (lastIndex < 0) return;

      const element = chart.getDatasetMeta(datasetIndex).data[lastIndex];
      if (!element || !dataset.label) return;

      const boxW = ctx.measureText(dataset.label).width + padX * 2;
      const centeredX = clamp(element.x - boxW / 2, chartArea.left, chartArea.right - boxW);
      const candidates = [
        { x: centeredX, y: element.y - boxH - offset },
        {
          x: clamp(element.x - boxW - offset, chartArea.left, chartArea.right - boxW),
          y: element.y - boxH - offset,
        },
        {
          x: clamp(element.x + offset, chartArea.left, chartArea.right - boxW),
          y: element.y - boxH - offset,
        },
        { x: centeredX, y: element.y + offset },
      ];

      const position =
        candidates.find((candidate) => {
          const box = { ...candidate, w: boxW, h: boxH };
          return inside(box) && !placed.some((other) => intersects(box, other));
        }) || candidates.find((candidate) => inside({ ...candidate, w: boxW, h: boxH }));
      if (!position) return;

      const box = { ...position, w: boxW, h: boxH };
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = opts.backgroundColor || "#fff";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = dataset.borderColor;
      ctx.fillText(dataset.label, box.x + padX, box.y + boxH / 2);
      placed.push(box);
    });

    ctx.restore();
  },
};

const MOBILE_CARD_LAYOUTS = {
  code: {
    className: "mobile-card--code",
    fieldGroups: [
      ["多轮总分", "极限分数", "修正极限"],
      ["首轮总分", "中位分数", "原始分数"],
      ["测试成本(元)", "成本(元)", "使用成本(元)", "成本"],
      ["平均耗时(秒)", "平均耗时/s"],
      ["发布时间", "报告日期", "测试时间"],
    ],
  },
  code_bench: {
    className: "mobile-card--code",
    fieldGroups: [
      ["总积分", "积分"],
      ["成本(折算API价格)", "成本", "测试成本(元)", "成本(元)", "使用成本(元)"],
      ["token(不算缓存)", "输出token", "token", "Token", "平均Token"],
      ["缓存"],
      ["订阅折算"],
      ["性价比"],
      ["性效比"],
    ],
  },
  logic: {
    className: "mobile-card--logic",
    suppressDetails: true,
    rows: [
      {
        className: "mobile-card-row--hero",
        columns: 3,
        fields: [
          ["极限分数", "百分制", "原始分数"],
          ["中位分数", "原始中位"],
          { candidates: ["中位差距"], tone: "muted" },
        ],
      },
      {
        className: "mobile-card-row--secondary",
        columns: 3,
        fields: [
          ["测试成本(元)", "成本(元)", "使用成本(元)", "成本"],
          ["Token", "平均Token"],
          ["价格(元/百万)"],
        ],
      },
      {
        className: "mobile-card-row--tertiary",
        columns: 2,
        fields: [
          ["平均耗时(秒)", "平均耗时/s"],
          ["发布时间", "报告日期", "测试时间"],
        ],
      },
    ],
  },
  vision: {
    className: "mobile-card--vision",
    suppressDetails: true,
    rows: [
      {
        className: "mobile-card-row--hero",
        columns: 3,
        fields: [
          ["极限分数", "原始分数"],
          ["中位分数", "原始中位"],
          { candidates: ["中位差距"], tone: "muted" },
        ],
      },
      {
        className: "mobile-card-row--secondary",
        columns: 3,
        fields: [
          ["成本", "成本(元)", "测试成本(元)"],
          ["平均Token", "Token"],
          ["价格(元/百万)"],
        ],
      },
      {
        className: "mobile-card-row--tertiary",
        columns: 2,
        fields: [
          ["平均耗时/s", "平均耗时(秒)"],
          ["发布时间", "报告日期", "测试时间"],
        ],
      },
    ],
  },
default: {
    className: "mobile-card--default",
    fieldGroups: [
      ["极限分数", "多轮总分", "原始分数"],
      ["测试成本(元)", "成本(元)", "使用成本(元)", "成本"],
      ["平均耗时(秒)", "平均耗时/s"],
      ["发布时间", "报告日期", "测试时间"],
    ],
  },
};

const state = {
  locale: getCurrentLocale(),
  collator: createCollator(getCurrentLocale()),
  manifest: [],
  notes: [],
  categoryOptions: [],
  currentCategory: null,
  currentDatasetKey: null,
  currentDatasetDirectory: null,
  headers: [],
  rows: [],
  filteredRows: [],
  searchQuery: "",
  inferenceFilter: DEFAULT_INFERENCE_FILTER,
  hasThinkColumn: false,
  countryFilter: DEFAULT_COUNTRY_FILTER,
  hasModelColumn: false,
  scoreScale: DEFAULT_SCORE_SCALE,
  // 性价比指数的成本口径：api = 折算 API 价（默认），sub = 订阅折算
  costBasis: DEFAULT_COST_BASE,
  // 当前非矩阵数据集的满分（datasets.json 的 fullScore），无则为 null
  activeFullScore: null,
  sort: { columnIndex: null, direction: null },
  themeMode: readStoredThemeMode(),
  view: "board",
  // 象限图高亮集合（表格行 hover / 图例 hover / 点击定位共用）
  chartHighlight: null,
  // 最近一次矩阵渲染的上下文，供「点击分数查看明细」与对比/分享卡片复用
  matrixContext: null,
  modelLogos: {
    matchers: [],
    images: new Map(),
  },
  trends: {
    category: null,
    mode: "rank",
    months: [],
    models: [],
    selected: new Set(),
    loadedCategory: null,
    loading: false,
  },
};

const csvCache = new Map();

const elements = {
  categoryNav: document.getElementById("viewTabsCategories"),
  datasetSelect: document.getElementById("datasetSelect"),
  inferenceFilter: document.getElementById("inferenceFilter"),
  inferenceControl: document.getElementById("inferenceControl"),
  countryFilter: document.getElementById("countryFilter"),
  searchInput: document.getElementById("searchInput"),
  scoreScaleControl: document.getElementById("scoreScaleControl"),
  scoreScaleSelect: document.getElementById("scoreScaleSelect"),
  scoreScaleLabel: document.getElementById("scoreScaleLabel"),
  costBasisControl: document.getElementById("costBasisControl"),
  costBasisSelect: document.getElementById("costBasisSelect"),
  costBasisLabel: document.getElementById("costBasisLabel"),
  tableStickyScope: document.getElementById("tableStickyScope"),
  tableContainer: document.getElementById("tableContainer"),
  tableNote: document.getElementById("tableNote"),
  tableDisclaimer: document.getElementById("tableDisclaimer"),
  datasetMeta: document.getElementById("datasetMeta"),
  datasetLabel: document.getElementById("datasetLabel"),
  inferenceLabel: document.getElementById("inferenceLabel"),
  countryLabel: document.getElementById("countryLabel"),
  searchLabel: document.getElementById("searchLabel"),
  pageTitle: document.getElementById("pageTitle"),
  pageSubtitle: document.getElementById("pageSubtitle"),
  themeToggle: document.getElementById("themeToggle"),
  languageToggle: document.getElementById("languageToggle"),
  footerNote: document.getElementById("footerNote"),
  siteNotes: document.getElementById("siteNotes"),
  chartSection: document.getElementById("chartSection"),
  chartCanvas: document.getElementById("benchmarkChart"),
  chartCaption: document.getElementById("chartCaption"),
  chartLegend: document.getElementById("chartLegend"),
  yAxisSelect: document.getElementById("yAxisSelect"),
  yAxisLabel: document.getElementById("yAxisLabel"),
  viewTabs: document.getElementById("viewTabs"),
  viewTabBoard: document.getElementById("viewTabBoard"),
  viewTabTrends: document.getElementById("viewTabTrends"),
  navBench: document.getElementById("navBench"),
  navOcr: document.getElementById("navOcr"),
  navArchive: document.getElementById("navArchive"),
  boardView: document.getElementById("boardView"),
  trendsSection: document.getElementById("trendsSection"),
  trendsCategorySelect: document.getElementById("trendsCategorySelect"),
  trendsCategoryLabel: document.getElementById("trendsCategoryLabel"),
  trendsModeSelect: document.getElementById("trendsModeSelect"),
  trendsModeLabel: document.getElementById("trendsModeLabel"),
  modelPicker: document.getElementById("modelPicker"),
  trendsCanvas: document.getElementById("trendsChart"),
  trendsCaption: document.getElementById("trendsCaption"),
  trendsNote: document.getElementById("trendsNote"),
};

let chartInstance = null;
let trendsChartInstance = null;
let isApplyingHashState = false;

// ---------------- 新增功能模块（明细抽屉 / 模型对比 / 分享卡片） ----------------
// 依赖通过 featureContext 注入，避免与 app.js 内部状态形成循环依赖。
const overlay = createOverlay({ t });
const featureContext = {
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
  openDatasetByKey,
  resolveRank,
  buildShareUrl,
  onChange: () => syncHashFromState(),
  // 性价比 / 性效比：抽屉、对比弹层、分享卡共用同一套计算
  scoreValue,
  computeRowIndexes,
  formatIndexValue,
  buildIndexFields,
  indexColumnsActive,
  indexHeaders: () => [INDEX_PERF_HEADER, INDEX_EFF_HEADER],
  costBasisLabel: () =>
    state.costBasis === "sub"
      ? t("controls.costBasis.option.sub")
      : t("controls.costBasis.option.api"),
};
const compare = createModelCompare(featureContext);
const shareCard = createShareCard(featureContext);
featureContext.compare = compare;
featureContext.shareCard = shareCard;
const scoreDetail = createScoreDetail(featureContext);

initializeLocaleUi();
initializeThemeUi();

init().catch((error) => {
  console.error(error);
  showPlaceholder(t("placeholders.loadingError"));
});

function createCollator(locale) {
  try {
    return new Intl.Collator(locale);
  } catch (error) {
    console.warn("Collator initialization failed, falling back to default locale.", error);
    return new Intl.Collator(FALLBACK_LOCALE);
  }
}

function initializeLocaleUi() {
  updateStaticCopy();
  updateLanguageToggle();

  if (elements.languageToggle) {
    elements.languageToggle.addEventListener("click", () => {
      const nextLocale = getNextLocale();
      setLocale(nextLocale);
    });
  }

  onLocaleChange((locale) => {
    state.locale = locale;
    state.collator = createCollator(locale);
    overlay.closeAll();
    updateStaticCopy();
    renderSiteNotes();
    renderCategoryNav({ preserveSelection: true });
    if (state.currentCategory) {
      refreshDatasetOptions();
    }
    applyFiltersAndRender();
    compare.refresh();
    updateLanguageToggle();
    updateMeta();
    if (state.view === "trends") {
      renderTrends();
    }
  });
}

function initializeThemeUi() {
  applyThemeMode(state.themeMode, { persist: false });
  updateThemeToggle();

  if (elements.themeToggle) {
    elements.themeToggle.addEventListener("click", () => {
      const nextMode = getNextThemeMode(state.themeMode);
      applyThemeMode(nextMode);
      updateThemeToggle();
      renderChart();
      renderTrendsChart();
    });
  }

  const handleSystemThemeChange = () => {
    if (state.themeMode !== "system") return;
    renderChart();
    renderTrendsChart();
  };

  if (prefersDarkQuery && typeof prefersDarkQuery.addEventListener === "function") {
    prefersDarkQuery.addEventListener("change", handleSystemThemeChange);
  } else if (prefersDarkQuery && typeof prefersDarkQuery.addListener === "function") {
    prefersDarkQuery.addListener(handleSystemThemeChange);
  }
}

function updateStaticCopy() {
  const documentTitle = t("app.documentTitle");
  const metaDescription = t("app.metaDescription");
  const socialDescription = t("app.socialDescription");

  document.title = documentTitle;
  updateMetaContent('meta[name="description"]', metaDescription);
  updateMetaContent('meta[property="og:title"]', documentTitle);
  updateMetaContent('meta[property="og:description"]', socialDescription);
  updateMetaContent('meta[property="og:locale"]', state.locale.replace("-", "_"));
  updateMetaContent('meta[name="twitter:title"]', documentTitle);
  updateMetaContent('meta[name="twitter:description"]', socialDescription);
  if (elements.pageTitle) {
    elements.pageTitle.textContent = t("app.title");
  }
  if (elements.pageSubtitle) {
    elements.pageSubtitle.innerHTML = t("header.subtitle");
  }

  if (elements.categoryNav) {
    elements.categoryNav.setAttribute("aria-label", t("controls.category.aria"));
  }
  if (elements.datasetLabel) {
    elements.datasetLabel.textContent = t("controls.dataset.label");
  }
  if (elements.inferenceLabel) {
    elements.inferenceLabel.textContent = t("controls.inference.label");
  }
  if (elements.countryLabel) {
    elements.countryLabel.textContent = t("controls.country.label");
  }
  if (elements.searchLabel) {
    elements.searchLabel.textContent = t("controls.search.label");
  }
  if (elements.datasetSelect) {
    elements.datasetSelect.setAttribute("aria-label", t("controls.dataset.aria"));
  }
  if (elements.inferenceFilter) {
    elements.inferenceFilter.setAttribute("aria-label", t("controls.inference.aria"));
    setSelectOptions(
      elements.inferenceFilter,
      [
        { value: "all", label: t("controls.inference.option.all") },
        { value: "think", label: t("controls.inference.option.think") },
        { value: "non-think", label: t("controls.inference.option.nonThink") },
      ],
      state.inferenceFilter
    );
  }
  if (elements.countryFilter) {
    elements.countryFilter.setAttribute("aria-label", t("controls.country.aria"));
    setSelectOptions(
      elements.countryFilter,
      [
        { value: "all", label: t("controls.country.option.all") },
        { value: "china", label: t("controls.country.option.china") },
        { value: "usa", label: t("controls.country.option.usa") },
        { value: "other", label: t("controls.country.option.other") },
      ],
      state.countryFilter
    );
  }
  if (elements.scoreScaleLabel) {
    elements.scoreScaleLabel.textContent = t("controls.scoreScale.label");
  }
  if (elements.scoreScaleSelect) {
    elements.scoreScaleSelect.setAttribute("aria-label", t("controls.scoreScale.aria"));
    setSelectOptions(
      elements.scoreScaleSelect,
      [
        { value: "percent", label: t("table.header.percentScale") },
        { value: "raw", label: t("controls.scoreScale.option.raw") },
      ],
      state.scoreScale
    );
  }
  if (elements.costBasisLabel) {
    elements.costBasisLabel.textContent = t("controls.costBasis.label");
  }
  if (elements.costBasisSelect) {
    elements.costBasisSelect.setAttribute("aria-label", t("controls.costBasis.aria"));
    setSelectOptions(
      elements.costBasisSelect,
      [
        { value: "api", label: t("controls.costBasis.option.api") },
        { value: "sub", label: t("controls.costBasis.option.sub") },
      ],
      state.costBasis
    );
  }
  if (elements.searchInput) {
    elements.searchInput.setAttribute("aria-label", t("controls.search.aria"));
    elements.searchInput.placeholder = t("controls.search.placeholder");
  }
  if (elements.yAxisLabel) {
    updateMetricAxisLabel();
  }
  updateChartMetricOptions();
  if (elements.footerNote) {
    elements.footerNote.textContent = t("footer.note");
  }
  if (elements.viewTabs) {
    elements.viewTabs.setAttribute("aria-label", t("view.tabs.aria"));
  }
  if (elements.viewTabBoard) {
    const boardLabel = t("view.board");
    elements.viewTabBoard.setAttribute("aria-label", boardLabel);
    elements.viewTabBoard.title = boardLabel;
  }
  if (elements.viewTabTrends) {
    elements.viewTabTrends.textContent = t("view.trends");
  }
  if (elements.navBench) {
    elements.navBench.textContent = t("nav.bench");
  }
  if (elements.navOcr) {
    elements.navOcr.textContent = t("nav.ocr");
  }
  if (elements.navArchive) {
    elements.navArchive.textContent = t("nav.archive");
  }
  if (elements.trendsCategoryLabel) {
    elements.trendsCategoryLabel.textContent = t("trends.category.label");
  }
  if (elements.trendsCategorySelect) {
    elements.trendsCategorySelect.setAttribute("aria-label", t("trends.category.aria"));
  }
  if (elements.trendsModeLabel) {
    elements.trendsModeLabel.textContent = t("trends.mode.label");
  }
  if (elements.trendsModeSelect) {
    elements.trendsModeSelect.setAttribute("aria-label", t("trends.mode.aria"));
    setSelectOptions(
      elements.trendsModeSelect,
      [
        { value: "rank", label: t("trends.mode.rank") },
        { value: "percentile", label: t("trends.mode.percentile") },
      ],
      state.trends.mode
    );
  }
  if (elements.modelPicker) {
    elements.modelPicker.setAttribute("aria-label", t("trends.picker.aria"));
  }
  buildTrendsCategoryOptions();
  updateScoreScaleControl();
  updateThemeToggle();
}

function updateMetricAxisLabel() {
  if (!elements.yAxisLabel) return;
  const swapped =
    state.currentCategory && CATEGORY_CHART_CONFIG[state.currentCategory]?.swapAxes;
  elements.yAxisLabel.textContent = swapped
    ? t("chart.xAxis.label")
    : t("chart.yAxis.label");
}

// 图表指标列解析：配置列名优先，缺失时回退（如 rust v3.3 起统计“输出token”）
function resolveChartColumn(config, type) {
  if (!config) return null;
  const candidates = [config[type], ...(config[`${type}Fallbacks`] || [])].filter(Boolean);
  const headers = Array.isArray(state.headers) ? state.headers : [];
  return candidates.find((column) => headers.includes(column)) || null;
}

// 纵轴（交换坐标时为横轴）可选指标：按当前类别配置与数据集实际列动态生成，
// 例如 code_bench 子项榜单有成本与 token、没有耗时列。
function updateChartMetricOptions() {
  if (!elements.yAxisSelect) return;
  const config = state.currentCategory ? CATEGORY_CHART_CONFIG[state.currentCategory] : null;
  const ariaKey = config?.swapAxes ? "chart.xAxis.aria" : "chart.yAxis.aria";
  const candidates = [
    { value: "cost", label: t("chart.yAxis.option.cost"), column: resolveChartColumn(config, "cost") },
    { value: "time", label: t("chart.yAxis.option.time"), column: resolveChartColumn(config, "time") },
    { value: "token", label: t("chart.yAxis.option.token"), column: resolveChartColumn(config, "token") },
  ].filter((item) => item.column);

  if (!candidates.length && config?.cost) {
    // 数据集尚未加载或缺少成本列时，至少保留一个可选项，避免下拉为空
    candidates.push({ value: "cost", label: t("chart.yAxis.option.cost") });
  }

  const currentValue = elements.yAxisSelect.value;
  const values = candidates.map((item) => item.value);
  const nextValue = values.includes(currentValue) ? currentValue : values[0] || "cost";
  elements.yAxisSelect.setAttribute("aria-label", t(ariaKey));
  setSelectOptions(
    elements.yAxisSelect,
    candidates.map(({ value, label }) => ({ value, label })),
    nextValue
  );
}

// 成本列常写作 “3.24-6.48元”（订阅价/API 价区间），象限图取下界做近似
function parseCostValue(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const range = trimmed.match(/([\d.]+)\s*[-~]\s*[\d.]+/);
  if (range) {
    const lower = Number(range[1]);
    return Number.isFinite(lower) ? lower : null;
  }
  return parseSortableNumber(trimmed);
}

// token 列写作 “394k / 12563k” 之类，需按 K/M 后缀还原真实数量级
function parseTokenValue(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^([\d.]+)\s*([kKmM])?/);
  if (!match) return parseSortableNumber(trimmed);
  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;
  const unit = (match[2] || "").toLowerCase();
  const factor = unit === "k" ? 1000 : unit === "m" ? 1000000 : 1;
  return base * factor;
}

function parseChartMetricValue(value, metricType) {
  if (metricType === "token") return parseTokenValue(value);
  if (metricType === "cost") return parseCostValue(value);
  return parseSortableNumber(value);
}

// Token 轴刻度：按 K/M 缩写，避免 10 万级刻度挤在一起
function formatTokenTick(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  if (Math.abs(number) >= 1000000) {
    const millions = number / 1000000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  const thousands = number / 1000;
  return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`;
}

// 坐标轴 / 中位数标注的通用数值格式：最多保留 2 位小数并去掉多余的 0
function formatAxisNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  return String(Math.round(number * 100) / 100);
}

function updateLanguageToggle() {
  if (!elements.languageToggle) return;
  const nextLocale = getNextLocale();
  const label = t("language.switcher.toggle", { target: getLocaleLabel(nextLocale) });
  elements.languageToggle.textContent = label;
  elements.languageToggle.setAttribute("aria-label", t("language.switcher.aria"));
}

function getNextLocale() {
  const currentIndex = SUPPORTED_LOCALES.indexOf(state.locale);
  if (currentIndex === -1) {
    return FALLBACK_LOCALE;
  }
  const nextIndex = (currentIndex + 1) % SUPPORTED_LOCALES.length;
  return SUPPORTED_LOCALES[nextIndex];
}

function readStoredThemeMode() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return normalizeThemeMode(stored);
  } catch (error) {
    console.warn("Unable to read stored theme:", error);
    return "system";
  }
}

function updateMetaContent(selector, content) {
  const element = document.head.querySelector(selector);
  if (element) {
    element.setAttribute("content", content);
  }
}

function normalizeThemeMode(mode) {
  return THEME_MODES.includes(mode) ? mode : "system";
}

function getNextThemeMode(currentMode) {
  const normalized = normalizeThemeMode(currentMode);
  const currentIndex = THEME_MODES.indexOf(normalized);
  const nextIndex = (currentIndex + 1) % THEME_MODES.length;
  return THEME_MODES[nextIndex];
}

function applyThemeMode(mode, { persist = true } = {}) {
  const normalized = normalizeThemeMode(mode);
  state.themeMode = normalized;

  if (normalized === "system") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", normalized);
  }

  if (!persist) return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch (error) {
    console.warn("Unable to store theme mode:", error);
  }
}

function updateThemeToggle() {
  if (!elements.themeToggle) return;
  const modeLabel = t(`theme.mode.${state.themeMode}`);
  elements.themeToggle.textContent = t("theme.switcher.toggle", { mode: modeLabel });
  elements.themeToggle.setAttribute("aria-label", t("theme.switcher.aria"));
}

function setSelectOptions(select, options, selectedValue) {
  if (!select) return;
  const previousValue = typeof selectedValue === "string" ? selectedValue : select.value;
  select.innerHTML = options
    .map(({ value, label }) => `<option value="${value}">${label}</option>`)
    .join("");
  if (previousValue && options.some((option) => option.value === previousValue)) {
    select.value = previousValue;
  }
}

function normalizeInferenceFilter(value) {
  return VALID_INFERENCE_FILTERS.has(value) ? value : DEFAULT_INFERENCE_FILTER;
}

function normalizeCountryFilter(value) {
  return VALID_COUNTRY_FILTERS.has(value) ? value : DEFAULT_COUNTRY_FILTER;
}

// percent=1 → 百分制；percent=0 → 原始分；缺省 → 默认（百分制）
function parseScoreScaleParam(value) {
  if (value === "0") return "raw";
  if (value === "1") return "percent";
  return DEFAULT_SCORE_SCALE;
}

// basis=sub → 性价比按订阅折算；缺省 → 折算 API 价
function parseCostBasisParam(value) {
  return VALID_COST_BASES.has(value) ? value : DEFAULT_COST_BASE;
}

function parseHashState(rawHash = window.location.hash) {
  const hash = String(rawHash || "").replace(/^#/, "");
  const params = new URLSearchParams(hash);

  return {
    hasParams: hash.length > 0,
    view: (params.get("view") || "").trim(),
    trendsCategory: (params.get("trendcat") || "").trim(),
    category: (params.get("category") || "").trim(),
    datasetKey: (params.get("dataset") || "").trim(),
    inferenceFilter: normalizeInferenceFilter((params.get("inference") || "").trim()),
    countryFilter: normalizeCountryFilter((params.get("country") || "").trim()),
    searchQuery: (params.get("search") || "").trim(),
    scoreScale: parseScoreScaleParam(params.get("percent")),
    costBasis: parseCostBasisParam(params.get("basis")),
    // 对比选择：模型名用 ; 分隔（模型名本身不含分号）
    compare: (params.get("compare") || "")
      .split(";")
      .map((name) => name.trim())
      .filter(Boolean),
  };
}

function resolveCategoryFromHash(category, datasetKey) {
  if (datasetKey) {
    const dataset = state.manifest.find((entry) => buildDatasetKey(entry) === datasetKey);
    if (dataset && !HIDDEN_CATEGORIES.has(dataset.category)) return dataset.category;
  }

  if (!category || HIDDEN_CATEGORIES.has(category)) return null;
  const exists = state.manifest.some((entry) => entry.category === category);
  return exists ? category : null;
}

function isDatasetInCategory(datasetKey, category) {
  if (!datasetKey || !category) return false;
  return state.manifest.some(
    (entry) => entry.category === category && buildDatasetKey(entry) === datasetKey
  );
}

function buildHashFromState() {
  const params = new URLSearchParams();
  if (state.view === "trends") {
    params.set("view", "trends");
    if (state.trends.category) {
      params.set("trendcat", state.trends.category);
    }
    return params.toString();
  }
  if (state.currentCategory) {
    params.set("category", state.currentCategory);
  }
  if (state.currentDatasetKey) {
    params.set("dataset", state.currentDatasetKey);
  }
  if (state.inferenceFilter && state.inferenceFilter !== DEFAULT_INFERENCE_FILTER) {
    params.set("inference", state.inferenceFilter);
  }
  if (state.countryFilter && state.countryFilter !== DEFAULT_COUNTRY_FILTER) {
    params.set("country", state.countryFilter);
  }
  if (state.searchQuery) {
    params.set("search", state.searchQuery);
  }
  if (state.scoreScale === "raw" && scoreScaleApplicable()) {
    params.set("percent", "0");
  }
  if (state.costBasis === "sub" && indexColumnsActive()) {
    params.set("basis", "sub");
  }
  const compared = compare.list();
  if (compared.length) {
    params.set("compare", compared.join(";"));
  }
  return params.toString();
}

function syncHashFromState() {
  if (isApplyingHashState) return;

  const nextHash = buildHashFromState();
  const currentHash = window.location.hash.replace(/^#/, "");
  if (nextHash === currentHash) return;

  const basePath = `${window.location.pathname}${window.location.search}`;
  const nextUrl = nextHash ? `${basePath}#${nextHash}` : basePath;
  window.history.replaceState(null, "", nextUrl);
}

async function applyStateFromHash(rawHash = window.location.hash) {
  if (!state.manifest.length) return false;

  const hashState = parseHashState(rawHash);
  if (!hashState.hasParams) {
    compare.setFromList([]);
    if (state.view !== "board") {
      setView("board", { sync: false });
    }
    return false;
  }

  if (hashState.view === "trends") {
    const trendCategory = hashState.trendsCategory;
    if (
      trendCategory &&
      TRENDS_SUPPORTED.has(trendCategory) &&
      state.manifest.some((entry) => entry.category === trendCategory)
    ) {
      if (state.trends.category !== trendCategory) {
        state.trends.category = trendCategory;
        state.trends.loadedCategory = null;
      }
    }
    setView("trends", { sync: false });
    return true;
  }

  const targetCategory = resolveCategoryFromHash(hashState.category, hashState.datasetKey);
  if (!targetCategory) return false;

  const targetDatasetKey = isDatasetInCategory(hashState.datasetKey, targetCategory)
    ? hashState.datasetKey
    : null;

  isApplyingHashState = true;
  try {
    if (state.currentCategory !== targetCategory) {
      setActiveCategory(targetCategory);
      await handleCategoryChange(targetCategory, { preferredDatasetKey: targetDatasetKey });
    } else if (!state.currentDatasetKey) {
      await handleCategoryChange(targetCategory, { preferredDatasetKey: targetDatasetKey });
    } else if (targetDatasetKey && targetDatasetKey !== state.currentDatasetKey) {
      if (elements.datasetSelect.value !== targetDatasetKey) {
        elements.datasetSelect.value = targetDatasetKey;
      }
      await loadDatasetByKey(targetDatasetKey);
    }

    const nextInference = state.hasThinkColumn
      ? normalizeInferenceFilter(hashState.inferenceFilter)
      : DEFAULT_INFERENCE_FILTER;
    state.inferenceFilter = nextInference;
    elements.inferenceFilter.value = nextInference;

    const nextCountry = state.hasModelColumn
      ? normalizeCountryFilter(hashState.countryFilter)
      : DEFAULT_COUNTRY_FILTER;
    state.countryFilter = nextCountry;
    elements.countryFilter.value = nextCountry;

    const nextSearch = hashState.searchQuery;
    state.searchQuery = nextSearch;
    elements.searchInput.value = nextSearch;

    state.scoreScale = hashState.scoreScale;
    if (elements.scoreScaleSelect) {
      elements.scoreScaleSelect.value = hashState.scoreScale;
    }

    state.costBasis = hashState.costBasis;
    // 深链里的口径要在载入后重算，否则首屏仍按默认 API 价计算
    refreshIndexCells();
    updateCostBasisControl();

    compare.setFromList(hashState.compare);
    applyFiltersAndRender();
  } finally {
    isApplyingHashState = false;
  }

  if (state.view !== "board") {
    setView("board", { sync: false });
  }
  syncHashFromState();
  return true;
}

async function init() {
  showPlaceholder(t("placeholders.loadingData"));
  const [manifest] = await Promise.all([
    fetchManifest(),
    loadModelLogoAssets(),
    loadSiteNotes(),
  ]);
  if (!manifest.length) {
    showPlaceholder(t("placeholders.noDatasets"));
    return;
  }

  state.manifest = manifest;
  renderCategoryNav();
  buildTrendsCategoryOptions();
  bindEventHandlers();

  const appliedFromHash = await applyStateFromHash(window.location.hash);
  if (!appliedFromHash) {
    const firstCategory = state.categoryOptions[0] || null;
    if (firstCategory) {
      await handleCategoryChange(firstCategory);
    }
  }
  syncHashFromState();
}

async function fetchManifest() {
  const response = await fetch("data/datasets.json", { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(t("errors.manifestLoad", { status: response.status }, `Unable to load manifest: ${response.status}`));
  }
  const payload = await response.json();
  return Array.isArray(payload.datasets) ? payload.datasets : [];
}

async function loadModelLogoAssets() {
  try {
    const response = await fetch(MODEL_LOGO_MAP_PATH, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Unable to load model logo map: ${response.status}`);
    }

    const payload = await response.json();
    const prefixToLogo = payload?.prefixToLogo || {};
    const prefixAliases = payload?.prefixAliases || {};
    const matchers = [];

    Object.entries(prefixAliases).forEach(([prefix, aliases]) => {
      const logoPath = prefixToLogo[prefix];
      if (!logoPath || !Array.isArray(aliases)) return;
      aliases.forEach((alias) => {
        const normalizedAlias = String(alias || "").trim().toLowerCase();
        if (!normalizedAlias) return;
        matchers.push({ alias: normalizedAlias, logoPath });
      });
    });

    // Longer aliases win, e.g. "OpenAI o" is checked before shorter families.
    matchers.sort((a, b) => b.alias.length - a.alias.length);
    state.modelLogos.matchers = matchers;

    const logoPaths = [...new Set(matchers.map((matcher) => matcher.logoPath))];
    const loaded = await Promise.all(
      logoPaths.map(async (logoPath) => [logoPath, await loadLogoImage(logoPath)])
    );
    loaded.forEach(([logoPath, image]) => {
      if (image) {
        state.modelLogos.images.set(logoPath, image);
      }
    });
  } catch (error) {
    // Logo is progressive enhancement: the chart remains usable with circles.
    console.warn("Unable to initialize model logos; using circle markers.", error);
    state.modelLogos.matchers = [];
    state.modelLogos.images.clear();
  }
}

function loadLogoImage(path) {
  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => {
      console.warn(`Unable to load model logo: ${path}`);
      resolve(null);
    };
    image.src = path;
  });
}

function getModelLogoImage(modelName) {
  const normalizedName = String(modelName || "").trim().toLowerCase();
  if (!normalizedName) return null;
  const matcher = state.modelLogos.matchers.find(({ alias }) =>
    normalizedName.startsWith(alias)
  );
  return matcher ? state.modelLogos.images.get(matcher.logoPath) || null : null;
}

// 固定尺寸的 logo 槽位：命中 logo 时放入图片，未命中时留空占位，
// 使同一列中所有模型名左边缘对齐（加载中/缺失都不跳动）。
function createModelLogoSlot(logo) {
  const slot = document.createElement("span");
  slot.className = "model-logo-slot";
  if (logo) {
    const img = logo.cloneNode(false);
    img.className = "model-logo";
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.setAttribute("decoding", "async");
    slot.appendChild(img);
  }
  return slot;
}

// ---------------------------------------------------------------- 站点底部说明
// 数据来自 docs/data/notes.json（由 scripts/sync_md.py 从 md 的「分析/声明/致谢」小节生成）

async function loadSiteNotes() {
  if (!elements.siteNotes) return;
  try {
    const response = await fetch(NOTES_PATH, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Unable to load notes: ${response.status}`);
    }
    const payload = await response.json();
    state.notes = Array.isArray(payload?.groups) ? payload.groups : [];
  } catch (error) {
    // 说明部分是渐进增强，加载失败不影响榜单
    console.warn("Unable to load site notes.", error);
    state.notes = [];
  }
  renderSiteNotes();
}

function renderSiteNotes() {
  const container = elements.siteNotes;
  if (!container) return;

  const groups = state.notes.filter(
    (group) => Array.isArray(group?.sections) && group.sections.length
  );
  if (!groups.length) {
    container.hidden = true;
    container.textContent = "";
    return;
  }

  container.textContent = "";

  const heading = document.createElement("h2");
  heading.className = "site-notes-title";
  heading.textContent = t("notes.heading");
  container.appendChild(heading);

  const intro = document.createElement("p");
  intro.className = "site-notes-intro";
  intro.textContent = t("notes.intro");
  container.appendChild(intro);

  groups.forEach((group) => {
    const card = document.createElement("article");
    card.className = "notes-group";

    const head = document.createElement("header");
    head.className = "notes-group-head";
    const title = document.createElement("h3");
    title.textContent = group.label || "";
    head.appendChild(title);
    if (group.path) {
      const source = document.createElement("p");
      source.className = "notes-group-source";
      source.textContent = t("notes.source", { path: group.path });
      head.appendChild(source);
    }
    card.appendChild(head);

    const body = document.createElement("div");
    body.className = "notes-group-body";
    group.sections.forEach((section) => {
      const block = document.createElement("section");
      block.className = "notes-block";

      const label = document.createElement("h4");
      label.textContent = section.id
        ? t(`notes.section.${section.id}`, undefined, section.title)
        : section.title || "";
      block.appendChild(label);

      const content = document.createElement("div");
      content.className = "notes-content";
      // 内容由 sync_md.py 从仓库内 md 生成，为受信任的静态 HTML
      content.innerHTML = section.html || "";
      block.appendChild(content);

      body.appendChild(block);
    });
    card.appendChild(body);

    container.appendChild(card);
  });

  container.hidden = false;
}

function renderCategoryNav({ preserveSelection = false } = {}) {
  const container = elements.categoryNav;
  if (!container) return;
  container.innerHTML = "";

  const seen = new Set();
  const categories = state.manifest
    .map((entry) => entry.category)
    .filter((category) => {
      if (HIDDEN_CATEGORIES.has(category)) {
        return false;
      }
      if (seen.has(category)) {
        return false;
      }
      seen.add(category);
      return true;
    });

  categories.sort((a, b) => {
    const indexA = CATEGORY_ORDER.indexOf(a);
    const indexB = CATEGORY_ORDER.indexOf(b);
    if (indexA === -1 && indexB === -1) {
      return state.collator.compare(getCategoryLabel(a), getCategoryLabel(b));
    }
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  state.categoryOptions = categories;

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-item";
    button.dataset.category = category;
    button.textContent = getCategoryLabel(category);
    button.setAttribute("aria-pressed", "false");
    container.appendChild(button);
  });

  const previous = preserveSelection ? state.currentCategory : null;
  state.currentCategory =
    previous && categories.includes(previous) ? previous : categories[0] || null;
  setActiveCategory(state.currentCategory);
}

function setActiveCategory(category) {
  const container = elements.categoryNav;
  if (!container) return;
  container.querySelectorAll(".category-item").forEach((button) => {
    const active = button.dataset.category === category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function getCategoryLabel(category) {
  return t(`category.${category}`, undefined, category);
}

function getHeaderLabel(header) {
  const key = HEADER_TRANSLATIONS[header];
  let label;
  if (!key) {
    label = header;
  } else {
    label = t(key);
  }
  // 百分制模式下“积分”列表头加标注，提示当前展示的是折算值
  if (
    header === SCORE_HEADER_NAME &&
    state.scoreScale === "percent" &&
    Number(state.activeFullScore) > 0
  ) {
    label += t("table.header.percentSuffix");
  }
  return label;
}

// 「模型模式」筛选仅在存在 think 列的数据集可用；不可用时整块隐藏，
// 避免灰掉的禁用下拉继续占据控件区（矩阵视图恒无可用项）
function setInferenceControlVisible(visible) {
  if (elements.inferenceControl) {
    elements.inferenceControl.hidden = !visible;
  }
}

// 名次标记：按当前展示顺序编号，前三名加重；用于矩阵与明细表的模型列
function createRankBadge(rank) {
  const span = document.createElement("span");
  span.className = "model-rank";
  if (rank <= 3) {
    span.classList.add("is-top");
  }
  span.textContent = String(rank);
  return span;
}

// 当前数据集是否支持百分制折算：
// - 子项榜单：datasets.json 中声明了 fullScore（如 code_bench 各子项）
// - 总榜矩阵：子项列（code_detail）均带 fullScore
// OCR 等已按 0-100 计分的数据集不带 fullScore，不提供该切换
function scoreScaleApplicable() {
  const dataset = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  if (!dataset) return false;
  if (dataset.type === "matrix") {
    return getDatasetsForCategory("code_detail").some(
      (entry) => Number(entry.fullScore) > 0
    );
  }
  return Number(dataset.fullScore) > 0;
}

// 同步“分数显示”控件的可见/可用状态（随数据集切换，不适用时隐藏）
function updateScoreScaleControl() {
  const applicable = scoreScaleApplicable();
  if (elements.scoreScaleSelect) {
    elements.scoreScaleSelect.disabled = !applicable;
  }
  if (elements.scoreScaleControl) {
    elements.scoreScaleControl.hidden = !applicable;
  }
}

// 成本口径下拉只在现行子项（含性价比指数列）时出现
function updateCostBasisControl() {
  const applicable = indexColumnsActive() && state.headers.includes(INDEX_PERF_HEADER);
  if (elements.costBasisSelect) {
    elements.costBasisSelect.disabled = !applicable;
    elements.costBasisSelect.value = state.costBasis;
  }
  if (elements.costBasisControl) {
    elements.costBasisControl.hidden = !applicable;
  }
}

function bindEventHandlers() {
  if (elements.categoryNav) {
    elements.categoryNav.addEventListener("click", async (event) => {
      const button = event.target.closest(".category-item");
      if (!button) return;
      const category = button.dataset.category;
      if (!category) return;
      // 仅当已在榜单视图且点击的是当前类别时才忽略；趋势视图下点击
      // 当前类别也应切回榜单视图
      if (state.view === "board" && category === state.currentCategory) return;
      if (state.view !== "board") {
        setView("board", { sync: false });
      }
      setActiveCategory(category);
      await handleCategoryChange(category);
      syncHashFromState();
    });
  }

  elements.datasetSelect.addEventListener("change", async (event) => {
    const key = event.target.value;
    if (!key) return;
    await loadDatasetByKey(key);
    syncHashFromState();
  });

  elements.inferenceFilter.addEventListener("change", (event) => {
    state.inferenceFilter = event.target.value;
    applyFiltersAndRender();
    syncHashFromState();
  });

  elements.countryFilter.addEventListener("change", (event) => {
    state.countryFilter = normalizeCountryFilter(event.target.value);
    applyFiltersAndRender();
    syncHashFromState();
  });

  elements.searchInput.addEventListener("input", (event) => {
    state.searchQuery = (event.target.value || "").trim();
    applyFiltersAndRender();
    syncHashFromState();
  });

  elements.scoreScaleSelect.addEventListener("change", (event) => {
    state.scoreScale = VALID_SCORE_SCALES.has(event.target.value)
      ? event.target.value
      : DEFAULT_SCORE_SCALE;
    applyFiltersAndRender();
    syncHashFromState();
  });

  if (elements.costBasisSelect) {
    elements.costBasisSelect.addEventListener("change", (event) => {
      const next = VALID_COST_BASES.has(event.target.value)
        ? event.target.value
        : DEFAULT_COST_BASE;
      if (next === state.costBasis) return;
      state.costBasis = next;
      // 只改性价比的分母：两个价格列始终照原样展示
      refreshIndexCells();
      applyFiltersAndRender();
      syncHashFromState();
    });
  }

  if (elements.yAxisSelect) {
    elements.yAxisSelect.addEventListener("change", () => {
      renderChart();
    });
  }

  // 总榜矩阵：点击分数胶囊打开明细抽屉（事件委托，矩阵重渲染后依然有效）
  if (elements.tableContainer) {
    elements.tableContainer.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-score-cell]");
      if (!trigger) return;
      const model = trigger.dataset.model;
      const colLabel = trigger.dataset.col;
      if (model && colLabel) {
        openScoreDetail(model, colLabel);
      }
    });
  }

  if (elements.datasetMeta) {
    elements.datasetMeta.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-share-board]");
      if (trigger) shareCard.openBoard();
    });
  }

  if (elements.viewTabBoard) {
    elements.viewTabBoard.addEventListener("click", () => {
      setView("board");
      // 点击「榜单」默认跳转第一个类别
      const firstCategory = state.categoryOptions[0] || null;
      if (firstCategory && firstCategory !== state.currentCategory) {
        setActiveCategory(firstCategory);
        handleCategoryChange(firstCategory);
        syncHashFromState();
      }
    });
  }
  if (elements.viewTabTrends) {
    elements.viewTabTrends.addEventListener("click", () => setView("trends"));
  }

  if (elements.trendsCategorySelect) {
    elements.trendsCategorySelect.addEventListener("change", (event) => {
      const category = event.target.value;
      if (!TRENDS_SUPPORTED.has(category)) return;
      state.trends.category = category;
      state.trends.loadedCategory = null;
      state.trends.selected = new Set();
      ensureTrendsData().then(renderTrends);
      syncHashFromState();
    });
  }

  if (elements.trendsModeSelect) {
    elements.trendsModeSelect.addEventListener("change", (event) => {
      state.trends.mode = event.target.value === "rank" ? "rank" : "percentile";
      renderTrendsChart();
      updateTrendsCaption();
    });
  }

  window.addEventListener("hashchange", () => {
    applyStateFromHash(window.location.hash)
      .then(async (appliedFromHash) => {
        if (appliedFromHash) return;
        const firstCategory = state.categoryOptions[0] || null;
        if (!firstCategory) return;
        await handleCategoryChange(firstCategory);
        syncHashFromState();
      })
      .catch((error) => {
        console.error(error);
      });
  });

  let wasMobileViewport = isMobileViewport();
  window.addEventListener("resize", () => {
    const isMobile = isMobileViewport();
    if (isMobile === wasMobileViewport) return;
    wasMobileViewport = isMobile;
    const current = state.manifest.find(
      (entry) => buildDatasetKey(entry) === state.currentDatasetKey
    );
    if (current && current.type === "matrix") {
      renderMatrix();
    } else {
      renderTable();
    }
  });
}

async function handleCategoryChange(category, options = {}) {
  const { preferredDatasetKey = null } = options;
  state.currentCategory = category;
  updateMetricAxisLabel();
  updateChartMetricOptions();
  state.currentDatasetKey = null;
  state.currentDatasetDirectory = null;
  elements.datasetSelect.disabled = true;
  elements.searchInput.disabled = true;
  elements.searchInput.value = "";
  state.searchQuery = "";
  state.inferenceFilter = DEFAULT_INFERENCE_FILTER;
  state.hasThinkColumn = false;
  state.countryFilter = DEFAULT_COUNTRY_FILTER;
  state.hasModelColumn = false;
  elements.inferenceFilter.value = DEFAULT_INFERENCE_FILTER;
  elements.inferenceFilter.disabled = true;
  setInferenceControlVisible(false);
  elements.countryFilter.value = DEFAULT_COUNTRY_FILTER;
  elements.countryFilter.disabled = true;
  state.sort = { columnIndex: null, direction: null };
  state.headers = [];
  state.rows = [];
  state.filteredRows = [];
  state.matrixContext = null;
  updateMeta();
  showPlaceholder(t("placeholders.loadingCategory"));

  const datasets = getDatasetsForCategory(category);
  if (!datasets.length) {
    elements.datasetSelect.innerHTML = "";
    showPlaceholder(t("placeholders.emptyCategory"));
    return;
  }

  setSelectOptions(
    elements.datasetSelect,
    datasets.map((dataset) => ({
      value: buildDatasetKey(dataset),
      label: buildDatasetLabel(dataset),
    }))
  );

  elements.datasetSelect.disabled = false;
  let targetKey = elements.datasetSelect.value;
  if (preferredDatasetKey && datasets.some((dataset) => buildDatasetKey(dataset) === preferredDatasetKey)) {
    targetKey = preferredDatasetKey;
    elements.datasetSelect.value = preferredDatasetKey;
  }

  if (targetKey) {
    await loadDatasetByKey(targetKey);
  }
}

function refreshDatasetOptions() {
  if (!elements.datasetSelect || !state.currentCategory) return;
  const datasets = getDatasetsForCategory(state.currentCategory);
  if (!datasets.length) {
    elements.datasetSelect.innerHTML = "";
    elements.datasetSelect.disabled = true;
    return;
  }

  setSelectOptions(
    elements.datasetSelect,
    datasets.map((dataset) => ({
      value: buildDatasetKey(dataset),
      label: buildDatasetLabel(dataset),
    })),
    state.currentDatasetKey
  );
  elements.datasetSelect.disabled = false;
}

// 展示顺序：同一个月内优先用 datasets.json 的 order（缺省回落到 tableIndex），
// order 只影响排序，数据集 key 仍由 tableIndex 构成，旧链接不会失效
function datasetOrderValue(entry) {
  const order = Number(entry.order);
  return Number.isFinite(order) ? order : Number(entry.tableIndex) || 0;
}

function getDatasetsForCategory(category) {
  const datasets = state.manifest.filter((entry) => entry.category === category);
  datasets.sort((a, b) => {
    if (a.reportDate === b.reportDate) {
      const diff = datasetOrderValue(a) - datasetOrderValue(b);
      if (diff !== 0) return diff;
      return (Number(a.tableIndex) || 0) - (Number(b.tableIndex) || 0);
    }
    return a.reportDate > b.reportDate ? -1 : 1;
  });
  return datasets;
}

// 数据集日期部分：归档类别用本地化标签（dataset.reportLabelKey），其余用 reportDate
function getDatasetDateLabel(dataset) {
  if (dataset && dataset.reportLabelKey) {
    return t(dataset.reportLabelKey, undefined, dataset.reportDate);
  }
  return dataset ? dataset.reportDate : "";
}

function buildDatasetLabel(dataset) {
  const parts = [getDatasetDateLabel(dataset)];
  if (dataset.title) {
    parts.push(translateDatasetTitle(dataset.title));
  }
  return parts.join(" · ");
}

function translateDatasetTitle(title) {
  if (!title) {
    return t(DEFAULT_DATASET_TITLE_KEY);
  }
  const key = DATASET_TITLE_KEYS[title];
  if (key) {
    return t(key);
  }
  return title;
}

// 总榜矩阵列名：数据集标题按当前语言显示，高阶子项追加本地化的“（高阶）”标注
function formatMatrixColumnLabel(title, tier) {
  const base = translateDatasetTitle(title);
  return tier === "advanced"
    ? t("table.matrix.advancedLabel", { title: base })
    : base;
}

async function loadDatasetByKey(key) {
  state.currentDatasetKey = key;
  state.searchQuery = "";
  state.sort = { columnIndex: null, direction: null };
  elements.searchInput.value = "";
  state.activeFullScore = null;
  // 换数据集后旧的图表高亮模型名不再对应，重置避免所有标签变灰
  state.chartHighlight = null;

  const dataset = state.manifest.find((entry) => buildDatasetKey(entry) === key);
  if (!dataset) {
    showPlaceholder(t("placeholders.datasetNotFound"));
    updateScoreScaleControl();
    return;
  }

  if (dataset.type === "matrix") {
    state.currentDatasetDirectory = getDatasetDirectoryFromPath(dataset.csv);
    elements.searchInput.disabled = false;
    elements.countryFilter.disabled = false;
    elements.inferenceFilter.disabled = true;
    elements.inferenceFilter.value = DEFAULT_INFERENCE_FILTER;
    setInferenceControlVisible(false);
    await renderMatrix();
    updateScoreScaleControl();
    return;
  }

  state.activeFullScore = Number(dataset.fullScore) || null;
  state.currentDatasetDirectory = getDatasetDirectoryFromPath(dataset.csv);
  state.matrixContext = null;

  showPlaceholder(t("placeholders.loadingTable"));

  const { headers, rows } = await fetchCsvDataset(dataset.csv);
  const thinkIndex = headers.findIndex(
    (header) => header && header.trim().toLowerCase() === "think"
  );
  state.hasThinkColumn = thinkIndex !== -1;

  if (state.hasThinkColumn) {
    elements.inferenceFilter.disabled = false;
    elements.inferenceFilter.value = state.inferenceFilter;
  } else {
    state.inferenceFilter = DEFAULT_INFERENCE_FILTER;
    elements.inferenceFilter.value = DEFAULT_INFERENCE_FILTER;
    elements.inferenceFilter.disabled = true;
  }
  setInferenceControlVisible(state.hasThinkColumn);

  const displayHeaders =
    thinkIndex === -1 ? headers.slice() : headers.filter((_, index) => index !== thinkIndex);
  const modelColumnIndex = findCountryModelColumnIndex(displayHeaders);
  state.hasModelColumn = modelColumnIndex !== -1;

  if (state.hasModelColumn) {
    elements.countryFilter.disabled = false;
    elements.countryFilter.value = state.countryFilter;
  } else {
    state.countryFilter = DEFAULT_COUNTRY_FILTER;
    elements.countryFilter.value = DEFAULT_COUNTRY_FILTER;
    elements.countryFilter.disabled = true;
  }

  state.headers = displayHeaders;
  updateChartMetricOptions();
  state.rows = rows.map((row) => {
    const cells =
      thinkIndex === -1 ? row.slice() : row.filter((_, index) => index !== thinkIndex);
    const thinkValue = thinkIndex === -1 ? null : row[thinkIndex];
    const modelName = modelColumnIndex === -1 ? "" : cells[modelColumnIndex];
    return {
      cells,
      isThink: thinkIndex !== -1 && isThinkRow(thinkValue),
      modelCountry: classifyModelCountry(modelName),
    };
  });

  // 现行子项额外注入「性价比 / 性效比」两个派生列（前端计算，不落 CSV）
  attachIndexColumns();

  // 数据集的默认序为“中位分数”降序（无该列则不排序）
  const medianScoreIndex = displayHeaders.indexOf("中位分数");
  if (medianScoreIndex !== -1) {
    state.sort = { columnIndex: medianScoreIndex, direction: "desc" };
  }

  applyFiltersAndRender();

  elements.searchInput.disabled = false;
  updateMeta(dataset);
  updateScoreScaleControl();
  updateCostBasisControl();
}

// 性价比 / 性效比：只对 code_detail 现行子项的明细表注入两个派生列
// （不写入 CSV：口径调整时不必重跑生成器，也不在数据源里留下历史脏值）
function indexColumnsActive() {
  return state.currentCategory === INDEX_CATEGORY;
}

// 某个数据集（按 key）是否属于现行子项；未给 key 时退回当前类别
function indexDatasetApplicable(datasetKey) {
  if (!datasetKey) return indexColumnsActive();
  const dataset = state.manifest.find((entry) => buildDatasetKey(entry) === datasetKey);
  return Boolean(dataset && dataset.category === INDEX_CATEGORY);
}

function attachIndexColumns() {
  if (!indexColumnsActive() || !state.headers.length) return;
  if (state.headers.includes(INDEX_PERF_HEADER)) {
    refreshIndexCells();
    return;
  }
  const anchors = [INDEX_TOKEN_HEADER, "缓存"]
    .map((header) => state.headers.indexOf(header))
    .filter((index) => index !== -1);
  const insertAt = anchors.length ? Math.max(...anchors) + 1 : state.headers.length;
  state.headers.splice(insertAt, 0, INDEX_PERF_HEADER, INDEX_EFF_HEADER);
  state.rows.forEach((row) => row.cells.splice(insertAt, 0, "—", "—"));
  refreshIndexCells();
}

// 成本口径或数据变化后重算两列（就地改写单元格，排序/筛选/卡片共用同一份数据）
function refreshIndexCells() {
  const perfIndex = state.headers.indexOf(INDEX_PERF_HEADER);
  const effIndex = state.headers.indexOf(INDEX_EFF_HEADER);
  if (perfIndex === -1 || effIndex === -1) return;
  state.rows.forEach((row) => {
    const { perf, eff } = computeRowIndexes(state.headers, row.cells);
    row.cells[perfIndex] = formatIndexValue(perf);
    row.cells[effIndex] = formatIndexValue(eff);
  });
}

// 明细抽屉 / 对比弹层 / 分享卡都直接用原始 CSV 行计算，避免依赖表格单元格
// datasetKey 用于在总榜抽屉里判断“这一列是不是现行子项”（总榜本身不出指数）
function buildIndexFields(headers, row, datasetKey) {
  if (!indexDatasetApplicable(datasetKey)) return [];
  const { perf, eff } = computeRowIndexes(headers, row);
  const fields = [];
  const perfText = formatIndexValue(perf);
  const effText = formatIndexValue(eff);
  if (perfText !== "—") {
    fields.push({ header: INDEX_PERF_HEADER, value: perfText });
  }
  if (effText !== "—") {
    fields.push({ header: INDEX_EFF_HEADER, value: effText });
  }
  return fields;
}

function buildDatasetKey(dataset) {
  return `${dataset.category}|${dataset.reportDate}|${dataset.tableIndex}`;
}

// 跳到指定数据集并按模型名过滤（明细抽屉「在子项榜单中查看」用）
async function openDatasetByKey(datasetKey, { search = "", focusModel = "" } = {}) {
  const dataset = state.manifest.find((entry) => buildDatasetKey(entry) === datasetKey);
  if (!dataset) return;

  if (state.view !== "board") {
    setView("board", { sync: false });
  }
  if (state.currentCategory !== dataset.category) {
    setActiveCategory(dataset.category);
    await handleCategoryChange(dataset.category, { preferredDatasetKey: datasetKey });
  } else if (state.currentDatasetKey !== datasetKey) {
    if (elements.datasetSelect) elements.datasetSelect.value = datasetKey;
    await loadDatasetByKey(datasetKey);
  }

  if (search) {
    state.searchQuery = search;
    if (elements.searchInput) elements.searchInput.value = search;
    applyFiltersAndRender();
  }
  syncHashFromState();

  if (focusModel) {
    // 矩阵渲染是异步的，留一帧再定位
    await new Promise((resolve) => window.setTimeout(resolve, 120));
    focusTableRow(focusModel);
  }
}

// 分享卡片上的名次：优先用当前矩阵的展示顺序，其次用当前表格行序
function resolveRank(model) {
  const context = state.matrixContext;
  if (context && Array.isArray(context.visibleModels)) {
    const index = context.visibleModels.indexOf(model);
    if (index >= 0) {
      return {
        label: t("share.rank.matrix"),
        value: `#${index + 1} / ${context.visibleModels.length}`,
      };
    }
  }
  const first = state.filteredRows[0];
  if (first && Array.isArray(first.cells)) {
    const modelIndex = findModelColumnIndex(
      state.headers,
      state.filteredRows,
      buildHeaderIndexMap(state.headers)
    );
    if (modelIndex >= 0) {
      const index = state.filteredRows.findIndex(
        (row) => String(row.cells[modelIndex] || "").trim() === model
      );
      if (index >= 0) {
        return {
          label: t("share.rank.current"),
          value: `#${index + 1} / ${state.filteredRows.length}`,
        };
      }
    }
  }
  return null;
}

// 分享链接：保留当前类别/数据集，并把对比选择带过去
function buildShareUrl(models = []) {
  const params = new URLSearchParams();
  if (state.currentCategory) params.set("category", state.currentCategory);
  if (state.currentDatasetKey) params.set("dataset", state.currentDatasetKey);
  if (models.length) params.set("compare", models.join(";"));
  if (state.scoreScale === "raw" && scoreScaleApplicable()) params.set("percent", "0");
  if (state.costBasis === "sub" && indexColumnsActive()) params.set("basis", "sub");
  const base = `${window.location.origin}${window.location.pathname}`;
  const hash = params.toString();
  return hash ? `${base}#${hash}` : base;
}

// 打开总榜矩阵某个分数的明细抽屉
function openScoreDetail(model, colLabel) {
  const context = state.matrixContext;
  if (!context) return;
  const col = context.cols.find((entry) => entry.label === colLabel);
  if (!col) return;
  scoreDetail.open({ model, col });
}

function getDatasetDirectoryFromPath(path) {
  if (typeof path !== "string" || !path) return "default";
  const normalized = path.replace(/^\.\//, "");
  const segments = normalized.split("/");
  if (segments.length >= 2 && segments[0] === "data") {
    return segments[1];
  }
  return "default";
}

function findCountryModelColumnIndex(headers) {
  return MODEL_COUNTRY_HEADER_CANDIDATES.reduce((foundIndex, candidate) => {
    if (foundIndex !== -1) return foundIndex;
    return headers.findIndex((header) => header === candidate);
  }, -1);
}

function classifyModelCountry(modelName) {
  const normalizedName = String(modelName || "").trim();
  // 先判美国：少数模型名同时命中中美关键词，按上游口径以美国优先
  if (US_MODEL_PATTERNS.some((pattern) => pattern.test(normalizedName))) {
    return "usa";
  }
  if (CHINA_MODEL_PATTERNS.some((pattern) => pattern.test(normalizedName))) {
    return "china";
  }
  return "other";
}

async function fetchCsvDataset(path) {
  if (csvCache.has(path)) {
    return csvCache.get(path);
  }
  const promise = (async () => {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(t("errors.csvLoad", { path }, `Unable to load CSV: ${path}`));
    }
    const text = await response.text();
    return parseCsv(text);
  })();
  csvCache.set(path, promise);
  return promise;
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (!lines.length) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map((line) => parseCsvLine(line, headers.length));
  return { headers, rows };
}

function parseCsvLine(line, expectedLength) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  if (typeof expectedLength === "number" && result.length < expectedLength) {
    while (result.length < expectedLength) {
      result.push("");
    }
  }

  return result;
}

function applyFiltersAndRender() {
  const current = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  if (current && current.type === "matrix") {
    renderMatrix();
    return;
  }
  let rows = state.rows.slice();
  const query = state.searchQuery.toLocaleLowerCase(state.locale);

  if (state.hasThinkColumn) {
    if (state.inferenceFilter === "think") {
      rows = rows.filter((row) => row.isThink);
    } else if (state.inferenceFilter === "non-think") {
      rows = rows.filter((row) => !row.isThink);
    }
  }

  if (state.hasModelColumn && state.countryFilter !== DEFAULT_COUNTRY_FILTER) {
    rows = rows.filter((row) => row.modelCountry === state.countryFilter);
  }

  if (query) {
    rows = rows.filter((row) =>
      row.cells.some((cell) =>
        String(cell ?? "")
          .toLocaleLowerCase(state.locale)
          .includes(query)
      )
    );
  }

  if (state.sort.columnIndex !== null && state.sort.direction) {
    rows = sortRows(rows, state.sort.columnIndex, state.sort.direction);
  }

  state.filteredRows = rows;
  renderTable();
  updateMeta();
  updateChartVisibility();
  renderChart();
}

function sortRows(rows, columnIndex, direction) {
  const multiplier = direction === "desc" ? -1 : 1;
  const header = (Array.isArray(state.headers) && state.headers[columnIndex]) || "";
  // 模型 / 方案列始终按文本排序（名称里的数字不参与比较）
  const isNameColumn = /^(模型|方案|model|name)$/.test(normalizeHeaderKey(header).trim());
  // 数值列判定：过半非空单元格以数字开头（如 56.52 / 99.8%(…) / 362k / 约10元）；
  // 备注、接入方式这类自由文本列即使含数字也不按数值排
  const values = rows.map((row) => String(row.cells[columnIndex] ?? "").trim());
  const present = values.filter((value) => !isMissingCell(value));
  const numericLike = present.filter((value) => /^[~约]?\s*[-+]?\d/.test(value)).length;
  const isNumericColumn =
    !isNameColumn && present.length > 0 && numericLike * 2 >= present.length;

  const compare = (a, b) => {
    const valueA = a.cells[columnIndex] ?? "";
    const valueB = b.cells[columnIndex] ?? "";

    if (!isNumericColumn) {
      return state.collator.compare(String(valueA), String(valueB)) * multiplier;
    }

    const numA = parseSortCellValue(valueA, header);
    const numB = parseSortCellValue(valueB, header);

    // 空值 / 占位符（-、-元、-k、未测试…）无论升序还是降序都排在最后
    if (numA === null && numB === null) {
      return state.collator.compare(String(valueA), String(valueB));
    }
    if (numA === null) return 1;
    if (numB === null) return -1;
    if (numA === numB) {
      return state.collator.compare(String(valueA), String(valueB));
    }
    return numA > numB ? multiplier : -multiplier;
  };

  return rows.slice().sort(compare);
}

function parseSortableNumber(value) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || /^-+$/.test(trimmed)) return null;
  if (/^\d{2}-\d{2}-\d{2}$/.test(trimmed) || /^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(/[¥￥,%]/g, "").replace(/[^\d.-]/g, "");
  if (!normalized || normalized === "-" || normalized === ".") return null;
  const number = Number(normalized);
  return Number.isNaN(number) ? null : number;
}

// 空值 / 占位符（-, —, -元, -k, -%(-m), 未测试, 测试中, 无, 空）统一视为“无成绩”
const MISSING_CELL_PATTERN = /^(?:[-—–]+.*|未测试|测试中|无|N\/A|n\/a|\?)$/;

function isMissingCell(value) {
  if (value === undefined || value === null) return true;
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  return MISSING_CELL_PATTERN.test(trimmed);
}

// 宽松取首个数值：“约10元”→“10”，“41.26(疑似优势区间)”→41.26，“1125credits”→1125
function parseTolerantNumber(text) {
  const match = String(text ?? "").match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const number = Number(match[0]);
  return Number.isFinite(number) ? number : null;
}

// 按列名选择解析口径：token 还原 K/M，成本取区间下界，缓存取百分比，其余取首个数值
function parseSortCellValue(value, header) {
  if (isMissingCell(value)) return null;
  const text = String(value).trim();
  const key = normalizeHeaderKey(header);
  if (key.includes("token")) {
    return parseTokenValue(text);
  }
  if (key.includes("成本") || key.includes("cost")) {
    return parseCostValue(text);
  }
  const percent = text.match(/([\d.]+)\s*%/);
  if (percent) {
    const number = Number(percent[1]);
    if (Number.isFinite(number)) return number;
  }
  return parseTolerantNumber(text);
}

function isThinkRow(value) {
  if (value === undefined || value === null) return false;
  const normalized = String(value).trim().toLowerCase();
  return normalized === "1" || normalized === "true";
}

// 模型家族：命名的首个词（短横线或空格分隔），如
// "GPT-5.5 (xhigh)" → gpt，"Claude Opus 5" → claude，"Kimi-K3 (max)" → kimi
function getModelFamily(name) {
  const normalized = String(name || "").trim();
  if (!normalized) return "";
  const match = normalized.match(/^[^\s-]+/);
  return match ? match[0].toLowerCase() : "";
}

function isMobileViewport() {
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`).matches;
}

function resolveMobileCardLayout() {
  const directory = state.currentDatasetDirectory || "default";
  return MOBILE_CARD_LAYOUTS[directory] || MOBILE_CARD_LAYOUTS.default;
}

function buildHeaderIndexMap(headers) {
  const indexMap = new Map();
  headers.forEach((header, index) => {
    if (!indexMap.has(header)) {
      indexMap.set(header, index);
    }
  });
  return indexMap;
}

function normalizeCellValue(value) {
  const normalized = String(value ?? "").trim();
  return normalized.length ? normalized : null;
}

function normalizeHeaderKey(header) {
  return String(header ?? "").trim().toLowerCase();
}

function findModelColumnIndex(headers, rows, headerIndexMap) {
  for (const candidate of MODEL_HEADER_CANDIDATES) {
    if (headerIndexMap.has(candidate)) {
      return headerIndexMap.get(candidate);
    }
  }

  let bestIndex = headers.length ? 0 : -1;
  let bestScore = Number.NEGATIVE_INFINITY;
  const sampleRows = rows.slice(0, 10);

  headers.forEach((_, index) => {
    let nonEmpty = 0;
    let textLike = 0;
    let numericLike = 0;
    let totalLength = 0;

    sampleRows.forEach((row) => {
      const value = normalizeCellValue(row.cells[index]);
      if (!value) return;
      nonEmpty += 1;
      totalLength += value.length;

      if (parseSortableNumber(value) !== null) {
        numericLike += 1;
      }
      if (/[A-Za-z\u4e00-\u9fff]/.test(value)) {
        textLike += 1;
      }
    });

    if (!nonEmpty) return;

    const averageLength = totalLength / nonEmpty;
    const score = textLike * 2 - numericLike + averageLength / 10;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });

  return bestIndex;
}

function resolveFieldByGroup(row, fieldGroup, headerIndexMap, usedIndices) {
  let candidates;
  let tone = "default";

  if (Array.isArray(fieldGroup)) {
    candidates = fieldGroup;
  } else if (typeof fieldGroup === "string") {
    candidates = [fieldGroup];
  } else if (fieldGroup && Array.isArray(fieldGroup.candidates)) {
    candidates = fieldGroup.candidates;
    tone = fieldGroup.tone || tone;
  } else {
    candidates = [];
  }

  for (const field of candidates) {
    if (!headerIndexMap.has(field)) continue;
    const index = headerIndexMap.get(field);
    if (usedIndices.has(index)) continue;

    const value = normalizeCellValue(row.cells[index]);
    if (!value) continue;

    usedIndices.add(index);
    const rawHeader = state.headers[index];
    return {
      label: rawHeader ? getHeaderLabel(rawHeader) : t("table.mobile.unnamedField"),
      value: formatCellForDisplay(rawHeader, value),
      tone,
    };
  }

  return null;
}

function collectRemainingFields(row, usedIndices) {
  const fields = [];

  state.headers.forEach((header, index) => {
    if (usedIndices.has(index)) return;
    const value = normalizeCellValue(row.cells[index]);
    if (!value) return;

    fields.push({
      label: header ? getHeaderLabel(header) : t("table.mobile.unnamedField"),
      value: formatCellForDisplay(header, value),
    });
  });

  return fields;
}

function appendCardMetric(metricsContainer, metric, isPrimary = false) {
  const item = document.createElement("div");
  item.className = isPrimary ? "mobile-card-metric mobile-card-metric--primary" : "mobile-card-metric";
  if (metric.tone === "muted") {
    item.classList.add("mobile-card-metric--muted");
  }

  const label = document.createElement("span");
  label.className = "mobile-card-metric-label";
  label.textContent = metric.label;

  const value = document.createElement("strong");
  value.className = "mobile-card-metric-value";
  value.textContent = metric.value;

  item.appendChild(label);
  item.appendChild(value);
  metricsContainer.appendChild(item);
}

function appendStructuredMetric(rowElement, metric) {
  const item = document.createElement("div");
  item.className = "mobile-card-row-metric";
  if (metric.tone === "muted") {
    item.classList.add("mobile-card-row-metric--muted");
  }

  const label = document.createElement("span");
  label.className = "mobile-card-row-metric-label";
  label.textContent = metric.label;

  const value = document.createElement("strong");
  value.className = "mobile-card-row-metric-value";
  value.textContent = metric.value;

  item.appendChild(label);
  item.appendChild(value);
  rowElement.appendChild(item);
}

function appendStructuredPlaceholder(rowElement) {
  const item = document.createElement("div");
  item.className = "mobile-card-row-placeholder";
  item.setAttribute("aria-hidden", "true");
  rowElement.appendChild(item);
}

function buildMetricFromIndex(row, index, usedIndices) {
  const value = normalizeCellValue(row.cells[index]);
  if (!value) return null;

  usedIndices.add(index);
  const rawHeader = state.headers[index];
  return {
    label: rawHeader ? getHeaderLabel(rawHeader) : t("table.mobile.unnamedField"),
    value: formatCellForDisplay(rawHeader, value),
  };
}

function renderStructuredCardRows(card, row, layout, headerIndexMap, usedIndices, modelColumnIndex) {
  if (!Array.isArray(layout.rows) || !layout.rows.length) {
    return false;
  }

  let rendered = false;

  layout.rows.forEach((rowConfig) => {
    const fields = Array.isArray(rowConfig?.fields) ? rowConfig.fields : [];
    const rowMetrics = [];

    fields.forEach((descriptor) => {
      const resolved = resolveFieldByGroup(row, descriptor, headerIndexMap, usedIndices);
      if (resolved) {
        rowMetrics.push(resolved);
      }
    });

    if (!rowMetrics.length) return;

    rendered = true;
    const rowElement = document.createElement("div");
    rowElement.className = "mobile-card-row";
    if (rowConfig.className) {
      rowElement.classList.add(rowConfig.className);
    }

    const columns = Number(rowConfig.columns) || rowMetrics.length || 1;
    const normalizedColumns = Math.max(1, columns);
    rowElement.style.setProperty("--mobile-card-row-columns", String(normalizedColumns));

    rowMetrics.forEach((metric) => appendStructuredMetric(rowElement, metric));
    if (rowConfig.fillWithPlaceholders && rowMetrics.length < normalizedColumns) {
      for (let i = rowMetrics.length; i < normalizedColumns; i += 1) {
        appendStructuredPlaceholder(rowElement);
      }
    }
    card.appendChild(rowElement);
  });

  return rendered;
}

function renderCardFooterNote(card, row, layout, headerIndexMap, usedIndices) {
  if (!layout.footerNoteField) return;

  const noteMetric = resolveFieldByGroup(row, layout.footerNoteField, headerIndexMap, usedIndices);
  if (!noteMetric) return;

  const note = document.createElement("p");
  note.className = "mobile-card-note";
  note.textContent = `${noteMetric.label}: ${noteMetric.value}`;
  card.appendChild(note);
}

function createMobileCard(row, layout, headerIndexMap, modelColumnIndex) {
  const card = document.createElement("article");
  card.className = `mobile-card ${layout.className}`;

  const usedIndices = new Set();
  const modelValue = modelColumnIndex >= 0 ? normalizeCellValue(row.cells[modelColumnIndex]) : null;
  if (modelColumnIndex >= 0) {
    usedIndices.add(modelColumnIndex);
  }

  const header = document.createElement("header");
  header.className = "mobile-card-header";

  const titleGroup = document.createElement("div");
  titleGroup.className = "mobile-card-title-group";

  const logo = modelColumnIndex >= 0 ? getModelLogoImage(row.cells[modelColumnIndex]) : null;
  titleGroup.appendChild(createModelLogoSlot(logo));

  const title = document.createElement("h3");
  title.className = "mobile-card-title";
  title.textContent = modelValue || t("table.mobile.unknownModel");
  titleGroup.appendChild(title);

  header.appendChild(titleGroup);

  if (modelValue) {
    header.appendChild(compare.createToggle(modelValue));
  }

  if (row.isThink) {
    const badge = document.createElement("span");
    badge.className = "think-badge";
    badge.textContent = t("table.reasoningBadge");
    header.appendChild(badge);
  }

  card.appendChild(header);

  const hasStructuredRows = renderStructuredCardRows(
    card,
    row,
    layout,
    headerIndexMap,
    usedIndices,
    modelColumnIndex
  );

  if (!hasStructuredRows) {
    const metrics = [];
    const metricGroups = Array.isArray(layout.fieldGroups) ? layout.fieldGroups : [];

    metricGroups.forEach((group) => {
      const resolved = resolveFieldByGroup(row, group, headerIndexMap, usedIndices);
      if (resolved) {
        metrics.push(resolved);
      }
    });

    if (!metrics.length) {
      state.headers.forEach((header, index) => {
        if (metrics.length >= 4 || usedIndices.has(index)) return;
        const value = normalizeCellValue(row.cells[index]);
        if (!value) return;
        usedIndices.add(index);
        metrics.push({
          label: header ? getHeaderLabel(header) : t("table.mobile.unnamedField"),
          value,
        });
      });
    }

    if (metrics.length) {
      const metricsContainer = document.createElement("div");
      metricsContainer.className = "mobile-card-metrics";
      metrics.forEach((metric, index) => appendCardMetric(metricsContainer, metric, index === 0));
      card.appendChild(metricsContainer);
    }
  }

  renderCardFooterNote(card, row, layout, headerIndexMap, usedIndices);

  const detailsFields = collectRemainingFields(row, usedIndices);
  if (!layout.suppressDetails && detailsFields.length) {
    const details = document.createElement("details");
    details.className = "mobile-card-details";

    const summary = document.createElement("summary");
    summary.textContent = t("table.mobile.moreFields");
    details.appendChild(summary);

    const list = document.createElement("div");
    list.className = "mobile-card-detail-list";

    detailsFields.forEach((field) => {
      const rowNode = document.createElement("div");
      rowNode.className = "mobile-card-detail-row";

      const label = document.createElement("span");
      label.className = "mobile-card-detail-label";
      label.textContent = field.label;

      const value = document.createElement("span");
      value.className = "mobile-card-detail-value";
      value.textContent = field.value;

      rowNode.appendChild(label);
      rowNode.appendChild(value);
      list.appendChild(rowNode);
    });

    details.appendChild(list);
    card.appendChild(details);
  }

  return card;
}

// 排序状态写入后按数据集类型重渲染（矩阵走 renderMatrix，其余走筛选管线）
function applyMobileSort(columnIndex, direction) {
  state.sort =
    columnIndex === null || !direction ? { columnIndex: null, direction: null } : { columnIndex, direction };
  const dataset = state.manifest.find((entry) => buildDatasetKey(entry) === state.currentDatasetKey);
  if (dataset && dataset.type === "matrix") {
    renderMatrix();
  } else {
    applyFiltersAndRender();
  }
}

// 移动端排序条：列下拉 + 升降序按钮（桌面端直接点表头，不需要它）
function buildMobileSortBar(labels) {
  const bar = document.createElement("div");
  bar.className = "mobile-sort-bar";

  const label = document.createElement("label");
  label.className = "mobile-sort-label";
  label.textContent = t("controls.sort.label");

  const select = document.createElement("select");
  select.className = "mobile-sort-select";
  select.setAttribute("aria-label", t("controls.sort.aria"));
  const autoOption = document.createElement("option");
  autoOption.value = "";
  autoOption.textContent = t("controls.sort.default");
  select.appendChild(autoOption);
  labels.forEach((text, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = text;
    select.appendChild(option);
  });
  if (state.sort.columnIndex !== null && state.sort.columnIndex < labels.length) {
    select.value = String(state.sort.columnIndex);
  }

  const directionButton = document.createElement("button");
  directionButton.type = "button";
  directionButton.className = "mobile-sort-direction";
  const syncDirection = () => {
    const desc = state.sort.direction === "desc";
    directionButton.textContent = desc ? t("controls.sort.descShort") : t("controls.sort.ascShort");
    directionButton.title = desc ? t("controls.sort.desc") : t("controls.sort.asc");
    directionButton.setAttribute("aria-label", directionButton.title);
    directionButton.disabled = state.sort.columnIndex === null;
  };
  syncDirection();

  select.addEventListener("change", () => {
    if (select.value === "") {
      applyMobileSort(null, null);
      return;
    }
    const columnIndex = Number(select.value);
    applyMobileSort(columnIndex, columnIndex === 0 ? "asc" : "desc");
  });
  directionButton.addEventListener("click", () => {
    if (state.sort.columnIndex === null) return;
    applyMobileSort(state.sort.columnIndex, state.sort.direction === "desc" ? "asc" : "desc");
  });

  bar.appendChild(label);
  bar.appendChild(select);
  bar.appendChild(directionButton);
  return bar;
}

function renderMobileCards(container) {
  // 移动端没有表头可点，用下拉框选择排序列
  container.appendChild(buildMobileSortBar(state.headers.map((header) => getHeaderLabel(header))));

  const list = document.createElement("div");
  list.className = "mobile-card-list";

  const layout = resolveMobileCardLayout();
  const headerIndexMap = buildHeaderIndexMap(state.headers);
  const modelColumnIndex = findModelColumnIndex(state.headers, state.filteredRows, headerIndexMap);

  state.filteredRows.forEach((row) => {
    list.appendChild(createMobileCard(row, layout, headerIndexMap, modelColumnIndex));
  });

  container.appendChild(list);
}

/* ---------------- 总榜矩阵（模型 × 子项，按值着色） ---------------- */

const MATRIX_CATEGORY = "code_total";
const MATRIX_MODEL_CANDIDATES = ["模型", "Model", "方案"];
const MATRIX_SCORE_CANDIDATES = ["积分", "总积分", "最终积分"];
// 未上榜模型“平均分”的子项权重：高阶子项权重高于基础子项
const MATRIX_TIER_WEIGHTS = { basic: 1, advanced: 2 };

// 平均分：各子项得分按各自满分折算成百分制后，再按子项 tier 权重求加权均值
// （缺失值 / 占位符不计入；无任何有效成绩返回 null）
function computeMatrixAverageScore(columns, rawScores) {
  let sum = 0;
  let weightTotal = 0;
  columns.forEach((col) => {
    const numeric = parseFloat(rawScores[col.label]);
    if (!Number.isFinite(numeric)) return;
    const weight = MATRIX_TIER_WEIGHTS[col.tier] || MATRIX_TIER_WEIGHTS.basic;
    const percent = col.fullScore ? (numeric / col.fullScore) * 100 : numeric;
    sum += percent * weight;
    weightTotal += weight;
  });
  return weightTotal ? sum / weightTotal : null;
}

// 依据得分在列内的相对位置着色，越高越绿、越低越红
function matrixBandClass(ratio) {
  if (ratio >= 0.8) return "m-band-high";
  if (ratio >= 0.6) return "m-band-mid";
  if (ratio >= 0.4) return "m-band-lowmid";
  if (ratio >= 0.2) return "m-band-low";
  return "m-band-critical";
}

// 排序：默认按用户给定的“排行”表（rankMap）升序；点表头后按该列（columnIndex，0=模型列）
// 缺失值排到末尾（升序 +Infinity / 降序 -Infinity）
// 未出现在“排行”表中的模型排在已上榜模型之后，按平均分（averageScores）降序，兜底按名称
function sortVisibleMatrixModels(models, modelScores, rankMap, averageScores) {
  const colIndex = state.sort.columnIndex;
  const dir = state.sort.direction === "asc" ? 1 : -1;
  if (colIndex === 0) {
    models.sort((a, b) => dir * a.localeCompare(b, state.locale));
    return;
  }
  if (colIndex === null) {
    if (rankMap && rankMap.size) {
      // 默认：已上榜按给定名次升序；未上榜按平均分降序（各子项折算百分制后取均值），兜底按名称
      const averageOf = (model) =>
        averageScores && averageScores.has(model) ? averageScores.get(model) : -Infinity;
      models.sort((a, b) => {
        const ra = rankMap.has(a) ? rankMap.get(a) : Infinity;
        const rb = rankMap.has(b) ? rankMap.get(b) : Infinity;
        const aRanked = Number.isFinite(ra);
        const bRanked = Number.isFinite(rb);
        if (aRanked && bRanked) return ra - rb;
        if (aRanked !== bRanked) return aRanked ? -1 : 1;
        const avgA = averageOf(a);
        const avgB = averageOf(b);
        if (avgA !== avgB) return avgB - avgA;
        return a.localeCompare(b, state.locale);
      });
    } else {
      // 无排名表时回退：按第一个子项列降序
      const sortKey = state.headers[1] || "core";
      const weight = (model) => {
        const n = parseFloat(modelScores.get(model)[sortKey]);
        return Number.isFinite(n) ? n : -Infinity;
      };
      models.sort((a, b) => weight(b) - weight(a));
    }
    return;
  }
  const sortKey = state.headers[colIndex];
  const weight = (model) => {
    const n = parseFloat(modelScores.get(model)[sortKey]);
    return Number.isFinite(n) ? n : dir === 1 ? Infinity : -Infinity;
  };
  models.sort((a, b) => dir * (weight(a) - weight(b)));
}

// 给矩阵表头绑定点击排序：同列翻转方向；换列时分数列默认降序（高分在前）、模型列默认升序
function attachMatrixSortHandlers(table) {
  table.querySelectorAll("thead th").forEach((th, index) => {
    th.addEventListener("click", () => {
      const firstDirection = index === 0 ? "asc" : "desc";
      // 同一列依次循环：首次方向 → 反向 → 复位（回到排行表默认顺序）
      const cycle = firstDirection === "desc" ? ["desc", "asc", null] : ["asc", "desc", null];
      let direction = firstDirection;
      if (state.sort.columnIndex === index) {
        const at = cycle.indexOf(state.sort.direction);
        direction = at === -1 ? firstDirection : cycle[(at + 1) % cycle.length];
      }
      state.sort = direction
        ? { columnIndex: index, direction }
        : { columnIndex: null, direction: null };
      renderMatrix();
    });
  });
}

function createSortIndicator(direction) {
  const span = document.createElement("span");
  span.className = "sort-indicator";
  span.textContent = direction === "asc" ? "▲" : "▼";
  return span;
}

// 依据得分返回着色 class：
// - 含“测试中”→ 蓝；含“未测试”→ 黑（优先级最高）
// - “高阶题总分”暂不上色，仅显示数值
// - 其余按列内相对位置着色；非数值缺失返回 null
function matrixScoreClass(score, colLabel, min, max, range) {
  const text = (score || "").trim();
  if (/测试中/.test(text)) return "m-band-testing";
  if (/未测试/.test(text)) return "m-band-untested";
  const num = parseFloat(score);
  if (Number.isFinite(num) && range > 0 && colLabel !== "高阶题总分") {
    const ratio = (num - min) / range;
    return matrixBandClass(ratio);
  }
  return null;
}

// 单个得分单元格（桌面矩阵与移动端卡片共用着色逻辑）
// 色块改为单元格内的胶囊，单元格本身保持纸白，避免整格铺色压过数字；
// 每列最高值额外加描边强调；胶囊本身是按钮，点击打开该子项的明细抽屉。
function buildMatrixScoreCell(model, col, min, max, range, modelScores) {
  const td = document.createElement("td");
  const score = modelScores.get(model)[col.label];
  const cls = matrixScoreClass(score, col.label, min, max, range);
  if (cls) {
    const num = parseFloat(score);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `matrix-score ${cls}`;
    chip.dataset.scoreCell = "1";
    chip.dataset.model = model;
    chip.dataset.col = col.label;
    if (Number.isFinite(num) && range > 0 && num === max) {
      chip.classList.add("is-col-max");
    }
    chip.textContent = score;
    chip.title = t("detail.openHint", { item: col.baseLabel || col.label, model });
    td.appendChild(chip);
    return td;
  }
  const num = parseFloat(score);
  if (Number.isFinite(num)) {
    td.textContent = score;
  } else {
    td.textContent = score || "—";
    td.classList.add("matrix-cell--empty");
  }
  return td;
}

// 桌面端总榜矩阵：模型 × 子项，按值着色（模型列不固定，避免遮挡分数）
function createMatrixTable(models, activeCols, modelScores, colStats) {
  const table = document.createElement("table");
  table.className = "matrix-table";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.textContent = t("table.header.model");
  if (state.sort.columnIndex === 0) {
    corner.classList.add("sorted");
    corner.appendChild(createSortIndicator(state.sort.direction));
  }
  headRow.appendChild(corner);
  colStats.forEach(({ col }, index) => {
    const th = document.createElement("th");
    // 列头：子项名 + 高阶徽标（label 仍作为得分索引键，不参与展示）
    const name = document.createElement("span");
    name.className = "matrix-th-name";
    name.textContent = col.baseLabel || col.label;
    th.appendChild(name);
    if (col.tier === "advanced") {
      const badge = document.createElement("span");
      badge.className = "matrix-th-badge";
      badge.textContent = t("table.matrix.advancedBadge");
      th.appendChild(badge);
    }
    const colIndex = index + 1;
    if (state.sort.columnIndex === colIndex) {
      th.classList.add("sorted");
      th.appendChild(createSortIndicator(state.sort.direction));
    }
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  models.forEach((model, modelIndex) => {
    const tr = document.createElement("tr");
    tr.dataset.model = model;
    const tdModel = document.createElement("td");
    tdModel.className = "matrix-model-cell";
    const modelInner = document.createElement("div");
    modelInner.className = "matrix-model-inner";
    modelInner.appendChild(createRankBadge(modelIndex + 1));
    const logo = getModelLogoImage(model);
    modelInner.appendChild(createModelLogoSlot(logo));
    const nameSpan = document.createElement("span");
    nameSpan.className = "model-cell-name";
    nameSpan.textContent = model;
    modelInner.appendChild(nameSpan);
    modelInner.appendChild(compare.createToggle(model));
    tdModel.appendChild(modelInner);
    tr.appendChild(tdModel);

    colStats.forEach(({ col, min, max, range }) => {
      tr.appendChild(buildMatrixScoreCell(model, col, min, max, range, modelScores));
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  return table;
}

// 移动端总榜：仿上游卡片显示，每个模型一张卡，逐子项展示着色得分
function renderMobileMatrix(container, models, activeCols, modelScores, colStats) {
  container.appendChild(buildMobileSortBar([t("table.header.model"), ...colStats.map(({ col }) => col.label)]));

  const list = document.createElement("div");
  list.className = "mobile-card-list";

  models.forEach((model) => {
    const card = document.createElement("article");
    card.className = "mobile-card mobile-card--code matrix-mobile-card";
    card.dataset.model = model;

    const header = document.createElement("header");
    header.className = "mobile-card-header";
    const titleGroup = document.createElement("div");
    titleGroup.className = "mobile-card-title-group";
    const logo = getModelLogoImage(model);
    titleGroup.appendChild(createModelLogoSlot(logo));
    const title = document.createElement("h3");
    title.className = "mobile-card-title";
    title.textContent = model;
    titleGroup.appendChild(title);
    header.appendChild(titleGroup);
    header.appendChild(compare.createToggle(model));
    card.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "matrix-mobile-grid";
    colStats.forEach(({ col, min, max, range }) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "matrix-mobile-chip";
      chip.dataset.scoreCell = "1";
      chip.dataset.model = model;
      chip.dataset.col = col.label;
      const score = modelScores.get(model)[col.label];
      const cls = matrixScoreClass(score, col.label, min, max, range);
      if (cls) {
        chip.classList.add(cls);
      } else if (!score) {
        chip.classList.add("matrix-cell--empty");
      }
      const label = document.createElement("span");
      label.className = "matrix-mobile-label";
      label.textContent = col.baseLabel || col.label;
      const value = document.createElement("span");
      value.className = "matrix-mobile-value";
      value.textContent = score || "—";
      chip.appendChild(label);
      chip.appendChild(value);
      grid.appendChild(chip);
    });
    card.appendChild(grid);

    list.appendChild(card);
  });

  container.appendChild(list);
}

async function renderMatrix() {
  const container = elements.tableContainer;
  if (!container) return;
  container.classList.remove("mobile-cards");
  const datasetEntry = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  // 月度快照：直接读快照 CSV（模型 × 子项），不 JOIN 当前 code_detail
  const snapshot = Boolean(datasetEntry && datasetEntry.matrixSource === "snapshot");
  showPlaceholder(t("placeholders.loadingTable"));

  // 由子项 CSV 路径推导版本号（如 v1.5），供排行 / 历史模型表使用
  // 注意文件名本身可能带连字符（如 v1.5-rust-v3.3.csv），版本号只取 v 数字[.数字] 段
  const subItems = snapshot
    ? []
    : (getDatasetsForCategory("code_detail") || []).filter((ds) => ds && ds.csv);
  const versionMatch = String(subItems[0] && subItems[0].csv).match(
    /(v\d+(?:\.\d+)*)-[^/]+\.csv$/
  );
  const version = versionMatch ? versionMatch[1] : "";

  let loaded = [];
  let snapshotRows = [];
  if (snapshot) {
    const { headers, rows } = await fetchCsvDataset(datasetEntry.csv);
    snapshotRows = rows;
    const modelIdx = headers.findIndex((h) => MATRIX_MODEL_CANDIDATES.includes(h));
    const meta = Array.isArray(datasetEntry.columns) ? datasetEntry.columns : [];
    loaded = meta
      .map((item) => {
        const scoreIdx = headers.indexOf(item.label);
        if (scoreIdx < 0) return null;
        return {
          col: {
            label: formatMatrixColumnLabel(item.label, item.tier),
            baseLabel: translateDatasetTitle(item.label),
            // 快照列没有对应的现行子项 CSV，只有当月得分
            title: item.label,
            csv: null,
            datasetKey: null,
            page: null,
            fullScore: Number(item.fullScore) || null,
            tier: item.tier === "advanced" ? "advanced" : "basic",
          },
          rows,
          modelIdx,
          scoreIdx,
        };
      })
      .filter(Boolean);
  } else {
    // 实时总榜：默认 JOIN 全部 code_detail 子项；datasets.json 可用 matrixColumns 限定列
    const wanted = Array.isArray(datasetEntry?.matrixColumns)
      ? new Set(datasetEntry.matrixColumns)
      : null;
    const columns = [];
    const seen = new Set();
    subItems.forEach((ds) => {
      if (!ds.title || seen.has(ds.title)) return;
      if (wanted && !wanted.has(ds.title)) return;
      seen.add(ds.title);
      // 高阶题项目表头加“高阶”标注（后缀）
      const label = formatMatrixColumnLabel(ds.title, ds.tier);
      columns.push({
        label,
        baseLabel: translateDatasetTitle(ds.title),
        title: ds.title,
        csv: ds.csv,
        datasetKey: buildDatasetKey(ds),
        page: ds.page || null,
        fullScore: Number(ds.fullScore) || null,
        tier: ds.tier === "advanced" ? "advanced" : "basic",
      });
    });
    loaded = await Promise.all(
      columns.map(async (col) => {
        const { headers, rows } = await fetchCsvDataset(col.csv);
        const modelIdx = headers.findIndex((h) => MATRIX_MODEL_CANDIDATES.includes(h));
        const scoreIdx = headers.findIndex((h) => MATRIX_SCORE_CANDIDATES.includes(h));
        return { col, rows, modelIdx, scoreIdx };
      })
    );
  }

  // 只保留真正有数据的列：整列都是占位符（- / —）的待测子项不进矩阵，
  // 但“未测试 / 测试中”这类有状态含义的值仍保留列
  const hasMeaningfulScore = (row, scoreIdx) => {
    const value = String(row[scoreIdx] ?? "").trim();
    return value !== "" && !/^[-—]+$/.test(value);
  };
  const activeCols = loaded.filter(
    (entry) =>
      entry.modelIdx >= 0 &&
      entry.scoreIdx >= 0 &&
      entry.rows.length > 0 &&
      entry.rows.some((row) => hasMeaningfulScore(row, entry.scoreIdx))
  );
  if (!activeCols.length) {
    showPlaceholder(t("placeholders.noDatasets"));
    return;
  }

  // model -> { 列名: 得分字符串 }（百分制模式下按子项满分折算并加 %）
  // modelRawScores：未处理过的原始得分，用于计算未上榜模型的平均分（加权，见 computeMatrixAverageScore）
  const modelScores = new Map();
  const modelRawScores = new Map();
  activeCols.forEach(({ col, rows, modelIdx, scoreIdx }) => {
    const fullScore = Number(col.fullScore) || null;
    rows.forEach((row) => {
      const model = String(row[modelIdx] || "").trim();
      if (!model) return;
      if (!modelScores.has(model)) modelScores.set(model, {});
      const rawScore = String(row[scoreIdx] || "").trim();
      modelScores.get(model)[col.label] =
        state.scoreScale === "percent" && fullScore
          ? scaleScoreText(rawScore, fullScore)
          : rawScore;
      if (!modelRawScores.has(model)) modelRawScores.set(model, {});
      modelRawScores.get(model)[col.label] = rawScore;
    });
  });
  const averageScores = new Map();
  modelRawScores.forEach((rawScores, model) => {
    const average = computeMatrixAverageScore(
      activeCols.map(({ col }) => col),
      rawScores
    );
    if (average !== null) averageScores.set(model, average);
  });

  // 实时月榜可只保留在限定列里真正有成绩的模型（如 10 月只保留 v3.x 有成绩的模型）
  let allModels = Array.from(modelScores.keys());
  if (!snapshot && datasetEntry && datasetEntry.matrixOnlyScored) {
    allModels = allModels.filter((model) =>
      activeCols.some(({ col }) => {
        const value = parseFloat(modelScores.get(model)[col.label]);
        return Number.isFinite(value);
      })
    );
  }
  // 历史模型已归档到月榜快照，不再进入实时总榜
  if (!snapshot && datasetEntry && Array.isArray(datasetEntry.matrixExcludeModels)) {
    const excluded = new Set(datasetEntry.matrixExcludeModels);
    allModels = allModels.filter((model) => !excluded.has(model));
  }

  // 默认排序依据：用户给定的“排行”表（模型 → 名次），以及“历史模型”表（独立数据集，块内按表内行序）
  const historyRankMap = new Map();
  const historyModels = new Set();
  let rankMap = new Map();
  if (snapshot) {
    // 快照的行序即当月名次
    const modelIdx = loaded[0] ? loaded[0].modelIdx : -1;
    if (modelIdx >= 0) {
      snapshotRows.forEach((row, index) => {
        const m = String(row[modelIdx] || "").trim();
        if (m) rankMap.set(m, index + 1);
      });
    }
  } else {
    try {
      const rankRes = await fetchCsvDataset(`data/code_bench/${version}-rank.csv`);
      const rankIdx = rankRes.headers.indexOf("排名");
      const rankModelIdx = rankRes.headers.findIndex((h) => MATRIX_MODEL_CANDIDATES.includes(h));
      if (rankModelIdx >= 0) {
        rankRes.rows.forEach((r, index) => {
          const m = String(r[rankModelIdx] || "").trim();
          if (!m) return;
          // 有“排名”列则用其数值，否则用数据行顺序作为名次
          const rk = rankIdx >= 0 ? parseInt(r[rankIdx], 10) : index + 1;
          if (Number.isFinite(rk)) rankMap.set(m, rk);
        });
      }
    } catch (e) {
      rankMap = new Map();
    }

    // “历史模型”表：历史模型数据集专用（行序即名次），并从总榜矩阵中剔除
    try {
      const historyRes = await fetchCsvDataset(`data/code_bench/${version}-history.csv`);
      const historyModelIdx = historyRes.headers.findIndex((h) =>
        MATRIX_MODEL_CANDIDATES.includes(h)
      );
      if (historyModelIdx >= 0) {
        historyRes.rows.forEach((row, index) => {
          const m = String(row[historyModelIdx] || "").trim();
          if (!m || historyModels.has(m)) return;
          historyModels.add(m);
          historyRankMap.set(m, index + 1);
        });
      }
    } catch (e) {
      // 无“历史模型”表时忽略
    }
  }

  // 数据集范围：历史模型数据集只显示历史模型，总榜矩阵只显示现行（非历史）模型
  const historyOnly = Boolean(datasetEntry && datasetEntry.matrixScope === "history");
  const scopedModels = historyModels.size
    ? allModels.filter((model) => historyModels.has(model) === historyOnly)
    : allModels;
  const orderMap = historyOnly ? historyRankMap : rankMap;

  // 每列数值范围（基于本数据集实际展示的模型，保证过滤后着色仍稳定）
  const colStats = activeCols.map(({ col }) => {
    let min = Infinity;
    let max = -Infinity;
    scopedModels.forEach((model) => {
      const n = parseFloat(modelScores.get(model)[col.label]);
      if (Number.isFinite(n)) {
        if (n > max) max = n;
        if (n < min) min = n;
      }
    });
    if (!Number.isFinite(min)) {
      min = 0;
      max = 0;
    }
    return { col, min, max, range: max - min };
  });

  // 搜索（模型名 + 各子项得分）
  const query = String(state.searchQuery || "").trim().toLocaleLowerCase(state.locale);
  let visibleModels = scopedModels;
  if (query) {
    visibleModels = visibleModels.filter((model) => {
      const haystack = [model]
        .concat(Object.values(modelScores.get(model) || {}))
        .join(" ")
        .toLocaleLowerCase(state.locale);
      return haystack.includes(query);
    });
  }
  // 模型国家筛选（矩阵无 think 概念；国家按模型名归类）
  if (state.countryFilter && state.countryFilter !== DEFAULT_COUNTRY_FILTER) {
    visibleModels = visibleModels.filter(
      (model) => classifyModelCountry(model) === state.countryFilter
    );
  }
  // 供 meta 统计与后续逻辑使用（先设 headers，排序需据此取列名）
  state.headers = [t("table.header.model")].concat(activeCols.map(({ col }) => col.label));
  state.rows = scopedModels.slice();
  // 排序：默认按用户给定排名；点表头则按该列
  sortVisibleMatrixModels(visibleModels, modelScores, orderMap, averageScores);
  state.filteredRows = visibleModels.slice();
  state.hasThinkColumn = false;
  state.hasModelColumn = true;

  // 明细抽屉 / 对比 / 分享卡片共用这份上下文（含历史快照列）
  state.matrixContext = {
    datasetEntry,
    snapshot,
    cols: activeCols.map(({ col }) => col),
    colStats,
    modelScores,
    modelRawScores,
    scopedModels,
    visibleModels: visibleModels.slice(),
  };

  const dataset = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  if (!visibleModels.length) {
    if (dataset) updateMeta(dataset);
    showPlaceholder(t("placeholders.noMatches"));
    return;
  }

  container.innerHTML = "";
  container.classList.remove("mobile-cards");
  if (isMobileViewport()) {
    container.classList.add("mobile-cards");
    renderMobileMatrix(container, visibleModels, activeCols, modelScores, colStats);
  } else {
    const table = createMatrixTable(visibleModels, activeCols, modelScores, colStats);
    attachMatrixSortHandlers(table);
    container.appendChild(table);
  }

  if (dataset) {
    updateMeta(dataset);
  }
  renderTableNote();
  renderTableDisclaimer();
  elements.inferenceFilter.disabled = true;
  setInferenceControlVisible(false);
}

function renderTable() {
  const container = elements.tableContainer;
  const current = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  if (current && current.type === "matrix") {
    // 矩阵没有明细表头，但表下的说明/声明要跟着一起换，避免残留上一个数据集的文案
    renderTableNote();
    renderTableDisclaimer();
    renderMatrix();
    return;
  }
  container.innerHTML = "";
  container.classList.remove("mobile-cards");
  renderTableNote();
  renderTableDisclaimer();

  if (!state.headers.length) {
    showPlaceholder(t("placeholders.selectDataset"));
    return;
  }

  // 整表没数据（如刚建好、尚未补成绩的子项）与“筛选后为空”要区分提示
  if (!state.rows.length) {
    showPlaceholder(t("placeholders.noScores"));
    return;
  }
  if (!state.filteredRows.length) {
    showPlaceholder(t("placeholders.noMatches"));
    return;
  }

  if (isMobileViewport()) {
    container.classList.add("mobile-cards");
    renderMobileCards(container);
    return;
  }

  const headerIndexMap = buildHeaderIndexMap(state.headers);
  const modelColumnIndex = findModelColumnIndex(state.headers, state.filteredRows, headerIndexMap);
  // 成本列：用于 hover 局部对比；列名跨类别/版本不统一，走 resolveChartColumn 的 fallback
  const chartConfig = CATEGORY_CHART_CONFIG[state.currentCategory];
  const costHeader = chartConfig ? resolveChartColumn(chartConfig, "cost") : null;
  const costColumnIndex = costHeader ? state.headers.indexOf(costHeader) : -1;
  // 性价比 / 性效比列：底色按指数对数值着色（列内不归一，跨子项也可读）
  const indexColumnIndices = [INDEX_PERF_HEADER, INDEX_EFF_HEADER]
    .map((header) => state.headers.indexOf(header))
    .filter((index) => index !== -1);

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  state.headers.forEach((header, index) => {
    const th = document.createElement("th");
    th.textContent = getHeaderLabel(header);
    th.addEventListener("click", () => toggleSort(index));

    const isActive = state.sort.columnIndex === index;
    if (isActive && state.sort.direction) {
      th.classList.add("sorted");
      const indicator = document.createElement("span");
      indicator.className = "sort-indicator";
      indicator.textContent = state.sort.direction === "asc" ? "↑" : "↓";
      th.appendChild(indicator);
      th.setAttribute("aria-sort", state.sort.direction === "asc" ? "ascending" : "descending");
    } else {
      th.setAttribute("aria-sort", "none");
    }

    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  state.filteredRows.forEach((row, rowIndex) => {
    const tr = document.createElement("tr");
    const modelName = modelColumnIndex >= 0 ? String(row.cells[modelColumnIndex] ?? "").trim() : "";
    if (modelName) {
      tr.dataset.model = modelName;
    }
    const family = modelColumnIndex >= 0 ? getModelFamily(row.cells[modelColumnIndex]) : "";
    if (family) {
      tr.dataset.family = family;
    }
    row.cells.forEach((cell, columnIndex) => {
      const td = document.createElement("td");
      if (columnIndex === modelColumnIndex) {
        td.classList.add("model-cell");
      }
      if (columnIndex === costColumnIndex) {
        td.classList.add("cost-cell");
        const costNumber = parseSortableNumber(cell);
        if (costNumber !== null) {
          td.dataset.cost = String(costNumber);
        }
      }
      if (indexColumnIndices.includes(columnIndex)) {
        td.classList.add("index-cell");
        const indexNumber = parseSortableNumber(cell);
        if (indexNumber !== null) {
          td.style.setProperty("--index-weight", indexColorWeight(indexNumber).toFixed(3));
        }
      }
      const displayValue = cell ? formatCellForDisplay(state.headers[columnIndex], cell) : "—";

      if (columnIndex === modelColumnIndex) {
        // 模型单元格：名次 + logo 槽位 + 名称横向排列（无匹配 logo 时槽位留空，保持文字对齐）
        const inner = document.createElement("span");
        inner.className = "model-cell-inner";
        const logo = getModelLogoImage(cell);
        if (logo) {
          td.classList.add("has-logo");
        }
        inner.appendChild(createRankBadge(rowIndex + 1));
        inner.appendChild(createModelLogoSlot(logo));
        const name = document.createElement("span");
        name.className = "model-cell-name";
        name.textContent = displayValue;
        inner.appendChild(name);
        if (modelName) {
          inner.appendChild(compare.createToggle(modelName));
        }
        td.appendChild(inner);
      } else {
        td.textContent = displayValue;
      }

      if (columnIndex === modelColumnIndex && row.isThink) {
        td.classList.add("think-model");
        const badge = document.createElement("span");
        badge.className = "think-badge";
        badge.textContent = t("table.reasoningBadge");
        td.appendChild(badge);
      }

      if (cell && /^\d+(\.\d+)?%$/.test(cell)) {
        td.style.fontFamily = "var(--font-family-mono)";
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  // 家族高亮：hover 某行时，点亮榜上所有同家族模型（橙色圆点，见 CSS）
  // 同时把该模型在象限图上的散点圈出来（表格 ↔ 图表双向联动）
  let litFamily = null;
  const clearLitFamily = () => {
    if (litFamily === null) return;
    tbody.querySelectorAll("tr.family-lit").forEach((el) => el.classList.remove("family-lit"));
    litFamily = null;
  };
  tbody.addEventListener("mouseover", (event) => {
    const tr = event.target.closest("tr");
    const family = tr && tr.dataset.family ? tr.dataset.family : null;
    if (family !== litFamily) {
      clearLitFamily();
      if (family !== null) {
        litFamily = family;
        tbody
          .querySelectorAll(`tr[data-family="${CSS.escape(family)}"]`)
          .forEach((el) => el.classList.add("family-lit"));
      }
    }
    const model = tr && tr.dataset.model ? tr.dataset.model : null;
    setChartHighlight(model ? new Set([model]) : null);
  });
  tbody.addEventListener("mouseleave", () => {
    clearLitFamily();
    setChartHighlight(null);
  });

  // 成本局部对比：hover 某成本数字时，以上下 ±5 行为窗口，
  // 高于基准的标红、低于基准的标蓝，基准本身加粗；离开后整列恢复灰色
  let costBaselineRow = -1;
  const clearCostCompare = () => {
    if (costBaselineRow === -1) return;
    tbody.classList.remove("cost-compare-active");
    tbody
      .querySelectorAll(".cost-baseline, .cost-above, .cost-below")
      .forEach((el) => el.classList.remove("cost-baseline", "cost-above", "cost-below"));
    costBaselineRow = -1;
  };
  tbody.addEventListener("mouseover", (event) => {
    const cell = event.target.closest("td.cost-cell");
    if (!cell || cell.dataset.cost === undefined) {
      clearCostCompare();
      return;
    }
    const rowIndex = Array.prototype.indexOf.call(tbody.children, cell.parentElement);
    if (rowIndex === -1 || rowIndex === costBaselineRow) return;
    clearCostCompare();
    costBaselineRow = rowIndex;
    const baseline = Number(cell.dataset.cost);
    tbody.classList.add("cost-compare-active");
    cell.classList.add("cost-baseline");
    const rows = tbody.children;
    const from = Math.max(0, rowIndex - 5);
    const to = Math.min(rows.length - 1, rowIndex + 5);
    for (let i = from; i <= to; i += 1) {
      if (i === rowIndex) continue;
      const target = rows[i].querySelector("td.cost-cell");
      if (!target || target.dataset.cost === undefined) continue;
      const value = Number(target.dataset.cost);
      if (value > baseline) {
        target.classList.add("cost-above");
      } else if (value < baseline) {
        target.classList.add("cost-below");
      }
    }
  });
  tbody.addEventListener("mouseleave", clearCostCompare);

  table.appendChild(tbody);
  container.appendChild(table);
}

// 数据集免责声明：由 datasets.json 条目的 disclaimerKey 指定 i18n 文案
// （当前仅总榜声明“排序只代表作者大致印象，具体水平看各子项”）
function renderTableDisclaimer() {
  const box = elements.tableDisclaimer;
  if (!box) return;
  const dataset = state.manifest.find(
    (entry) => buildDatasetKey(entry) === state.currentDatasetKey
  );
  const key = dataset && dataset.disclaimerKey;
  const text = key ? t(key, undefined, "") : "";
  box.hidden = !text;
  box.textContent = text;
}

function renderTableNote() {
  const note = elements.tableNote;
  if (!note) return;
  // 百分制切换开启且有结果时，在表下给出折算规则说明
  const percentActive =
    state.scoreScale === "percent" &&
    scoreScaleApplicable() &&
    state.filteredRows.length > 0;
  const indexActive =
    indexColumnsActive() &&
    state.headers.includes(INDEX_PERF_HEADER) &&
    state.filteredRows.length > 0;
  note.hidden = !percentActive && !indexActive;
  note.innerHTML = "";
  if (percentActive) {
    const line = document.createElement("p");
    line.textContent = t("percent.note");
    note.appendChild(line);
  }
  if (indexActive) {
    note.appendChild(buildIndexNote());
  }
}

// 两个指数的口径说明：一行摘要常驻，完整公式折叠在 details 里
function buildIndexNote() {
  const wrapper = document.createElement("div");
  wrapper.className = "index-note";

  const costLabel =
    state.costBasis === "sub"
      ? t("controls.costBasis.option.sub")
      : t("controls.costBasis.option.api");
  const summary = document.createElement("p");
  summary.className = "index-note-summary";
  summary.textContent = t("index.note.summary", { cost: costLabel });
  wrapper.appendChild(summary);

  const details = document.createElement("details");
  details.className = "index-note-details";
  const toggle = document.createElement("summary");
  toggle.textContent = t("index.note.toggle");
  details.appendChild(toggle);

  const body = document.createElement("div");
  body.className = "index-note-body";
  t("index.note.detail")
    .split("\n")
    .filter(Boolean)
    .forEach((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      body.appendChild(paragraph);
    });
  details.appendChild(body);
  wrapper.appendChild(details);
  return wrapper;
}

function toggleSort(columnIndex) {
  if (state.sort.columnIndex === columnIndex) {
    if (state.sort.direction === "asc") {
      state.sort.direction = "desc";
    } else if (state.sort.direction === "desc") {
      state.sort = { columnIndex: null, direction: null };
    } else {
      state.sort.direction = "asc";
    }
  } else {
    state.sort = { columnIndex, direction: "asc" };
  }

  applyFiltersAndRender();
}

function updateMeta(dataset = null) {
  const meta = elements.datasetMeta;
  if (!dataset) {
    const activeDataset =
      state.manifest.find((entry) => buildDatasetKey(entry) === state.currentDatasetKey) ?? null;
    if (!activeDataset) {
      meta.classList.remove("active");
      meta.innerHTML = "";
      return;
    }
    dataset = activeDataset;
  }

  const total = state.rows.length;
  const filtered = state.filteredRows.length;
  const categoryLabel = getCategoryLabel(dataset.category);
  const datasetsForCategory = getDatasetsForCategory(dataset.category);
  const reportCount = datasetsForCategory.length;
  const datasetTitle = dataset.title
    ? translateDatasetTitle(dataset.title)
    : t(DEFAULT_DATASET_TITLE_KEY);
  const datasetLabel = `${getDatasetDateLabel(dataset)} · ${datasetTitle}`;

  const recordsLabel =
    filtered !== total
      ? t("meta.records.withTotal", { count: filtered, total })
      : t("meta.records.single", { count: filtered });

  // 补充口径信息：满分（子项数据集）与快照标记（历史月）
  const extraSpans = [];
  if (dataset.matrixSource === "snapshot") {
    extraSpans.push(`<span>${t("meta.snapshot")}</span>`);
  }
  if (Number.isFinite(Number(dataset.fullScore))) {
    extraSpans.push(`<span>${t("meta.fullScore", { score: dataset.fullScore })}</span>`);
  }

  meta.innerHTML = `
    <span>${t("meta.category", { label: categoryLabel })}</span>
    <span>${t("meta.dataset", { label: datasetLabel })}</span>
    <span>${recordsLabel}</span>
    <span>${t("meta.datasetCount", { count: reportCount })}</span>
    ${extraSpans.join("")}
  `;

  // 榜单卡：当前数据集能画排行榜时才出现（矩阵恒可，明细表需要模型列 + 得分列）
  if (shareCard.canShareBoard()) {
    const shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.className = "dataset-share-button";
    shareButton.dataset.shareBoard = "1";
    shareButton.textContent = t("share.button.board");
    meta.appendChild(shareButton);
  }

  meta.classList.add("active");
}

function showPlaceholder(message) {
  const container = elements.tableContainer;
  container.classList.remove("mobile-cards");
  container.innerHTML = `<div class="placeholder" role="status">${message}</div>`;
  renderTableNote();
  renderTableDisclaimer();
}

/* ---------------- 视图切换 ---------------- */

function setView(view, { sync = true } = {}) {
  const nextView = VALID_VIEWS.has(view) ? view : "board";
  state.view = nextView;

  // 榜单作为容器视图不显示选中态（选中体现在类别标签上）
  if (elements.viewTabTrends) {
    elements.viewTabTrends.classList.toggle("active", nextView === "trends");
  }
  if (elements.boardView) {
    elements.boardView.hidden = nextView !== "board";
  }
  if (elements.trendsSection) {
    elements.trendsSection.hidden = nextView !== "trends";
  }
  // 趋势视图下类别不显示选中态（回到榜单时恢复当前类别的选中态）
  if (elements.categoryNav) {
    setActiveCategory(nextView === "board" ? state.currentCategory : null);
  }

  if (nextView === "trends") {
    state.trends.category = resolveInitialTrendsCategory();
    if (elements.trendsCategorySelect) {
      elements.trendsCategorySelect.value = state.trends.category || "";
    }
    ensureTrendsData().then(renderTrends);
  } else {
    if (!state.currentDatasetKey && state.currentCategory) {
      handleCategoryChange(state.currentCategory);
    } else {
      updateChartVisibility();
      renderChart();
    }
  }

  if (sync) {
    syncHashFromState();
  }
}

function resolveInitialTrendsCategory() {
  if (state.trends.category && TRENDS_SUPPORTED.has(state.trends.category)) {
    return state.trends.category;
  }
  if (TRENDS_SUPPORTED.has(state.currentCategory)) {
    return state.currentCategory;
  }
  // 按固定的类别顺序取第一个有数据的，而不是依赖 manifest 排列顺序
  const available = new Set(state.manifest.map((entry) => entry.category));
  const preferred = CATEGORY_ORDER.find(
    (category) => TRENDS_SUPPORTED.has(category) && available.has(category)
  );
  return preferred || "logic";
}

function buildTrendsCategoryOptions() {
  if (!elements.trendsCategorySelect || !state.manifest.length) return;
  const seen = new Set();
  const categories = state.manifest
    .map((entry) => entry.category)
    .filter((category) => {
      if (!TRENDS_SUPPORTED.has(category) || seen.has(category)) return false;
      seen.add(category);
      return true;
    });
  categories.sort((a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b));
  setSelectOptions(
    elements.trendsCategorySelect,
    categories.map((category) => ({ value: category, label: getCategoryLabel(category) })),
    state.trends.category || resolveInitialTrendsCategory()
  );
}

/* ---------------- 趋势视图 ---------------- */

function findChartModelIndex(headers) {
  const direct = headers.indexOf("模型");
  if (direct !== -1) return direct;
  // vision 早期文件模型列表头为空，位于“报告日期”之后。
  if (headers[0] === "报告日期" && headers.length > 1) return 1;
  return -1;
}

async function ensureTrendsData() {
  const category = state.trends.category;
  if (!category || !TRENDS_SUPPORTED.has(category)) {
    state.trends.months = [];
    state.trends.models = [];
    return;
  }
  if (state.trends.loadedCategory === category && state.trends.months.length) {
    return;
  }

  state.trends.loading = true;
  renderTrendsStatus();

  const config = CATEGORY_CHART_CONFIG[category];
  const entries = state.manifest
    .filter((entry) => entry.category === category && (entry.title === "月榜" || !entry.title))
    .sort((a, b) => (a.reportDate < b.reportDate ? -1 : a.reportDate > b.reportDate ? 1 : 0))
    .slice(-TRENDS_MAX_MONTHS);

  const months = await Promise.all(
    entries.map(async (entry) => {
      try {
        const { headers, rows } = await fetchCsvDataset(entry.csv);
        const scoreIndex = config.scoreFallbacks.reduce(
          (found, candidate) => (found !== -1 ? found : headers.indexOf(candidate)),
          -1
        );
        const modelIndex = findChartModelIndex(headers);
        if (scoreIndex === -1 || modelIndex === -1) return null;

        const scored = [];
        rows.forEach((cells) => {
          const name = String(cells[modelIndex] || "").trim();
          const score = parseSortableNumber(cells[scoreIndex]);
          if (!name || score === null) return;
          scored.push({ name, score });
        });
        if (!scored.length) return null;

        scored.sort((a, b) => b.score - a.score);
        const n = scored.length;
        const ranks = new Map();
        scored.forEach((item, index) => {
          if (ranks.has(item.name)) return;
          ranks.set(item.name, {
            rank: index + 1,
            percentile: n > 1 ? ((n - index - 1) / (n - 1)) * 100 : 100,
            score: item.score,
            cohortSize: n,
          });
        });
        return { key: entry.reportDate, label: entry.reportDate, ranks };
      } catch (error) {
        console.warn("Trends: skipping", entry.csv, error);
        return null;
      }
    })
  );

  state.trends.months = months.filter(Boolean);
  state.trends.loadedCategory = category;
  state.trends.loading = false;
  buildTrendsModelList();
}

function buildTrendsModelList() {
  const months = state.trends.months;
  const latestByModel = new Map();
  months.forEach((month, monthIndex) => {
    month.ranks.forEach((value, name) => {
      const prev = latestByModel.get(name);
      if (!prev || monthIndex >= prev.monthIndex) {
        latestByModel.set(name, { monthIndex, percentile: value.percentile });
      }
    });
  });

  const cutoff = Math.max(0, months.length - TRENDS_RECENT_MONTHS);
  const models = [...latestByModel.entries()]
    .filter(([, value]) => value.monthIndex >= cutoff)
    .map(([name, value]) => ({ name, percentile: value.percentile }))
    .sort((a, b) => b.percentile - a.percentile);

  state.trends.models = models;
  const validNames = new Set(models.map((model) => model.name));
  state.trends.selected = new Set([...state.trends.selected].filter((name) => validNames.has(name)));
  if (!state.trends.selected.size) {
    models.slice(0, TRENDS_DEFAULT_SELECTED).forEach((model) => state.trends.selected.add(model.name));
  }
}

function renderTrends() {
  if (state.view !== "trends" || !elements.trendsSection) return;
  renderTrendsStatus();
  if (state.trends.loading) return;

  const hasData = state.trends.months.length > 0;
  if (elements.modelPicker) {
    elements.modelPicker.style.display = hasData ? "" : "none";
  }
  const chartWrap = elements.trendsCanvas ? elements.trendsCanvas.parentElement : null;
  if (chartWrap) {
    chartWrap.style.display = hasData && state.trends.selected.size ? "" : "none";
  }

  if (!hasData) {
    if (trendsChartInstance) {
      trendsChartInstance.destroy();
      trendsChartInstance = null;
    }
    if (elements.trendsCaption) {
      elements.trendsCaption.textContent = "";
    }
    return;
  }

  renderModelPicker();
  renderTrendsChart();
  updateTrendsCaption();
}

function renderTrendsStatus() {
  if (!elements.trendsNote) return;
  const category = state.trends.category;
  if (state.trends.loading) {
    elements.trendsNote.textContent = t("trends.loading");
  } else if (!category || !TRENDS_SUPPORTED.has(category)) {
    elements.trendsNote.textContent = t("trends.unsupported");
  } else if (!state.trends.months.length) {
    elements.trendsNote.textContent = t("trends.empty");
  } else {
    elements.trendsNote.textContent = t("trends.note");
  }
}

function renderModelPicker() {
  const picker = elements.modelPicker;
  if (!picker) return;
  picker.innerHTML = "";
  state.trends.models.forEach((model) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (state.trends.selected.has(model.name) ? " selected" : "");
    chip.textContent = model.name;
    chip.addEventListener("click", () => {
      if (state.trends.selected.has(model.name)) {
        state.trends.selected.delete(model.name);
      } else {
        state.trends.selected.add(model.name);
      }
      chip.classList.toggle("selected");
      renderTrendsChart();
      const chartWrap = elements.trendsCanvas ? elements.trendsCanvas.parentElement : null;
      if (chartWrap) {
        chartWrap.style.display = state.trends.selected.size ? "" : "none";
      }
    });
    picker.appendChild(chip);
  });
}

function updateTrendsCaption() {
  if (!elements.trendsCaption) return;
  elements.trendsCaption.textContent = state.trends.months.length
    ? t(`trends.caption.${state.trends.mode}`)
    : "";
}

function isDarkThemeActive() {
  if (state.themeMode === "dark") return true;
  if (state.themeMode === "light") return false;
  return prefersDarkQuery ? prefersDarkQuery.matches : false;
}

function getVisibleTrendMonths(months, selected) {
  const firstVisibleIndex = months.findIndex((month) =>
    selected.some((name) => month.ranks.has(name))
  );
  return firstVisibleIndex === -1 ? months : months.slice(firstVisibleIndex);
}

function renderTrendsChart() {
  if (!elements.trendsCanvas || state.view !== "trends") return;
  if (!chartLibraryReady()) return;
  if (state.trends.loading || !state.trends.months.length) return;

  const months = state.trends.months;
  const selected = [...state.trends.selected];
  if (!selected.length) {
    if (trendsChartInstance) {
      trendsChartInstance.destroy();
      trendsChartInstance = null;
    }
    return;
  }

  const visibleMonths = getVisibleTrendMonths(months, selected);
  const mode = state.trends.mode;
  const palette = isDarkThemeActive() ? SERIES_PALETTE_DARK : SERIES_PALETTE_LIGHT;
  const colorIndex = new Map(state.trends.models.map((model, index) => [model.name, index]));
  const labels = visibleMonths.map((month) => month.label);

  const datasets = selected.map((name) => {
    const color = palette[(colorIndex.get(name) ?? 0) % palette.length];
    return {
      label: name,
      data: visibleMonths.map((month) => {
        const record = month.ranks.get(name);
        if (!record) return null;
        return mode === "rank" ? record.rank : Math.round(record.percentile * 10) / 10;
      }),
      borderColor: color,
      backgroundColor: color,
      borderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      spanGaps: true,
      tension: 0.25,
    };
  });

  const textColor = getCssVariable("--color-text", "#212428");
  const gridColor = getCssVariable("--color-border", "#e3e1d9");
  const panelColor = getCssVariable("--color-panel", "#ffffff");

  if (trendsChartInstance) {
    trendsChartInstance.destroy();
  }

  trendsChartInstance = new Chart(elements.trendsCanvas.getContext("2d"), {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "nearest", intersect: false },
      layout: { padding: { top: 12, right: 8 } },
      plugins: {
        legend: { display: false },
        trendEndLabels: {
          display: true,
          fontSize: 11,
          backgroundColor: panelColor,
        },
        tooltip: {
          backgroundColor: panelColor,
          titleColor: textColor,
          bodyColor: textColor,
          borderColor: gridColor,
          borderWidth: 1,
          callbacks: {
            label: (context) => {
              const record = visibleMonths[context.dataIndex].ranks.get(context.dataset.label);
              if (!record) return context.dataset.label;
              const rankText = `#${record.rank}/${record.cohortSize}`;
              const scoreText = `${t("trends.tooltip.score")}: ${record.score}`;
              return mode === "rank"
                ? `${context.dataset.label}: ${rankText} (${scoreText})`
                : `${context.dataset.label}: ${record.percentile.toFixed(1)}% (${rankText})`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 11 }, maxRotation: 45, autoSkip: true },
        },
        y:
          mode === "rank"
            ? {
                reverse: true,
                suggestedMin: 1,
                grace: "8%",
                grid: { color: gridColor },
                ticks: {
                  color: textColor,
                  font: { size: 11 },
                  precision: 0,
                  callback: (value) => (Number.isInteger(value) && value >= 1 ? value : ""),
                },
                title: { display: true, text: t("trends.mode.rank"), color: textColor, font: { size: 12 } },
              }
            : {
                min: 0,
                max: 105,
                grid: { color: gridColor },
                ticks: {
                  color: textColor,
                  font: { size: 11 },
                  callback: (value) => (value <= 100 ? `${value}%` : ""),
                },
                title: {
                  display: true,
                  text: t("trends.mode.percentile"),
                  color: textColor,
                  font: { size: 12 },
                },
              },
      },
    },
    plugins: [trendEndLabelsPlugin],
  });
}

function getCssVariable(name, fallback = "") {
  if (typeof window === "undefined") return fallback;
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

// 当前筛选结果里是否至少有一行可画点（分数与指标都能解析出数值）。
// 只有“测试中/未测试/区间值”等占位数据的数据集不会显示空的图区。
function hasChartableRows(config) {
  if (!config) return false;
  const scoreIndex = state.headers.indexOf(config.score);
  if (scoreIndex === -1) return false;
  const metricEntries = ["cost", "time", "token"]
    .map((type) => {
      const column = resolveChartColumn(config, type);
      return column ? { type, column, index: state.headers.indexOf(column) } : null;
    })
    .filter((entry) => entry && entry.index !== -1);
  if (!metricEntries.length) return false;
  return state.filteredRows.some((row) => {
    if (parseSortableNumber(row.cells[scoreIndex]) === null) return false;
    return metricEntries.some(
      (entry) => parseChartMetricValue(row.cells[entry.index], entry.type) !== null
    );
  });
}

function updateChartVisibility() {
  if (!elements.chartSection) return;

  const show =
    state.view === "board" &&
    hasChartableRows(CATEGORY_CHART_CONFIG[state.currentCategory]);

  elements.chartSection.style.display = show ? "block" : "none";
}

// Chart.js 走 CDN，加载失败时静默跳过图表（不影响表格、排序与筛选）
function chartLibraryReady() {
  return typeof window !== "undefined" && typeof window.Chart !== "undefined";
}

// 销毁象限图并清空图例/说明（数据不足以画图时用）
function resetChart() {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  state.chartHighlight = null;
  if (elements.chartCaption) {
    elements.chartCaption.textContent = "";
  }
  if (elements.chartLegend) {
    elements.chartLegend.hidden = true;
    elements.chartLegend.textContent = "";
  }
}

function renderChart() {
  if (!elements.chartCanvas || !elements.chartSection) return;
  if (!chartLibraryReady()) {
    elements.chartSection.style.display = "none";
    return;
  }

  const config = CATEGORY_CHART_CONFIG[state.currentCategory];
  if (state.view !== "board" || !config || state.filteredRows.length === 0) {
    resetChart();
    return;
  }

  // 使用 CSV 原始列名定位（非翻译后名称）
  const yAxisType = elements.yAxisSelect ? elements.yAxisSelect.value : "cost";
  const yAxisColumnName = resolveChartColumn(config, yAxisType) || config.cost;
  // 推理类别交换横纵坐标：横轴 = 指标（成本/耗时），纵轴 = 分数
  const swapped = !!config.swapAxes;

  const scoreLabelBase =
    state.currentCategory === "code"
      ? t("chart.axis.multiTurnScore")
      : t(config.scoreLabelKey || "chart.axis.maxScore");
  // 百分制显示时分数轴同步折算，保证表格与图上的数值一致
  const scoreScaleFactor =
    state.scoreScale === "percent" && Number(state.activeFullScore) > 0
      ? 100 / Number(state.activeFullScore)
      : 1;
  const scoreLabel =
    scoreScaleFactor === 1 ? scoreLabelBase : `${scoreLabelBase}${t("table.header.percentSuffix")}`;
  const metricLabel =
    yAxisType === "cost"
      ? t("chart.axis.cost")
      : yAxisType === "token"
        ? t("chart.axis.avgTokens")
        : t("chart.axis.avgTime");

  let scoreIndex = -1;
  let metricIndex = -1;

  for (let i = 0; i < state.headers.length; i++) {
    const header = state.headers[i];
    if (header === config.score) scoreIndex = i;
    if (header === yAxisColumnName) metricIndex = i;
  }
  const modelIndex = findChartModelIndex(state.headers);

  if (scoreIndex === -1 || metricIndex === -1 || modelIndex === -1) {
    resetChart();
    return;
  }

  const xAxisIndex = swapped ? metricIndex : scoreIndex;
  const yAxisIndex = swapped ? scoreIndex : metricIndex;
  const chartXLabel = swapped ? metricLabel : scoreLabel;
  const chartYLabel = swapped ? scoreLabel : metricLabel;

  const parseMetricValue = (value) => parseChartMetricValue(value, yAxisType);

  const chartData = state.filteredRows
    .map((row, rowIndex) => {
      let xValue = parseMetricValue(row.cells[xAxisIndex]);
      let yValue = parseMetricValue(row.cells[yAxisIndex]);
      const modelName = row.cells[modelIndex] || "Unknown";

      if (xValue === null || yValue === null) return null;

      if (scoreScaleFactor !== 1) {
        // 交换坐标时分数在纵轴，否则在横轴
        if (swapped) {
          yValue *= scoreScaleFactor;
        } else {
          xValue *= scoreScaleFactor;
        }
      }

      if (yAxisType === "cost" && state.locale === "en-US") {
        // 货币换算作用于指标值（交换后指标在横轴）
        if (swapped) {
          xValue = xValue / CNY_PER_USD;
        } else {
          yValue = yValue / CNY_PER_USD;
        }
      }

      return {
        x: xValue,
        y: yValue,
        label: modelName,
        rowIndex,
        isThink: row.isThink,
        logoImage: getModelLogoImage(modelName),
      };
    })
    .filter((item) => item !== null);

  if (chartData.length === 0) {
    resetChart();
    return;
  }

  // 指标数值跨度超过一个数量级时启用对数轴（成本 ¥2–¥207、token 138k–12563k）
  const metricValues = chartData.map((point) => (swapped ? point.x : point.y));
  const minMetric = Math.min(...metricValues);
  const maxMetric = Math.max(...metricValues);
  const useLogScale = minMetric > 0 && maxMetric / minMetric >= 15;

  const medianX = median(chartData.map((point) => point.x));
  const medianY = median(chartData.map((point) => point.y));
  // 分界一律取当前数据集的中位数：code_bench 子项满分不同（30/50/100），固定阈值不具可比性
  const quadrantX = medianX;
  const quadrantY = medianY;

  // 屏幕象限归属：x 大于分界在右、y 大于分界在上（数据空间 y 越大越靠上）
  // 键名与象限角标一致：tr / tl / br / bl
  const quadrantOf = (point) =>
    `${point.y >= quadrantY ? "t" : "b"}${point.x >= quadrantX ? "r" : "l"}`;
  const quadrantCounts = { tl: 0, tr: 0, bl: 0, br: 0 };
  const quadrantModels = { tl: [], tr: [], bl: [], br: [] };
  chartData.forEach((point) => {
    const key = quadrantOf(point);
    quadrantCounts[key] += 1;
    quadrantModels[key].push(point.label);
  });
  // 最优象限 = 高分 + 低指标；未交换坐标时在右下，交换后（指标在横轴）在左上
  const bestRegion = swapped ? "tl" : "br";
  const worstRegion = swapped ? "br" : "tl";
  // i18n 键按语义定义（tr=高分高指标 / br=高分低指标 / tl=低分高指标 / bl=低分低指标），
  // 这里换算成屏幕方位
  const semanticLabels = {
    tr: t(`chart.quad.${yAxisType}.tr`),
    br: t(`chart.quad.${yAxisType}.br`),
    tl: t(`chart.quad.${yAxisType}.tl`),
    bl: t(`chart.quad.${yAxisType}.bl`),
  };
  const screenLabels = swapped
    ? { tr: semanticLabels.tr, br: semanticLabels.tl, tl: semanticLabels.br, bl: semanticLabels.bl }
    : semanticLabels;

  // 中位数线标注：分数轴与指标轴各一条，数值按当前显示口径格式化
  const formatMetricValue = (value) => {
    if (yAxisType === "cost") {
      return state.locale === "en-US" ? formatUsd(value) : `¥${formatAxisNumber(value)}`;
    }
    if (yAxisType === "token") return formatTokenTick(value);
    return formatAxisNumber(value);
  };
  const formatScoreValue = (value) =>
    scoreScaleFactor === 1
      ? formatAxisNumber(value)
      : `${formatAxisNumber(value)}%`;
  const medianXLabel = t("chart.median.label", {
    value: swapped ? formatMetricValue(quadrantX) : formatScoreValue(quadrantX),
  });
  const medianYLabel = t("chart.median.label", {
    value: swapped ? formatScoreValue(quadrantY) : formatMetricValue(quadrantY),
  });

  const ctx = elements.chartCanvas.getContext("2d");
  const chartTextColor = getCssVariable("--color-text", "#212428");
  const chartGridColor = getCssVariable("--color-border", "#e3e1d9");
  const chartPanelColor = getCssVariable("--color-panel", "#ffffff");
  const chartThinkBg = getCssVariable("--color-chart-think-bg", "rgba(158, 59, 50, 0.62)");
  const chartThinkBorder = getCssVariable("--color-chart-think-border", "rgba(158, 59, 50, 1)");
  const chartDefaultBg = getCssVariable("--color-chart-default-bg", "rgba(31, 78, 121, 0.58)");
  const chartDefaultBorder = getCssVariable("--color-chart-default-border", "rgba(31, 78, 121, 1)");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: t("chart.dataset.performance"),
          data: chartData,
          backgroundColor: (context) => {
            const point = context.raw;
            if (point?.logoImage) return "rgba(0, 0, 0, 0)";
            return point && point.isThink ? chartThinkBg : chartDefaultBg;
          },
          borderColor: (context) => {
            const point = context.raw;
            if (point?.logoImage) return "rgba(0, 0, 0, 0)";
            return point && point.isThink ? chartThinkBorder : chartDefaultBorder;
          },
          borderWidth: 1.5,
          pointRadius: (context) => (context.raw?.logoImage ? MODEL_LOGO_POINT_SIZE / 2 : 5),
          pointHoverRadius: (context) =>
            context.raw?.logoImage ? MODEL_LOGO_POINT_SIZE / 2 + 2 : 7,
          pointHitRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "nearest", intersect: true },
      onHover: (event, activeElements) => {
        const target = event?.native?.target;
        if (target && target.style) {
          target.style.cursor = activeElements && activeElements.length ? "pointer" : "default";
        }
      },
      onClick: (event, activeElements) => {
        if (!activeElements || !activeElements.length) return;
        const point = chartData[activeElements[0].index];
        if (point) focusTableRow(point.label);
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: chartPanelColor,
          titleColor: chartTextColor,
          bodyColor: chartTextColor,
          borderColor: chartGridColor,
          borderWidth: 1,
          callbacks: {
            title: (items) => {
              const point = items[0]?.raw;
              return point ? point.label : "";
            },
            label: (context) => {
              const point = context.raw;
              const metricValue = swapped ? point.x : point.y;
              const metricText =
                yAxisType === "cost"
                  ? state.locale === "en-US"
                    ? formatUsd(metricValue)
                    : `¥${formatAxisNumber(metricValue)}`
                  : yAxisType === "token"
                    ? formatTokenTick(metricValue)
                    : formatAxisNumber(metricValue);
              const scoreText = formatScoreValue(swapped ? point.y : point.x);
              const region = quadrantOf(point);
              return [
                `${t("chart.tooltip.rank")}: #${point.rowIndex + 1}/${state.filteredRows.length}`,
                `${chartXLabel}: ${swapped ? metricText : scoreText}`,
                `${chartYLabel}: ${swapped ? scoreText : metricText}`,
                `${t("chart.tooltip.quadrant")}: ${screenLabels[region]}`,
              ];
            },
          },
        },
        quadrants: {
          medianX: quadrantX,
          medianY: quadrantY,
          medianXLabel,
          medianYLabel,
          bestRegion,
          worstRegion,
          bestBg: getCssVariable("--color-chart-quadrant-sweet", "rgba(58, 107, 79, 0.055)"),
          worstBg: getCssVariable("--color-chart-quadrant-worst", "rgba(158, 59, 50, 0.045)"),
          lineColor: getCssVariable("--color-chart-median-line", "rgba(111, 108, 101, 0.75)"),
          labelColor: getCssVariable("--color-chart-quadrant-label", "rgba(111, 108, 101, 0.9)"),
          tagBg: chartPanelColor,
          // 象限角标用屏幕方位，语义由 screenLabels 换算
          labels: screenLabels,
          counts: quadrantCounts,
        },
        pointLabels: {
          display: true,
          fontSize: 11,
          thinkColor: chartThinkBorder,
          defaultColor: chartDefaultBorder,
          haloColor: chartPanelColor,
          highlight: state.chartHighlight,
        },
        hoverGuide: {
          display: true,
          highlight: state.chartHighlight,
          highlightColor: chartDefaultBorder,
          activeColor: chartDefaultBorder,
          guideColor: getCssVariable("--color-chart-median-line", "rgba(111, 108, 101, 0.55)"),
          haloColor: chartPanelColor,
        },
        modelLogoPoints: {
          display: true,
          size: MODEL_LOGO_POINT_SIZE,
        },
      },
      scales: {
        x: {
          type: swapped && useLogScale ? "logarithmic" : "linear",
          beginAtZero: yAxisType === "token" && swapped && !useLogScale,
          title: {
            display: true,
            text: chartXLabel,
            color: chartTextColor,
            font: {
              size: 13,
              weight: "600",
            },
          },
          grid: {
            color: chartGridColor,
          },
          ticks: {
            color: chartTextColor,
            font: {
              size: 11,
            },
            callback: yAxisType === "token" && swapped ? formatTokenTick : undefined,
          },
        },
        y: {
          type: !swapped && useLogScale ? "logarithmic" : "linear",
          beginAtZero: yAxisType === "token" && !swapped && !useLogScale,
          title: {
            display: true,
            text: chartYLabel,
            color: chartTextColor,
            font: {
              size: 13,
              weight: "600",
            },
          },
          grid: {
            color: chartGridColor,
          },
          ticks: {
            color: chartTextColor,
            font: {
              size: 11,
            },
            callback: yAxisType === "token" && !swapped ? formatTokenTick : undefined,
          },
        },
      },
    },
    plugins: [quadrantPlugin, modelLogoPointsPlugin, pointLabelsPlugin, hoverGuidePlugin],
  });

  if (elements.chartCaption) {
    elements.chartCaption.textContent = t(`chart.caption.${yAxisType}`);
  }

  renderQuadrantLegend({
    labels: screenLabels,
    counts: quadrantCounts,
    models: quadrantModels,
    bestRegion,
    worstRegion,
    hint: t("chart.hint.click"),
  });
}

// 象限图例：四个象限的名称 + 模型数，hover 时在图上与表格里同时高亮该象限的模型
function renderQuadrantLegend({ labels, counts, models, bestRegion, worstRegion, hint }) {
  const container = elements.chartLegend;
  if (!container) return;
  container.textContent = "";

  const order = ["tl", "tr", "bl", "br"];
  order.forEach((key) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chart-legend-chip";
    if (key === bestRegion) chip.classList.add("is-best");
    if (key === worstRegion) chip.classList.add("is-worst");

    const name = document.createElement("span");
    name.className = "chart-legend-name";
    name.textContent = labels[key] || key;

    const count = document.createElement("span");
    count.className = "chart-legend-count";
    count.textContent = String(counts[key] ?? 0);

    chip.appendChild(name);
    chip.appendChild(count);
    chip.title = (models[key] || []).join("\n") || labels[key] || "";

    const names = models[key] || [];
    const enter = () => {
      setChartHighlight(new Set(names));
      highlightTableRows(new Set(names));
    };
    const leave = () => {
      setChartHighlight(null);
      highlightTableRows(null);
    };
    chip.addEventListener("mouseenter", enter);
    chip.addEventListener("focus", enter);
    chip.addEventListener("mouseleave", leave);
    chip.addEventListener("blur", leave);
    container.appendChild(chip);
  });

  if (hint) {
    const note = document.createElement("span");
    note.className = "chart-legend-hint";
    note.textContent = hint;
    container.appendChild(note);
  }
  container.hidden = false;
}

// 图表高亮集合（表格行 hover / 图例 hover 共用），仅重绘不重建图表
function setChartHighlight(labels) {
  const next = labels && labels.size ? labels : null;
  const previous = state.chartHighlight;
  if (next === previous) return;
  if (next && previous && next.size === previous.size && [...next].every((n) => previous.has(n))) {
    return;
  }
  state.chartHighlight = next;
  if (chartInstance) {
    chartInstance.options.plugins.pointLabels.highlight = next;
    chartInstance.options.plugins.hoverGuide.highlight = next;
    chartInstance.update("none");
  }
}

// 表格里高亮一组模型行（图例 hover 用）；names 为 null 时清除
function highlightTableRows(names) {
  const container = elements.tableContainer;
  if (!container) return;
  container.querySelectorAll("tbody tr[data-model]").forEach((tr) => {
    tr.classList.toggle("row-lit", Boolean(names && names.has(tr.dataset.model)));
  });
}

// 点击散点：滚动到对应表格行并闪烁提示
function focusTableRow(modelName) {
  const container = elements.tableContainer;
  if (!container) return;
  const rows = container.querySelectorAll("tbody tr[data-model]");
  for (const tr of rows) {
    if (tr.dataset.model !== modelName) continue;
    tr.scrollIntoView({ behavior: "smooth", block: "center" });
    tr.classList.remove("row-flash");
    void tr.offsetWidth; // 强制重排以重新触发动画
    tr.classList.add("row-flash");
    setChartHighlight(new Set([modelName]));
    return;
  }
}
