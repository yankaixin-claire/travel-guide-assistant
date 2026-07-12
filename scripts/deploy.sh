#!/bin/bash
# ============================================
# 旅行攻略助手 - GitHub Pages 部署脚本
# 用法：bash scripts/deploy.sh
# ============================================
set -e

echo "🚀 开始部署旅行攻略助手到 GitHub Pages..."
echo ""

# 1. 检查工作目录是否干净
if [[ -n $(git status --porcelain) ]]; then
  echo "⚠️  工作目录有未提交的更改，请先提交或暂存。"
  git status --short
  exit 1
fi

# 2. 构建
echo "📦 构建静态文件..."
npm run build

# 3. 准备部署目录
echo "📁 准备部署文件..."
DEPLOY_DIR=$(mktemp -d)
cp -r out/* "$DEPLOY_DIR/"
touch "$DEPLOY_DIR/.nojekyll"

# 4. 推送到 gh-pages
echo "📤 推送至 gh-pages 分支..."
cd "$DEPLOY_DIR"
git init
git checkout -b gh-pages
git add -A
git commit -m "Deploy: $(date '+%Y-%m-%d %H:%M:%S')"

# 获取远程地址
REPO_URL=$(cd - > /dev/null && git remote get-url origin)
git remote add origin "$REPO_URL"
git push -f origin gh-pages

# 5. 清理
cd - > /dev/null
rm -rf "$DEPLOY_DIR"

echo ""
echo "✅ 部署完成！"
echo "🌐 https://yankaixin-claire.github.io/travel-guide-assistant/"
echo ""
echo "⏱️  等待 1-2 分钟让 GitHub Pages 刷新缓存。"
