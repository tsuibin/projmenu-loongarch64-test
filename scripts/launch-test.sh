#!/usr/bin/env bash
# 在 Xvfb 上启动 code-oss 并加载测试工作区，用于验证扩展激活。
set -e
D="${HOME}/vscode-test"; REPO="$(cd "$(dirname "$0")/.." && pwd)"
export DISPLAY="${DISPLAY:-:99}"
if ! pgrep -f "Xvfb $DISPLAY" >/dev/null; then
  nohup "$D/xvfb-root/usr/bin/Xvfb" "$DISPLAY" -screen 0 1280x1024x24 >/tmp/xvfb.log 2>&1 &
  sleep 2
fi
exec "$D/code-oss-dist/VSCode-linux-loong64/bin/code-oss" \
  --extensions-dir="$D/test-extensions" \
  --user-data-dir="$D/test-userdata-final" \
  --no-sandbox --disable-gpu --disable-workspace-trust \
  "$REPO/test-workspace"
