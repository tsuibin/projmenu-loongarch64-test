# projmenu (loongson-debugger VSCode 插件) 本地测试报告

日期：2026-12-17。环境：Loongnix Server 23.3 / loongarch64 / 内核 6.6.52。

被测对象：
- 源码：https://gitcode.com/qiaomartin/projmenu
- 二进制：https://gitcode.com/qiaomartin/projmenu/releases/download/v1.0.1/projmenu-1.0.1.vsix
- 插件：`loongson.projmenu` v1.0.1，纯 JS 扩展（无原生二进制，架构无关），`engines.vscode = ^1.74.0`。
  功能：把项目里的 `.cmenu.org`（Org 语法）编译成侧边栏可点击菜单树，用于编译（VSCode Task）、
  GDB 调试（cppdbg，支持 `target remote`）、集成/外部终端执行、JS 脚本。与 loongson-debugger 工作流配套。

## 测试环境准备

本机无 VSCode，从龙芯开源社区下载了 **code-oss 1.100.3 loongarch64**：
- `VSCode-linux-loong64-1.100.3.tar.gz`（187 MB），sha256 与官方 `.sha256` 一致
  （`8be41e52e05177cf…`）。
- 解压后 `code-oss` 是原生 LoongArch ELF，`code-oss --version` 输出 `1.100.3 / loong64`。
- 显示：用 userspace 的 `Xvfb`（xorg-x11-server-Xvfb 1.20.14，dnf download + rpm2cpio 解包）提供
  `DISPLAY=:99`，因为 code-oss 是 Electron GUI 应用，无 `--headless` 选项。

## 测试结果（全部通过）

### 1. VSIX 完整性与架构无关性
```
unzip -t projmenu-1.0.1.vsix  -> No errors detected
扩展文件：全部 .js/.json/.md/.txt/.org/.map，无任何原生二进制/架构特定文件
```

### 2. CLI 安装（真实 code-oss）
```
code-oss --install-extension projmenu-1.0.1.vsix
  -> Extension 'projmenu-1.0.1.vsix' was successfully installed.
code-oss --list-extensions --show-versions
  -> loongson.projmenu@1.0.1
```
扩展安装到 `test-extensions/loongson.projmenu-1.0.1/`，`package.json` 解析正常：15 个命令、
3 个视图（projmenu.menu / files / history）、14 个激活事件、`main=./out/extension.js` 存在。

### 3. 核心解析器测试（node 直接调用真实编译产物）
用 node v22 写测试脚本（`test-parser-installed.js`），直接 require 已安装扩展的
`out/orgParser.js`（该模块不依赖 vscode），针对插件自带 `.cmenu.org`（含 `#+INCLUDE: .tools.org`）：
```
=== RESULT: 20 passed, 0 failed ===
```
覆盖：导出 API、`cleanHeading`（标题/tags/TODO/注释）、`loadMenuFile`（含 INCLUDE 展开、
preamble 代码块）、`parseMenuOrg`（菜单树：build/compile/clean、gdb from include、命令 make）、
`expandHome`。

### 4. 真实 GUI 启动 + 扩展激活
在 Xvfb 显示上，用测试工作区（含一个 `.cmenu.org`：build → compile/clean）启动 code-oss：
```
Xvfb :99 启动成功
code-oss 主进程 + zygote + GPU process 均运行（Electron 正常起来）
```
关键激活证据（`logs/.../window1/views.log`）：
```
Added views:projmenu.menu,projmenu.files,projmenu.history in workbench.view.extension.projmenu
```
`exthost.log` 显示 extension host 正常启动并激活内置扩展，**无任何 projmenu 相关错误**。
→ projmenu 在真实 code-oss 1.100.3 loongarch64 上成功激活，三个侧边栏视图成功注册。

## 结论

projmenu v1.0.1 在 loongarch64 本地环境（Loongnix Server 23.3 + code-oss 1.100.3）上：
- **安装成功**（CLI 安装 + list 确认）
- **核心功能正常**（org 解析、INCLUDE 展开、菜单树生成，20/20 测试通过）
- **GUI 中成功激活**（扩展宿主加载、三个视图注册、无错误）

该插件是纯 JS、架构无关，与 loongarch64 无兼容性问题。由于是无显示服务器环境（用 Xvfb 模拟），
未做人工点击菜单项触发 Task/GDB 会话的交互式验证——这部分需要真实桌面与 gdb/loongson-debugger 工具链。

## 复用命令

```bash
# 解包 vsix
unzip -q projmenu-1.0.1.vsix -d extracted

# 核心解析器测试（无需 VSCode）
node test-parser-installed.js

# CLI 安装
code-oss --extensions-dir=./test-extensions --install-extension projmenu-1.0.1.vsix
code-oss --extensions-dir=./test-extensions --list-extensions --show-versions

# GUI 激活测试（需 DISPLAY）
Xvfb :99 -screen 0 1280x1024x24 &
DISPLAY=:99 code-oss --extensions-dir=./test-extensions \
  --user-data-dir=./test-userdata-final --no-sandbox --disable-gpu ./test-workspace
# 然后检查 <userdata>/logs/*/window1/views.log 里的 projmenu 视图注册
```
