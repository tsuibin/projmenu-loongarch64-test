# projmenu 在 loongarch64 上的测试工具与报告

`loongson.projmenu`（[源码](https://gitcode.com/qiaomartin/projmenu)，
[vsix v1.0.1](https://gitcode.com/qiaomartin/projmenu/releases/download/v1.0.1/projmenu-1.0.1.vsix)）
是一款把 `.cmenu.org`（Org 语法）渲染成 VSCode 侧栏菜单树的插件，用于编译、GDB 调试、终端执行，
与 loongson-debugger 工作流配套。

本仓库存放**在 loongarch64 本地测试该插件的工具与报告**。完整结论见 [`TEST-REPORT.md`](TEST-REPORT.md)。

## 结论速览

在 Loongnix Server 23.3 / loongarch64 / code-oss 1.100.3 上：
- VSIX 完整性 OK，纯 JS 架构无关；
- CLI 安装成功（`loongson.projmenu@1.0.1`）；
- 核心解析器测试 **20/20 通过**（`node scripts/test-parser-installed.js`）；
- GUI 中成功激活：`views.log` 出现 `projmenu.menu/files/history` 三个视图注册，无错误。

未测：人工点菜单项触发 GDB 会话的交互式操作（需真实桌面 + gdb/loongson-debugger 工具链）。

## 工具

| 文件 | 用途 |
|---|---|
| `scripts/setup-env.sh` | 下载并校验 code-oss 1.100.3 loongarch64、用户态解包 Xvfb、验证 CLI |
| `scripts/install-extension.sh <vsix>` | 安装 vsix 到隔离目录并列出已安装扩展 |
| `scripts/test-parser.js` | 对解包出的 `extracted/extension/out/orgParser.js` 跑解析器测试 |
| `scripts/test-parser-installed.js` | 对已安装扩展目录里的 `orgParser.js` 跑同样的 20 项测试 |
| `scripts/launch-test.sh` | 在 Xvfb 上启动 code-oss 并加载 `test-workspace/`，用于验证扩展激活 |
| `test-workspace/.cmenu.org` | 最小测试项目：build → compile/clean 菜单 |

## 快速流程

```bash
# 1. 环境（下载 code-oss 187MB + 校验 + Xvfb）
bash scripts/setup-env.sh

# 2. 下载 vsix 并安装
wget https://gitcode.com/qiaomartin/projmenu/releases/download/v1.0.1/projmenu-1.0.1.vsix
bash scripts/install-extension.sh projmenu-1.0.1.vsix

# 3. 核心解析器测试（无需 GUI）
cd ~/vscode-test && node <repo>/scripts/test-parser-installed.js

# 4. GUI 激活测试（后台启动后查日志）
bash scripts/launch-test.sh &
# 等待数秒，然后：
grep -i projmenu ~/vscode-test/test-userdata-final/logs/*/window1/views.log
grep -iE 'error|failed' ~/vscode-test/test-userdata-final/logs/*/window1/exthost/
```

`setup-env.sh` 使用龙芯开源社区提供的原生 loongarch64 code-oss 构建（下载页
`https://www.loongnix.cn/zh/applications/code`），sha256 与官方文件比对后才解压。

## 说明

- `code-oss` 是 Electron GUI，无 `--headless` 选项，必须经 Xvfb 提供 `DISPLAY`。
- 后台启动时参数用 `--key=value` 形式，否则值会被当成路径参数。
- 纯 JS 插件的核心逻辑（`out/*.js` 不 require vscode）可直接用 node 测，无需 GUI——这是最快的验证方式。
- 相关方法已沉淀到 `tsuibin/loongarch-kb`：`guide/tooling/vscode-extension-test-loongarch64`。
