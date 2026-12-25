/* ========== 通用交互 ========== */
function initCommon(){
  initI18n();

  // FAQ
  document.querySelectorAll('.faq-q').forEach(q=>{
    q.onclick=()=>q.parentElement.classList.toggle('open');
  });

  // 反馈
  const fb=document.getElementById('fbText');
  if(fb){
    const cnt=document.getElementById('fbCount');
    fb.addEventListener('input',()=>cnt&&(cnt.textContent=t('feedback.count',{n:fb.value.length})));
    const btn=document.getElementById('fbSend');
    btn&&btn.addEventListener('click',async()=>{
      const msg=fb.value.trim();
      if(!msg) return toast(t('feedback.pleaseInput'));
      btn.disabled=true;
      try{
        const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:msg})});
        const j=await r.json();
        toast(j.ok?t('common.feedbackOk'):(j.error||t('common.feedbackFail')));
        if(j.ok){fb.value='';cnt&&(cnt.textContent=t('feedback.count',{n:0}));}
      }catch(e){toast(t('common.feedbackRetry'));}
      btn.disabled=false;
    });
  }
  window.addEventListener('langchange',()=>{
    document.querySelectorAll('.faq-q').forEach(q=>{ q.onclick=()=>q.parentElement.classList.toggle('open'); });
  });
}

function toast(msg){
  let el=document.getElementById('toast');
  if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el);}
  el.textContent=msg; el.classList.add('show');
  clearTimeout(el._timer); el._timer=setTimeout(()=>el.classList.remove('show'),2600);
}

function fmt(n){
  const v=Number(String(n||0).replace(/,/g,''));
  if(isNaN(v)) return String(n);
  if(v>=1e6) return (v/1e6).toFixed(1)+'M';
  if(v>=1e3) return (v/1e3).toFixed(1)+'K';
  return String(v);
}
function fullNum(n){
  const v=Number(String(n==null?'':n).replace(/,/g,''));
  return isNaN(v)?String(n==null?'':n):v.toLocaleString('en-US');
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function regionFlag(code){
  if(!code||code==='N/A') return '<span class="flag-fallback">🌐</span>';
  const cc=String(code).trim().toUpperCase();
  // 只接受标准 2 位国家代码；用本地国旗图片代替 emoji 字符，避免部分 Windows 浏览器显示成 UA 方框字母
  if(!/^[A-Z]{2}$/.test(cc)) return '<span class="flag-fallback">🌐</span>';
  return `<img class="flag-icon" src="/flags/${cc.toLowerCase()}.png" alt="${cc}" width="20" height="15" loading="lazy">`;
}
function localeLine(u){
  const hasRegion=u.region&&u.region!=='N/A';
  const hasCode=u.regionCode&&u.regionCode!=='N/A';
  const hasLang=u.language&&u.language!=='N/A';
  const rName=hasRegion?localizeCountry(u.region,u.regionCode):'';
  const lName=hasLang?localizeLanguage(u.language,u.languageCode):'';
  const r=hasRegion?`${hasCode?regionFlag(u.regionCode):'🌐'} ${esc(rName)}${hasCode?' ('+esc(u.regionCode)+')':''}`:t('common.regionNA');
  const lCode=(hasLang&&u.languageCode&&u.languageCode!=='N/A')?String(u.languageCode).toUpperCase():'';
  const l=hasLang?`🗣 ${esc(lName)}${lCode?' ('+esc(lCode)+')':''}`:t('common.languageNA');
  return `<div class="region">${r}</div><div class="meta-lang">${l}</div>`;
}
async function api(path,body){
  const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});
  let j; try{j=await r.json();}catch(e){throw new Error(t('common.apiError'));}
  if(!r.ok||j.ok===false) throw new Error(j.error||t('common.requestFail'));
  return j;
}
function copyText(text){
  navigator.clipboard?.writeText(text).then(()=>toast(t('common.copied'))).catch(()=>toast(t('common.copyFail')));
}
