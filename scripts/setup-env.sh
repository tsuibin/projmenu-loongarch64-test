#!/usr/bin/env bash
# 准备 loongarch64 上的 VSCode 插件测试环境：code-oss 1.100.3 + Xvfb（均非 root 用户态解包）。
set -e
D="${HOME}/vscode-test"; mkdir -p "$D"; cd "$D"

echo "=== 1. 下载 code-oss 1.100.3 loongarch64 (187MB) + 校验 ==="
U_COD=https://ftp.loongnix.cn/electron/code/code-oss-v1.100.3/VSCode-linux-loong64-1.100.3.tar.gz
[ -f VSCode-linux-loong64-1.100.3.tar.gz ] || wget -c "$U_COD"
EXP=$(wget -qO- "$U_COD.sha256" | awk '{print $1}')
ACT=$(sha256sum VSCode-linux-loong64-1.100.3.tar.gz | awk '{print $1}')
echo "sha256 expected=$EXP actual=$ACT"
[ "$EXP" = "$ACT" ] || { echo "SHA256 MISMATCH"; exit 1; }
[ -d code-oss-dist ] || { mkdir code-oss-dist; tar xzf VSCode-linux-loong64-1.100.3.tar.gz -C code-oss-dist; }

echo "=== 2. userspace Xvfb ==="
dnf download --destdir . xorg-x11-server-Xvfb
mkdir -p xvfb-root
for r in xorg-x11-server-Xvfb-*.rpm; do rpm2cpio "$r" | (cd xvfb-root && cpio -idm --quiet); done
chmod +x xvfb-root/usr/bin/Xvfb

echo "=== 3. 验证 code-oss CLI ==="
./code-oss-dist/VSCode-linux-loong64/bin/code-oss --version
echo "DONE. 启动测试见 TEST-REPORT.md 第 4 节。"
