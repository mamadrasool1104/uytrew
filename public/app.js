const $=s=>document.querySelector(s),app=$('#app');
const fa=n=>Number(n||0).toLocaleString('fa-IR');
const df=d=>d?new Date(d).toLocaleDateString('fa-IR'):'—';
const today=()=>new Date().toISOString().slice(0,10);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let DB={car:null,cars:{}};try{DB=JSON.parse(localStorage.getItem('yk3'))||DB}catch(e){}
const lsSave=()=>{try{localStorage.setItem('yk3',JSON.stringify(DB))}catch(e){}};
const save=()=>{DB.ts=Date.now();lsSave();push()}; // همیشه اول localStorage، بعد Cloudflare D1
if(!DB.sid){DB.sid=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));lsSave()}
// ---- همگام‌سازی با Cloudflare D1 (از طریق /api/sync) ----
const API='/api/sync';let SY='',pt;
function push(){clearTimeout(pt);pt=setTimeout(async()=>{try{const r=await fetch(API+'?id='+encodeURIComponent(DB.sid),{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({ts:DB.ts||Date.now(),data:DB})});SY=r.ok?'ok':'err'}catch(e){SY='err'}},800)}
async function pull(force){try{const r=await fetch(API+'?id='+encodeURIComponent(DB.sid));if(r.status==404){if(!force)push();else{DB.ts=Date.now();lsSave();push()}return}if(!r.ok)return;const j=await r.json();
if(force||j.ts>(DB.ts||0)){const sid=DB.sid;DB=j.data;DB.sid=sid;DB.ts=j.ts;lsSave();V=DB.car?(V=='sel'?'home':V):'sel';draw()}else if(j.ts<(DB.ts||0))push()}catch(e){}}
async function joinSync(){const v=prompt('کد همگام‌سازی دستگاه دیگر را وارد کنید (داده‌های این دستگاه با داده‌های آن کد جایگزین می‌شود):');if(!v)return;const c=v.trim();if(!/^[A-Za-z0-9-]{16,64}$/.test(c))return alert('کد معتبر نیست');DB.sid=c;lsSave();await pull(true);draw()}
function copySid(){navigator.clipboard?.writeText(DB.sid).then(()=>alert('کد کپی شد'),()=>prompt('کد را کپی کنید:',DB.sid))}
addEventListener('online',push);
const IC={home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',clip:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',hist:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',cal:'<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18M9 16l2 2 4-4"/>',car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'};
const I=(n,s=22)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const SL={ok:'سالم',chk:'نیازمند بررسی',fix:'تعمیرشده'};
// اعضای خانواده: DB.family (همگام می‌شود) و «من کیستم» فقط روی همین دستگاه
const FM=()=>DB.family||[],me=()=>localStorage.getItem('yk_me')||DB.name||'';
const byField=()=>FM().length?`<label>ثبت‌کننده</label><select id="by">${FM().map(m=>`<option${m.n==me()?' selected':''}>${esc(m.n)}</option>`).join('')}</select>`:'';
const getBy=()=>$('#by')?.value||me();
const car=()=>CARS.find(c=>c.id==DB.car);
const D=()=>DB.cars[DB.car]??={km:0,parts:{},insp:[],recs:[]};
let V=DB.car?'home':'sel',Q='';
const go=v=>{V=v;draw();scrollTo(0,0)};
const head=(t,back='home')=>`<div class="bar"><button class="btn g s" onclick="go('${back}')">‹ بازگشت</button><h1>${t}</h1></div>`;
function st(p){ // وضعیت سرویس
  const l=D().parts[p[0]];if(!l)return{k:'none',t:'ثبت نشده'};
  const rk=p[4]?l.km+p[4]-D().km:null,rd=p[5]?Math.round((new Date(l.date).getTime()+p[5]*30.4*864e5-Date.now())/864e5):null;
  const late=(rk!==null&&rk<0)||(rd!==null&&rd<0),near=(rk!==null&&rk<=p[4]*.15)||(rd!==null&&rd<=30);
  const txt=[rk!==null?(rk<0?fa(-rk)+' کیلومتر گذشته':fa(rk)+' کیلومتر مانده'):'',rd!==null?(rd<0?fa(-rd)+' روز گذشته':fa(rd)+' روز مانده'):''].filter(Boolean).join(' • ');
  return{k:late?'bad':near?'warn':'ok',t:late?'عقب‌افتاده':near?'نزدیک موعد':'سالم',d:txt,l};
}
const tag=s=>`<span class="tag ${s.k}">${s.t}</span>`;
function sel(){return`<h1>به یارخودرو خوش آمدید</h1><p class="mu">خودروی خود را انتخاب کنید</p>`+CARS.map(c=>`<button class="big" onclick="pick('${c.id}')"><span>${I('car',48)}</span><b>${c.name}</b><span class="mu">مدل ${c.year}</span></button>`).join('')+`<div class="ft"><button class="btn g s" onclick="imp.click()">بازیابی نسخه پشتیبان</button></div>`}
function pick(id){DB.car=id;save();go('home')}
function home(){const c=car(),d=D(),late=P.filter(p=>st(p).k=='bad').length,tr=tracked().length,
hs=late?['bad',fa(late)+' سرویس عقب‌افتاده']:tr?['ok','وضعیت مناسب']:['none','داده‌ای ثبت نشده'];
const S=(ic,n,t)=>`<div class="card sc">${I(ic,26)}<b>${fa(n)}</b><span class="mu">${t}</span></div>`,K=(v,ic,t)=>`<button class="qa" onclick="go('${v}')">${I(ic,26)}<span>${t}</span></button>`;
return`<header class="hd"><h1>یارخودرو</h1><p class="mu">دستیار هوشمند نگهداری خودرو</p></header>
<section class="card vc"><div class="vi">${I('car',48)}</div><div class="vb"><span class="mu">خودروی من</span><h2>${c.name}</h2><p class="mu">مدل ${c.year}</p><span class="tag ${hs[0]}">${hs[1]}</span></div><div class="vk"><span class="mu">کیلومتر فعلی</span><b>${d.km?fa(d.km)+' کیلومتر':'ثبت نشده'}</b><button class="btn s" onclick="setKm()">ثبت کیلومتر</button></div></section>
${late?`<div class="al">${I('wrench',20)}<span>${fa(late)} سرویس از موعد گذشته است.</span><button class="btn g s" onclick="go('serv')">مشاهده</button></div>`:''}
${!tr&&!d.recs.length&&!d.insp.length?`<div class="card em">هنوز چیزی ثبت نشده است. با «چک‌لیست خودرو» اولین بازدید را ثبت کنید.</div>`:''}
<div class="stat">${S('wrench',d.recs.length,'تعمیرات ثبت‌شده')}${S('cal',Object.keys(d.parts).length,'سرویس‌های انجام‌شده')}</div>
<h2>دسترسی سریع</h2><div class="qg">${K('insp','clip','چک‌لیست خودرو')}${K('recs','hist','سوابق تعمیرات')}${K('fam','users','اعضای خانواده')}${K('prof','set','تنظیمات')}</div>`}
function setKm(){const v=prompt('کیلومتر فعلی را وارد کنید:',D().km);if(v===null)return;const n=parseInt(String(v).replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)),10);if(isNaN(n)||n<0)return alert('عدد معتبر وارد کنید');D().km=n;save();draw()}
function insp(){const d=D(),l=d.insp[0];
return head('چک‌لیست خودرو')+`<div class="ft" style="margin:0 0 6px"><button class="btn g s" onclick="go('serv')">سرویس‌ها</button><button class="btn g s" onclick="go('parts')">قطعات</button></div>`+`<div class="card"><label>تاریخ</label><input type="date" id="idt" value="${today()}"><label>کیلومتر</label><input type="number" id="ikm" value="${d.km}">${byField()}</div>`+
P.map(p=>`<div class="card"><b>${p[1]}</b><div class="seg" style="margin:6px 0"><label><input type="radio" name="s_${p[0]}" value="ok" checked><span>سالم</span></label><label class="b"><input type="radio" name="s_${p[0]}" value="chk"><span>نیازمند بررسی</span></label><label class="f"><input type="radio" name="s_${p[0]}" value="fix"><span>تعمیرشده</span></label></div><input id="n_${p[0]}" placeholder="ایراد / توضیحات"></div>`).join('')+
`<button class="btn" style="width:100%" onclick="saveInsp()">ثبت بازدید</button>`+(l?`<h2>آخرین نتیجه (${df(l.date)}، ${fa(l.km)} کیلومتر)</h2>`+(P.filter(p=>l.items[p[0]]?.s=='chk').map(p=>`<div class="card"><span class="tag warn">نیازمند رسیدگی</span> <b>${p[1]}</b><p class="mu">${esc(l.items[p[0]].n)}</p></div>`).join('')||'<p class="mu">همه موارد سالم بود.</p>'):'')+ih()}
const ih=()=>{const L=D().insp;return L.length?'<h2>تاریخچه بازدیدها</h2>'+L.slice(0,30).map(x=>`<details class="card"><summary>${df(x.date)} • ${fa(x.km)} کیلومتر${x.by?' • '+esc(x.by):''}</summary><p style="margin-top:8px">${P.filter(p=>x.items[p[0]]).map(p=>`<span class="tag ${x.items[p[0]].s=='chk'?'warn':'ok'}">${p[1]}: ${SL[x.items[p[0]].s]}</span>`).join(' ')}</p>${P.filter(p=>x.items[p[0]]?.n).map(p=>`<p class="mu">${p[1]}: ${esc(x.items[p[0]].n)}</p>`).join('')}</details>`).join(''):''}
function saveInsp(){const d=D(),km=+$('#ikm').value||0,items={};P.forEach(p=>items[p[0]]={s:document.querySelector(`input[name=s_${p[0]}]:checked`).value,n:$('#n_'+p[0]).value});
d.insp.unshift({date:$('#idt').value||today(),km,items,by:getBy()});d.km=Math.max(d.km,km);save();go('insp')}
function serv(){const o={bad:[],warn:[],ok:[],none:[]};P.forEach(p=>o[st(p).k].push(p));
const grp=(t,k)=>o[k].length?`<h2>${t}</h2>`+o[k].map(p=>{const s=st(p);return`<div class="card"><div class="row"><b>${p[1]}</b>${tag(s)}</div><p class="mu">${s.d||'اولین سرویس را ثبت کنید'}</p><div class="row"><span class="mu">${s.l?'آخرین: '+df(s.l.date)+' / '+fa(s.l.km)+' کیلومتر':''}</span><button class="btn s" onclick="done('${p[0]}')">ثبت انجام سرویس</button></div></div>`}).join(''):'';
return head('سرویس‌ها','insp')+`<div class="card row"><span>کیلومتر فعلی: <b>${fa(D().km)}</b></span><button class="btn s" onclick="setKm()">ثبت</button></div>`+grp('عقب‌افتاده','bad')+grp('نزدیک موعد','warn')+grp('سالم','ok')+grp('ثبت نشده','none')+`<p class="mu">فواصل سرویس پیشنهادی است؛ با دفترچه رسمی خودرو تطبیق دهید.</p>`}
function done(id){const d=D();if(!d.km&&!confirm('کیلومتر فعلی ثبت نشده است. ادامه می‌دهید؟'))return;
d.parts[id]={km:d.km,date:today()};d.recs.unshift({id:Date.now(),date:today(),km:d.km,garage:'',notes:'ثبت از بخش سرویس‌ها',items:[{pid:id,act:'replace',price:0}],labor:0,by:me()});save();draw()}
const ACT={replace:'تعویض',repair:'تعمیر',inspect:'بازدید'};
function recs(){const q=Q.trim(),d=D();
const L=d.recs.filter(r=>!q||JSON.stringify([r.garage,r.notes,r.items.map(i=>part(i.pid)?.[1])]).includes(q));
return head('سوابق تعمیرات')+`<button class="btn" style="width:100%" onclick="go('add')">+ ثبت مراجعه جدید</button><input placeholder="جست‌وجو در سوابق…" value="${esc(Q)}" oninput="Q=this.value;$('#rl').innerHTML=rl()" style="margin-top:10px"><div id="rl">${rl()}</div>`}
function rl(){const q=Q.trim();const L=D().recs.filter(r=>!q||JSON.stringify([r.garage,r.notes,r.items.map(i=>part(i.pid)?.[1])]).includes(q));
return L.map(r=>{const tot=r.items.reduce((a,i)=>a+(+i.price||0),0)+(+r.labor||0);return`<div class="card"><div class="row"><b>${df(r.date)}</b><span class="mu">${fa(r.km)} کیلومتر</span></div>${r.by?`<p class="mu">ثبت‌کننده: ${esc(r.by)}</p>`:''}${r.garage?`<p class="mu">تعمیرگاه: ${esc(r.garage)}</p>`:''}<p>${r.items.map(i=>`${ACT[i.act]} ${part(i.pid)?.[1]}${+i.price?' ('+fa(i.price)+' ت)':''}`).join('، ')}</p>${r.notes?`<p class="mu">${esc(r.notes)}</p>`:''}<div class="row"><span class="mu">جمع: ${fa(tot)} تومان</span><button class="btn g s" onclick="delRec(${r.id})">حذف</button></div></div>`}).join('')||'<p class="mu">مراجعه‌ای پیدا نشد.</p>'}
function delRec(id){if(!confirm('این مراجعه حذف شود؟ وضعیت قطعات تغییر نمی‌کند.'))return;D().recs=D().recs.filter(r=>r.id!=id);save();draw()}
function add(){return head('ثبت مراجعه','recs')+`<div class="card"><label>تاریخ</label><input type="date" id="rdt" value="${today()}"><label>کیلومتر</label><input type="number" id="rkm" value="${D().km}"><label>نام تعمیرکار / تعمیرگاه</label><input id="rg"><label>اجرت کل (تومان)</label><input type="number" id="rlb" value="0"><label>توضیحات</label><textarea id="rn" rows="2"></textarea>${byField()}</div><h2>قطعات این مراجعه</h2><div id="rows"></div><button class="btn g" onclick="addRow()">+ افزودن قطعه</button><button class="btn" style="width:100%;margin-top:14px" onclick="saveRec()">ذخیره مراجعه</button>`}
function addRow(){const d=document.createElement('div');d.className='card row-i';d.innerHTML=`<select class="rp">${P.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('')}</select><select class="ra">${Object.entries(ACT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input class="rc" type="number" placeholder="قیمت قطعه (تومان)">`;$('#rows').appendChild(d)}
function saveRec(){const items=[...document.querySelectorAll('.row-i')].map(r=>({pid:r.querySelector('.rp').value,act:r.querySelector('.ra').value,price:+r.querySelector('.rc').value||0}));
if(!items.length)return alert('حداقل یک قطعه اضافه کنید');const d=D(),date=$('#rdt').value||today(),km=+$('#rkm').value||0;
items.forEach(i=>{if(i.act=='replace')d.parts[i.pid]={km,date}});d.km=Math.max(d.km,km);
d.recs.unshift({id:Date.now(),date,km,garage:$('#rg').value,notes:$('#rn').value,items,labor:+$('#rlb').value||0,by:getBy()});d.recs.sort((a,b)=>b.date.localeCompare(a.date));save();go('recs')}
function parts(){const cats=[...new Set(P.map(p=>p[2]))];
return head('قطعات خودرو','insp')+cats.map(c=>`<h2>${c}</h2>`+P.filter(p=>p[2]==c).map(p=>{const s=st(p);return`<div class="card"><div class="row"><b>${p[1]}</b>${tag(s)}</div><p class="mu">${p[3]}</p><p class="mu">عمر مفید تقریبی: ${p[4]?fa(p[4])+' کیلومتر یا ':''}${fa(p[5])} ماه</p><p class="mu">آخرین تغییر: ${s.l?df(s.l.date)+' / '+fa(s.l.km)+' کیلومتر':'ثبت نشده'}</p><details><summary>نشانه‌های خرابی</summary><p>${p[6]}</p></details></div>`}).join('')).join('')+`<p class="mu">اطلاعات پیشنهادی است و با منابع فنی همان خودرو باید تأیید شود.</p>`}
function exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB)],{type:'application/json'}));a.download='yarkhodro-backup.json';a.click()}
const imp=Object.assign(document.createElement('input'),{type:'file',accept:'.json',hidden:true,onchange(){const f=this.files[0];if(!f)return;f.text().then(t=>{try{const j=JSON.parse(t);if(!j.cars)throw 0;j.sid=DB.sid;DB=j;save();V=DB.car?'home':'sel';draw()}catch(e){alert('فایل پشتیبان معتبر نیست')}})}});
document.body.appendChild(imp);
const tracked=()=>P.filter(p=>st(p).k!='none');
const health=()=>{const t=tracked();return t.length?Math.round(100*t.filter(p=>st(p).k!='bad').length/t.length):0};
const score=()=>D().recs.length*10+D().insp.length*20+tracked().filter(p=>st(p).k!='bad').length*5;
const medals=()=>{const d=D();return[['🛣️','کیلومتر ثبت‌شده',d.km>0,'کیلومتر فعلی را وارد کن'],['🔍','اولین بازدید',d.insp.length>0,'یک بازدید ثبت کن'],['🛠️','اولین سرویس',Object.keys(d.parts).length>0,'یک سرویس یا تعویض ثبت کن'],['📋','پرونده‌دار',d.recs.length>=5,'۵ مراجعه ثبت کن'],['✅','خودروی به‌روز',Object.keys(d.parts).length>=5&&P.every(p=>st(p).k!='bad'),'حداقل ۵ قطعه ثبت‌شده و بدون سرویس عقب‌افتاده']]};
function ach(){const m=medals(),n=m.filter(x=>x[2]).length;return`<h1>افتخارات</h1><p class="mu">هر مدال یک هدف دارد؛ یکی‌یکی بازشان کن.</p><div class="card"><div class="row"><b>${fa(n)} از ${fa(m.length)} مدال</b><span>⭐ ${fa(score())}</span></div><div class="bar2"><i style="width:${n/m.length*100}%"></i></div></div>`+m.map(x=>`<div class="card medal ${x[2]?'':'lock'}"><span class="e">${x[0]}</span><div><b>${x[1]}</b><p class="mu">${x[3]}</p></div></div>`).join('')}
function prof(){const c=car(),d=D();return`<h1>پروفایل</h1><div class="card"><div class="row"><b>${esc(DB.name||'راننده عزیز')}</b><button class="btn g s" onclick="setName()">✏️ تغییر نام</button></div><div class="row"><span class="mu">${c.name} ${c.year}</span><button class="btn g s" onclick="go('sel')">تغییر خودرو</button></div></div><div class="stat"><div class="card"><b>${fa(score())}</b>ستاره</div><div class="card"><b>${fa(medals().filter(m=>m[2]).length)}</b>مدال</div><div class="card"><b>${fa(d.recs.length)}</b>مراجعه ثبت‌شده</div><div class="card"><b>${fa(d.insp.length)}</b>بازدید</div></div><h2>سلامت کلی</h2><div class="card"><div class="row"><span>${fa(tracked().length)} از ${fa(P.length)} قطعه ثبت شده</span><b>${fa(health())}٪</b></div><div class="bar2"><i style="width:${health()}%"></i></div></div><h2>همگام‌سازی ابری</h2><div class="card"><p class="mu">داده‌ها همیشه روی همین دستگاه و روی Cloudflare D1 ذخیره می‌شوند. برای دیدن اطلاعات در دستگاه دیگر، این کد را آنجا وارد کنید.</p><p class="mu" style="direction:ltr;word-break:break-all;user-select:all">${esc(DB.sid)}</p><div class="row"><span class="mu">${SY=='ok'?'✅ همگام':SY=='err'?'⚠️ آفلاین؛ بعداً ارسال می‌شود':'—'}</span><span class="row"><button class="btn g s" onclick="copySid()">کپی کد</button><button class="btn g s" onclick="joinSync()">وارد کردن کد</button></span></div></div><div class="ft"><button class="btn g s" onclick="go('ach')">افتخارات و مدال‌ها</button><button class="btn g s" onclick="exp()">پشتیبان‌گیری</button><button class="btn g s" onclick="imp.click()">بازیابی</button></div>`}
function setName(){const v=prompt('نامی که می‌خواهی در برنامه دیده شود:',DB.name||'');if(v===null)return;DB.name=v.trim().slice(0,30);save();draw()}
function fampage(){const L=FM(),n=m=>D().recs.filter(r=>r.by==m.n).length+D().insp.filter(x=>x.by==m.n).length;
return`<h1>اعضای خانواده</h1><p class="mu">هر ثبت (بازدید، سرویس یا مراجعه) با نام ثبت‌کننده‌اش ذخیره می‌شود.</p><button class="btn" style="width:100%;margin-top:10px" onclick="addM()">+ افزودن عضو</button>`+
(L.length?L.map(m=>`<div class="card row"><div class="mem"><span class="av">${esc(m.n.slice(0,1))}</span><div><b>${esc(m.n)}</b> ${m.n==me()?'<span class="tag ok">شما</span>':''}<p class="mu">${fa(n(m))} ثبت</p></div></div><span class="row">${m.n==me()?'':`<button class="btn g s" onclick="setMe(${m.id})">من هستم</button>`}<button class="btn g s" onclick="delM(${m.id})">حذف</button></span></div>`).join(''):'<div class="card em">هنوز عضوی اضافه نشده است.</div>')+
`<div class="card"><p class="mu">برای همگام‌شدن اطلاعات بین اعضا، کد همگام‌سازی را در دستگاه آن‌ها وارد کنید.</p><button class="btn g s" style="margin-top:8px" onclick="go('prof')">مشاهده کد همگام‌سازی</button></div>`}
function addM(){const v=(prompt('نام عضو خانواده:')||'').trim().slice(0,30);if(!v)return;if(FM().some(m=>m.n==v))return alert('این نام قبلاً ثبت شده است');(DB.family??=[]).push({id:Date.now(),n:v});if(FM().length==1)localStorage.setItem('yk_me',v);save();draw()}
function delM(id){if(!confirm('این عضو حذف شود؟ ثبت‌های قبلی او حفظ می‌شود.'))return;DB.family=FM().filter(m=>m.id!=id);save();draw()}
function setMe(id){const m=FM().find(m=>m.id==id);if(m)localStorage.setItem('yk_me',m.n);draw()}
const NAV=[['home','home','خانه'],['insp','clip','چک‌لیست خودرو'],['recs','hist','سوابق تعمیرات'],['fam','users','اعضای خانواده'],['prof','user','پروفایل']],TAB={serv:'insp',parts:'insp',add:'recs',ach:'prof'};
function draw(){app.innerHTML=({sel,home,insp,serv,recs,add,parts,ach,prof,fam:fampage})[V]()+(V=='sel'?'':`<nav>${NAV.map(n=>`<button class="${(TAB[V]||V)==n[0]?'on':''}" onclick="go('${n[0]}')">${I(n[1])}<span>${n[2]}</span></button>`).join('')}</nav>`);if(V=='add')addRow()}
draw();pull();
