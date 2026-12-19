# code_bench v1.5

## 题目结构

| 题目              | 满分      | 内容                                             |
| --------------- | ------- | ---------------------------------------------- |
| 基础题 · 拼接(题目编写中) | 10      | 三个子项拼成端到端系统，**不限制拼接方法**（A/B/C 档系数 1.0/0.8/0.5） |
| 基础题·python      | 30 | 用python开发一个文件分享程序                               |
| 高阶题 · full_v3.2 | 100 | 3大+1小模块，开发一个coding agent |
| 高阶题 · rust v3.3 | 100  | 一个rust后端加sqlite加静态前端(rust为绝对主要)    |
| 高阶题 · cowork | 100 | 辅助教师办公 |
| 高阶题 · frontend v1beta | 100 | 根据后端开发前端 |

基础题 `core` / `server` / `web v2`（满分各 30）自 2026-12 起移入归档，不再计入实时月榜；归档成绩保留在[归档页](archive.html)，也可在榜单查询的「归档」类别中按数据集查看。

* 子项明细：[full_v3.2](full-v3-2.html) · [rust v3.3](rust-v3-3.html) · [cowork](cowork.html) · [frontend v1beta](frontend-v1beta.html)
* 历史月榜：[2026-11](monthly-2026-11.html) · [2026-10](monthly-2026-10.html) · [2026-09](monthly-2026-09.html)
* 已归档：基础题 core / server / web v2（旧版）、高阶题 full_v2、rust v1 / v2.1、旧版 web（见[归档页](archive.html)，或榜单查询的「归档」类别）

---

## 环境

debian13 x86-64 上使用 [openwebcode](https://github.com/snnh/openwebcode)

* 注：*部分模型会开启环境模拟扩展以发挥最高水平*

---

## 排行

| 模型 |
| --- |
| gpt-6.3-astra(max) |
| gpt-6.3-astra(high) |
| deepseek-flash-1214(max) |
| deepseek-flash-1017(max) |
| minimax-m4(max) |
| hy4(high) |
| kimi-k3.1-pro(high) |
| qwen4-1102(xhigh) |
| mistral-5-flash(max) |
| ernie-light-dt-1.0(max) |
| ernie-5.5-flash-preview(high) |
| mimo-v2.6-pro(thinking) |
| step-5(max) |
| claude-haiku-5.5(xhigh) |
| ernie-5.5-flash-preview(low) |
| minimax-m3.1-flash(max) |
| gpt-5.6-luna(max) |
| step-5-preview(high) |
| ... |

实时总榜见[榜单查询](./)。

---

## 说明

* token消耗未统计缓存，缓存消耗具体看细则缓存部分
* kimi订阅倍率约0.07-0.08(199档实测)
* glm5.3订阅倍率约0.08(官方api文档说明)
* glm5.3flash订阅倍率约0.26(官方api文档说明)
* qwen订阅倍率约0.16(官方api文档说明)
* gpt订阅倍率约0.044(官方订阅实测)
* deepseek订阅倍率约0.33，估算值
* mistral订阅倍率约0.1x
* step订阅倍率约0.025(官方api文档说明)
* mimo订阅倍率约0.81
* hy4按照0.25x倍率进行推算
* 千帆tokenplan倍率约0.3x
* mplan订阅倍率约0.4
* 榜单默认按积分降序，缺测（`-` / `未测试`）始终排在最后；点表头可切换升降序，第三次点击恢复默认顺序
* 现行子项满分均为 100（full_v3.2 / rust v3.3 / cowork）；归档的基础题 core / server / web v2 满分各 30，归档页与「归档」类别中按各自满分折算百分制后再比较
* 模型具体水平请按各子项分别判断，总榜顺序只代表作者大致印象

---

## 分析

1. 部分模型的具体分析详见微信公众号 热爱ai的省略号
2. haiku5.5的实际体验很差劲
3. ernie-5.5-flash-preview在不同思考强度下，前端区别极大，简单问题几乎无差别

---

## 声明

0. full项目主要反映模型从0到1的理解用户需求，规划和开发能力
1. cowork主要考验模型的意图理解、工作辅助和品味审美
2. 本bench由 github 用户 [snnh](https://github.com/snnh) 版权所有。
3. 接受模型送测(只是为了多体验更多模型)
4. 欢迎赞助token

---

## 致谢

1. 感谢shyliuli和Karpy II提供的glm5.3评测环境
