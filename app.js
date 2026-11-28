/* Labora — shared behavior for all pages */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const page=document.body.dataset.page;
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I={
  lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  tube:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6.2L5.6 17.3A2.5 2.5 0 0 0 7.8 21h8.4a2.5 2.5 0 0 0 2.2-3.7L14 9.2V3"/><path d="M7.5 15h9"/></svg>',
  back:'<svg class="chev-l" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
  info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>',
  sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ig:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
  wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/><path d="M9 9c0 3.3 2.7 6 6 6l1.2-1.4-2-1-.9.7a4 4 0 0 1-1.6-1.6l.7-.9-1-2z"/></svg>',
  mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'
};
const CATS=[
  {id:'sugar',ar:'السكر',ids:['fbs','hba1c','ppbs','ogtt']},
  {id:'organs',ar:'الكبد والكلى',ids:['liver','kidney']},
  {id:'blood',ar:'الدم',ids:['coag','anemia','cbc']},
  {id:'hormones',ar:'الهرمونات والغدد',ids:['thyroid','hormones']},
  {id:'vit',ar:'الفيتامينات والدهون',ids:['vitamins','lipid']},
  {id:'infect',ar:'عدوى وبول وبراز',ids:['urinestool','infection']}
];

/* ---------- unlocked cards (persist across pages) ---------- */
const U={
  all(){return store.get('labora.unlocked',[])},
  has(id){return U.all().includes(id)},
  add(id){const a=U.all();if(!a.includes(id)){a.push(id);store.set('labora.unlocked',a)}}
};
function tryKey(s){
  try{s=decodeURIComponent(s||'')}catch(e){}
  s=s.trim();if(!s)return null;
  const [id,key]=s.includes('.')?s.split('.'):[null,s];
  const t=D.tests.find(x=>x.key.toLowerCase()===(key||'').toLowerCase()&&(!id||x.id===id));
  if(!t)return null;U.add(t.id);return t;
}
function fromUrl(){
  let s=location.hash.slice(1);
  if(!s){try{s=new URLSearchParams(location.search).get('t')||''}catch(e){}}
  if(!s||!s.includes('.')&&!/^[a-z0-9]{4,12}$/i.test(s))return null;
  return tryKey(s);
}

/* ---------- header / nav / theme ---------- */
function chrome(){
  const nav=$('#nav'),btn=$('#menuBtn');
  if(btn)btn.addEventListener('click',()=>{const o=nav.dataset.open!=='true';nav.dataset.open=o;btn.setAttribute('aria-expanded',o);btn.innerHTML=o?I.close:I.menu});
  const th=$('#themeBtn');
  const cur=()=>document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  const paint=()=>{th.innerHTML=cur()==='dark'?I.sun:I.moon;th.setAttribute('aria-label',cur()==='dark'?'الوضع الفاتح':'الوضع الداكن')};
  const saved=store.get('labora.theme',null);if(saved)document.documentElement.dataset.theme=saved;
  if(th){paint();th.addEventListener('click',()=>{const n=cur()==='dark'?'light':'dark';document.documentElement.dataset.theme=n;store.set('labora.theme',n);paint()})}
}

/* ---------- test row ---------- */
function row(t){
  const on=U.has(t.id);
  const a=document.createElement('a');
  a.className='t';a.id=t.id;a.dataset.locked=!on;a.style.setProperty('--c1',t.c1);a.style.setProperty('--c2',t.c2);
  a.href='test.html?id='+t.id;
  a.innerHTML=`<span class="t-h"><span class="ico">${I.tube}</span><span class="t-m"><span class="t-en" style="display:block">${esc(t.en)}</span><span class="t-ar" style="display:block">${esc(t.ar)}</span></span>
  <span class="rt">${on?`<span class="pill ${t.fast}">صيام: ${esc(t.fl)}</span>${I.back}`:I.lock.replace('<svg','<svg class="lock"')}</span></span>`;
  a.addEventListener('click',e=>{
    if(!U.has(t.id)){e.preventDefault();a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake');
      const m=$('#msg');if(m)say(m,'التحليل ده مقفول. افتحيه بالـ QR اللي على كارته أو اكتبي كود الكارت.')}
  });
  return a;
}
function say(m,txt){m.hidden=false;m.innerHTML=I.lock+'<span></span>';m.lastChild.textContent=txt}

/* ---------- code form (shared) ---------- */
function codeForm(form,onOk){
  form.addEventListener('submit',e=>{
    e.preventDefault();const inp=$('input',form);const t=tryKey(inp.value);inp.value='';
    if(t){onOk(t)}else{const m=$('#msg');if(m)say(m,'الكود ده مش صح. راجعي الكود المكتوب على الكارت.')}
  });
}

/* ---------- pages ---------- */
function home(){
  const q=$('#q');
  $('#homeSearch').addEventListener('submit',e=>{e.preventDefault();location.href='tests.html'+(q.value.trim()?'?q='+encodeURIComponent(q.value.trim()):'')});
  const mine=D.tests.filter(t=>U.has(t.id));
  const box=$('#mine');
  if(mine.length){box.hidden=false;const l=$('#mineList');mine.forEach(t=>l.appendChild(row(t)))}
  const c=$('#cats');
  CATS.forEach(k=>{const a=document.createElement('a');a.className='chip';a.href='tests.html?c='+k.id;a.textContent=k.ar;a.style.textDecoration='none';c.appendChild(a)});
  codeForm($('#codeForm'),t=>{location.href='test.html?id='+t.id});
}
function tests(){
  const list=$('#list'),q=$('#q'),chips=$('#chips'),msg=$('#msg');
  const els=D.tests.map(row);els.forEach(e=>list.appendChild(e));
  const empty=document.createElement('div');empty.className='empty';empty.textContent='مفيش تحليل بالاسم ده. جرّبي كلمة تانية.';empty.hidden=true;list.appendChild(empty);
  let cat='all';
  const prm=new URLSearchParams(location.search);
  if(prm.get('c')&&CATS.some(c=>c.id===prm.get('c')))cat=prm.get('c');
  if(prm.get('q'))q.value=prm.get('q');
  [{id:'all',ar:'الكل'}].concat(CATS).forEach(c=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c.ar;b.dataset.c=c.id;b.setAttribute('aria-pressed',c.id===cat);
    b.addEventListener('click',()=>{cat=c.id;$$('.chip',chips).forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===cat));apply()});chips.appendChild(b)});
  function apply(){
    const s=q.value.trim().toLowerCase();let n=0;const ids=(CATS.find(c=>c.id===cat)||{}).ids;
    D.tests.forEach((t,i)=>{
      const hay=(t.ar+' '+t.en+' '+t.ab.join(' ')).toLowerCase();
      const ok=(!s||hay.includes(s))&&(!ids||ids.includes(t.id));els[i].hidden=!ok;if(ok)n++});
    empty.hidden=n>0;$('#count').textContent=n+' تحليل';
  }
  q.addEventListener('input',apply);apply();
  const unlockedN=U.all().length;
  say(msg,unlockedN?`مفتوحلك ${unlockedN} من ${D.tests.length}. باقي التحاليل بتتفتح بالـ QR اللي على كارتها بس.`:'كل التحاليل هنا مقفولة. كل تحليل بيتفتح بالـ QR الموجود على كارته بس.');
  codeForm($('#codeForm'),t=>{location.href='test.html?id='+t.id});
}
function detail(){
  const id=new URLSearchParams(location.search).get('id');
  const t=D.tests.find(x=>x.id===id);const out=$('#detail');
  if(!t){$('#heroT').textContent='التحليل مش موجود';out.innerHTML='<div class="empty">الرابط ده مش مظبوط. <a href="tests.html">ارجعي لقايمة التحاليل</a>.</div>';return}
  document.title=t.ar+' · Labora';
  $('#heroT').textContent=t.ar;$('#heroS').textContent=t.en;
  if(!U.has(t.id)){
    out.innerHTML=`<div class="card lockpanel"><div class="bigl">${I.lock}</div><h2>التحليل ده مقفول</h2><p>افتحيه بالـ QR اللي على كارته، أو اكتبي كود الكارت هنا.</p>
    <div class="msg" id="msg" role="status" aria-live="polite" hidden></div>
    <form class="code" id="codeForm"><input type="text" placeholder="كود الكارت" autocomplete="off" aria-label="كود الكارت" maxlength="12"><button type="submit">افتح</button></form></div>`;
    codeForm($('#codeForm'),()=>detail());return;
  }
  const done=store.get('labora.done.'+t.id,[]);
  out.style.setProperty('--c1',t.c1);out.style.setProperty('--c2',t.c2);out.className='t-detail t';out.style.cssText+=';padding:0 18px 20px;overflow:visible';
  out.innerHTML=`<div class="abs">${t.ab.map(a=>`<span>${esc(a)}</span>`).join('')}</div>
   <div class="fnote ${t.fast}">${({yes:I.clock,no:I.ok}[t.fast]||I.info)}<div><b>صيام؟ ${esc(t.fl)}</b>${t.fnote}</div></div>
   <h3>قبل التحليل</h3><ol class="steps">${t.before.map((x,i)=>`<li tabindex="0" role="checkbox" aria-checked="${done.includes(i)}" data-i="${i}" class="${done.includes(i)?'done':''}"><span>${x}</span></li>`).join('')}</ol>
   <p class="tip">دوسي على الخطوة لما تخلّصيها عشان تعلّميها.</p>
   <h3>بعد التحليل</h3><ul class="after">${t.after.map(x=>`<li>${x}</li>`).join('')}</ul>
   <div class="fb card" id="fb"><div class="row"><b>الصفحة دي فادتك؟</b><div class="thumbs"><button class="thumb" data-v="up" aria-pressed="false" aria-label="مفيدة">👍</button><button class="thumb" data-v="down" aria-pressed="false" aria-label="محتاجة تحسين">👎</button></div></div>
   <div id="fbMore" hidden style="margin-top:14px"><div class="fld"><label for="fbT">إيه الناقص أو اللي محتاج يتحسّن؟</label><textarea id="fbT" maxlength="800"></textarea></div><button class="btn-p" id="fbSend" type="button">ابعت</button></div>
   <div id="fbOut" style="margin-top:12px" hidden></div></div>
   <div class="pill-row" style="margin-top:18px"><button class="btn-s" onclick="window.print()">طباعة / حفظ PDF</button><a class="btn-s" href="tests.html">كل التحاليل</a></div>`;
  const toggle=li=>{const i=+li.dataset.i,a=store.get('labora.done.'+t.id,[]);const k=a.indexOf(i);k<0?a.push(i):a.splice(k,1);store.set('labora.done.'+t.id,a);li.classList.toggle('done',k<0);li.setAttribute('aria-checked',k<0)};
  $$('ol.steps li',out).forEach(li=>{li.addEventListener('click',()=>toggle(li));li.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle(li)}})});
  let vote=null;const more=$('#fbMore'),fo=$('#fbOut');
  $$('.thumb',out).forEach(b=>b.addEventListener('click',()=>{
    vote=b.dataset.v;$$('.thumb',out).forEach(x=>x.setAttribute('aria-pressed',x===b));
    if(vote==='down'){more.hidden=false}else{more.hidden=true;submit({kind:'rating',test:t.id,vote:'up'},fo,'شكرًا! سعيدين إنها فادتك.')}}));
  $('#fbSend').addEventListener('click',()=>submit({kind:'rating',test:t.id,vote:'down',message:$('#fbT').value.trim()},fo,'شكرًا على ملاحظتك. هنحسّن الصفحة.'));
}
function faq(){
  const f=$('#faq');D.faq.forEach(([a,b])=>{const d=document.createElement('details');d.innerHTML=`<summary>${a}</summary><p>${b}</p>`;f.appendChild(d)});
}
function feedback(){
  const sel=$('#fTest');D.tests.forEach(t=>{const o=document.createElement('option');o.value=t.id;o.textContent=t.ar+' — '+t.en;sel.appendChild(o)});
  const pre=new URLSearchParams(location.search).get('id');if(pre)sel.value=pre;
  let rate=0;const st=$('#stars');
  for(let i=1;i<=5;i++){const b=document.createElement('button');b.type='button';b.className='star';b.textContent='★';b.setAttribute('aria-label',i+' من 5');
    b.addEventListener('click',()=>{rate=i;$$('.star',st).forEach((x,j)=>x.classList.toggle('on',j<i))});st.appendChild(b)}
  $('#fbForm').addEventListener('submit',e=>{
    e.preventDefault();const f=e.target;if(f.website.value)return;
    const msg=f.message.value.trim();if(!msg&&!rate){const o=$('#fOut');o.hidden=false;o.className='note warn';o.textContent='اكتبي رسالة أو اختاري تقييم الأول.';return}
    submit({kind:f.type.value,rating:rate||undefined,test:f.test.value||undefined,message:msg,contact:f.contact.value.trim()||undefined},$('#fOut'),'وصلتنا رسالتك. شكرًا إنك ساعدتينا نتحسّن.',()=>{f.reset();rate=0;$$('.star',st).forEach(x=>x.classList.remove('on'))});
  });
}
function contact(){
  const l=$('#clist');const add=(ic,t,s,h)=>{const li=document.createElement('li');li.innerHTML=`<a href="${esc(h)}" target="_blank" rel="noopener"><span class="ico">${ic}</span><span><b>${t}</b><span>${esc(s)}</span></span></a>`;l.appendChild(li)};
  if(CONFIG.instagram)add(I.ig,'إنستجرام','@'+CONFIG.instagram,'https://www.instagram.com/'+CONFIG.instagram+'/');
  if(CONFIG.whatsapp)add(I.wa,'واتساب','+'+CONFIG.whatsapp,'https://wa.me/'+CONFIG.whatsapp);
  if(CONFIG.email)add(I.mail,'إيميل',CONFIG.email,'mailto:'+CONFIG.email);
  const li=document.createElement('li');li.innerHTML=`<a href="feedback.html"><span class="ico">${I.chat}</span><span><b>ابعتي فيدباك</b><span style="direction:rtl">رأيك أو اقتراحك أو تحليل ناقص</span></span></a>`;l.appendChild(li);
}

/* ---------- feedback delivery ---------- */
async function submit(p,out,thanks,after){
  p.page=location.pathname.split('/').pop()||'index.html';p.time=new Date().toISOString();
  const show=(cls,txt)=>{out.hidden=false;out.className='note '+cls;out.textContent=txt};
  const keep=store.get('labora.feedback',[]);keep.push(p);store.set('labora.feedback',keep.slice(-50));
  const text='Labora feedback\n'+Object.entries(p).filter(([k,v])=>v&&!['time','page'].includes(k)).map(([k,v])=>k+': '+v).join('\n');
  try{
    if(CONFIG.feedbackEndpoint){
      const r=await fetch(CONFIG.feedbackEndpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(p)});
      if(!r.ok)throw new Error(r.status);show('ok',thanks);if(after)after();return;
    }
    if(CONFIG.whatsapp){window.open('https://wa.me/'+CONFIG.whatsapp+'?text='+encodeURIComponent(text),'_blank','noopener');show('ok','فتحنالك واتساب برسالة جاهزة. دوسي إرسال.');if(after)after();return}
    if(CONFIG.email){location.href='mailto:'+CONFIG.email+'?subject='+encodeURIComponent('فيدباك Labora')+'&body='+encodeURIComponent(text);show('ok','فتحنالك الإيميل برسالة جاهزة. دوسي إرسال.');if(after)after();return}
    show('warn','الفيدباك اتسجّل على جهازك بس، لأن الإرسال لسه مش متفعّل على الموقع.');
  }catch(e){show('warn','حصلت مشكلة في الإرسال. جرّبي تاني بعد شوية.')}
}

/* ---------- boot ---------- */
chrome();
const hit=fromUrl();
if(hit&&page!=='detail'){location.replace('test.html?id='+hit.id);return}
if(hit&&page==='detail'&&!new URLSearchParams(location.search).get('id')){location.replace('test.html?id='+hit.id);return}
({home,tests,detail,faq,feedback,contact})[page]&&({home,tests,detail,faq,feedback,contact})[page]();
window.addEventListener('hashchange',()=>{const t=fromUrl();if(t)location.href='test.html?id='+t.id});
})();
