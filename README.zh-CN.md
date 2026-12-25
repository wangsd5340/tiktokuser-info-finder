# Tiktokuser Info Finder

[English](README.md) | **简体中文**

一个基于 TikTok **公开网页**数据的账号信息查询站。单端口 Express 服务，静态托管前端页面并提供查询 API，数据仅来自公开可访问的主页、嵌入页与移动分享页，不涉及登录态或私有数据。

## 在线体验

不想自己部署？可以直接访问线上站点：**https://tkuser.info/**

线上版开箱即用，除本仓库包含的功能外，还提供更多辅助工具与更完整的数据展示：

- 账号信息查询：https://tkuser.info/
- 视频下载、直播/故事/转发查看、数据分析等工具页：https://tkuser.info/ 首页导航进入

> 线上站点与本仓库同源，但包含部分未开源的增强功能；本仓库是可直接部署的精简版。

## 功能

- 查询 TikTok 账号公开资料：昵称、用户名、头像、简介、粉丝/关注/获赞/视频数、创建时间、语言、认证/私密状态等
- 估算地区：基于最近公开视频上传地的统计估算值（非账号注册地，页面明确标注为估算）
- 最新视频发布时间、链接解析、视频下载解析、头像代理、变化追踪、数据分析等辅助工具页
- 后台数据看板（访问 / 查询统计、用户留言），口令保护

## 快速开始

环境要求：Node.js 18+，系统自带 `curl` 命令，且运行环境能访问 `https://www.tiktok.com`（网络受限时可通过 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量或配置 `FETCH_WORKER_URL` 抓取中转）。

```bash
npm install
npm start
```

打开 `http://localhost:3000`。

后台地址 `http://localhost:3000/admin`，登录口令有两种方式：

1. **推荐**：复制 `.env.example` 为 `.env`，把里面的 `ADMIN_TOKEN` 改成自己的口令，再执行 `npm start`（也兼容 `server/admin-config.json` 的 `token` 字段，该文件已被 `.gitignore` 忽略）。也可以直接用环境变量：
   - Windows PowerShell：`$env:ADMIN_TOKEN="your-token"; npm start`
   - macOS / Linux：`ADMIN_TOKEN=your-token npm start`
2. **临时口令**：什么都不配置时，每次启动会在控制台打印一个随机临时口令，用它登录后台即可。

## 环境变量

参见 `.env.example`：

| 变量 | 说明 |
|---|---|
| `PORT` | 监听端口，默认 `3000` |
| `ADMIN_TOKEN` | 后台口令，不设置则每次启动随机生成 |
| `FETCH_WORKER_URL` / `FETCH_WORKER_TOKEN` | 可选，抓取中转服务地址与令牌；留空则本机直连 |
| `JINA_FALLBACK` / `JINA_PREFIX` | 可选，`r.jina.ai` 阅读器兜底，设为 `0` 关闭 |

## 数据来源与说明

- 主体字段来自 `https://www.tiktok.com/@{username}/` 页面内嵌的 `__UNIVERSAL_DATA_FOR_REHYDRATION__` JSON；主页被风控时回退到 `/embed/@{username}` 与 `m.tiktok.com/h5/share/usr/{id}.html`。
- 估算地区与最新视频发布时间来自公开网页端页面：从 `/embed/@{username}` 获取最近公开作品列表，再读取各视频详情页的上传地（`locationCreated`）与发布时间（`createTime`）统计得出；估算地区为估算值，仅供参考。
- 本开源版本不包含「实际地区」（App 账号地区），该字段依赖非公开的移动端接口，未在仓库中提供。
- 请遵守 TikTok 服务条款与当地法律，仅用于查询公开信息，控制请求频率，勿用于爬取或滥用。

## 免责声明

本项目与 TikTok / ByteDance 无隶属或合作关系，仅为公开信息查询的学习与演示用途。使用本项目产生的任何后果由使用者自行承担。

线上站点：https://tkuser.info/ ，项目源码：https://github.com/wangsd5340/tiktokuser-info-finder

## 许可证

ISC
