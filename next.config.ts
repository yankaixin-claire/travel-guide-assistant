import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages 静态导出
  output: "export",

  // 项目路径前缀（GitHub Pages 项目站点）
  basePath: "/travel-guide-assistant",

  // 禁用图片优化（静态导出不支持）
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
