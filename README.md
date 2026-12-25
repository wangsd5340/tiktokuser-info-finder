**English** | [简体中文](README.zh-CN.md)

# Tiktokuser Info Finder

[![Live Demo](https://img.shields.io/badge/Live%20Demo-https%3A%2F%2Ftkuser.info%2F-blue)](https://tkuser.info/)
[![License](https://img.shields.io/badge/license-ISC-green)](LICENSE)

A self-hostable TikTok public profile lookup web app built with Express. It queries publicly accessible pages only — **no login, no cookies, no private API keys** — and ships with a clean web UI, a JSON API, and a password-protected admin dashboard.

## 🌐 Live Demo / Try It Online

**Don't want to self-host? Use the hosted version directly:**

### 👉 https://tkuser.info/

The live site runs an enhanced edition with extra tools and richer data display, including:

- Public profile lookup: https://tkuser.info/
- Video downloader, live / story / repost viewers, analytics and more — available from the navigation on https://tkuser.info/

> The live site and this repository share the same origin, but the live site includes additional non-open-source enhancements. This repository is the streamlined edition you can deploy yourself.

## Features

- **Public profile lookup** by username or numeric user ID: nickname, username, avatar, bio, follower / following / likes / video counts, account creation time, language, verified / private status
- **Estimated region**: statistically estimated from the upload location metadata of recent public videos (clearly labeled as an estimate, not registration country)
- **Latest public video**: upload time and direct link
- Extra tools and pages: link resolution, video download parsing, avatar proxy, change tracking, data analysis pages
- **Admin dashboard** at `/admin` (visit & query statistics, user feedback), protected by an admin token

## Quick Start

Requirements:

- **Node.js 18+**
- **`curl`** available in your system PATH (preinstalled on macOS / Linux / Windows 10+)
- The host must be able to reach `https://www.tiktok.com`. If TikTok is blocked or rate-limited from your network, set a proxy (`HTTP_PROXY` / `HTTPS_PROXY` env vars, honored by `curl`) or configure `FETCH_WORKER_URL`.

```bash
npm install
npm start
```

Open http://localhost:3000

### Admin dashboard

Admin URL: `http://localhost:3000/admin`

Set the login token in one of these ways:

1. **Recommended — `.env` file** (auto-loaded at startup):
   ```bash
   cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
   ```
   Edit `.env` and change `ADMIN_TOKEN` to your own strong password, then run `npm start`.
2. **Inline environment variable**:
   - Windows PowerShell: `$env:ADMIN_TOKEN="your-token"; npm start`
   - macOS / Linux: `ADMIN_TOKEN=your-token npm start`
3. **Fallback config file**: create `server/admin-config.json` containing `{"token": "your-token"}` (this file is already in `.gitignore`).
4. **Nothing configured**: a random temporary token is generated and printed in the terminal on every startup. Use it to log in.

## Environment Variables

See `.env.example` for a template.

| Variable | Description |
|---|---|
| `PORT` | Listening port, default `3000` |
| `ADMIN_TOKEN` | Password for `/admin`. Auto-generated and printed if unset |
| `FETCH_WORKER_URL` / `FETCH_WORKER_TOKEN` | Optional external fetch proxy / relay URL and token. Leave unset to fetch TikTok directly from your server |
| `JINA_FALLBACK` / `JINA_PREFIX` | Optional `r.jina.ai` reader fallback (enabled by default). Set `JINA_FALLBACK=0` to disable |
| `HTTP_PROXY` / `HTTPS_PROXY` | Optional standard proxy env vars passed through to `curl` |

## API

Main lookup endpoint (responses are cached for 10 minutes):

```bash
curl -X POST http://localhost:3000/api/lookup \
  -H "Content-Type: application/json" \
  -d '{"username": "tiktok"}'
```

Other JSON endpoints include `/api/posts`, `/api/downloader` (body `{"url": "..."}`), `/api/analysis`, `/api/tracker`, `/api/url-tracker`, `/api/avatar?url=...` and `POST /api/feedback`.

## Data Sources & Notes

- Core profile fields come from the `__UNIVERSAL_DATA_FOR_REHYDRATION__` JSON embedded in `https://www.tiktok.com/@{username}/`. If the profile page is blocked by TikTok's anti-bot, it falls back to `/embed/@{username}` and `m.tiktok.com/h5/share/usr/{id}.html`.
- Estimated region and latest video time are derived from public web pages: recent public video links are collected from `/embed/@{username}`, and each video's public page JSON provides `locationCreated` (upload region) and `createTime` (upload time).
- **Accuracy caveat**: `locationCreated` reflects the upload location metadata of a video, not necessarily the creator's home country or registration region. Treat the estimated region as a hint, and rate-limit your requests.
- The **"actual region" (account region)** field is **not** included in this open-source edition, because it depends on non-public mobile app endpoints.

## Disclaimer

This project is not affiliated with, endorsed by, or sponsored by TikTok or ByteDance Ltd. It is provided for educational and informational purposes using public data only. You are responsible for complying with TikTok's Terms of Service and applicable laws when running it.

Live site: https://tkuser.info/ · Source code: https://github.com/wangsd5340/tiktokuser-info-finder

## License

ISC
