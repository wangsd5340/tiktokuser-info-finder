/**
 * TikTok 公开数据查询模块
 * 直接抓取 TikTok 公开页面（主页 → 嵌入页兜底）解析公开资料。
 * 仅涉及公开可查的资料字段，不涉及登录或私有数据。
 */
const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileP = promisify(execFile);

// ---------- 外部请求服务：把抓取 TikTok 的活交给另一台服务器 ----------
// 配置环境变量 FETCH_WORKER_URL / FETCH_WORKER_TOKEN 后，所有 TikTok 页面抓取都优先走它，
// 失败再回退到本机直连。
const FETCH_WORKER_URL = (process.env.FETCH_WORKER_URL || '').trim().replace(/\/+$/, '');
const FETCH_WORKER_TOKEN = (process.env.FETCH_WORKER_TOKEN || '').trim();
async function fetchViaWorker(url) {
  if (!FETCH_WORKER_URL) throw new Error('worker not configured');
  const { stdout } = await execFileP('curl', [
    '-sS', '--max-time', '40', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
    '-X', 'POST', `${FETCH_WORKER_URL}/fetch`,
    '-H', 'Content-Type: application/json',
    '-H', `X-Worker-Token: ${FETCH_WORKER_TOKEN}`,
    '-d', JSON.stringify({ url }),
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 45000 });
  const j = JSON.parse(stdout);
  if (!j || !j.ok) throw new Error('worker fetch failed');
  return String(j.body || '');
}

// ---------- r.jina.ai 阅读器通道 ----------
// worker 服务器直连 TikTok 主页会被 WAF 拦截（返回约 1.5KB 挑战页），worker 自身的 jina 兜底
// 又被 jina 按 IP 返回 403；实测本机（旧后端）能正常访问 r.jina.ai 并拿到完整主页 HTML，
// 因此在 worker 返回的不是完整主页时，由后端自己走 jina 再取一次（含精确 statsV2）。
const JINA_ENABLED = process.env.JINA_FALLBACK !== '0';
const JINA_PREFIX = (process.env.JINA_PREFIX || 'https://r.jina.ai/').trim();
const hasUniversalData = (html) => !!html && html.includes('__UNIVERSAL_DATA_FOR_REHYDRATION__');
async function fetchViaJina(url, timeout = 45) {
  const { stdout } = await execFileP('curl', [
    '-sSL', '--max-time', String(timeout), ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
    '-H', 'X-Return-Format: html',
    '-H', 'Accept: text/html',
    `${JINA_PREFIX}${url}`,
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: timeout * 1000 + 5000 });
  return stdout;
}

// ---------- 直连 TikTok 公开主页解析 ----------
// 移动端 UA 池（Android / iOS），随机使用，配合 Accept: text/html 降低触发 TikTok WAF 的概率
const MOBILE_UAS = [
  'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 12; Redmi Note 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 13; V2227A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 11; SM-A525F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
];
function randomMobileUA() {
  return MOBILE_UAS[Math.floor(Math.random() * MOBILE_UAS.length)];
}
async function fetchTikTokProfileHtml(username) {
  // 末尾带 "/" 的主页 URL 可绕过 TikTok SlardarWAF 对 "@user" 精确路径的拦截
  // （实测 163 本机与 122 曼谷节点带斜杠均稳定返回含 statsV2 的完整 HTML）
  const url = `https://www.tiktok.com/@${encodeURIComponent(username)}/`;
  let fallback = '';
  // 1) 163 本机直连最快（少一层 worker 网络转发）
  try {
    const { stdout } = await execFileP('curl', [
      '-sSL', '--max-time', '15', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
      '-A', randomMobileUA(),
      '-H', 'Accept: text/html',
      '-H', 'Accept-Language: en-US,en;q=0.9',
      '-H', 'Referer: https://www.tiktok.com/',
      url,
    ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 20000 });
    if (hasUniversalData(stdout)) return stdout;
    if (stdout) fallback = stdout;
  } catch {}
  // 2) 本机拿不到则走 122 worker 中转再试
  if (FETCH_WORKER_URL) {
    try {
      const body = await fetchViaWorker(url);
      if (hasUniversalData(body)) return body;
      if (body && !fallback) fallback = body;
    } catch {}
  }
  // 3) 最后才用 r.jina.ai 阅读器兜底
  if (JINA_ENABLED) {
    try {
      const body = await fetchViaJina(url);
      if (hasUniversalData(body)) return body;
    } catch {}
  }
  return fallback;
}
// 从 text[start]（必须是 '{'）开始做括号匹配，返回完整 JSON 对象文本
function extractJsonObjectAt(text, start) {
  if (text[start] !== '{') return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

// 解析 /embed/@user 页面里的 userInfo（主页被 WAF 拦截时的兜底；统计数为 TikTok 取整值）
function parseEmbedUser(html) {
  let idx = 0;
  while ((idx = html.indexOf('"userInfo":', idx)) !== -1) {
    let start = idx + '"userInfo":'.length;
    while (start < html.length && /\s/.test(html[start])) start++;
    const raw = extractJsonObjectAt(html, start);
    if (raw) {
      try {
        const u = JSON.parse(raw);
        if (u && u.uniqueId) return u;
      } catch {}
    }
    idx = start;
  }
  return null;
}

async function fetchTikTokEmbedHtml(username) {
  const url = `https://www.tiktok.com/embed/@${encodeURIComponent(username)}`;
  if (FETCH_WORKER_URL) {
    try {
      const body = await fetchViaWorker(url);
      if (body) return body;
    } catch {}
  }
  const { stdout } = await execFileP('curl', [
    '-sSL', '--max-time', '20', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
    '-A', randomMobileUA(),
    '-H', 'Accept: text/html',
    '-H', 'Accept-Language: en-US,en;q=0.9',
    url,
  ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 25000 });
  return stdout;
}

// ---------- 网页端作品列表与视频详情 ----------
// 作品列表：从 /embed/@user 页面提取最近作品 ID（按 ID 高 32 位创建时间倒序）
function extractVideoIds(html) {
  const ids = [...new Set([...String(html || '').matchAll(/\/(?:video|photo)\/(\d{15,25})/g)].map((m) => m[1]))];
  const tsOf = (id) => { try { return Number(BigInt(id) >> 32n); } catch { return 0; } };
  return ids.sort((a, b) => tsOf(b) - tsOf(a));
}

// 抓取单个视频详情页 HTML（直连优先，失败再走 worker）
async function fetchVideoPageHtml(username, id) {
  const url = `https://www.tiktok.com/@${encodeURIComponent(username)}/video/${id}`;
  try {
    const { stdout } = await execFileP('curl', [
      '-sSL', '--max-time', '18', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
      '-A', randomMobileUA(),
      '-H', 'Accept: text/html',
      '-H', 'Accept-Language: en-US,en;q=0.9',
      '-H', 'Referer: https://www.tiktok.com/',
      url,
    ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 22000 });
    if (stdout && stdout.includes('locationCreated')) return stdout;
  } catch {}
  if (FETCH_WORKER_URL) {
    try {
      const body = await fetchViaWorker(url);
      if (body && body.includes('locationCreated')) return body;
    } catch {}
  }
  return '';
}

// 从视频详情页解析上传地 locationCreated 与发布时间 createTime
function parseVideoDetail(html, fallbackId) {
  let item = null;
  const m = String(html || '').match(/<script id="api-data" type="application\/json">([\s\S]*?)<\/script>/);
  if (m) {
    try {
      const j = JSON.parse(m[1]);
      item = j && j.videoDetail && j.videoDetail.itemInfo && j.videoDetail.itemInfo.itemStruct;
    } catch {}
  }
  let region = '', createTime = 0, uniqueId = '';
  if (item) {
    region = String(item.locationCreated || '').trim().toUpperCase();
    createTime = Number(item.createTime) || 0;
    uniqueId = (item.author && item.author.uniqueId) || '';
  }
  if (!region) {
    const rm = String(html || '').match(/"locationCreated"\s*:\s*"([A-Za-z]{2})"/);
    if (rm) region = rm[1].toUpperCase();
  }
  if (!createTime) {
    const cm = String(html || '').match(/"createTime"\s*:\s*"?(\d{9,12})"?/);
    if (cm) createTime = Number(cm[1]);
  }
  if (!createTime && fallbackId) {
    try { createTime = Number(BigInt(fallbackId) >> 32n); } catch {}
  }
  return {
    id: String((item && item.id) || fallbackId || ''),
    region: /^[A-Z]{2}$/.test(region) ? region : '',
    createTime,
    uniqueId,
  };
}

// 限制并发的 map
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

// 网页端作品列表 + 详情：最多取最近 10 条公开作品的 locationCreated / createTime
async function fetchWebPosts(username, embedHtml) {
  const html = embedHtml || await fetchTikTokEmbedHtml(username).catch(() => '');
  const ids = extractVideoIds(html).slice(0, 10);
  if (!ids.length) return [];
  const details = await mapLimit(ids, 3, async (id) => {
    const page = await fetchVideoPageHtml(username, id).catch(() => '');
    return parseVideoDetail(page, id);
  });
  return details.filter((d) => d && d.id);
}

// m.tiktok.com 分享页：补全视频数、secUid、bioLink、大头像（统计数同样是取整值）
async function fetchMobileShareUser(userId) {
  try {
    const url = `https://m.tiktok.com/h5/share/usr/${encodeURIComponent(userId)}.html`;
    let html = '';
    if (FETCH_WORKER_URL) {
      try { html = await fetchViaWorker(url); } catch {}
    }
    if (!html) {
      const { stdout } = await execFileP('curl', [
        '-sSL', '--max-time', '15', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []),
        '-A', randomMobileUA(),
        '-H', 'Accept: text/html',
        '-H', 'Accept-Language: en-US,en;q=0.9',
        url,
      ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 20000 });
      html = stdout;
    }
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    const scope = (JSON.parse(m[1]).__DEFAULT_SCOPE__) || {};
    const st = scope['sharing.user.user_state'] || {};
    return (st.userInfo && st.userInfo.user) ? st.userInfo : null;
  } catch { return null; }
}

// 主页被 WAF 拦截时的备用解析：/embed/@user + m.tiktok.com 分享页
async function lookupUserEmbed(username) {
  const html = await fetchTikTokEmbedHtml(username);
  const e = parseEmbedUser(html);
  if (!e || (!e.id && !e.nickname)) {
    throw Object.assign(new Error('用户不存在'), { code: 'NOT_FOUND' });
  }
  const share = e.id ? await fetchMobileShareUser(e.id) : null;
  const su = (share && share.user) || {};
  const sst = (share && share.stats) || {};
  const bioLink = typeof su.bioLink === 'string' ? su.bioLink
    : (su.bioLink && (su.bioLink.link || su.bioLink.url)) || '';
  // TikTok 嵌入页对超过 2^31 的计数会返回负数（32 位有符号溢出），这里还原成无符号值
  const fix32 = (v) => {
    if (v == null || v === '') return '0';
    const n = Number(v);
    if (!Number.isFinite(n)) return String(v);
    return String(n < 0 ? n + 4294967296 : n);
  };
  const result = normalize({
    nickname: e.nickname || su.nickname || 'N/A',
    username: e.uniqueId || su.uniqueId || username,
    region: su.region || '',
    userRegionCode: su.region || '',
    language: su.language || '',
    about: e.signature || su.signature || '',
    bioLink,
    userId: e.id || su.id || '',
    secUid: su.secUid || '',
    isPrivate: (e.privateAccount || su.privateAccount) ? 'Yes' : 'No',
    isVerified: (e.verified || su.verified) ? 'Yes' : 'No',
    isSeller: su.ttSeller ? 'Yes' : 'No',
    avatar: su.avatarLarger || e.avatarThumbUrl || su.avatarMedium || su.avatarThumb || '',
    stats: {
      followers: fix32(e.followerCount ?? sst.followerCount),
      following: fix32(e.followingCount ?? sst.followingCount),
      hearts: fix32(e.heartCount ?? sst.heartCount),
      videos: sst.videoCount != null ? fix32(sst.videoCount) : 'N/A',
      friends: '0',
    },
  });
  result.statsApprox = true;
  return enrichDirectResult(result, username, { embedHtml: html });
}

let profileBlockedUntil = 0; // 主页被 WAF 拦截后的冷却时间，期间直接走嵌入页兜底
async function lookupUserDirect(username) {
  let info = null, u = null, parsed = false, videoTs = 0;
  if (Date.now() >= profileBlockedUntil) {
    const html = await fetchTikTokProfileHtml(username);
    // TikTok 作品 ID 高 32 位是创建时间戳，可直接用来找出最近一条作品并推算发布时间（无需额外接口）
    const vids = [...new Set([...html.matchAll(/\/(?:video|photo)\/(\d{15,25})/g)].map((m) => m[1]))];
    if (vids.length) {
      vids.sort((a, b) => Number(BigInt(b) >> 32n) - Number(BigInt(a) >> 32n));
      videoTs = Number(BigInt(vids[0]) >> 32n) || 0;
    }
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    if (m) {
      try {
        const j = JSON.parse(m[1]);
        const detail = j && j.__DEFAULT_SCOPE__ && j.__DEFAULT_SCOPE__['webapp.user-detail'];
        info = detail && detail.userInfo;
        u = info && info.user;
        parsed = true;
      } catch {}
    }
    if (!parsed) profileBlockedUntil = Date.now() + 10 * 60 * 1000;
  }
  if (!u || !u.uniqueId) {
    // 主页无数据：可能账号不存在，也可能主页被 WAF 拦截（返回约 1.4KB 挑战页）
    // 改用嵌入页 /embed/@user 再确认一次，该路径不受主页 WAF 影响
    return lookupUserEmbed(username);
  }
  const stv2 = info.statsV2 || {};
  const stv1 = info.stats || {};
  const pick = (...keys) => {
    for (const k of keys) {
      if (stv2[k] != null && stv2[k] !== '') return stv2[k];
      if (stv1[k] != null && stv1[k] !== '') return stv1[k];
    }
    return '0';
  };
  const num = (v) => (v == null || v === '' ? '0' : String(v));
  const fmtTs = (ts) => {
    const n = Number(ts);
    if (!n) return 'N/A';
    const d = new Date(n * 1000);
    return isNaN(d.getTime()) ? 'N/A' : d.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
  };
  const result = normalize({
    nickname: u.nickname || 'N/A',
    username: u.uniqueId,
    region: u.region || '',
    userRegionCode: u.region || '',
    language: u.language || '',
    about: u.signature || '',
    bioLink: (typeof u.bioLink === 'string' ? u.bioLink : (u.bioLink && (u.bioLink.link || u.bioLink.url)) || ''),
    userId: u.id || '',
    secUid: u.secUid || '',
    isPrivate: u.privateAccount ? 'Yes' : 'No',
    isVerified: u.verified ? 'Yes' : 'No',
    isSeller: u.ttSeller ? 'Yes' : 'No',
    accountCreated: fmtTs(u.createTime),
    nicknameModified: fmtTs(u.nickNameModifyTime),
    uniqueIdModified: fmtTs(u.uniqueIdModifyTime),
    avatar: u.avatarLarger || u.avatarMedium || u.avatarThumb || '',
    stats: {
      followers: num(pick('followerCount')),
      following: num(pick('followingCount')),
      hearts: num(pick('heartCount', 'heart')),
      videos: num(pick('videoCount')),
      friends: num(pick('friendCount')),
    },
  });
  return enrichDirectResult(result, username, { videoTs });
}

// 直连解析结果的公共补全：估算地区与最新发布时间（全部来自网页端公开页面）。
// 估算地区：最近 10 条公开视频详情页 locationCreated 的众数，属于估算值而非账号注册地；
// 最新发布时间：最近一条公开视频详情页的 createTime。
async function enrichDirectResult(result, username, opts = {}) {
  const fmtTs = (ts) => ts > 0 ? new Date(ts * 1000).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '') : 'N/A';
  const posts = await fetchWebPosts(username, opts.embedHtml);

  // 估算地区：非空 locationCreated 的众数
  const counts = {};
  for (const p of posts) {
    if (p && p.region) counts[p.region] = (counts[p.region] || 0) + 1;
  }
  let est = null;
  if (Object.keys(counts).length) {
    const [topCode, topCnt] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const loc = normalizeRegion(countryName(topCode), topCode);
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    if (loc.regionCode !== 'N/A') {
      est = {
        region: loc.region,
        regionCode: loc.regionCode,
        evidence: `${topCnt}/${total} recent uploads from ${topCode}`,
      };
    }
  }

  // 最新发布时间：取 createTime 最大的一条；没有详情页数据时退回主页作品 ID 推算
  const latest = posts.filter((p) => p.createTime > 0).sort((a, b) => b.createTime - a.createTime)[0] || null;
  if (latest) {
    const uname = latest.uniqueId || result.username || username;
    result.latestPostAt = fmtTs(latest.createTime);
    result.latestPostUrl = `https://www.tiktok.com/@${encodeURIComponent(uname)}/video/${latest.id}`;
  } else if (opts.videoTs > 0) {
    result.latestPostAt = fmtTs(opts.videoTs);
    result.latestPostUrl = '';
  } else {
    result.latestPostAt = 'N/A';
    result.latestPostUrl = '';
  }

  result.estimatedRegion = est ? est.region : 'N/A';
  result.estimatedRegionCode = est ? est.regionCode : 'N/A';
  result.estimatedRegionEvidence = est ? est.evidence : '';
  if (result.regionCode === 'N/A' && est) {
    result.region = est.region;
    result.regionCode = est.regionCode;
    result.regionSource = 'estimated';
    result.regionEvidence = est.evidence;
  }
  return result;
}

/**
 * 查询用户公开资料
 * @param {string} username 用户名（不带@）或数字ID
 * @returns {Promise<object>} 归一化后的用户数据
 */
async function lookupUser(username) {
  username = String(username || '').trim().replace(/^@/, '');
  if (!username) throw Object.assign(new Error('请输入用户名'), { code: 'EMPTY' });
  if (!/^[A-Za-z0-9._]{2,30}$/.test(username)) {
    throw Object.assign(new Error('用户名格式不正确'), { code: 'BAD_FORMAT' });
  }
  // 直接解析 TikTok 公开页面（主页 → 嵌入页兜底），不再经过任何第三方接口
  try {
    return await lookupUserDirect(username);
  } catch (e) {
    if (e && (e.code === 'NOT_FOUND' || e.code === 'BAD_FORMAT' || e.code === 'EMPTY')) throw e;
    throw Object.assign(new Error('查询服务暂时不可用，请稍后重试'), { code: 'UPSTREAM' });
  }
}

// ISO 3166-1 alpha-2 常用国家/地区代码 → 名称
const COUNTRY_NAMES = {
  US:'United States', DE:'Germany', GB:'United Kingdom', UK:'United Kingdom',
  CN:'China', JP:'Japan', KR:'South Korea', KP:'North Korea', TW:'Taiwan, China',
  HK:'Hong Kong, China', MO:'Macao, China', SG:'Singapore', MY:'Malaysia',
  ID:'Indonesia', TH:'Thailand', VN:'Vietnam', PH:'Philippines', IN:'India',
  PK:'Pakistan', BD:'Bangladesh', NP:'Nepal', LK:'Sri Lanka', KH:'Cambodia',
  FR:'France', IT:'Italy', ES:'Spain', PT:'Portugal', NL:'Netherlands',
  BE:'Belgium', CH:'Switzerland', AT:'Austria', SE:'Sweden', NO:'Norway',
  DK:'Denmark', FI:'Finland', PL:'Poland', CZ:'Czechia', GR:'Greece',
  TR:'Turkey', RU:'Russia', UA:'Ukraine', IE:'Ireland', RO:'Romania',
  AU:'Australia', NZ:'New Zealand', CA:'Canada', MX:'Mexico', BR:'Brazil',
  AR:'Argentina', CL:'Chile', CO:'Colombia', PE:'Peru', ZA:'South Africa',
  EG:'Egypt', NG:'Nigeria', KE:'Kenya', AE:'United Arab Emirates',
  SA:'Saudi Arabia', IL:'Israel', IR:'Iran', BD:'Bangladesh',
};
const NAME_TO_CODE = Object.fromEntries(
  Object.entries(COUNTRY_NAMES).map(([c, n]) => [n.toLowerCase(), c])
);

// 用 ICU 内置数据覆盖全部 ISO 3166-1 / ISO 639 代码，避免手写表遗漏
let regionDisplay = null, languageDisplay = null, languageZhDisplay = null;
try { regionDisplay = new Intl.DisplayNames(['en'], { type: 'region' }); } catch {}
try { languageDisplay = new Intl.DisplayNames(['en'], { type: 'language' }); } catch {}
try { languageZhDisplay = new Intl.DisplayNames(['zh-CN'], { type: 'language' }); } catch {}

function countryName(code) {
  if (!code) return '';
  // 特殊地区命名优先（COUNTRY_NAMES 已按规范处理）
  if (COUNTRY_NAMES[code]) return COUNTRY_NAMES[code];
  try {
    const n = (regionDisplay && regionDisplay.of(code)) || '';
    return n.toUpperCase() === code.toUpperCase() ? '' : n;
  } catch { return ''; }
}
function isNA(v) { return !v || /^n\/?a$/i.test(String(v).trim()) || String(v).trim() === '-'; }

/**
 * 统一地区字段：让 region（文字名）与 regionCode（国旗码）始终一致。
 * 上游可能只给代码、只给名称、或给了带 (XX) 的名称，这里归一化处理。
 */
function normalizeRegion(rawRegion, rawCode) {
  const regionRaw = String(rawRegion || '').trim();
  const codeRaw = String(rawCode || '').trim().toUpperCase();

  // 1) 解析出 2 位标准国家码
  let code = /^[A-Z]{2}$/.test(codeRaw) ? codeRaw : '';
  if (!code) {
    const m = regionRaw.match(/\(([A-Z]{2})\)/);
    if (m) code = m[1];
  }
  if (!code && !isNA(regionRaw)) {
    code = /^[A-Z]{2}$/.test(regionRaw.toUpperCase()) ? regionRaw.toUpperCase()
      : (NAME_TO_CODE[regionRaw.toLowerCase()] || '');
  }

  // 2) 解析出文字名：优先上游文字，否则由代码映射（含完整 ISO 国家表）
  let name = !isNA(regionRaw) ? regionRaw : '';
  name = name.replace(/\s*\([A-Z]{2}\)\s*$/, '').trim();
  if (!name && code) name = countryName(code) || code;
  else if (/^[A-Z]{2}$/.test(name) && countryName(code)) name = countryName(code);

  return {
    region: name || 'N/A',
    regionCode: code || 'N/A',
  };
}

/**
 * 将语言代码（如 zh / en-US / pt-BR）转成可读语言名 + 中文名。
 */
function normalizeLanguage(raw) {
  const s = String(raw || '').trim();
  if (isNA(s)) return { language: 'N/A', languageCode: 'N/A', languageNative: '' };
  const primary = s.split(/[-_]/)[0];
  const code = primary.toLowerCase();
  let name = '', native = '';
  try { name = (languageDisplay && (languageDisplay.of(s) || languageDisplay.of(primary))) || ''; } catch {}
  try { native = (languageZhDisplay && (languageZhDisplay.of(s) || languageZhDisplay.of(primary))) || ''; } catch {}
  if (!name || name.toLowerCase() === s.toLowerCase()) name = s;
  if (native && native.toLowerCase() === name.toLowerCase()) native = '';
  return { language: name, languageCode: code, languageNative: native };
}

function normalize(d) {
  const stats = d.stats || {};
  const loc = normalizeRegion(d.region, d.userRegionCode);
  const lang = normalizeLanguage(d.language);
  return {
    nickname: d.nickname || 'N/A',
    username: d.username || '',
    region: loc.region,
    regionCode: loc.regionCode,
    regionSource: loc.regionCode === 'N/A' ? 'none' : 'reported',
    regionEvidence: '',
    lockedRegionRaw: d.region || '',
    lockedRegionCode: d.userRegionCode || '',
    userRegionCode: d.userRegionCode || '',
    priorityRegion: 'N/A',
    priorityRegionCode: 'N/A',
    level: null,
    language: lang.language,
    languageCode: lang.languageCode,
    languageNative: lang.languageNative,
    about: d.about || 'User has no about',
    bioLink: d.bioLink || '',
    userId: d.userId || '',
    secUid: d.secUid || '',
    private: d.isPrivate || (d.privateAccount ? 'Yes' : 'No'),
    verified: d.isVerified || 'No',
    seller: d.isSeller || 'No',
    live: d.isLive || 'No',
    created: d.accountCreated || 'N/A',
    nicknameModified: d.nicknameModified || 'N/A',
    usernameModified: d.uniqueIdModified || 'N/A',
    latestPostAt: 'N/A',
    latestPostUrl: '',
    avatar: d.avatar || '',
    stats: {
      followers: stats.followers ?? '0',
      following: stats.following ?? '0',
      hearts: stats.hearts ?? '0',
      videos: stats.videos ?? '0',
      friends: stats.friends ?? '0',
    },
    rt: d.rt || '',
    fetchedAt: new Date().toISOString(),
  };
}

module.exports = { lookupUser, lookupUserDirect, normalizeRegion, normalizeLanguage };
