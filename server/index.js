/**
 * Tiktokuser Info Finder - 后端服务
 * 单端口 HTTP 服务，静态托管前端 + 提供 TikTok 公开数据查询 API
 */
const express = require('express');
const path = require('path');
const https = require('https');
const { lookupUser } = require('./lib/tiktok');
const analytics = require('./lib/analytics');

// 读取项目根目录 .env（如存在），不覆盖已有环境变量；无需额外依赖
try {
  const envRaw = require('fs').readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
  for (const line of envRaw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let val = m[2];
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = val;
  }
} catch {}

const app = express();
const PORT = process.env.PORT || 3000;

// 后台口令：优先读取环境变量 ADMIN_TOKEN；未设置时读取 server/admin-config.json 里的 token；都没有才随机生成
let ADMIN_TOKEN = String(process.env.ADMIN_TOKEN || '').trim();
if (!ADMIN_TOKEN) {
  try {
    const cfg = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'admin-config.json'), 'utf8'));
    if (cfg && cfg.token) ADMIN_TOKEN = String(cfg.token).trim();
  } catch (e) {}
}
if (!ADMIN_TOKEN) {
  ADMIN_TOKEN = 'wbadmin-' + require('crypto').randomBytes(6).toString('hex');
  console.log('[admin] 未配置口令，本次启动的临时口令：' + ADMIN_TOKEN);
}

app.use(express.json({ limit: '1mb' }));

// ---------- 访问埋点：只记录真实页面导航，排除静态资源、后台、API、爬虫与扫描路径 ----------
const PAGE_SEGMENTS = new Set(['api', 'blog', 'disclaimer', 'faq', 'full-analysis', 'index', 'privacy', 'terms',
  'tiktok_live_viewer', 'tiktok_reposts_viewer', 'tiktok_story_viewer', 'tiktok_video_downloader', 'tracker', 'url-tracker']);
function isRealPage(p) {
  if (p === '/') return true;
  if (!p.startsWith('/')) return false;
  let seg = p.slice(1);
  if (seg.endsWith('.html')) seg = seg.slice(0, -5);
  return PAGE_SEGMENTS.has(seg);
}
app.use((req, res, next) => {
  try {
    const p = req.path;
    const ua = String(req.headers['user-agent'] || '').trim();
    const accept = String(req.headers.accept || '');
    // 过滤平台健康检查 / 探针 / 脚本爬虫，避免虚高访问量
    const isProbe = !ua || /kube-probe|healthcheck|health-check|GoogleHC|ELB-HealthChecker|UptimeRobot|Pingdom|WorkBuddy-Health/i.test(ua)
      || /curl\/|python|wget|spider|crawl|scrapy|httpclient|okhttp|go-http|java\/|libwww|headless|monitor|uptime/i.test(ua);
    const isPage = req.method === 'GET' && !isProbe && accept.includes('text/html') && isRealPage(p);
    if (isPage) analytics.recordVisit(req);
  } catch (e) { console.error('visit tracking failed', e.message); }
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

// 简单内存缓存
const cache = new Map();
function cached(key, ttl, fn) {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && now - hit.t < hit.ttl) return hit.v;
  return Promise.resolve().then(fn).then((v) => {
    const effTtl = typeof ttl === 'function' ? ttl(v) : ttl;
    cache.set(key, { t: now, ttl: effTtl, v });
    return v;
  });
}

// ---------- 1. 用户查询（真实数据） ----------
app.post('/api/lookup', async (req, res) => {
  const username = (req.body.username || '').trim();
  if (!username) return res.status(400).json({ error: '请输入用户名' });
  try {
    // 字段齐全的结果缓存 10 分钟；估算地区/最新发布时间缺项（多为上游超时）只缓存 60 秒以便重试恢复
    const data = await cached(
      'lookup:' + username.toLowerCase(),
      (v) => (v && (v.estimatedRegion === 'N/A' || v.latestPostAt === 'N/A') ? 60 * 1000 : 10 * 60 * 1000),
      () => lookupUser(username)
    );
    analytics.recordQuery(username, req);
    res.json({ ok: true, data });
  } catch (e) {
    res.status(e.code === 'NOT_FOUND' ? 404 : 502).json({
      ok: false,
      error: e.message || '查询失败',
      code: e.code || 'ERROR',
    });
  }
});

// ---------- 辅助：解析 TikTok 短链 ----------
function resolveRedirect(url, depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 8) return reject(new Error('too many redirects'));
    const lib = url.startsWith('https:') ? https : require('http');
    const req = lib.request(url, {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' },
    }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
        r.resume();
        const next = r.headers.location.startsWith('http') ? r.headers.location : new URL(r.headers.location, url).href;
        return resolve(resolveRedirect(next, depth + 1));
      }
      r.resume();
      resolve({ finalUrl: url, status: r.statusCode });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

// ---------- 2. URL Tracker ----------
app.post('/api/url-tracker', async (req, res) => {
  let url = (req.body.url || '').trim();
  if (!url) return res.status(400).json({ ok: false, error: '请输入链接' });
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  try {
    const { finalUrl } = await resolveRedirect(url);
    const u = new URL(finalUrl);
    const videoMatch = finalUrl.match(/\/video\/(\d+)/);
    const userMatch = finalUrl.match(/\/@([A-Za-z0-9._]+)/);
    const photoMatch = finalUrl.match(/\/photo\/(\d+)/);
    const id = videoMatch || photoMatch;
    const created = id ? new Date(Number(BigInt(id[1]) >> 32n) * 1000) : null;
    res.json({
      ok: true,
      data: {
        originalUrl: req.body.url.trim(),
        finalUrl,
        domain: u.hostname,
        videoId: id ? id[1] : null,
        username: userMatch ? userMatch[1] : null,
        type: photoMatch ? 'photo' : videoMatch ? 'video' : 'profile',
        createdTimestamp: created && !isNaN(created.getTime()) ? created.toISOString() : null,
        createdUnix: id ? Number(BigInt(id[1]) >> 32n) : null,
      },
    });
  } catch (e) {
    res.status(502).json({ ok: false, error: '无法解析该链接：' + e.message });
  }
});

// ---------- 3. 视频下载解析 ----------
const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileP = promisify(execFile);
async function curlText(url, timeout = 40) {
  const { stdout } = await execFileP('curl',
    ['-sSL', '--max-time', String(timeout), ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []), '-A',
     'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
     '-e', 'https://www.tiktok.com/', url],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: timeout * 1000 + 5000 });
  return stdout;
}

app.post('/api/downloader', async (req, res) => {
  let url = (req.body.url || '').trim();
  if (!url) return res.status(400).json({ ok: false, error: '请输入链接' });
  try {
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    const { finalUrl } = await resolveRedirect(url);
    const m = finalUrl.match(/\/video\/(\d+)/);
    if (!m) return res.status(400).json({ ok: false, error: '无法从链接中识别视频 ID' });
    const id = m[1];
    // 解析 TikTok 视频页 SSR 数据
    let html = '';
    try { html = await curlText(finalUrl); } catch {}
    let videoUrl = null, cover = null, title = '', music = null;
    const sigi = html.match(/<script id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/);
    const uni = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\s]*?)<\/script>/);
    const blob = (sigi && sigi[1]) || (uni && uni[1]) || '';
    if (blob) {
      try {
        const j = JSON.parse(blob);
        const item = (j.ItemModule && j.ItemModule[id]) || (j.aweme_detail) || null;
        if (item) {
          videoUrl = (item.video && ((item.video.downloadAddr && item.video.downloadAddr[0]) || (item.video.playAddr && item.video.playUrl))) || null;
          cover = item.video && (item.video.cover || item.video.originCover);
          title = item.desc || '';
          music = item.music && item.music.playUrl;
        }
      } catch {}
    }
    if (!videoMatchFail(videoUrl)) {
      return res.json({ ok: true, videoId: id, finalUrl, video: videoUrl, cover: cover || '', title: title || '', music: music || '' });
    }
    // 无 SSR 时返回可推导信息
    res.json({
      ok: true, videoId: id, finalUrl, title, cover: cover || '',
      video: `https://www.tiktok.com/video/${id}`,
      note: '该视频的直链可能在当前网络环境下不可用，可通过 finalUrl 访问原视频',
    });
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message || '解析失败' });
  }
});
function videoMatchFail(v) { return !v || typeof v !== 'string'; }

// ---------- 3. Stories / Highlights ----------
app.post('/api/stories', async (req, res) => {
  const username = (req.body.username || '').replace(/^@/, '').trim();
  if (!username) return res.status(400).json({ ok: false, error: '请输入用户名' });
  try {
    const user = await cached('lookup:' + username.toLowerCase(), 10 * 60 * 1000, () => lookupUser(username));
    // Story 详情需登录态，公开渠道只能拿到用户基础信息
    res.json({
      ok: true,
      mode: req.body.mode || 'stories',
      user: { nickname: user.nickname, username: user.username, avatar: user.avatar, region: user.region, regionCode: user.regionCode, language: user.language, languageCode: user.languageCode, languageNative: user.languageNative },
      items: [],
      note: 'Story/Highlights 属于登录后可见内容，此处仅展示该公开账号的主体信息。',
    });
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message });
  }
});

// ---------- 4. Live Viewer ----------
app.post('/api/live', async (req, res) => {
  const username = (req.body.username || '').trim().replace(/^@/, '');
  if (!username) return res.status(400).json({ ok: false, error: '请输入用户名' });
  try {
    const user = await cached('lookup:' + username.toLowerCase(), 10 * 60 * 1000, () => lookupUser(username));
    res.json({
      ok: true,
      user: { nickname: user.nickname, username: user.username, avatar: user.avatar, isLive: user.live, roomId: user.roomId || '' },
      live: user.live === 'Yes',
      note: user.live === 'Yes' ? '该账号当前正在直播。' : '该账号当前未在直播。',
    });
  } catch (e) { res.status(502).json({ ok: false, error: e.message }); }
});

// ---------- 5. Reposts / Posts ----------
app.post('/api/posts', async (req, res) => {
  const username = (req.body.username || '').trim().replace(/^@/, '');
  if (!username) return res.status(400).json({ ok: false, error: '请输入用户名' });
  try {
    const user = await cached('lookup:' + username.toLowerCase(), 10 * 60 * 1000, () => lookupUser(username));
    res.json({
      ok: true,
      mode: req.body.mode || 'posts',
      filter: req.body.filter || '',
      user: { nickname: user.nickname, username: user.username, avatar: user.avatar },
      videoCount: user.stats.videos,
      items: [],
      note: '公开视频列表需在客户端 TikTok 页面内加载，此处展示该账号的公开视频总数。',
    });
  } catch (e) { res.status(502).json({ ok: false, error: e.message }); }
});

// ---------- 6. Full Analysis ----------
app.post('/api/analysis', async (req, res) => {
  const username = (req.body.username || '').trim().replace(/^@/, '');
  if (!username) return res.status(400).json({ ok: false, error: '请输入用户名' });
  try {
    const u = await cached('lookup:' + username.toLowerCase(), 10 * 60 * 1000, () => lookupUser(username));
    const f = Number(String(u.stats.followers).replace(/,/g, '')) || 0;
    const h = Number(String(u.stats.hearts).replace(/,/g, '')) || 0;
    const v = Number(String(u.stats.videos).replace(/,/g, '')) || 0;
    const created = new Date(u.created);
    const days = isNaN(created.getTime()) ? 0 : Math.max(1, Math.floor((Date.now() - created.getTime()) / 86400000));
    res.json({
      ok: true,
      profile: u,
      analysis: {
        engagementRate: v ? +(h / v / (f || 1) * 100).toFixed(2) : 0,
        avgHeartsPerVideo: v ? Math.round(h / v) : 0,
        followersPerDay: Math.round(f / days),
        accountAgeDays: days,
        influenceScore: Math.min(100, Math.round(Math.log10(f + 1) * 20)),
        summary: `${u.nickname} 拥有 ${u.stats.followers} 粉丝、${u.stats.videos} 个作品，累计获赞 ${u.stats.hearts}。`,
      },
    });
  } catch (e) { res.status(502).json({ ok: false, error: e.message }); }
});

// ---------- 7. Tracker（本地浏览器存储占位 + 服务端校验） ----------
app.post('/api/tracker', async (req, res) => {
  const username = (req.body.username || '').trim().replace(/^@/, '');
  if (!username) return res.status(400).json({ ok: false, error: '请输入用户名' });
  try {
    const u = await cached('lookup:' + username.toLowerCase(), 60 * 1000, () => lookupUser(username));
    res.json({
      ok: true,
      snapshot: {
        username: u.username, nickname: u.nickname, avatar: u.avatar,
        about: u.about, followers: u.stats.followers, checkedAt: new Date().toISOString(),
      },
      note: '变化监控的历史快照保存在你的浏览器本地，便于对比昵称/头像/简介的变动。',
    });
  } catch (e) { res.status(502).json({ ok: false, error: e.message }); }
});

// ---------- 头像代理下载（同源 attachment，强制保存图片而不是打开链接） ----------
function isAllowedAvatarHost(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'https:') return false;
    return /(^|\.)(tiktokcdn\.com|tiktokcdn-us\.com|tiktokcdn-eu\.com|tiktokcdn-ap\.com|byteimg\.com|bytedance\.com|tiktok\.com)$/.test(u.hostname.toLowerCase());
  } catch { return false; }
}
function imageTypeFromBuf(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['image/jpeg', '.jpg'];
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return ['image/png', '.png'];
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return ['image/webp', '.webp'];
  if (b.length > 6 && b.toString('ascii', 0, 3) === 'GIF') return ['image/gif', '.gif'];
  return null;
}
app.get('/api/avatar', async (req, res) => {
  const url = String(req.query.url || '').trim();
  const inline = req.query.inline === '1'; // 页面内展示用（inline），否则按附件下载
  if (!isAllowedAvatarHost(url)) return res.status(400).json({ ok: false, error: 'invalid avatar url' });
  try {
    const { stdout: buf } = await execFileP('curl', [
      '-sSL', '--max-time', '20', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []), '-A', 'Mozilla/5.0',
      '-e', 'https://www.tiktok.com/', url,
    ], { encoding: 'buffer', maxBuffer: 12 * 1024 * 1024, timeout: 25000 });
    const info = imageTypeFromBuf(buf);
    if (!info) return res.status(502).json({ ok: false, error: 'avatar fetch failed' });
    const base = String(req.query.name || 'avatar').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 40) || 'avatar';
    res.setHeader('Content-Type', info[0]);
    res.setHeader('Content-Disposition', inline ? 'inline' : `attachment; filename="${base}-avatar${info[1]}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buf);
  } catch {
    res.status(502).json({ ok: false, error: 'avatar download failed' });
  }
});

// ---------- 反馈（本地记录） ----------
const fs = require('fs');
const feedbackFile = path.join(__dirname, '..', 'data', 'feedback.json');
app.post('/api/feedback', (req, res) => {
  const msg = (req.body.message || '').trim();
  if (!msg) return res.status(400).json({ ok: false, error: '请输入内容' });
  if (msg.length > 1000) return res.status(400).json({ ok: false, error: '内容不能超过1000字' });
  try {
    let arr = [];
    try { arr = JSON.parse(fs.readFileSync(feedbackFile, 'utf8')); } catch {}
    arr.push({
      message: msg,
      ts: new Date().toISOString(),
      country: String(req.headers['cf-ipcountry'] || req.headers['x-country-code'] || '').toUpperCase() || 'Unknown',
      device: /Mobi|Android|iPhone|iPad|iPod/i.test(String(req.headers['user-agent'] || '')) ? 'mobile' : 'pc',
    });
    fs.writeFileSync(feedbackFile, JSON.stringify(arr.slice(-500), null, 2));
    res.json({ ok: true, message: '感谢反馈！' });
  } catch (e) { res.status(500).json({ ok: false, error: '保存失败' }); }
});

// ---------- 数据后台（口令保护） ----------
function adminAuthed(req) {
  const cookie = String(req.headers.cookie || '');
  return cookie.split(';').map((s) => s.trim()).some((s) => s === 'ot_admin=' + ADMIN_TOKEN);
}
function requireAdmin(req, res, next) {
  if (!adminAuthed(req)) return res.status(401).json({ ok: false, error: 'unauthorized', code: 'LOGIN_REQUIRED' });
  next();
}
app.get('/admin', (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});
app.get('/api/admin/session', (req, res) => res.json({ ok: true, authed: adminAuthed(req) }));
app.post('/api/admin/login', (req, res) => {
  const token = String((req.body && req.body.token) || '').trim();
  if (!token || token !== ADMIN_TOKEN) return res.status(403).json({ ok: false, error: 'invalid token' });
  res.setHeader('Set-Cookie', `ot_admin=${encodeURIComponent(token)}; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax`);
  res.json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'ot_admin=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
  res.json({ ok: true });
});
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, data: analytics.aggregate(days) });
});
app.get('/api/admin/export', requireAdmin, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, data: analytics.exportAll() });
});
app.post('/api/admin/import', requireAdmin, (req, res) => {
  const payload = (req.body && req.body.data) || {};
  res.json({ ok: true, written: analytics.importAll(payload) });
});

// SPA 兜底：其余路径返回对应 html（Express 5 通配符兼容写法）
app.use((req, res) => {
  const file = path.join(__dirname, '..', 'public', req.path.replace(/^\//, '') || 'index.html');
  if (fs.existsSync(file) && file.endsWith('.html')) return res.sendFile(file);
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Tiktokuser Info Finder listening on port ${PORT}`);
});
