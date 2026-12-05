
(function(){
const root=$('today'),quick=$('quickGrid')?.closest('.card'),card=document.createElement('div');card.className='card';card.innerHTML='<div class="row between"><h3>跨设备学习打卡</h3><span class="pill" id="syncBadge">仅本机</span></div><p id="syncMsg" role="status">自动云同步尚未配置。可以先用同步码合并电脑、平板和手机的打卡，不覆盖已有记录。</p><div class="actions"><button id="syncNow" class="primary">立即同步</button><button id="syncExport">复制打卡同步码</button></div><details id="syncManual"><summary>粘贴另一台设备的打卡码</summary><textarea id="syncPacket" placeholder="粘贴同步码（只包含任务勾选，不包含作文）"></textarea><button id="syncImport">合并到本机</button></details><details id="syncCloud"><summary>私有云同步设置 · 仅首次配置</summary><p>使用自己创建的 Supabase 项目和同一个学习账号。不要填写 secret / service_role key，也不要把密码发到聊天中。</p><label class="field">项目 URL<input id="syncUrl" placeholder="https://xxxxx.supabase.co" autocomplete="off"></label><label class="field">Publishable / anon 公钥<input id="syncKey" autocomplete="off" placeholder="sb_publishable_..."></label><label class="field">学习账号邮箱<input id="syncEmail" type="email" autocomplete="email"></label><label class="field">学习账号密码<input id="syncPassword" type="password" autocomplete="current-password"></label><div class="actions"><button id="syncLogin" class="primary">连接同一个账号</button><button id="syncLogout">退出云同步</button></div><p><a href="https://supabase.com/dashboard" target="_blank" rel="noopener">Supabase 控制台</a> · <a href="./sync-setup.sql" target="_blank">数据库初始化 SQL</a></p><p class="muted">同步范围：每日任务勾选、上课完成。词卡、错题、作文和录音仍保存在本机；完整备份仍可手动迁移。</p></details>';if(quick)quick.after(card);else root.prepend(card);
const KEY='yyki-cloud-v8', allowed=new Set(taskList.map(t=>t[0])), dates=/^\d{4}-\d{2}-\d{2}$/;
const device=(()=>{try{let v=localStorage.getItem('yyki-device-id');if(!v){v=crypto.randomUUID();localStorage.setItem('yyki-device-id',v)}return v}catch(e){return 'local-'+Math.random()}})();
function valid(x){return x&&typeof x.v==='boolean'&&Number.isFinite(x.t)&&x.t>=0&&typeof x.d==='string'&&x.d.length<100}
function clean(o){const p={};if(!o||typeof o!=='object')return p;for(const [k,v] of Object.entries(o)){let [d,t,extra]=k.split('|');if(!extra&&dates.test(d)&&allowed.has(t)&&valid(v))p[k]={v:v.v,t:v.t,d:v.d}}return p}
function merge(a,b){let out=clean(a);for(const [k,v] of Object.entries(clean(b))){const old=out[k];if(!old||v.t>old.t||(v.t===old.t&&(v.t===0?Number(v.v)>Number(old.v):v.d>old.d)))out[k]=v}return out}
function capture(initial=false){let meta=clean(db.taskSyncV8);for(const [d,x] of Object.entries(db.days)){if(!dates.test(d))continue;for(const t of allowed){if(!Object.prototype.hasOwnProperty.call(x.done||{},t))continue;let v=!!x.done[t],k=d+'|'+t,old=meta[k];if(!old){if(v||!initial)meta[k]={v,t:initial?0:Date.now(),d:device}}else if(old.v!==v)meta[k]={v,t:Math.max(Date.now(),old.t+1),d:device}}}db.taskSyncV8=meta;return meta}
function apply(other){const merged=merge(capture(),other);let changed=false;for(const [k,v] of Object.entries(merged)){let [d,t]=k.split('|');const x=db.days[d]??={shift:'A',done:{},review:{},words:[],newWords:[],quiz:{},draft:''};if(!!x.done[t]!==v.v){x.done[t]=v.v;changed=true}}db.taskSyncV8=merged;rawSave();if(changed){renderToday();renderHistory()}return merged}
let conf=null;try{conf=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}const rawSave=save;capture(true);rawSave();
let debounce,working=false,again=false;
function status(s,b){$('syncMsg').textContent=s;if(b)$('syncBadge').textContent=b}
function schedule(){if(conf?.session){clearTimeout(debounce);debounce=setTimeout(()=>sync(false),1200)}}
save=function(){const before=JSON.stringify(db.taskSyncV8||{});capture();rawSave();if(before!==JSON.stringify(db.taskSyncV8||{}))schedule()};
function packet(){return JSON.stringify({format:'yyki-task-sync-v1',tasks:capture()})}
$('syncExport').onclick=async()=>{const p=packet();$('syncManual').open=true;$('syncPacket').value=p;rawSave();try{await navigator.clipboard.writeText(p);status('已复制打卡码。在另一台设备粘贴并合并。')}catch(e){$('syncPacket').focus();$('syncPacket').select();status('长按文本框，全选并复制。')}};
$('syncImport').onclick=()=>{try{let raw=$('syncPacket').value;if(raw.length>1e6)throw Error();let x=JSON.parse(raw);if(x.format!=='yyki-task-sync-v1'||!x.tasks||typeof x.tasks!=='object')throw Error();apply(x.tasks);schedule();status('打卡已合并；不同设备完成的任务都会保留。取消勾选以较新记录为准。')}catch(e){status('同步码无效，请重新复制。')}};
function config(url,key){url=url.trim().replace(/\/+$/,'');key=key.trim();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!key||key.startsWith('sb_secret_'))throw Error('请使用 Supabase HTTPS 项目 URL 和公开 publishable / anon key。');if(key.split('.').length===3){try{let b=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(b.role!=='anon')throw Error()}catch(e){throw Error('只允许 anon 公钥，不允许管理密钥。')}}else if(!key.startsWith('sb_publishable_'))throw Error('公钥格式不正确。');return {url,key}}
async function req(path,options={},authenticated=true){let headers={apikey:conf.key,'Content-Type':'application/json',...(options.headers||{})};if(authenticated)headers.Authorization='Bearer '+conf.session.access_token;let r=await fetch(conf.url+path,{...options,headers});if(!r.ok){let err=new Error('云端返回 '+r.status);err.status=r.status;throw err}const s=await r.text();return s?JSON.parse(s):null}
function store(){try{localStorage.setItem(KEY,JSON.stringify(conf))}catch(e){}}
async function refresh(){if(conf.session.expires_at>Date.now()/1000+60)return;let s=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:conf.session.refresh_token})},false);conf.session={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+s.expires_in,user:s.user||conf.session.user};store()}
async function sync(manual=true){if(!conf?.session){if(manual){$('syncCloud').open=true;status('自动同步需要先连接已初始化的私有数据库。也可使用打卡码。','仅本机')}return}if(working){again=true;return}working=true;try{await refresh();const uid=conf.session.user.id;const url='/rest/v1/yyki_task_sync?user_id=eq.'+encodeURIComponent(uid);let success=false;for(let i=0;i<4&&!success;i++){let rows=await req(url+'&select=state,version');let remote=rows?.[0];let local=capture();let merged=merge(local,remote?.state||{});if(remote&&JSON.stringify(clean(remote.state))===JSON.stringify(merged)){apply(merged);success=true;break}if(!remote){try{await req('/rest/v1/yyki_task_sync',{method:'POST',body:JSON.stringify({user_id:uid,state:merged,version:1}),headers:{Prefer:'return=minimal'}});apply(merged);success=true}catch(e){if(e.status!==409)throw e}}else{let updated=await req(url+'&version=eq.'+remote.version,{method:'PATCH',body:JSON.stringify({state:merged,version:remote.version+1}),headers:{Prefer:'return=representation'}});if(updated?.length){apply(merged);success=true}}}if(!success)throw Error('同步冲突，请重试。');status('云同步完成 · '+new Date().toLocaleTimeString()+'（仅打卡）','已连接')}catch(e){status('云同步未完成：'+(e.message||'网络错误')+'。本机记录仍在。','待重试')}finally{working=false;if(again){again=false;schedule()}}}
$('syncLogin').onclick=async()=>{if(working)return;let old=conf;try{let x=config($('syncUrl').value,$('syncKey').value),email=$('syncEmail').value.trim(),password=$('syncPassword').value;if(!email||!password)throw Error('请输入学习账号和密码。');conf=x;status('正在验证私有账号…','连接中');let s=await req('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})},false);if(!s.user?.id||!s.access_token)throw Error('登录失败');conf.session={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+s.expires_in,user:{id:s.user.id}};store();$('syncPassword').value='';await sync()}catch(e){conf=old;status('连接失败：'+e.message+'。请先初始化数据库并创建学习账号。','仅本机')}};
$('syncLogout').onclick=()=>{if(working)return;conf=null;clearTimeout(debounce);try{localStorage.removeItem(KEY)}catch(e){}status('已停止本机云同步。学习记录没有被删除。','仅本机')};$('syncNow').onclick=()=>sync(true);if(conf?.session){$('syncUrl').value=conf.url;$('syncKey').value=conf.key;sync(false)}setInterval(()=>{if(conf?.session&&!document.hidden)sync(false)},45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&conf?.session)sync(false)});window.addEventListener('online',()=>{if(conf?.session)sync(false)});
window.yykiTaskSync={merge,clean,apply,capture,packet};
})();


/* V8.5: task-first, calm study workspace. Existing data and actions are preserved. */
(function(){
const home=$('today'),quick=$('quickGrid')?.closest('.card'),task=$('tasks')?.closest('.card'),hw=$('homeworkManager'),history=$('history'),coach=$('coach');
if(!home||!quick||!task||!hw||!history||!coach||$('v85NextAction'))return;
const css=document.createElement('style');
css.textContent=`
:root{--bg:#f5f6f4;--ink:#20332d;--muted:#66756d;--green:#236b50;--line:#dfe5e0;--soft:#e7efe9;--white:#fff}
html[data-theme=dark]{--bg:#14201c;--ink:#e0ece5;--muted:#a8bdb1;--green:#79c7a4;--line:#385047;--soft:#263f34;--white:#1c2c25}
body{font-size:15px;line-height:1.65}
header{background:#173d36;padding:16px 22px 18px}
header>div,nav>div,main{max-width:1120px}
header h1{font-size:clamp(23px,3vw,29px);letter-spacing:-.5px;margin:5px 0}
header .eyebrow{letter-spacing:1.6px;font-size:10px}
header #themeToggle{min-height:36px;padding:6px 12px;border-radius:9px}
nav{background:var(--white);border-bottom:1px solid var(--line)}
nav>div{gap:6px;padding:7px 16px}
nav button{flex:1;min-height:43px;border-radius:9px;font-weight:550}
nav button.active{background:var(--soft);color:var(--green)}
main{padding:20px 18px 44px}
.card{background:var(--white);border:1px solid var(--line);border-radius:15px;box-shadow:none;padding:20px;margin-bottom:12px;min-width:0}
h2{font-size:20px;font-weight:720;letter-spacing:-.25px;margin-bottom:10px}h3{font-size:16px;font-weight:650}
button,a.action{border-radius:9px;min-height:43px;background:var(--white);transition:background .12s,border-color .12s}
button.primary,a.primary{background:#236b50;border-color:#236b50;color:white}
button:disabled{transition:none}
.pill{font-size:12px;font-weight:600;background:var(--soft);color:var(--green);padding:4px 10px}
#today #v85TaskCard{padding:20px 22px}
#today #v85TaskCard .bar{height:7px;margin:10px 0 8px;background:var(--soft)}
#today #v85TaskCard .bar>div{background:#33865e}
#today #progressText{font-size:16px}
#today #tasks .task{padding:11px 0;gap:12px;border-color:var(--line);align-items:center;cursor:pointer}
#today #tasks .task input{width:23px;height:23px;margin:0;flex:none}
#today #tasks .task small{font-size:12px;line-height:1.4;margin-top:3px}
#today #tasks .task strong{font-size:15px;font-weight:650}
#today #tasks .task.done{opacity:.72}
#today #v85NextAction{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--soft);padding:12px 14px;border-radius:12px;margin:14px 0 5px}
#v85NextAction strong{display:block;font-size:16px}
#v85NextAction small{display:block;font-size:12px}
#v85Start{min-height:46px;padding:9px 18px;flex-shrink:0}
#v85HomeGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start}
#v85HomeGrid>.card{margin:0}
#v85HomeGrid #quickGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#v85HomeGrid #quickGrid button{min-height:57px;padding:10px 12px;font-size:14px;border-radius:10px;justify-content:center}
#v85HomeGrid #quickGrid button:first-child{background:var(--white);color:var(--ink);border-color:var(--line)}#v85HomeGrid #quickGrid button:first-child small{color:var(--muted)}
#quickGrid .bigIcon{display:none}
#quickGrid small{font-size:11px;margin-top:2px}
#v7Next{font-size:12px;margin:10px 0}
#v7links a{min-height:36px;font-size:12px;padding:6px 8px}
#v85HomeGrid #hwForm{display:grid;grid-template-columns:minmax(0,1fr) 100px;gap:8px;align-items:end}
#v85HomeGrid #hwForm label{margin:0}
#v85HomeGrid #hwForm button{grid-column:1/-1;justify-self:start}
#v85HomeGrid #hwTotal{font-size:13px;color:var(--muted)}
#today #v85Extras{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
#today #v85Extras>.v7fold{margin:0;min-width:0}
#today #v85Extras>.v7fold[open]{grid-column:1/-1}
#today #v85Extras>.v7fold>summary{font-size:14px;font-weight:600}
#today #v85Extras>.v7fold>.card{padding:10px 0}
#lab>.card:first-child{padding:16px 18px}
#labNav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#labNav button{min-width:0;min-height:44px;padding:8px 4px;font-size:14px}
#labBody .card{max-width:100%;overflow-wrap:anywhere}
#labBody .labText{background:var(--soft);border-radius:10px}
#coach .v7fold,#history .v7fold,#words .v7fold{margin:8px 0;border-radius:11px;box-shadow:none}
#coach>.card:first-child .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
#history #calendar{gap:6px}
#history #v85SyncFold{margin-top:12px}
#words #v9WordStage .flash{background:var(--soft);border:1px solid var(--line);border-radius:16px}
#words #v9WordStage .v9WordRail button{border-radius:10px;font-size:15px}
#words #v9WordStage .v9WordRail [data-word-action=good]{background:#236b50;color:white;border-color:#236b50}
#words #v9WordStage .v9WordRail [data-word-action=again]{border-color:var(--line);background:var(--white);color:var(--ink)}
#words #v9WordStage .v9WordRail button:disabled{opacity:.4}
footer{font-size:11px;color:var(--muted);margin-top:16px}
@media(min-width:850px){#today #v85TaskCard #tasks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}#today #tasks .task{border-bottom:1px solid var(--line)}}
@media(max-width:690px){header{padding:12px 14px}main{padding:12px 10px 36px}nav>div{padding:5px 6px;gap:3px}nav button{font-size:13px;min-height:42px;padding:7px 4px}#v85HomeGrid{grid-template-columns:1fr}#today #v85TaskCard,.card{padding:15px}#today #v85Extras{grid-template-columns:1fr}#today #v85NextAction{padding:10px}#v85Start{min-height:44px}#labNav button{font-size:12px}#words #v9WordStage .v9WordRail button{font-size:14px}}
@media print{#v85Start,#v85NextAction,#v85HomeGrid,#v85SyncFold{display:none!important}}
`;
document.head.append(css);
const nav=document.querySelector('nav');
const go=(tab,skill)=>{const b=nav.querySelector('[data-tab="'+tab+'"]');if(!b)return;b.click();if(skill)$('labNav')?.querySelector('[data-lab="'+skill+'"]')?.click()};
const title=task.querySelector('h2');if(title)title.textContent='今日任务';
task.id='v85TaskCard';home.prepend(task);
const header=document.querySelector('header>div');
const intro=header.querySelector('p');if(intro)intro.textContent='目标 6.5 · 每天完成一小步';
const eyebrow=header.querySelector('.eyebrow');if(eyebrow)eyebrow.textContent='YYKI · IELTS / V8.6';
const quickTitle=quick.querySelector('h2');if(quickTitle)quickTitle.textContent='学习入口';
const quickIntro=quick.querySelector(':scope > p.muted:not(#v7Next)');if(quickIntro)quickIntro.hidden=true;
const quickLabels=['背单词','口语','听力','阅读','写作','错题'];
[...$('quickGrid').children].forEach((b,i)=>{const t=b.querySelector('strong');if(t&&quickLabels[i])t.textContent=quickLabels[i]});
const homeGrid=document.createElement('div');homeGrid.id='v85HomeGrid';task.after(homeGrid);homeGrid.append(hw,quick);
const hwTitle=hw.querySelector('h3');if(hwTitle)hwTitle.textContent='课堂作业';
const hwIntro=hw.querySelector(':scope > p.muted');if(hwIntro)hwIntro.textContent='添加老师布置的作业，做完再勾选。';
const grid=home.querySelector(':scope > .grid');
function fold(el,label){const d=document.createElement('details');d.className='v7fold';const s=document.createElement('summary');s.textContent=label;d.append(s);el.before(d);d.append(el);return d}
if(grid){grid.id='v85Extras';const review=$('saveReview')?.closest('.card');if(review&&review.parentElement===grid)fold(review,'今日复盘');for(const d of grid.querySelectorAll(':scope > details')){const s=d.querySelector('summary');if(s?.textContent==='专注学习计时器')s.textContent='专注计时';if(s?.textContent==='今日时间表')s.textContent='今日课表'}}
const syncCard=$('syncBadge')?.closest('.card');
if(syncCard){const d=fold(syncCard,'设备同步');d.id='v85SyncFold';history.append(d)}
const next=document.createElement('div');next.id='v85NextAction';
const textWrap=document.createElement('div');const kicker=document.createElement('small');kicker.textContent='下一步';const label=document.createElement('strong');label.id='v85NextLabel';textWrap.append(kicker,label);
const start=document.createElement('button');start.type='button';start.id='v85Start';start.className='primary';start.textContent='开始学习 →';next.append(textWrap,start);
$('tasks').before(next);
const show=el=>{if(!el)return;const d=el.closest('details');if(d)d.open=true;el.scrollIntoView({block:'start',behavior:'auto'})};
let action=()=>{};
function updateNext(){
 const d=day(),done=d.done||{},remaining=taskList.filter(t=>!done[t[0]]&&!(d.shift==='R'&&t[0]==='class'));
 const openHW=(d.homeworkList||[]).filter(x=>!x.done);
 const choices=[
 [!done.homework||openHW.length,'完成课堂作业',()=>show(hw),'查看作业'],
 [!done.vocab,'复习单词与早读',()=>go('words'),'开始背词'],
 [!done.speak,'口语专项练习',()=>go('lab','speaking'),'开始口语'],
 [!done.listen,'听写与跟读',()=>go('lab','listening'),'开始听力'],
 [!done.focus,focus,()=>go('lab',focus.includes('写作')?'writing':focus.includes('阅读')?'reading':'errors'),'开始专项'],
 [!done.review,'复习课堂笔记',()=>show($('schedule')),'查看课表'],
 [d.shift!=='R'&&!done.class,'完成今天课程',()=>show($('schedule')),'查看课表'],
 [!done.check,'记录今日复盘',()=>show($('saveReview').closest('.card')),'开始复盘']
 ];
 const current=choices.find(x=>x[0]);
 label.textContent=current?current[1]:'今日计划已完成';start.textContent=current?current[3]+' →':'查看学习记录 →';action=current?current[2]:()=>go('history');
}
start.onclick=()=>action();
const beforeToday=renderToday;renderToday=function(){beforeToday();updateNext()};
const oldHw=v6Homework;v6Homework=function(){oldHw();updateNext()};
updateNext();
nav.querySelector('[data-tab="today"]').addEventListener('click',updateNext);
const labTitle=$('lab')?.querySelector('h2');if(labTitle)labTitle.textContent='四科练习';
const labIntro=$('lab')?.querySelector(':scope > .card > p');if(labIntro)labIntro.textContent='基础训练 · 非官方真题或雅思评分';
const coachTitle=coach.querySelector('h2');if(coachTitle)coachTitle.textContent='学习工具';
})();
