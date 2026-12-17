#!/usr/bin/env bash
# 安装 vsix 到隔离目录并验证。用法: install-extension.sh /path/to/xxx.vsix
set -e
D="${HOME}/vscode-test"; VSIX="${1:?usage: install-extension.sh <vsix>}"
C="$D/code-oss-dist/VSCode-linux-loong64/bin/code-oss"
$C --extensions-dir="$D/test-extensions" --install-extension "$VSIX"
$C --extensions-dir="$D/test-extensions" --list-extensions --show-versions
