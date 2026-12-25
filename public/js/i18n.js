/* ========== 中英文双语字典与切换器 ========== */
const I18N = {
  en: {
    'brand.sub.home': 'public profile lookup',
    'brand.sub.tools': 'public data tools',
    'masthead.note': 'NO LOGIN · PUBLIC DATA ONLY',
    'lang.switchLabel': 'Language',

    'footer.userLookup': 'User Lookup',
    'footer.faq': 'FAQ',
    'footer.tos': 'ToS',
    'footer.terms': 'Terms',
    'footer.privacy': 'Privacy',
    'footer.disclaimer': 'Disclaimer',
    'footer.copy': '© 2026 Tiktokuser Info Finder. All rights reserved.',

    'feedback.title': 'Send feedback',
    'feedback.desc': 'Found a bug or have a suggestion? Let us know.',
    'feedback.placeholder': 'Type your message here...',
    'feedback.shortPlaceholder': 'found a bug, got a suggestion, or just want to say hello?',
    'feedback.bugPlaceholder': 'suggestion, bug, or just say hi...',
    'feedback.count': '{n} / 1000 characters',
    'feedback.send': 'send feedback',
    'feedback.pleaseInput': 'Please enter your feedback first',
    'feedback.placeholderAlt': 'found a bug, got a suggestion, or just want to say hello?',

    'common.enterUsername': 'Please enter a username',
    'common.enterUrl': 'Please enter a link',
    'common.loading': 'Loading…',
    'common.feedbackOk': 'Thanks for your feedback!',
    'common.feedbackFail': 'Failed to send',
    'common.feedbackRetry': 'Failed to send, please try again later',
    'common.copied': 'Copied',
    'common.copyFail': 'Copy failed',
    'common.clipboardFail': 'Unable to read clipboard',
    'common.noHistory': 'No search history yet',
    'common.apiError': 'Invalid server response',
    'common.requestFail': 'Request failed',
    'common.regionNA': '🌐 Region not disclosed',
    'common.languageNA': '🗣 Language not provided',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.na': 'N/A',

    /* 首页 */
    'doc.index': 'Tiktokuser Info Finder — public TikTok profile lookup',
    'index.query': 'Query',
    'index.formTitle': 'Look up a TikTok profile',
    'index.formDesc': 'Enter a username or numeric user ID to view publicly available profile details and account statistics.',
    'index.fieldLabel': 'Username or ID',
    'index.placeholder': 'e.g. weicaix',
    'index.historyTitle': 'Search history',
    'index.pasteTitle': 'Paste',
    'index.fetchBtn': 'Fetch profile',
    'index.wait': 'Please wait {n}s...',
    'index.hint': '<strong>Free &amp; anonymous.</strong> No sign-in required, nothing is posted to the account you look up.<br>Region is estimated from public signals and may not always be exact.',
    'index.outputHead': 'Profile result',
    'index.awaiting': 'Awaiting query',
    'index.fetching': 'Fetching…',
    'index.fetchingData': 'Fetching public data…',
    'index.updated': 'Updated just now',
    'index.fetchingCountdown': 'Fetching · {time}s',
    'index.error': 'Error',
    'index.empty': 'Enter a TikTok username on the left and click <strong>Fetch profile</strong>.',
    'index.aboutTitle': 'About this tool',
    'index.aboutText': 'Tiktokuser Info Finder looks up a public TikTok account by username or user ID and shows what that profile already makes public: nickname, bio, region, account dates, and public counts for followers, following, likes and videos.',
    'index.chipPublic': 'Public data',
    'index.chipRegion': 'Region detection',
    'index.chipStats': 'Account stats',
    'index.chipNoLogin': 'No login',
    'index.faqTitle': 'Frequently asked',
    'index.1q': 'Do I need a TikTok account?',
    'index.1a': 'No. The tool works without logging in or signing up, and nothing is posted to the account you search for.',
    'index.2q': 'What information is shown?',
    'index.2a': 'Public profile details only: nickname, bio, region, account dates, and public counts for followers, following, likes and videos.',
    'index.3q': 'Where does the data come from?',
    'index.3a': 'All information shown comes from publicly available sources. Region is an estimate and may not always be exact.',
    'index.4q': 'Is it free?',
    'index.4a': 'Yes. All web tools here are free to use.',
    'index.disclaimer': 'This is an independent tool and is not affiliated with, endorsed by, or sponsored by TikTok or ByteDance Ltd. All data shown comes from publicly available sources. All trademarks are property of their respective owners.',

    /* 结果卡片 */
    'res.downloadAvatar': 'Download avatar',
    'res.viewStories': 'View stories',
    'res.verified': 'Verified',
    'res.estimated': 'Estimated',
    'res.estimatedTitle': 'Estimated from recent video upload countries, not an official account country',
    'res.notDisclosed': 'Not disclosed',
    'res.notProvided': 'Not provided',
    'res.noAbout': 'User has no about',
    'res.countryRegion': 'Country / Region',
    'res.profileLanguage': 'Profile language',
    'res.estFallback': 'Estimated from recent video upload locations',
    'res.noRegionCode': 'No public region code returned',
    'res.noLangSet': 'No language set on this account',
    'res.followers': 'Followers',
    'res.following': 'Following',
    'res.hearts': 'Hearts',
    'res.videos': 'Videos',
    'res.friends': 'Friends',
    'res.accountDetails': 'Account details',
    'res.userId': 'User ID',
    'res.region': 'Region',
    'res.language': 'Language',
    'res.private': 'Private',
    'res.created': 'Created',
    'res.nicknameEdited': 'Nickname edited',
    'res.usernameChanged': 'Username changed',
    'res.copyUserId': 'Copy user ID',
    'res.openTikTok': 'Open on TikTok',
    'res.saveAccount': 'Save account',
    'res.saved': 'Saved locally',
    'res.alreadySaved': 'Already in saved list',
    'res.evidence': '{n} recent uploads from {code}',
    'res.evidenceGeneric': 'Based on recent post upload locations',
    'res.historyPrompt': 'Recent searches:\n{list}\n\nEnter a number or username:',

    /* FAQ 页 */
    'doc.faq': 'Tiktokuser Info Finder — FAQ - Frequently Asked Questions',
    'faq.title': 'Frequently Asked Questions (FAQ)',
    'faq.1q': 'How do I use the website?',
    'faq.1a': "It's super simple! Just enter the username you want to search for and hit the search button. We'll show you the public details of that account.",
    'faq.2q': 'Do you store my information?',
    'faq.2a': "We only keep a small log for tracking errors and technical issues. This log is temporary and automatically removed after a short time. We don't store any personal information about the accounts you look up.",
    'faq.3q': 'Is it really free?',
    'faq.3a': 'Yes. All web tools on this site are free to use. A separate paid developer API is available for automated and high-volume access.',
    'faq.4q': 'Do I need a TikTok account?',
    'faq.4a': 'No. You can search public profiles without logging in. We never post anything to any account.',
    'faq.5q': 'Where does the data come from?',
    'faq.5a': 'All information shown is already public on the platform. The region is an estimate based on available public signals and may not always be exact.',
    'faq.6q': 'Can I look up a private account?',
    'faq.6a': 'We only show information that is publicly visible. Private accounts will show limited or no data.',

    /* 条款 / 隐私 / 免责 / API / 博客 */
    'doc.terms': 'Tiktokuser Info Finder — Terms of Service',
    'terms.title': 'Terms of Service',
    'terms.1q': 'Acceptance',
    'terms.1a': 'By using Tiktokuser Info Finder tools, you agree to these terms. If you do not agree, please do not use the site.',
    'terms.2q': 'Use of the Service',
    'terms.2a': 'You agree to use the tools only for lawful purposes and not to misuse, overload, or attempt to reverse-engineer the underlying services.',
    'terms.3q': 'Public Data',
    'terms.3a': 'The tools display publicly available information only. We are not responsible for the accuracy of third-party data.',
    'terms.4q': 'Limitation of Liability',
    'terms.4a': 'The service is provided "as is" without warranties. We are not liable for any damages arising from its use.',

    'doc.privacy': 'Tiktokuser Info Finder — Privacy Policy',
    'privacy.title': 'Privacy Policy',
    'privacy.1q': 'What we collect',
    'privacy.1a': 'We keep a minimal, temporary log for error tracking and technical diagnostics. We do not store the usernames you search permanently.',
    'privacy.2q': 'Cookies',
    'privacy.2a': 'We use essential storage for theme preferences and local features only. No advertising cookies are used by our tools.',
    'privacy.3q': 'Your data',
    'privacy.3a': 'We do not sell or share personal information. Any API key you enter is stored only in your browser\'s local storage.',
    'privacy.4q': 'Contact',
    'privacy.4a': 'Questions about privacy can be sent through the feedback form or our Telegram channel.',

    'doc.disclaimer': 'Tiktokuser Info Finder — Disclaimer',
    'disclaimer.title': 'Disclaimer',
    'disclaimer.1q': 'Independent tool',
    'disclaimer.1a': 'This is an independent tool and is not affiliated with, endorsed by, or sponsored by TikTok or ByteDance Ltd.',
    'disclaimer.2q': 'Public sources',
    'disclaimer.2a': 'All data shown comes from publicly available sources. No content is hosted on or replicated by our servers.',
    'disclaimer.3q': 'Trademarks',
    'disclaimer.3a': 'All trademarks are property of their respective owners in their respective countries and regions.',

    'doc.api': 'Tiktokuser Info Finder — API Docs',
    'api.title': 'Developer API Documentation',
    'api.1q': 'Overview',
    'api.1a': 'The Tiktokuser Info Finder Developer API provides programmatic access to public profile lookup and related tools. A paid key is required for production use.',
    'api.2q': 'Authentication',
    'api.2a': 'Pass your API key via the Authorization header. Keys are available from the developer portal.',
    'api.3q': 'GET /v1/user',
    'api.3a': 'Look up a public user profile by username. Returns nickname, avatar, region, stats and account dates.',
    'api.4q': 'Rate limits',
    'api.4a': 'Free tier: 10 requests/minute. Paid tiers offer higher limits and priority access.',

    'doc.blog': 'Tiktokuser Info Finder — Blog',
    'blog.title': 'Blog',
    'blog.1q': 'Welcome to the Tiktokuser Info Finder blog',
    'blog.1a': 'Here we share updates, tool releases, and notes about OSINT and privacy.',
    'blog.2q': 'New: Full Analysis tool',
    'blog.2a': 'Get engagement metrics, influence scores and content strategy insights for any public profile.',
    'blog.3q': 'Understanding region detection',
    'blog.3a': 'Learn how public signals are used to estimate the region of an account.',

    /* Story Viewer */
    'doc.stories': 'Tiktokuser Info Finder — Story & Highlights Viewer for TikTok – Free, No Login',
    'stories.h1': 'watch TikTok Stories & Highlights',
    'stories.tagline': 'view and download any public TikTok story or saved highlight. no login, no limits.',
    'stories.chip1': 'stories', 'stories.chip2': 'highlights', 'stories.chip3': 'no login', 'stories.chip4': 'free',
    'stories.mode1': 'stories', 'stories.mode2': 'highlights',
    'stories.placeholder': 'username',
    'stories.btn': 'view stories',
    'stories.empty': 'enter a username above and hit view stories.',
    'stories.modeChip': 'mode: {mode}',
    'stories.noLoginChip': 'no login required',

    /* Live Viewer */
    'doc.live': 'Tiktokuser Info Finder — Live Viewer for TikTok - Watch Anonymously with Chat & Gifts',
    'live.h1': 'watch TikTok Live',
    'live.tagline': 'watch any public Live with real-time chat and gifts. no login needed.',
    'live.chip1': 'anonymous', 'live.chip2': 'chat', 'live.chip3': 'gifts', 'live.chip4': 'no login',
    'live.placeholder': 'username',
    'live.btn': 'watch live',
    'live.empty': 'enter a username above and hit watch live',
    'live.howTitle': 'HOW TO WATCH A TIKTOK LIVE ANONYMOUSLY',
    'live.how1': 'Enter the username of the account you want to watch.',
    'live.how2': 'Hit "watch live" — no login or account required.',
    'live.how3': "If the host is live, you'll see the live status and profile info.",
    'live.featuresTitle': 'LIVE VIEWER FEATURES',
    'live.f1': '🔒 anonymous viewing', 'live.f2': '💬 real-time chat', 'live.f3': '🎁 gifts', 'live.f4': '🆓 free',
    'live.miniNote': 'Have an API key? unlock unlimited viewing — enter a username above and hit watch live.',
    'live.checking': 'Checking live status…',
    'live.badge': '● LIVE',
    'live.open': '▶ Open Live',

    /* Reposts Viewer */
    'doc.reposts': 'TikTok Reposts & Posts Viewer – No Login | Tiktokuser Info Finder',
    'reposts.h1': 'view TikTok Reposts & Posts',
    'reposts.tagline': "browse any user's public reposts and posts. free with optional API key for unlimited access.",
    'reposts.chip1': 'online', 'reposts.chip2': 'free', 'reposts.chip3': 'unlimited with key', 'reposts.chip4': 'infinite scroll',
    'reposts.mode1': 'reposts', 'reposts.mode2': 'posts',
    'reposts.placeholder': 'osint',
    'reposts.btn': 'fetch',
    'reposts.filterPlaceholder': 'filter by user, nickname, #hashtag, sound or words...',
    'reposts.empty': 'enter a username and hit fetch',
    'reposts.publicVideos': 'Public Videos',
    'reposts.viewMode': 'View Mode',
    'reposts.dates': 'repost dates',

    /* Video Downloader */
    'doc.downloader': 'Tiktokuser Info Finder — Video Downloader for TikTok — HD Video, MP3 & Photos',
    'downloader.h1': 'Downloader for TikTok',
    'downloader.tagline': 'paste any link to save the video, the MP3 sound, or full photo slideshows — free, no app, no login.',
    'downloader.chip1': 'hd', 'downloader.chip2': 'video', 'downloader.chip3': 'mp3', 'downloader.chip4': 'photos', 'downloader.chip5': 'free',
    'downloader.placeholder': 'https://tiktok.com/...',
    'downloader.btn': 'download',
    'downloader.empty': 'paste a link above and hit download.',
    'downloader.resolving': 'Resolving link…',
    'downloader.videoId': 'Video ID',
    'downloader.title': 'Title',
    'downloader.hdVideo': '⬇️ HD Video',
    'downloader.openOriginal': '↗ Open Original',

    /* URL Tracker */
    'doc.urlTracker': 'Tiktokuser Info Finder — URL Tracker for TikTok - Get User ID from a Shared Link',
    'urlTracker.h1': 'track URLs',
    'urlTracker.tagline': 'decode any TikTok shortened link to reveal the hidden user ID, video ID, and exact creation timestamp.',
    'urlTracker.chip1': 'fast', 'urlTracker.chip2': 'no login', 'urlTracker.chip3': 'free', 'urlTracker.chip4': 'osint',
    'urlTracker.placeholder': 'https://vt.tiktok.com/ZSxxxxxx/',
    'urlTracker.btn': 'track url',
    'urlTracker.empty': 'paste a TikTok shortened URL above and hit track to decode',
    'urlTracker.decoding': 'Decoding…',
    'urlTracker.originalUrl': 'Original URL',
    'urlTracker.finalUrl': 'Final URL',
    'urlTracker.domain': 'Domain',
    'urlTracker.type': 'Type',
    'urlTracker.videoId': 'Video ID',
    'urlTracker.username': 'Username',
    'urlTracker.created': 'Created',
    'urlTracker.copyFinal': '📋 Copy final URL',
    'urlTracker.download': '⬇ Download',

    /* User Tracker */
    'doc.tracker': 'Tiktokuser Info Finder — User Tracker for TikTok - Monitor Profile Changes',
    'tracker.h1': 'track Changes',
    'tracker.tagline': 'monitor any account for username, nickname, avatar and bio changes over time, and archive its stories and highlights.',
    'tracker.chip1': 'api key required', 'tracker.chip2': 'real-time', 'tracker.chip3': 'history',
    'tracker.verifyTitle': 'API KEY VERIFICATION',
    'tracker.verifyDesc': 'enter your API key. this tool requires a key to track accounts.',
    'tracker.keyPlaceholder': 'paste your API key',
    'tracker.verifyBtn': 'verify',
    'tracker.verifiedMsg': '✔ key verified (local demo mode)',
    'tracker.addTitle': 'ADD ACCOUNT TO TRACKER',
    'tracker.placeholder': 'username',
    'tracker.addBtn': 'add to tracker',
    'tracker.autoCheck': 'check for changes automatically',
    'tracker.trackedTitle': 'TRACKED ACCOUNTS',
    'tracker.changeLog': 'change log',
    'tracker.archive': 'archive',
    'tracker.followers': '{n} followers',
    'tracker.checked': 'checked {date}',
    'tracker.remove': 'remove',
    'tracker.emptyList': 'No tracked accounts yet. Add one to start monitoring changes.',
    'tracker.saving': 'Saving snapshot…',
    'tracker.saved': '✔ Saved snapshot for @{u} (nickname / avatar / bio / followers). Add it again later to compare changes.',
    'tracker.logToast': 'Change history is stored locally in your browser; add the same account again to compare',
    'tracker.archiveToast': 'Archiving requires a paid API key tier (demo mode)',
    'tracker.needKey': 'Please verify your API key first',
    'tracker.enterKey': 'Please enter your API key',

    /* Full Analysis */
    'doc.analysis': 'Tiktokuser Info Finder — Full Profile Analysis for TikTok',
    'analysis.h1': 'full Analysis',
    'analysis.tagline': 'get a comprehensive, in-depth analysis of any profile. metrics, engagement, content strategy, and more.',
    'analysis.chip1': 'detailed', 'analysis.chip2': 'api key required', 'analysis.chip3': 'export data',
    'analysis.keyTitle': 'API Key Required',
    'analysis.keyDesc': 'please enter your API key to access full analysis.',
    'analysis.keyPlaceholder': 'your API key',
    'analysis.verifyBtn': 'verify key',
    'analysis.verifiedMsg': '✔ key verified (local demo mode)',
    'analysis.placeholder': 'username',
    'analysis.btn': 'analyze',
    'analysis.analyzing': 'Analyzing profile…',
    'analysis.influence': 'Influence Score',
    'analysis.engagement': 'Engagement Rate',
    'analysis.avgHearts': 'Avg Hearts / Video',
    'analysis.age': 'Account Age (days)',
    'analysis.followersPerDay': 'Followers / Day',
    'analysis.needKey': 'Please verify your API key first',

    /* 源站对齐的结果展示 */
    'src.regionLabel': 'Region:',
    'src.regionUnknown': 'Unknown',
    'src.actualRegion': 'Account region:',
    'src.regionUnpublished': 'Not published',
    'src.noVideos': 'No videos published',
    'src.privateAccount': 'Private account',
    'src.estimatedRegion': 'Estimated region:',
    'src.lockedRegion': 'Locked Region:',
    'src.lockedRegionTip': 'Locked Region: This is likely the country where the account was originally created. It comes from a separate source than the profile region above.',
    'src.languageLabel': 'Language:',
    'src.viewProfile': 'View Profile',
    'src.bioLink': 'Bio Link',
    'src.stats': 'Stats',
    'src.details': 'Details',
    'src.userId': 'User ID:',
    'src.userIdTip': 'This ID is permanent! Use it to find the account even if the username changes.',
    'src.private': 'Private:',
    'src.created': 'Created:',
    'src.latestVideo': 'Latest Video Posted:',
    'src.nicknameEditedAt': 'Nickname Edited At:',
    'src.usernameChangedAt': 'Username Changed At:',
    'src.supportLevel': 'Support/Gift Level:',
    'src.saveAccount': 'save this account',
  },

  zh: {
    'brand.sub.home': '公开账号查询',
    'brand.sub.tools': '公开数据工具',
    'masthead.note': '无需登录 · 仅公开数据',
    'lang.switchLabel': '语言',

    'footer.userLookup': '账号查询',
    'footer.faq': '常见问题',
    'footer.tos': '服务条款',
    'footer.terms': '服务条款',
    'footer.privacy': '隐私政策',
    'footer.disclaimer': '免责声明',
    'footer.copy': '© 2026 Tiktokuser Info Finder。保留所有权利。',

    'feedback.title': '发送反馈',
    'feedback.desc': '发现了问题或有建议？欢迎告诉我们。',
    'feedback.placeholder': '在这里输入您的反馈...',
    'feedback.shortPlaceholder': '发现了问题、有建议，或想打个招呼？',
    'feedback.bugPlaceholder': '建议、问题，或随便聊两句...',
    'feedback.count': '{n} / 1000 字符',
    'feedback.send': '发送反馈',
    'feedback.pleaseInput': '请输入反馈内容',
    'feedback.placeholderAlt': '发现了问题、有建议，或想打个招呼？',

    'common.enterUsername': '请输入用户名',
    'common.enterUrl': '请输入链接',
    'common.loading': '加载中…',
    'common.feedbackOk': '感谢反馈！',
    'common.feedbackFail': '发送失败',
    'common.feedbackRetry': '发送失败，请稍后再试',
    'common.copied': '已复制',
    'common.copyFail': '复制失败',
    'common.clipboardFail': '无法读取剪贴板',
    'common.noHistory': '暂无搜索历史',
    'common.apiError': '服务返回异常',
    'common.requestFail': '请求失败',
    'common.regionNA': '🌐 地区未公开',
    'common.languageNA': '🗣 语言未提供',
    'common.yes': '是',
    'common.no': '否',
    'common.na': '不适用',

    /* 首页 */
    'doc.index': 'Tiktokuser Info Finder — 公开 TikTok 账号查询',
    'index.query': '查询',
    'index.formTitle': '查询 TikTok 账号',
    'index.formDesc': '输入用户名或数字 User ID，查看公开的个人资料与账号统计数据。',
    'index.fieldLabel': '用户名或 ID',
    'index.placeholder': '例如 weicaix',
    'index.historyTitle': '搜索历史',
    'index.pasteTitle': '粘贴',
    'index.fetchBtn': '查询资料',
    'index.wait': '请等待 {n} 秒...',
    'index.hint': '<strong>免费且匿名。</strong>无需登录，不会向被查询账号发送任何内容。<br>国家/地区由公开信号估算，可能并不完全准确。',
    'index.outputHead': '查询结果',
    'index.awaiting': '等待查询',
    'index.fetching': '查询中…',
    'index.fetchingData': '正在获取公开数据…',
    'index.updated': '刚刚更新',
    'index.fetchingCountdown': '查询倒计时 {time}s',
    'index.error': '查询出错',
    'index.empty': '在左侧输入 TikTok 用户名，然后点击 <strong>查询资料</strong>。',
    'index.aboutTitle': '关于此工具',
    'index.aboutText': 'Tiktokuser Info Finder 通过用户名或用户 ID 查询公开的 TikTok 账号，展示该资料已公开的信息：昵称、简介、国家/地区、账号创建时间，以及粉丝、关注、获赞和视频等公开计数。',
    'index.chipPublic': '公开数据',
    'index.chipRegion': '地区识别',
    'index.chipStats': '账号统计',
    'index.chipNoLogin': '无需登录',
    'index.faqTitle': '常见问题',
    'index.1q': '需要拥有 TikTok 账号吗？',
    'index.1a': '不需要。无需登录或注册即可使用，也不会向被查询的账号发布任何内容。',
    'index.2q': '会展示哪些信息？',
    'index.2a': '仅展示公开的资料信息：昵称、简介、国家/地区、账号创建时间，以及粉丝、关注、获赞和视频等公开计数。',
    'index.3q': '数据从哪里来？',
    'index.3a': '所有展示信息均来自公开来源。国家/地区为估算值，可能并不完全准确。',
    'index.4q': '免费吗？',
    'index.4a': '免费，本站所有网页工具均可免费使用。',
    'index.disclaimer': '本工具为独立第三方工具，与 TikTok 或字节跳动有限公司无关联、未获其背书或赞助。所有展示数据均来自公开来源，所有商标归各自权利人所有。',

    /* 结果卡片 */
    'res.downloadAvatar': '下载头像',
    'res.viewStories': '查看快拍',
    'res.verified': '已认证',
    'res.estimated': '估算',
    'res.estimatedTitle': '根据近期视频上传国家估算，并非官方账号国家',
    'res.notDisclosed': '未公开',
    'res.notProvided': '未提供',
    'res.noAbout': '该用户未填写简介',
    'res.countryRegion': '国家 / 地区',
    'res.profileLanguage': '资料语言',
    'res.estFallback': '根据近期视频上传地估算',
    'res.noRegionCode': '上游未返回公开地区代码',
    'res.noLangSet': '该账号未设置语言',
    'res.followers': '粉丝',
    'res.following': '关注',
    'res.hearts': '获赞',
    'res.videos': '视频',
    'res.friends': '好友',
    'res.accountDetails': '账号详情',
    'res.userId': '用户 ID',
    'res.region': '国家 / 地区',
    'res.language': '语言',
    'res.private': '私密账号',
    'res.created': '创建时间',
    'res.nicknameEdited': '昵称修改',
    'res.usernameChanged': '用户名修改',
    'res.copyUserId': '复制用户 ID',
    'res.openTikTok': '在 TikTok 打开',
    'res.saveAccount': '收藏账号',
    'res.saved': '已保存到本地',
    'res.alreadySaved': '已在保存列表中',
    'res.evidence': '近期 {n} 条视频上传自 {code}',
    'res.evidenceGeneric': '根据近期视频上传地估算',
    'res.historyPrompt': '最近搜索：\n{list}\n\n请输入序号或用户名：',

    /* FAQ 页 */
    'doc.faq': 'Tiktokuser Info Finder — 常见问题 FAQ',
    'faq.title': '常见问题（FAQ）',
    'faq.1q': '如何使用这个网站？',
    'faq.1a': '非常简单！输入想查询的用户名并点击查询按钮，即可看到该账号的公开资料。',
    'faq.2q': '你们会保存我的信息吗？',
    'faq.2a': '我们仅保留少量用于排查错误和技术问题的临时日志，并在短时间内自动清除。不会长期保存您查询的账号信息。',
    'faq.3q': '真的免费吗？',
    'faq.3a': '是的，本站所有网页工具均可免费使用。如需程序化或高频调用，另有付费开发者 API。',
    'faq.4q': '需要 TikTok 账号吗？',
    'faq.4a': '不需要。无需登录即可查询公开资料，我们绝不会向任何账号发布内容。',
    'faq.5q': '数据从哪里来？',
    'faq.5a': '所有展示的信息均为平台已公开内容。国家/地区依据公开信号估算，可能并不完全准确。',
    'faq.6q': '可以查询私密账号吗？',
    'faq.6a': '我们只展示公开可见的信息。私密账号通常只显示很少数据或无法查询。',

    /* 条款 / 隐私 / 免责 / API / 博客 */
    'doc.terms': 'Tiktokuser Info Finder — 服务条款',
    'terms.title': '服务条款',
    'terms.1q': '条款接受',
    'terms.1a': '使用 Tiktokuser Info Finder 即表示您同意本条款；如不同意，请勿使用本站。',
    'terms.2q': '服务使用规范',
    'terms.2a': '您同意仅将工具用于合法用途，不得滥用、造成服务过载或尝试对底层服务进行逆向工程。',
    'terms.3q': '公开数据',
    'terms.3a': '本工具仅展示公开可见信息，不对第三方数据的准确性承担责任。',
    'terms.4q': '责任限制',
    'terms.4a': '本服务按「现状」提供，不附带任何保证。因使用本服务产生的任何损失，我们概不负责。',

    'doc.privacy': 'Tiktokuser Info Finder — 隐私政策',
    'privacy.title': '隐私政策',
    'privacy.1q': '我们收集什么',
    'privacy.1a': '我们仅保留用于错误追踪与技术诊断的最少量临时日志，不会长期保存您搜索过的用户名。',
    'privacy.2q': 'Cookie 与本地存储',
    'privacy.2a': '我们仅使用必要的本地存储保存语言偏好和本地功能数据，不使用广告类 Cookie。',
    'privacy.3q': '您的数据',
    'privacy.3a': '我们不会出售或分享个人信息。您输入的 API Key 仅保存在浏览器本地存储中。',
    'privacy.4q': '联系我们',
    'privacy.4a': '有关隐私的问题，可通过反馈表单或我们的 Telegram 频道提交。',

    'doc.disclaimer': 'Tiktokuser Info Finder — 免责声明',
    'disclaimer.title': '免责声明',
    'disclaimer.1q': '独立工具',
    'disclaimer.1a': '本工具为独立第三方工具，与 TikTok 或字节跳动有限公司无关联、未获其背书或赞助。',
    'disclaimer.2q': '公开来源',
    'disclaimer.2a': '所有展示数据均来自公开来源，我们的服务器不托管或复制任何相关内容。',
    'disclaimer.3q': '商标',
    'disclaimer.3a': '所有商标归各自国家或地区的权利人所有。',

    'doc.api': 'Tiktokuser Info Finder — API 文档',
    'api.title': '开发者 API 文档',
    'api.1q': '概述',
    'api.1a': 'Tiktokuser Info Finder 开发者 API 提供公开账号查询及相关工具的编程访问能力，生产环境使用需付费密钥。',
    'api.2q': '身份认证',
    'api.2a': '通过 Authorization 请求头传入 API Key。密钥可在开发者门户获取。',
    'api.3q': 'GET /v1/user',
    'api.3a': '按用户名查询公开用户资料，返回昵称、头像、国家/地区、统计数据和账号日期。',
    'api.4q': '频率限制',
    'api.4a': '免费额度：每分钟 10 次请求。付费档位提供更高额度与优先访问。',

    'doc.blog': 'Tiktokuser Info Finder — 博客',
    'blog.title': '博客',
    'blog.1q': '欢迎来到 Tiktokuser Info Finder 博客',
    'blog.1a': '这里分享产品更新、工具发布，以及关于开源情报与隐私的笔记。',
    'blog.2q': '新工具：完整资料分析',
    'blog.2a': '为任意公开账号获取互动指标、影响力评分与内容策略洞察。',
    'blog.3q': '理解地区识别',
    'blog.3a': '了解如何利用公开信号估算账号所属国家/地区。',

    /* Story Viewer */
    'doc.stories': 'Tiktokuser Info Finder — TikTok 快拍与精选查看器 – 免费免登录',
    'stories.h1': '查看 TikTok 快拍与精选',
    'stories.tagline': '查看并下载任意公开的 TikTok 快拍或精选，无需登录、无限制。',
    'stories.chip1': '快拍', 'stories.chip2': '精选', 'stories.chip3': '无需登录', 'stories.chip4': '免费',
    'stories.mode1': '快拍', 'stories.mode2': '精选',
    'stories.placeholder': '用户名',
    'stories.btn': '查看快拍',
    'stories.empty': '在上方输入用户名，然后点击「查看快拍」。',
    'stories.modeChip': '模式：{mode}',
    'stories.noLoginChip': '无需登录',

    /* Live Viewer */
    'doc.live': 'Tiktokuser Info Finder — TikTok 直播查看器 – 匿名观看聊天与礼物',
    'live.h1': '观看 TikTok 直播',
    'live.tagline': '观看任意公开直播，包含实时聊天与礼物信息，无需登录。',
    'live.chip1': '匿名', 'live.chip2': '聊天', 'live.chip3': '礼物', 'live.chip4': '无需登录',
    'live.placeholder': '用户名',
    'live.btn': '观看直播',
    'live.empty': '在上方输入用户名，然后点击「观看直播」',
    'live.howTitle': '如何匿名观看 TikTok 直播',
    'live.how1': '输入想观看的账号用户名。',
    'live.how2': '点击「观看直播」——无需登录或注册账号。',
    'live.how3': '如果主播正在直播，即可看到直播状态与资料信息。',
    'live.featuresTitle': '直播查看器功能',
    'live.f1': '🔒 匿名观看', 'live.f2': '💬 实时聊天', 'live.f3': '🎁 礼物', 'live.f4': '🆓 免费',
    'live.miniNote': '有 API Key？解锁无限观看——在上方输入用户名并点击「观看直播」。',
    'live.checking': '正在检测直播状态…',
    'live.badge': '● 直播中',
    'live.open': '▶ 打开直播',

    /* Reposts Viewer */
    'doc.reposts': 'TikTok 转发与作品查看器 – 免登录 | Tiktokuser Info Finder',
    'reposts.h1': '查看 TikTok 转发与作品',
    'reposts.tagline': '浏览任意用户的公开转发和作品，免费使用，可选 API Key 解锁无限访问。',
    'reposts.chip1': '在线', 'reposts.chip2': '免费', 'reposts.chip3': '密钥解锁无限', 'reposts.chip4': '无限滚动',
    'reposts.mode1': '转发', 'reposts.mode2': '作品',
    'reposts.placeholder': 'osint',
    'reposts.btn': '获取',
    'reposts.filterPlaceholder': '按用户、昵称、#话题、音乐或关键词筛选...',
    'reposts.empty': '输入用户名并点击「获取」',
    'reposts.publicVideos': '公开视频',
    'reposts.viewMode': '查看模式',
    'reposts.dates': '转发日期',

    /* Video Downloader */
    'doc.downloader': 'Tiktokuser Info Finder — TikTok 视频下载器 — 高清视频、MP3 与图集',
    'downloader.h1': 'TikTok 下载器',
    'downloader.tagline': '粘贴任意链接即可保存高清视频、MP3 音频或完整图集——免费、无需安装应用、无需登录。',
    'downloader.chip1': '高清', 'downloader.chip2': '视频', 'downloader.chip3': 'MP3', 'downloader.chip4': '图集', 'downloader.chip5': '免费',
    'downloader.placeholder': 'https://tiktok.com/...',
    'downloader.btn': '下载',
    'downloader.empty': '在上方粘贴链接，然后点击「下载」。',
    'downloader.resolving': '正在解析链接…',
    'downloader.videoId': '视频 ID',
    'downloader.title': '标题',
    'downloader.hdVideo': '⬇️ 高清视频',
    'downloader.openOriginal': '↗ 打开原始链接',

    /* URL Tracker */
    'doc.urlTracker': 'Tiktokuser Info Finder — TikTok 短链解析 – 从分享链接获取用户 ID',
    'urlTracker.h1': '短链解析',
    'urlTracker.tagline': '解析任意 TikTok 短链，还原隐藏的用户 ID、视频 ID 与精确创建时间。',
    'urlTracker.chip1': '快速', 'urlTracker.chip2': '无需登录', 'urlTracker.chip3': '免费', 'urlTracker.chip4': '开源情报',
    'urlTracker.placeholder': 'https://vt.tiktok.com/ZSxxxxxx/',
    'urlTracker.btn': '解析链接',
    'urlTracker.empty': '在上方粘贴 TikTok 短链，然后点击「解析链接」',
    'urlTracker.decoding': '正在解析…',
    'urlTracker.originalUrl': '原始链接',
    'urlTracker.finalUrl': '最终链接',
    'urlTracker.domain': '域名',
    'urlTracker.type': '类型',
    'urlTracker.videoId': '视频 ID',
    'urlTracker.username': '用户名',
    'urlTracker.created': '创建时间',
    'urlTracker.copyFinal': '📋 复制最终链接',
    'urlTracker.download': '⬇ 下载',

    /* User Tracker */
    'doc.tracker': 'Tiktokuser Info Finder — TikTok 账号变化追踪 – 监控资料变更',
    'tracker.h1': '追踪账号变化',
    'tracker.tagline': '持续监控任意账号的用户名、昵称、头像与简介变化，并归档其快拍与精选。',
    'tracker.chip1': '需要 API Key', 'tracker.chip2': '实时', 'tracker.chip3': '历史记录',
    'tracker.verifyTitle': 'API KEY 验证',
    'tracker.verifyDesc': '请输入 API Key，此工具需要密钥才能追踪账号。',
    'tracker.keyPlaceholder': '粘贴您的 API Key',
    'tracker.verifyBtn': '验证',
    'tracker.verifiedMsg': '✔ 密钥已验证（本地演示模式）',
    'tracker.addTitle': '添加监控账号',
    'tracker.placeholder': '用户名',
    'tracker.addBtn': '添加到监控',
    'tracker.autoCheck': '自动检查变化',
    'tracker.trackedTitle': '已监控账号',
    'tracker.changeLog': '变化记录',
    'tracker.archive': '归档',
    'tracker.followers': '{n} 位粉丝',
    'tracker.checked': '检查于 {date}',
    'tracker.remove': '移除',
    'tracker.emptyList': '暂无监控账号。添加一个账号开始跟踪变化。',
    'tracker.saving': '正在保存快照…',
    'tracker.saved': '✔ 已保存 @{u} 的快照（昵称/头像/简介/粉丝数），下次检查可对比变化。',
    'tracker.logToast': '变化历史保存在浏览器本地，多次添加同一账号即可对比',
    'tracker.archiveToast': '归档功能需 API Key 的付费额度（演示模式）',
    'tracker.needKey': '请先验证 API Key',
    'tracker.enterKey': '请输入 API Key',

    /* Full Analysis */
    'doc.analysis': 'Tiktokuser Info Finder — TikTok 完整资料分析',
    'analysis.h1': '完整资料分析',
    'analysis.tagline': '对任意公开账号进行全面深入的分析：指标、互动率、内容策略等。',
    'analysis.chip1': '详细', 'analysis.chip2': '需要 API Key', 'analysis.chip3': '导出数据',
    'analysis.keyTitle': '需要 API Key',
    'analysis.keyDesc': '请输入 API Key 以使用完整分析功能。',
    'analysis.keyPlaceholder': '您的 API Key',
    'analysis.verifyBtn': '验证密钥',
    'analysis.verifiedMsg': '✔ 密钥已验证（本地演示模式）',
    'analysis.placeholder': '用户名',
    'analysis.btn': '开始分析',
    'analysis.analyzing': '正在分析账号…',
    'analysis.influence': '影响力评分',
    'analysis.engagement': '互动率',
    'analysis.avgHearts': '平均每条获赞',
    'analysis.age': '账号年龄（天）',
    'analysis.followersPerDay': '日均新增粉丝',
    'analysis.needKey': '请先验证 API Key',

    /* 源站对齐的结果展示 */
    'src.regionLabel': '地区：',
    'src.regionUnknown': '未知',
    'src.actualRegion': '实际地区：',
    'src.regionUnpublished': '未公开',
    'src.noVideos': '未发布视频',
    'src.privateAccount': '私密账号',
    'src.estimatedRegion': '估算地区：',
    'src.lockedRegion': '锁定地区：',
    'src.lockedRegionTip': '锁定地区：很可能是账号最初注册时关联的国家，来自与上方资料地区不同的独立数据源。',
    'src.languageLabel': '语言：',
    'src.viewProfile': '查看主页',
    'src.bioLink': '简介链接',
    'src.stats': '数据统计',
    'src.details': '账号详情',
    'src.userId': '用户 ID：',
    'src.userIdTip': '此 ID 永久不变！即使用户名更改，也可用它找到该账号。',
    'src.private': '私密账号：',
    'src.created': '创建时间：',
    'src.latestVideo': '最新视频发布时间：',
    'src.nicknameEditedAt': '昵称修改时间：',
    'src.usernameChangedAt': '用户名修改时间：',
    'src.supportLevel': '支持/礼物等级：',
    'src.saveAccount': '收藏此账号',
  }
};

let CURRENT_LANG = 'en';
function currentLang(){ return CURRENT_LANG; }
function t(key, vars){
  const dict = I18N[CURRENT_LANG] || I18N.en;
  let s = dict[key];
  if (s === undefined) s = (I18N.en[key] !== undefined ? I18N.en[key] : key);
  if (vars) for (const k of Object.keys(vars)) s = String(s).replaceAll('{'+k+'}', String(vars[k]));
  return s;
}
function yesNo(v){
  if (v === 'Yes') return t('common.yes');
  if (v === 'No') return t('common.no');
  return v || t('common.na');
}
function localizeCountry(name, code){
  if (CURRENT_LANG !== 'zh' || !code || !/^[A-Z]{2}$/.test(String(code))) return name;
  const special = { TW:'中国台湾', HK:'中国香港', MO:'中国澳门' };
  if (special[code]) return special[code];
  try { return new Intl.DisplayNames(['zh-CN'], { type:'region' }).of(code) || name; }
  catch { return name; }
}
function localizeLanguage(name, code){
  if (CURRENT_LANG !== 'zh' || !code || code === 'N/A') return name;
  try { return new Intl.DisplayNames(['zh-CN'], { type:'language' }).of(String(code).toLowerCase()) || name; }
  catch { return name; }
}
function localizeEvidence(ev){
  if (!ev || CURRENT_LANG !== 'zh') return ev;
  const m = String(ev).match(/^(\d+\/\d+) recent uploads from ([A-Z]{2})$/);
  if (m) return t('res.evidence', { n:m[1], code:m[2] });
  if (/Based on recent post upload locations/i.test(ev)) return t('res.evidenceGeneric');
  return ev;
}

function applyI18n(){
  document.documentElement.lang = CURRENT_LANG === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.setAttribute('title', t(el.dataset.i18nTitle)); });
  const dt = document.querySelector('[data-i18n-doc]');
  if (dt) document.title = t(dt.dataset.i18nDoc);
  const cnt = document.getElementById('fbCount');
  if (cnt) cnt.textContent = t('feedback.count', { n: document.getElementById('fbText')?.value.length || 0 });
  const sw = document.querySelector('.lang-switch');
  if (sw) sw.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.lang === CURRENT_LANG));
}

function setLang(lang, persist = true){
  CURRENT_LANG = lang === 'zh' ? 'zh' : 'en';
  if (persist) { try { localStorage.setItem('ot-lang', CURRENT_LANG); } catch {} }
  applyI18n();
  window.dispatchEvent(new CustomEvent('langchange', { detail: { lang: CURRENT_LANG } }));
}

function injectLangSwitch(){
  if (document.querySelector('.lang-switch')) return;
  const inner = document.querySelector('.masthead-inner');
  if (!inner) return;
  let right = inner.querySelector('.masthead-right');
  if (!right) {
    right = document.createElement('div');
    right.className = 'masthead-right';
    const note = inner.querySelector('.masthead-note');
    if (note) { right.appendChild(note); }
    inner.appendChild(right);
  }
  const sw = document.createElement('div');
  sw.className = 'lang-switch';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', 'Language / 语言');
  sw.innerHTML = '<button type="button" data-lang="en">EN</button><button type="button" data-lang="zh">中文</button>';
  sw.querySelectorAll('button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  right.appendChild(sw);
}

function initI18n(){
  let saved = null;
  try { saved = localStorage.getItem('ot-lang'); } catch {}
  const qLang = new URLSearchParams(location.search).get('lang');
  const browser = (navigator.language || 'en').toLowerCase();
  CURRENT_LANG = qLang ? (qLang.toLowerCase().startsWith('zh') ? 'zh' : 'en')
    : (saved ? (saved === 'zh' ? 'zh' : 'en') : (browser.startsWith('zh') ? 'zh' : 'en'));
  injectLangSwitch();
  applyI18n();
}
