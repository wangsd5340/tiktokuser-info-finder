/**
 * 站点统计：访问日志 / 查询日志 / 留言（服务端文件持久化）
 * - visits.jsonl / queries.jsonl 为追加写，单行一条 JSON，重新部署前可用 export 备份
 * - geo.json 缓存 IP -> 国家代码，避免每次访问都请求外部 GeoIP
 */
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const VISITS = path.join(DATA_DIR, 'visits.jsonl');
const QUERIES = path.join(DATA_DIR, 'queries.jsonl');
const FEEDBACK = path.join(DATA_DIR, 'feedback.json');
const GEO = path.join(DATA_DIR, 'geo.json');

function ensure() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch {} }
ensure();

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function appendLine(file, obj) {
  try { fs.appendFileSync(file, JSON.stringify(obj) + '\n', 'utf8'); } catch (e) { console.error('analytics append failed', e.message); }
}
function readLines(file, max = 50000) {
  let s = '';
  try { s = fs.readFileSync(file, 'utf8'); } catch { return []; }
  const lines = s.split('\n').filter(Boolean);
  return lines.slice(-max).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

let geoCache = readJSON(GEO, {});
let geoPending = 0;
function saveGeo() {
  try { fs.writeFileSync(GEO, JSON.stringify(geoCache)); } catch {}
}
/** 异步补全 IP 国家（不阻塞请求，走 curl 以继承系统代理），结果缓存到 data/geo.json */
function lookupGeo(ip) {
  if (!ip || geoCache[ip] || geoPending > 8) return;
  geoPending++;
  const done = () => { geoPending = Math.max(0, geoPending - 1); };
  execFile('curl', ['-sSL', '--max-time', '6', ...(process.platform === 'win32' ? ['--ssl-no-revoke'] : []), `https://api.country.is/${encodeURIComponent(ip)}`],
    { encoding: 'utf8', timeout: 7000, maxBuffer: 64 * 1024 }, (err, stdout) => {
      done();
      if (err) return;
      try {
        const j = JSON.parse(stdout);
        const code = String((j && j.country) || '').toUpperCase();
        if (/^[A-Z]{2}$/.test(code)) { geoCache[ip] = code; saveGeo(); }
      } catch {}
    });
}

const COUNTRY_HEADERS = ['cf-ipcountry', 'x-country-code', 'x-vercel-ip-country', 'x-geo-country', 'x-appengine-country'];
function clientIp(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (xf) return xf;
  return String(req.headers['x-real-ip'] || req.socket.remoteAddress || '').replace(/^::ffff:/, '').trim();
}
function countryOf(req, ip) {
  for (const h of COUNTRY_HEADERS) {
    const v = String(req.headers[h] || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(v)) return v;
  }
  const cached = geoCache[ip];
  if (cached) return cached;
  lookupGeo(ip);
  return '';
}
function deviceOf(ua) {
  const s = String(ua || '');
  if (/iPad|Tablet|PlayBook|Silk|Kindle|(?:Android(?!.*Mobile))|(?:Macintosh.*Mobile)/i.test(s)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(s)) return 'mobile';
  return 'pc';
}
function day(ts) { return String(ts || '').slice(0, 10); }
function maskIp(ip) {
  const parts = String(ip || '').split('.');
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.*`;
  return String(ip || '').slice(0, 12) + (String(ip || '').length > 12 ? '…' : '');
}

function recordVisit(req) {
  const ip = clientIp(req);
  const country = countryOf(req, ip);
  appendLine(VISITS, {
    ts: new Date().toISOString(),
    path: req.path,
    country: country || geoCache[ip] || 'ZZ',
    device: deviceOf(req.headers['user-agent']),
    ip,
    ua: String(req.headers['user-agent'] || '').slice(0, 180),
  });
}
function recordQuery(username, req) {
  const entry = { ts: new Date().toISOString(), username: String(username || '').slice(0, 60) };
  if (req) {
    try {
      const ip = clientIp(req);
      const country = countryOf(req, ip);
      entry.country = country || geoCache[ip] || 'ZZ';
      entry.device = deviceOf(req.headers['user-agent']);
      entry.ip = ip;
      entry.ua = String(req.headers['user-agent'] || '').slice(0, 180);
    } catch (e) {}
  }
  appendLine(QUERIES, entry);
}
function aggregate(days = 30) {
  const visits = readLines(VISITS);
  const queries = readLines(QUERIES).filter((q) => q.kind !== 'feedback');
  const feedback = readJSON(FEEDBACK, []);
  const today = new Date().toISOString().slice(0, 10);
  const cutoff = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

  const byDay = {};
  const countries = {}, devices = { pc: 0, mobile: 0, tablet: 0 };
  let todayVisits = 0, todayQueries = 0;
  for (const v of visits) {
    const d = day(v.ts);
    if (!byDay[d]) byDay[d] = { visits: 0, queries: 0 };
    byDay[d].visits++;
    const c = (v.country && v.country !== 'ZZ') ? v.country : (geoCache[v.ip] || 'Unknown');
    countries[c] = (countries[c] || 0) + 1;
    devices[v.device] = (devices[v.device] || 0) + 1;
    if (d === today) todayVisits++;
  }
  for (const q of queries) {
    const d = day(q.ts);
    if (!byDay[d]) byDay[d] = { visits: 0, queries: 0 };
    byDay[d].queries++;
    if (d === today) todayQueries++;
  }
  const series = Object.keys(byDay).sort().filter((d) => d >= cutoff).map((d) => ({ date: d, ...byDay[d] }));
  return {
    totals: { visits: visits.length, queries: queries.length, feedback: feedback.length },
    today: { visits: todayVisits, queries: todayQueries },
    series,
    countries: Object.entries(countries).map(([code, count]) => ({ code, count })).sort((a, b) => b.count - a.count),
    devices,
    recent: visits.slice(-100).reverse().map((v) => ({
      ts: v.ts, path: v.path,
      country: (v.country && v.country !== 'ZZ') ? v.country : (geoCache[v.ip] || 'Unknown'),
      device: v.device, ip: maskIp(v.ip), ua: v.ua,
    })),
    recentQueries: queries.slice(-500).reverse().map((q) => ({
      ts: q.ts, username: q.username || '',
      country: (q.country && q.country !== 'ZZ') ? q.country : (q.ip ? (geoCache[q.ip] || 'Unknown') : 'Unknown'),
      device: q.device || '', ip: q.ip ? maskIp(q.ip) : '', ua: q.ua || '',
    })),
    feedback: feedback.slice().reverse(),
    generatedAt: new Date().toISOString(),
  };
}

function exportAll() {
  const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
  return { visits: read(VISITS), queries: read(QUERIES), feedback: read(FEEDBACK), geo: read(GEO) };
}
function importAll(payload) {
  ensure();
  let written = 0;
  for (const [key, file] of [['visits', VISITS], ['queries', QUERIES], ['feedback', FEEDBACK], ['geo', GEO]]) {
    if (typeof payload[key] === 'string' && payload[key]) {
      fs.writeFileSync(file, payload[key]);
      written++;
    }
  }
  geoCache = readJSON(GEO, {});
  return written;
}

module.exports = { recordVisit, recordQuery, aggregate, exportAll, importAll, maskIp, DATA_DIR };
