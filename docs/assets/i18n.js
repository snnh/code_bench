const SUPPORTED_LOCALES = ["zh-CN", "en-US"];
const FALLBACK_LOCALE = "zh-CN";
const STORAGE_KEY = "llm-dashboard-locale";

const LOCALE_LABELS = {
  "zh-CN": "中文",
  "en-US": "English",
};

/** @type {Record<string, Record<string, string>>} */
const TRANSLATIONS = {
  "app.title": {
    "zh-CN": "LLM Bench",
    "en-US": "LLM Bench",
  },
  "app.documentTitle": {
    "zh-CN": "LLM Bench｜榜单查询",
    "en-US": "LLM Bench | Leaderboard",
  },
  "app.metaDescription": {
    "zh-CN": "LLM Bench 追踪主流大模型在编程复刻（code_bench）与开发场景 OCR（OCR Bench）上的评测成绩，提供交互榜单、成本与 token 对比。",
    "en-US": "LLM Bench tracks leading models on coding replication (code_bench) and development-scenario OCR (OCR Bench), with interactive leaderboards, cost and token comparisons.",
  },
  "app.socialDescription": {
    "zh-CN": "LLM Bench 大模型开发能力评测：编程复刻与开发场景 OCR 榜单、成本与 token 对比。",
    "en-US": "LLM Bench: coding replication and dev-scenario OCR leaderboards — scores, costs, and token usage.",
  },
  "header.subtitle": {
    "zh-CN": "大模型开发能力评测 · 编程复刻与开发场景 OCR",
    "en-US": "LLM development benchmarks · coding & dev-scenario OCR",
  },
  "nav.bench": {
    "zh-CN": "说明",
    "en-US": "About",
  },
  "nav.ocr": {
    "zh-CN": "OCR 说明",
    "en-US": "OCR notes",
  },
  "nav.archive": {
    "zh-CN": "归档说明",
    "en-US": "Archive notes",
  },
  "footer.note": {
    "zh-CN": "欢迎star本项目",
    "en-US": "Welcome to star this project",
  },
  "controls.category.label": {
    "zh-CN": "数据类别",
    "en-US": "Category",
  },
  "controls.category.aria": {
    "zh-CN": "选择数据类别",
    "en-US": "Select data category",
  },
  "controls.dataset.label": {
    "zh-CN": "数据集",
    "en-US": "Dataset",
  },
  "controls.dataset.aria": {
    "zh-CN": "选择数据集",
    "en-US": "Choose a dataset",
  },
  "controls.sort.label": {
    "zh-CN": "排序",
    "en-US": "Sort",
  },
  "controls.sort.aria": {
    "zh-CN": "选择排序依据的列",
    "en-US": "Choose the column to sort by",
  },
  "controls.sort.default": {
    "zh-CN": "默认顺序",
    "en-US": "Default order",
  },
  "controls.sort.asc": {
    "zh-CN": "升序（点击切换为降序）",
    "en-US": "Ascending (click for descending)",
  },
  "controls.sort.desc": {
    "zh-CN": "降序（点击切换为升序）",
    "en-US": "Descending (click for ascending)",
  },
  "controls.sort.ascShort": {
    "zh-CN": "升序 ↑",
    "en-US": "Asc ↑",
  },
  "controls.sort.descShort": {
    "zh-CN": "降序 ↓",
    "en-US": "Desc ↓",
  },
  "controls.inference.label": {
    "zh-CN": "模型模式",
    "en-US": "Model mode",
  },
  "controls.inference.aria": {
    "zh-CN": "筛选模型模式",
    "en-US": "Filter model mode",
  },
  "controls.inference.option.all": {
    "zh-CN": "全部模型",
    "en-US": "All models",
  },
  "controls.inference.option.think": {
    "zh-CN": "仅推理模型",
    "en-US": "Reasoning models only",
  },
  "controls.inference.option.nonThink": {
    "zh-CN": "仅非推理模型",
    "en-US": "Non-reasoning models only",
  },
  "controls.country.label": {
    "zh-CN": "模型国家",
    "en-US": "Model country",
  },
  "controls.country.aria": {
    "zh-CN": "筛选模型国家",
    "en-US": "Filter model country",
  },
  "controls.country.option.all": {
    "zh-CN": "全部模型",
    "en-US": "All models",
  },
  "controls.country.option.china": {
    "zh-CN": "中国模型",
    "en-US": "Chinese models",
  },
  "controls.country.option.usa": {
    "zh-CN": "美国模型",
    "en-US": "US models",
  },
  "controls.country.option.other": {
    "zh-CN": "其他模型",
    "en-US": "Other models",
  },
  "controls.scoreScale.label": {
    "zh-CN": "分数显示",
    "en-US": "Score scale",
  },
  "controls.scoreScale.aria": {
    "zh-CN": "切换分数显示方式",
    "en-US": "Switch score scale",
  },
  "controls.scoreScale.option.raw": {
    "zh-CN": "原始分",
    "en-US": "Raw",
  },
  "controls.costBasis.label": {
    "zh-CN": "成本口径",
    "en-US": "Cost basis",
  },
  "controls.costBasis.aria": {
    "zh-CN": "切换性价比指数使用的成本口径",
    "en-US": "Switch the cost basis used by the cost-performance index",
  },
  "controls.costBasis.option.api": {
    "zh-CN": "API 价",
    "en-US": "API price",
  },
  "controls.costBasis.option.sub": {
    "zh-CN": "订阅折算",
    "en-US": "Subscription",
  },
  "percent.note": {
    "zh-CN": "百分制显示：积分按子项满分折算并加 %（如 26.2/30 → 87.3%）。",
    "en-US": "Percent mode: score ÷ full score × 100, shown with “%” (e.g. 26.2/30 → 87.3%).",
  },
  "share.board.indexNote": {
    "zh-CN": "性价比 / 性效比按含金量口径",
    "en-US": "indices use the value curve",
  },
  "index.note.summary": {
    "zh-CN": "性价比 = 含金量 ÷ 成本 ÷ 100（成本口径：{{cost}}）；性效比 = 含金量 × 100 ÷ (输出token − 10k)。",
    "en-US": "Cost performance = value ÷ cost ÷ 100 (cost basis: {{cost}}); Token efficiency = value × 100 ÷ (output tokens − 10k).",
  },
  "index.note.toggle": {
    "zh-CN": "查看含金量与口径说明",
    "en-US": "How it is calculated",
  },
  "index.note.detail": {
    "zh-CN": "含金量 f(x)：x≤40 取 0.9x；40<x≤70 取 36+2(x−40)；x>70 取 96+7.5·ln(1+(x−70)/5)。40 分以内是基础能力，按九折计入；40~70 是实力区间，每分权重翻倍；70 以上继续增值但增速放缓。\n性价比 = f(积分) ÷ 成本 ÷ 100。成本口径可在工具栏切换：API 价为官方/中转价格折算，订阅折算为套餐折算；无订阅价时按 API 价 0.4x 推定，数值前标 ≈。\n性效比 = f(积分) × 100 ÷ (输出token − 10k)。每个模型都有不可省略的基础输出 token，先扣除再衡量效率；输出 token ≤ 10k 显示 —。\n两个指数仅对 code 明细（现行子项）计算，数值不做归一，底色按对数刻度着色，缺测始终排在最后。",
    "en-US": "Value curve f(x): 0.9x for x≤40; 36+2(x−40) for 40<x≤70; 96+7.5·ln(1+(x−70)/5) for x>70. Scores up to 40 are baseline, counted at 90%; 40-70 is the capability band with double weight per point; above 70 value keeps rising but decelerates.\nCost performance = f(score) ÷ cost ÷ 100. Switch the cost basis in the toolbar: API price is the list/relay price, subscription is the plan equivalent; when no subscription price exists, API price × 0.4 is assumed and marked with ≈.\nToken efficiency = f(score) × 100 ÷ (output tokens − 10k). Every run has an unavoidable baseline output, which is deducted first; output tokens ≤ 10k shows —.\nBoth indices are computed only for the current sub-items, are not normalized, use a logarithmic background scale, and missing values always sort last.",
  },
  "controls.search.label": {
    "zh-CN": "搜索",
    "en-US": "Search",
  },
  "controls.search.aria": {
    "zh-CN": "按模型或字段筛选",
    "en-US": "Filter by model or column",
  },
  "controls.search.placeholder": {
    "zh-CN": "按模型或字段关键字过滤",
    "en-US": "Filter models or columns",
  },
  "placeholders.loadingError": {
    "zh-CN": "加载数据失败，请稍后重试。",
    "en-US": "Failed to load data. Please try again soon.",
  },
  "placeholders.loadingData": {
    "zh-CN": "正在加载数据资源...",
    "en-US": "Loading data resources...",
  },
  "placeholders.noDatasets": {
    "zh-CN": "未找到任何数据集",
    "en-US": "No datasets found.",
  },
  "placeholders.loadingCategory": {
    "zh-CN": "正在加载数据集列表...",
    "en-US": "Loading dataset list...",
  },
  "placeholders.emptyCategory": {
    "zh-CN": "该类别暂无可用数据。",
    "en-US": "No datasets available for this category.",
  },
  "placeholders.datasetNotFound": {
    "zh-CN": "无法找到所选数据集。",
    "en-US": "The selected dataset could not be found.",
  },
  "placeholders.loadingTable": {
    "zh-CN": "正在加载表格...",
    "en-US": "Loading table...",
  },
  "placeholders.noScores": {
    "zh-CN": "该子项暂无成绩，等待补充。",
    "en-US": "No results yet for this sub-item.",
  },
  "placeholders.selectDataset": {
    "zh-CN": "请选择数据集开始浏览。",
    "en-US": "Select a dataset to start exploring.",
  },
  "placeholders.noMatches": {
    "zh-CN": "当前筛选条件下没有匹配的记录。",
    "en-US": "No records match the current filters.",
  },
  "errors.manifestLoad": {
    "zh-CN": "无法加载清单：{{status}}",
    "en-US": "Unable to load dataset manifest: {{status}}",
  },
  "errors.csvLoad": {
    "zh-CN": "无法加载 CSV：{{path}}",
    "en-US": "Unable to load CSV: {{path}}",
  },
  "category.code": {
    "zh-CN": "代码(废弃)",
    "en-US": "Code(Outdated)",
  },
  "category.logic": {
    "zh-CN": "推理",
    "en-US": "Logic",
  },
  "category.vision": {
    "zh-CN": "视觉",
    "en-US": "Vision",
  },
  "category.code_total": {
    "zh-CN": "code总榜",
    "en-US": "Code Overall",
  },
  "category.code_detail": {
    "zh-CN": "code明细",
    "en-US": "Code Detail",
  },
  "category.code_archive": {
    "zh-CN": "归档",
    "en-US": "Archive",
  },
  "category.code_history": {
    "zh-CN": "历史模型",
    "en-US": "Legacy Models",
  },
  "category.ocr_bench": {
    "zh-CN": "OCR Bench",
    "en-US": "OCR Bench",
  },
  "dataset.title.history": {
    "zh-CN": "历史模型",
    "en-US": "Legacy models",
  },
  "dataset.label.archived": {
    "zh-CN": "归档",
    "en-US": "Archived",
  },
  "dataset.title.default": {
    "zh-CN": "主要数据",
    "en-US": "Primary data",
  },
  "dataset.disclaimer.codeTotal": {
    "zh-CN": "免责声明：总榜顺序只代表作者的大致印象；模型具体水平请按照具体子项分别判断。",
    "en-US":
      "Disclaimer: the overall ranking only reflects the author's rough impression — judge each model by its individual sub-item results.",
  },
  "dataset.title.monthly": {
    "zh-CN": "月榜",
    "en-US": "Monthly ranking",
  },
  "dataset.title.averageByLanguage": {
    "zh-CN": "各语言平均成绩",
    "en-US": "Average score by language",
  },
  "dataset.title.total": {
    "zh-CN": "基础题总分",
    "en-US": "Basic total",
  },
  "dataset.title.core": {
    "zh-CN": "core",
    "en-US": "Core",
  },
  "dataset.title.server": {
    "zh-CN": "server",
    "en-US": "Server",
  },
  "dataset.title.web": {
    "zh-CN": "web",
    "en-US": "Web",
  },
  "dataset.title.webV2": {
    "zh-CN": "web v2",
    "en-US": "Web v2",
  },
  "dataset.title.full": {
    "zh-CN": "full",
    "en-US": "Full",
  },
  "dataset.title.fullV3": {
    "zh-CN": "full_v3",
    "en-US": "Full v3",
  },
  "dataset.title.fullV32": {
    "zh-CN": "full_v3.2",
    "en-US": "Full v3.2",
  },
  "dataset.title.fullV2": {
    "zh-CN": "full_v2",
    "en-US": "Full v2",
  },
  "dataset.title.advancedTotal": {
    "zh-CN": "高阶题总分",
    "en-US": "Advanced total",
  },
  "dataset.title.rust": {
    "zh-CN": "rust",
    "en-US": "Rust",
  },
  "dataset.title.frontendV1Beta": {
    "zh-CN": "frontend v1beta",
    "en-US": "frontend v1beta",
  },
  "dataset.title.cowork": {
    "zh-CN": "cowork",
    "en-US": "Cowork",
  },
  "dataset.title.rustV21": {
    "zh-CN": "rust v2.1",
    "en-US": "Rust v2.1",
  },
  "dataset.title.rustV33": {
    "zh-CN": "rust v3.3",
    "en-US": "Rust v3.3",
  },
  "dataset.title.rustV3": {
    "zh-CN": "rust v3",
    "en-US": "Rust v3",
  },
  "dataset.title.shortPrompt": {
    "zh-CN": "短提示榜",
    "en-US": "Short-prompt leaderboard",
  },
  "dataset.title.officialPrompt": {
    "zh-CN": "官方推荐提示词榜",
    "en-US": "Official-prompt leaderboard",
  },
  "dataset.title.categoryDiagnosis": {
    "zh-CN": "类别诊断",
    "en-US": "Category diagnosis",
  },
  "dataset.title.difficultyDiagnosis": {
    "zh-CN": "难度诊断",
    "en-US": "Difficulty diagnosis",
  },
  "table.header.reportDate": {
    "zh-CN": "报告日期",
    "en-US": "Report Date",
  },
  "table.header.model": {
    "zh-CN": "模型",
    "en-US": "Model",
  },
  "table.header.rawScore": {
    "zh-CN": "原始分数",
    "en-US": "Raw Score",
  },
  "table.header.rawMedian": {
    "zh-CN": "原始中位",
    "en-US": "Raw Median",
  },
  "table.header.runtimeErrors": {
    "zh-CN": "运行异常",
    "en-US": "Runtime Errors",
  },
  "table.header.syntaxErrors": {
    "zh-CN": "语法错误",
    "en-US": "Syntax Errors",
  },
  "table.header.zeroRate": {
    "zh-CN": "0分率",
    "en-US": "Zero-score Rate",
  },
  "table.header.totalErrors": {
    "zh-CN": "总异常",
    "en-US": "Total Errors",
  },
  "table.header.maxScore": {
    "zh-CN": "极限分数",
    "en-US": "Max",
  },
  "table.header.medianScore": {
    "zh-CN": "中位分数",
    "en-US": "Median",
  },
  "table.header.medianGap": {
    "zh-CN": "中位差距",
    "en-US": "Gap",
  },
  "table.header.avgTimeSeconds": {
    "zh-CN": "平均耗时(秒)",
    "en-US": "Avg Time (s)",
  },
  "table.header.avgLines": {
    "zh-CN": "平均代码行",
    "en-US": "Avg Lines of Code",
  },
  "table.header.costCny": {
    "zh-CN": "成本(元)",
    "en-US": "Cost (USD)",
  },
  "table.header.notes": {
    "zh-CN": "备注",
    "en-US": "Notes",
  },
  "table.header.usageCostCny": {
    "zh-CN": "使用成本(元)",
    "en-US": "Usage Cost (USD)",
  },
  "table.header.errorsAfterFix": {
    "zh-CN": "修复后异常",
    "en-US": "Errors After Fix",
  },
  "table.header.adjustedMaxScore": {
    "zh-CN": "修正极限",
    "en-US": "Max Score After Fix",
  },
  "table.header.scoreDelta": {
    "zh-CN": "分差",
    "en-US": "Score Gap",
  },
  "table.header.releaseDate": {
    "zh-CN": "发布时间",
    "en-US": "Release Date",
  },
  "table.header.change": {
    "zh-CN": "变更",
    "en-US": "Changed",
  },
  "table.header.multiTurnScore": {
    "zh-CN": "多轮总分",
    "en-US": "Multi-turn Score",
  },
  "table.header.avgTokens": {
    "zh-CN": "平均Token",
    "en-US": "Avg Tokens",
  },
  "table.header.avgTimePerSecond": {
    "zh-CN": "平均耗时/s",
    "en-US": "Avg Time (sec.)",
  },
  "table.header.avgLength": {
    "zh-CN": "平均长度",
    "en-US": "Avg Length",
  },
  "table.header.avgLengthChars": {
    "zh-CN": "平均长度(字)",
    "en-US": "Avg Length (chars)",
  },
  "table.header.errorRate": {
    "zh-CN": "异常率",
    "en-US": "Error Rate",
  },
  "table.header.totalRounds": {
    "zh-CN": "总轮数",
    "en-US": "Total Rounds",
  },
  "table.header.cost": {
    "zh-CN": "成本",
    "en-US": "Cost",
  },
  "table.header.pricePerMillion": {
    "zh-CN": "价格(元/百万)",
    "en-US": "Price ($ / 1M)",
  },
  "table.header.finalUnavailable": {
    "zh-CN": "最终不可用",
    "en-US": "Final Unavailable",
  },
  "table.header.testCostCny": {
    "zh-CN": "测试成本(元)",
    "en-US": "Test Cost ($)",
  },
  "table.header.testTime": {
    "zh-CN": "测试时间",
    "en-US": "Test Time",
  },
  "table.header.percentScale": {
    "zh-CN": "百分制",
    "en-US": "Percent",
  },
  "table.header.percentSuffix": {
    "zh-CN": "（百分制）",
    "en-US": " (percent)",
  },
  "table.matrix.advancedLabel": {
    "zh-CN": "{{title}}(高阶)",
    "en-US": "{{title}} (Advanced)",
  },
  "table.matrix.advancedBadge": {
    "zh-CN": "高阶",
    "en-US": "Adv",
  },
  "table.header.changeSinceLast": {
    "zh-CN": "较上次变更",
    "en-US": "Changed",
  },
  "table.header.firstRoundScore": {
    "zh-CN": "首轮总分",
    "en-US": "First-round Score",
  },
  "table.header.usageCost": {
    "zh-CN": "使用成本",
    "en-US": "Usage Cost",
  },
  "table.header.totalScore": {
    "zh-CN": "总积分",
    "en-US": "Total Score",
  },
  "table.header.score": {
    "zh-CN": "积分",
    "en-US": "Score",
  },
  "table.header.costApiPrice": {
    "zh-CN": "成本(折算API价格)",
    "en-US": "Cost (API list price)",
  },
  "table.header.subscriptionEquivalent": {
    "zh-CN": "订阅折算",
    "en-US": "Subscription equivalent",
  },
  "table.header.tokensExclCache": {
    "zh-CN": "token(不算缓存)",
    "en-US": "Tokens (excl. cache)",
  },
  "table.header.outputTokens": {
    "zh-CN": "输出token",
    "en-US": "Output tokens",
  },
  "table.header.perfIndex": {
    "zh-CN": "性价比",
    "en-US": "Cost performance",
  },
  "table.header.effIndex": {
    "zh-CN": "性效比",
    "en-US": "Token efficiency",
  },
  "table.header.cache": {
    "zh-CN": "缓存",
    "en-US": "Cache",
  },
  "table.header.accessChannel": {
    "zh-CN": "接入渠道",
    "en-US": "Access channel",
  },
  "table.header.accessMethod": {
    "zh-CN": "接入方式",
    "en-US": "Access method",
  },
  "table.header.rank": {
    "zh-CN": "排名",
    "en-US": "Rank",
  },
  "table.header.scheme": {
    "zh-CN": "方案",
    "en-US": "Approach",
  },
  "table.header.bestScheme": {
    "zh-CN": "最佳方案",
    "en-US": "Best approach",
  },
  "table.header.records": {
    "zh-CN": "记录",
    "en-US": "Records",
  },
  "table.header.finalScore": {
    "zh-CN": "最终积分",
    "en-US": "Final score",
  },
  "table.header.categoryWeighted": {
    "zh-CN": "类别加权",
    "en-US": "Category-weighted",
  },
  "table.header.globalMean": {
    "zh-CN": "全局均值",
    "en-US": "Global mean",
  },
  "table.header.weakestCategory": {
    "zh-CN": "最弱类别",
    "en-US": "Weakest category",
  },
  "table.header.weakestDifficulty": {
    "zh-CN": "最弱难度",
    "en-US": "Weakest difficulty",
  },
  "table.header.strictUsableRate": {
    "zh-CN": "严格可用率",
    "en-US": "Strict usable rate",
  },
  "table.header.completionRate": {
    "zh-CN": "完成率",
    "en-US": "Completion rate",
  },
  "table.header.safetyScore": {
    "zh-CN": "安全分",
    "en-US": "Safety score",
  },
  "table.header.avgNed": {
    "zh-CN": "平均 NED",
    "en-US": "Avg NED",
  },
  "table.header.report": {
    "zh-CN": "报告",
    "en-US": "Report",
  },
  "table.header.category": {
    "zh-CN": "类别",
    "en-US": "Category",
  },
  "table.header.categoryScore": {
    "zh-CN": "类别分",
    "en-US": "Category score",
  },
  "table.header.difficulty": {
    "zh-CN": "难度",
    "en-US": "Difficulty",
  },
  "table.header.difficultyScore": {
    "zh-CN": "难度分",
    "en-US": "Difficulty score",
  },
  "table.header.severe": {
    "zh-CN": "severe",
    "en-US": "Severe",
  },
  "table.reasoningBadge": {
    "zh-CN": "推理",
    "en-US": "Reasoning",
  },
  "table.mobile.moreFields": {
    "zh-CN": "更多字段",
    "en-US": "More fields",
  },
  "table.mobile.unnamedField": {
    "zh-CN": "未命名字段",
    "en-US": "Unnamed field",
  },
  "table.mobile.unknownModel": {
    "zh-CN": "未命名模型",
    "en-US": "Unnamed model",
  },
  "meta.category": {
    "zh-CN": "<strong>类别：</strong>{{label}}",
    "en-US": "<strong>Category:</strong>{{label}}",
  },
  "meta.dataset": {
    "zh-CN": "<strong>数据集：</strong>{{label}}",
    "en-US": "<strong>Dataset:</strong>{{label}}",
  },
  "meta.records.single": {
    "zh-CN": "<strong>记录数：</strong>{{count}}",
    "en-US": "<strong>Rows:</strong>{{count}}",
  },
  "meta.records.withTotal": {
    "zh-CN": "<strong>记录数：</strong>{{count}} / {{total}}",
    "en-US": "<strong>Rows:</strong>{{count}} / {{total}}",
  },
  "meta.datasetCount": {
    "zh-CN": "<strong>该类别数据集：</strong>{{count}} 个",
    "en-US": "<strong>Datasets in category:</strong>{{count}}",
  },
  "meta.fullScore": {
    "zh-CN": "<strong>满分：</strong>{{score}}",
    "en-US": "<strong>Full score:</strong>{{score}}",
  },
  "meta.snapshot": {
    "zh-CN": "<strong>快照：</strong>月末数据，不随子项更新",
    "en-US": "<strong>Snapshot:</strong> month-end data, frozen",
  },
  "language.switcher.aria": {
    "zh-CN": "切换站点语言",
    "en-US": "Switch site language",
  },
  "language.switcher.toggle": {
    "zh-CN": "切换为 {{target}}",
    "en-US": "Switch to {{target}}",
  },
  "theme.switcher.aria": {
    "zh-CN": "切换站点主题",
    "en-US": "Switch site theme",
  },
  "theme.switcher.toggle": {
    "zh-CN": "主题：{{mode}}",
    "en-US": "Theme: {{mode}}",
  },
  "theme.mode.system": {
    "zh-CN": "跟随系统",
    "en-US": "System",
  },
  "theme.mode.light": {
    "zh-CN": "浅色",
    "en-US": "Light",
  },
  "theme.mode.dark": {
    "zh-CN": "深色",
    "en-US": "Dark",
  },
  "chart.yAxis.label": {
    "zh-CN": "纵轴指标",
    "en-US": "Y-Axis Metric",
  },
  "chart.xAxis.label": {
    "zh-CN": "横轴指标",
    "en-US": "X-Axis Metric",
  },
  "chart.yAxis.aria": {
    "zh-CN": "选择纵轴指标",
    "en-US": "Select Y-axis metric",
  },
  "chart.xAxis.aria": {
    "zh-CN": "选择横轴指标",
    "en-US": "Select X-axis metric",
  },
  "chart.yAxis.option.cost": {
    "zh-CN": "成本",
    "en-US": "Cost",
  },
  "chart.yAxis.option.time": {
    "zh-CN": "平均耗时",
    "en-US": "Average Time",
  },
  "chart.yAxis.option.token": {
    "zh-CN": "Token 效率",
    "en-US": "Token Efficiency",
  },
  "chart.axis.multiTurnScore": {
    "zh-CN": "多轮总分",
    "en-US": "Multi-turn Score",
  },
  "chart.axis.maxScore": {
    "zh-CN": "极限分数",
    "en-US": "Max Score",
  },
  "chart.axis.points": {
    "zh-CN": "积分",
    "en-US": "Score",
  },
  "chart.axis.avgTime": {
    "zh-CN": "平均耗时(秒)",
    "en-US": "Average Time (seconds)",
  },
  "chart.axis.avgTokens": {
    "zh-CN": "平均 Token",
    "en-US": "Average Tokens",
  },
  "chart.tooltip.model": {
    "zh-CN": "模型",
    "en-US": "Model",
  },
  "chart.tooltip.rank": {
    "zh-CN": "榜内名次",
    "en-US": "Rank",
  },
  "chart.tooltip.quadrant": {
    "zh-CN": "象限",
    "en-US": "Quadrant",
  },
  "chart.median.label": {
    "zh-CN": "中位 {{value}}",
    "en-US": "Median {{value}}",
  },
  "chart.hint.click": {
    "zh-CN": "悬停看数值 · 点击散点定位到表格行",
    "en-US": "Hover for values · click a point to jump to its row",
  },
  "chart.dataset.performance": {
    "zh-CN": "模型性能",
    "en-US": "Model Performance",
  },
  "chart.axis.cost": {
    "zh-CN": "成本(元)",
    "en-US": "Cost (USD)",
  },
  "chart.caption.cost": {
    "zh-CN": "性能 × 成本象限分布（虚线为当前数据集的中位数；成本为区间时取下界）",
    "en-US":
      "Performance vs. cost quadrants (dashed lines mark the medians of the current dataset; cost ranges use their lower bound; CNY converted to USD at 6.9)",
  },
  "chart.caption.time": {
    "zh-CN": "性能 × 耗时象限分布（虚线为当前数据集的中位数）",
    "en-US": "Performance vs. latency quadrants (dashed lines mark the medians of the current dataset)",
  },
  "chart.caption.token": {
    "zh-CN": "性能 × Token 象限分布（虚线为当前数据集的中位数；token 越多表示越费 token）",
    "en-US":
      "Performance vs. token quadrants (dashed lines mark the medians of the current dataset; higher means more tokens)",
  },
  "chart.quad.cost.tr": {
    "zh-CN": "高价旗舰",
    "en-US": "Premium",
  },
  "chart.quad.cost.br": {
    "zh-CN": "性价比区",
    "en-US": "Best value",
  },
  "chart.quad.cost.tl": {
    "zh-CN": "性价失衡",
    "en-US": "Poor value",
  },
  "chart.quad.cost.bl": {
    "zh-CN": "经济入门",
    "en-US": "Budget",
  },
  "chart.quad.time.tr": {
    "zh-CN": "高性能 · 高耗时",
    "en-US": "Strong, slow",
  },
  "chart.quad.time.br": {
    "zh-CN": "高性能 · 低耗时",
    "en-US": "Strong, fast",
  },
  "chart.quad.time.tl": {
    "zh-CN": "低性能 · 高耗时",
    "en-US": "Weak, slow",
  },
  "chart.quad.time.bl": {
    "zh-CN": "低性能 · 低耗时",
    "en-US": "Light, fast",
  },
  "chart.quad.token.tr": {
    "zh-CN": "高性能 · 高 Token",
    "en-US": "Strong, token-heavy",
  },
  "chart.quad.token.br": {
    "zh-CN": "Token 高效区",
    "en-US": "Token efficient",
  },
  "chart.quad.token.tl": {
    "zh-CN": "Token 低效区",
    "en-US": "Token inefficient",
  },
  "chart.quad.token.bl": {
    "zh-CN": "轻量入门",
    "en-US": "Lightweight",
  },
  "view.board": {
    "zh-CN": "榜单",
    "en-US": "Leaderboard",
  },
  "view.trends": {
    "zh-CN": "趋势",
    "en-US": "Trends",
  },
  "view.tabs.aria": {
    "zh-CN": "切换视图",
    "en-US": "Switch view",
  },
  "trends.category.label": {
    "zh-CN": "数据类别",
    "en-US": "Category",
  },
  "trends.category.aria": {
    "zh-CN": "选择趋势视图的数据类别",
    "en-US": "Select category for trends",
  },
  "trends.mode.label": {
    "zh-CN": "排名方式",
    "en-US": "Ranking",
  },
  "trends.mode.aria": {
    "zh-CN": "选择排名方式",
    "en-US": "Select ranking mode",
  },
  "trends.mode.percentile": {
    "zh-CN": "当月百分位",
    "en-US": "Monthly percentile",
  },
  "trends.mode.rank": {
    "zh-CN": "当月名次",
    "en-US": "Monthly rank",
  },
  "trends.loading": {
    "zh-CN": "正在汇总历史数据…",
    "en-US": "Aggregating historical data…",
  },
  "trends.unsupported": {
    "zh-CN": "该类别为等级制结果，暂不支持跨月排名趋势。",
    "en-US": "This category reports letter grades; ranking trends are not available.",
  },
  "trends.empty": {
    "zh-CN": "暂无可用的历史数据。",
    "en-US": "No historical data available.",
  },
  "trends.note": {
    "zh-CN":
      "说明：评测题目逐月更换，绝对分数不可跨月直接比较；本图展示各模型在当月参评集合中的相对位置（点击上方标签可增删模型）。",
    "en-US":
      "Note: benchmark questions rotate monthly, so raw scores are not comparable across months. This chart shows each model's relative position within that month's cohort (toggle models via the tags above).",
  },
  "trends.caption.percentile": {
    "zh-CN": "图 2. 当月百分位走势（100 = 当月最佳）",
    "en-US": "Fig. 2. Monthly percentile trend (100 = best of the month)",
  },
  "trends.caption.rank": {
    "zh-CN": "图 2. 当月名次走势（1 = 当月最佳）",
    "en-US": "Fig. 2. Monthly rank trend (1 = best of the month)",
  },
  "trends.picker.aria": {
    "zh-CN": "选择要对比的模型",
    "en-US": "Select models to compare",
  },
  "trends.tooltip.score": {
    "zh-CN": "当月得分",
    "en-US": "Score",
  },
  "notes.heading": {
    "zh-CN": "说明与分析",
    "en-US": "Notes & Analysis",
  },
  "notes.intro": {
    "zh-CN": "以下内容由各评测的 Markdown 数据源自动生成，随榜单同步更新。",
    "en-US": "The notes below are generated from each benchmark's Markdown source and update with the leaderboard (maintained in Chinese).",
  },
  "notes.source": {
    "zh-CN": "数据源：{{path}}",
    "en-US": "Source: {{path}}",
  },
  "notes.section.analysis": {
    "zh-CN": "分析",
    "en-US": "Analysis",
  },
  "notes.section.statement": {
    "zh-CN": "声明",
    "en-US": "Statement",
  },
  "notes.section.thanks": {
    "zh-CN": "致谢",
    "en-US": "Acknowledgements",
  },
  "overlay.close": {
    "zh-CN": "关闭",
    "en-US": "Close",
  },
  "detail.title": {
    "zh-CN": "{{item}} · 成绩明细",
    "en-US": "{{item}} · score detail",
  },
  "detail.openHint": {
    "zh-CN": "点击查看 {{model}} 在「{{item}}」的明细",
    "en-US": "Click for {{model}}'s {{item}} detail",
  },
  "detail.rawScore": {
    "zh-CN": "原始分 {{value}}",
    "en-US": "Raw {{value}}",
  },
  "detail.percentValue": {
    "zh-CN": "百分制 {{value}}",
    "en-US": "Percent {{value}}",
  },
  "detail.fullScore": {
    "zh-CN": "满分 {{value}}",
    "en-US": "Full score {{value}}",
  },
  "detail.noScore": {
    "zh-CN": "该子项暂无成绩",
    "en-US": "No score for this sub-item",
  },
  "detail.rank": {
    "zh-CN": "列内名次",
    "en-US": "Rank in column",
  },
  "detail.best": {
    "zh-CN": "列最优",
    "en-US": "Column best",
  },
  "detail.gap": {
    "zh-CN": "距最优",
    "en-US": "Gap to best",
  },
  "detail.bestTag": {
    "zh-CN": "已是列最优",
    "en-US": "Column best",
  },
  "detail.median": {
    "zh-CN": "列中位",
    "en-US": "Column median",
  },
  "detail.distribution": {
    "zh-CN": "列内分布",
    "en-US": "Distribution",
  },
  "detail.distributionHint": {
    "zh-CN": "每个点是一个模型，横轴为该子项得分；当前模型已加粗标出。",
    "en-US": "Each dot is a model along the sub-item score axis; the current model is highlighted.",
  },
  "detail.fields": {
    "zh-CN": "该子项明细",
    "en-US": "Sub-item details",
  },
  "detail.archived": {
    "zh-CN": "该子项已归档，仅保留当月得分；可查看当月快照页。",
    "en-US": "This sub-item is archived; only the monthly score is kept. See the monthly snapshot page.",
  },
  "detail.noFields": {
    "zh-CN": "该子项暂无更多字段。",
    "en-US": "No extra fields for this sub-item.",
  },
  "detail.openDataset": {
    "zh-CN": "在子项榜单中查看",
    "en-US": "Open in sub-item board",
  },
  "detail.openPage": {
    "zh-CN": "题目说明",
    "en-US": "Task notes",
  },
  "detail.openSnapshot": {
    "zh-CN": "查看当月快照",
    "en-US": "Monthly snapshot",
  },
  "detail.compareAdd": {
    "zh-CN": "加入对比",
    "en-US": "Add to compare",
  },
  "detail.compareRemove": {
    "zh-CN": "移出对比",
    "en-US": "Remove from compare",
  },
  "detail.share": {
    "zh-CN": "生成成绩卡",
    "en-US": "Share card",
  },
  "compare.title": {
    "zh-CN": "模型对比（{{count}} 个）",
    "en-US": "Model comparison ({{count}})",
  },
  "compare.bar.label": {
    "zh-CN": "对比 {{count}}/{{max}}",
    "en-US": "Compare {{count}}/{{max}}",
  },
  "compare.open": {
    "zh-CN": "对比",
    "en-US": "Compare",
  },
  "compare.clear": {
    "zh-CN": "清空",
    "en-US": "Clear",
  },
  "compare.share": {
    "zh-CN": "生成对比卡",
    "en-US": "Comparison card",
  },
  "compare.limit": {
    "zh-CN": "最多同时对比 {{max}} 个模型",
    "en-US": "Compare at most {{max}} models",
  },
  "compare.needTwo": {
    "zh-CN": "请至少选择 2 个模型",
    "en-US": "Select at least 2 models",
  },
  "compare.empty": {
    "zh-CN": "所选模型暂无可对比的成绩。",
    "en-US": "No comparable scores for the selected models.",
  },
  "compare.toggle.add": {
    "zh-CN": "加入对比",
    "en-US": "Add to compare",
  },
  "compare.toggle.remove": {
    "zh-CN": "移出对比",
    "en-US": "Remove from compare",
  },
  "compare.column.item": {
    "zh-CN": "子项",
    "en-US": "Sub-item",
  },
  "compare.column.field": {
    "zh-CN": "字段",
    "en-US": "Field",
  },
  "compare.section.chart": {
    "zh-CN": "各子项得分（百分制）",
    "en-US": "Sub-item scores (percent)",
  },
  "compare.section.subItems": {
    "zh-CN": "子项明细",
    "en-US": "Sub-item breakdown",
  },
  "compare.section.subItemsHint": {
    "zh-CN": "每格为该模型在该子项的得分、列内名次与成本/token；每行最优值加粗。",
    "en-US": "Each cell shows the score, rank in column, and cost/token; the best value per row is bold.",
  },
  "compare.section.current": {
    "zh-CN": "当前数据集字段",
    "en-US": "Current dataset fields",
  },
  "share.title.single": {
    "zh-CN": "成绩卡 · {{model}}",
    "en-US": "Score card · {{model}}",
  },
  "share.title.compare": {
    "zh-CN": "对比卡 · {{count}} 个模型",
    "en-US": "Comparison card · {{count}} models",
  },
  "share.footer": {
    "zh-CN": "数据来源：LLM Bench · snnh.github.io/code_bench",
    "en-US": "Source: LLM Bench · snnh.github.io/code_bench",
  },
  "share.generated": {
    "zh-CN": "生成于 {{date}}",
    "en-US": "Generated {{date}}",
  },
  "share.items": {
    "zh-CN": "{{count}} 个子项",
    "en-US": "{{count}} sub-items",
  },
  "share.moreItems": {
    "zh-CN": "…等 {{count}} 个子项未展示",
    "en-US": "…and {{count}} more sub-items",
  },
  "share.rank.matrix": {
    "zh-CN": "总榜名次",
    "en-US": "Overall rank",
  },
  "share.rank.current": {
    "zh-CN": "当前榜单名次",
    "en-US": "Rank here",
  },
  "share.section.scores": {
    "zh-CN": "子项成绩",
    "en-US": "Sub-item scores",
  },
  "share.section.compare": {
    "zh-CN": "子项对比",
    "en-US": "Sub-item comparison",
  },
  "share.compare.heading": {
    "zh-CN": "模型对比",
    "en-US": "Comparison",
  },
  "share.compare.meta": {
    "zh-CN": "{{models}} 个模型 · {{items}} 个子项",
    "en-US": "{{models}} models · {{items}} sub-items",
  },
  "share.compare.statsHint": {
    "zh-CN": "第二行为该子项的成本 · 输出token（逐子项统计，不含缓存命中）",
    "en-US": "Second line: cost · output tokens for that sub-item (per sub-item, cache hits excluded)",
  },
  "share.title.board": {
    "zh-CN": "榜单卡 · {{dataset}}",
    "en-US": "Leaderboard card · {{dataset}}",
  },
  "share.board.defaultTitle": {
    "zh-CN": "当前榜单",
    "en-US": "Current ranking",
  },
  "share.board.rank": {
    "zh-CN": "名次",
    "en-US": "Rank",
  },
  "share.board.model": {
    "zh-CN": "模型",
    "en-US": "Model",
  },
  "share.board.total": {
    "zh-CN": "共 {{count}} 个模型",
    "en-US": "{{count}} models",
  },
  "share.board.ranked": {
    "zh-CN": "展示前 {{count}} 名",
    "en-US": "top {{count}} shown",
  },
  "share.button.board": {
    "zh-CN": "分享榜单",
    "en-US": "Share ranking",
  },
  "share.hint": {
    "zh-CN": "卡片尺寸 1200×675（2× 导出），可直接粘贴到社交平台或文档。",
    "en-US": "1200×675 card (exported at 2×); paste it into social posts or docs.",
  },
  "share.download": {
    "zh-CN": "下载 PNG",
    "en-US": "Download PNG",
  },
  "share.copyImage": {
    "zh-CN": "复制图片",
    "en-US": "Copy image",
  },
  "share.copyLink": {
    "zh-CN": "复制链接",
    "en-US": "Copy link",
  },
  "share.copiedImage": {
    "zh-CN": "图片已复制到剪贴板",
    "en-US": "Image copied to clipboard",
  },
  "share.copiedLink": {
    "zh-CN": "链接已复制",
    "en-US": "Link copied",
  },
  "share.copyImageUnsupported": {
    "zh-CN": "当前环境不支持复制图片，请改用下载",
    "en-US": "Copying images is not supported here; use download instead",
  },
  "share.copyLinkUnsupported": {
    "zh-CN": "当前环境不支持复制链接",
    "en-US": "Copying links is not supported here",
  },
  "share.noData": {
    "zh-CN": "该模型暂无可分享的子项成绩",
    "en-US": "No sub-item scores to share for this model",
  },
};

const listeners = new Set();

let currentLocale = detectInitialLocale();
setDocumentLocale(currentLocale);

function detectInitialLocale() {
  const stored = readStoredLocale();
  if (stored) return stored;

  const browserPreferred = detectBrowserLocale();
  if (browserPreferred) return browserPreferred;

  return FALLBACK_LOCALE;
}

function readStoredLocale() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED_LOCALES.includes(stored)) {
      return stored;
    }
  } catch (error) {
    console.warn("Unable to read stored locale:", error);
  }
  return null;
}

function detectBrowserLocale() {
  const navigatorLocales = [];
  if (Array.isArray(navigator.languages)) {
    navigatorLocales.push(...navigator.languages);
  }
  if (navigator.language) {
    navigatorLocales.push(navigator.language);
  }
  for (const locale of navigatorLocales) {
    const normalized = normalizeLocale(locale);
    if (normalized) {
      return normalized;
    }
  }
  return null;
}

function normalizeLocale(locale) {
  if (!locale || typeof locale !== "string") return null;
  const trimmed = locale.trim();
  if (!trimmed) return null;
  if (SUPPORTED_LOCALES.includes(trimmed)) {
    return trimmed;
  }
  const short = trimmed.split("-")[0];
  if (short === "zh") return "zh-CN";
  if (short === "en") return "en-US";
  return null;
}

function setDocumentLocale(locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
}

/**
 * Translate message by key.
 * @param {string} key
 * @param {Record<string, string|number>} [replacements]
 * @param {string} [fallbackValue]
 */
function t(key, replacements = undefined, fallbackValue = key) {
  const messages = TRANSLATIONS[key];
  let template =
    (messages && messages[currentLocale]) ||
    (messages && messages[FALLBACK_LOCALE]) ||
    fallbackValue;
  if (replacements && typeof template === "string") {
    template = Object.entries(replacements).reduce((acc, [name, value]) => {
      const pattern = new RegExp(`{{\\s*${escapeRegExp(name)}\\s*}}`, "g");
      return acc.replace(pattern, String(value));
    }, template);
  }
  return template;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Update locale and notify listeners.
 * @param {string} locale
 */
function setLocale(locale) {
  if (!SUPPORTED_LOCALES.includes(locale)) {
    throw new Error(`Unsupported locale: ${locale}`);
  }
  if (locale === currentLocale) {
    return;
  }
  currentLocale = locale;
  setDocumentLocale(locale);
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch (error) {
    console.warn("Unable to persist locale:", error);
  }
  for (const listener of listeners) {
    try {
      listener(currentLocale);
    } catch (error) {
      console.error("Locale listener error:", error);
    }
  }
}

function getCurrentLocale() {
  return currentLocale;
}

function getLocaleLabel(locale) {
  return LOCALE_LABELS[locale] || locale;
}

function onLocaleChange(listener) {
  if (typeof listener !== "function") return () => {};
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export {
  SUPPORTED_LOCALES,
  FALLBACK_LOCALE,
  getCurrentLocale,
  getLocaleLabel,
  onLocaleChange,
  setLocale,
  t,
};
