
(function(){
const atlas=window.yykiAtlas||[],audio=window.yykiAudio||{}, amap=new Map(atlas.map(a=>[a[1].toLowerCase(),a])), levelNames={A1:'A1 入门',A2:'A2 基础',B1:'B1 进阶',B2:'B2 学术与进阶',C1:'C1 高阶',C2:'C2 高阶'};
const prior=new Set(base.map(w=>w.en.toLowerCase()));const enrich=(w,a)=>{w.atlas=a;w.ipa=a[3];w.us=a[4];w.level=a[5];w.ex=a[7];w.groups=[...new Set([...(w.groups||[]),levelNames[a[5]],'主题 '+a[6]])];return w};
base.forEach(w=>{const a=amap.get(w.en.toLowerCase());if(a)enrich(w,a)});for(const a of atlas){if(prior.has(a[1].toLowerCase()))continue;prior.add(a[1].toLowerCase());base.push(enrich({id:'wa-'+a[0],en:a[1],zh:a[2],ex:a[7],groups:[]},a))}window.yykiAtlasMap=amap;
const opts=$('deckSelect');Object.entries(levelNames).forEach(([k,v])=>{if(base.some(w=>w.level===k)){let o=document.createElement('option');o.value=v;o.textContent=v+'（'+base.filter(w=>w.level===k).length+'）';opts.append(o)}});let allOpt=opts.options[0];allOpt.textContent='智能混合 · 先基础再进阶';
let oldPick=pickWord;pickWord=function(){if(opts.value!=='all')return oldPick();let d=day(),all=allWords(),due=all.filter(w=>db.cards[w.id]?.due<=today&&!d.words.includes(w.id));let fresh=all.filter(w=>!db.cards[w.id]);const ranks={A1:0,A2:1,B1:2,B2:3,C1:4,C2:5};fresh.sort((a,b)=>(ranks[a.level]??1)-(ranks[b.level]??1));current=due[0]||(d.newWords.length<Number($('dailyLimit').value)?fresh[0]:null)||null;return{due:due.length,fresh:fresh.length}};
const ipa=document.createElement('div');ipa.id='v8IPA';ipa.style.cssText='font-size:18px;color:var(--muted);margin:4px 0';$('wordText').after(ipa);
const detail=document.createElement('div');detail.id='v8Details';detail.style.cssText='text-align:left;width:100%;max-width:650px;margin:10px auto';$('wordAnswer').append(detail);
const credit=document.createElement('p');credit.className='muted';credit.style.fontSize='12px';credit.innerHTML='词库与高质量合成音来源：<a href="https://github.com/designfuchen/word-atlas" target="_blank" rel="noopener">Word Atlas contributors（词光）</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>。AI生成内容未全面人工审校，非官方词表；本地收录部分音频。';$('words').append(credit);
function showDetails(){detail.replaceChildren();const a=current?.atlas;ipa.textContent=a?'英 '+a[3]+'  ·  美 '+a[4]+'  ·  '+a[5]:'';if(!a)return;let fields=[['日常例句',a[7]],['中文',a[8]],['雅思语境',a[9]],['中文',a[10]],['常用搭配',a[11].join(' / ')],['辨析',a[12]],['近义词（按语境）',a[13].join(' / ')]];for(const [k,v] of fields){if(!v)continue;let p=document.createElement('p');p.style.margin='6px 0';let strong=document.createElement('strong');strong.textContent=k+'：';p.append(strong,document.createTextNode(v));detail.append(p)}if(a[7]){let b=document.createElement('button');b.textContent='🔊 听日常例句';b.onclick=()=>window.yykiPlay?.(a[7],'example');detail.append(b)}if(a[9]){let b=document.createElement('button');b.textContent='🔊 听雅思例句';b.onclick=()=>window.yykiPlay?.(a[9],'example');detail.append(b)}$('example').textContent='';}
let oldRender=renderWord;renderWord=function(){oldRender();showDetails()};renderWord();
const first=$('words').firstElementChild;let p=document.createElement('p');p.className='muted';p.textContent='共 '+base.length+' 个不重复内置词条；按CEFR分级，先 A1/A2。每天建议20个新词，先复习到期词。';first.prepend(p);
const oldRate=rate;rate=function(good){const w=current;if(!good&&w&&!$('ratings').hidden)addError('词汇',w.zh,'未记住',w.en);oldRate(good)};$('again').onclick=()=>rate(false);$('good').onclick=()=>rate(true);
const oldAdd=addError;addError=function(kind,q,answer,expected){oldAdd(kind,q,answer,expected);let e=(db.labErrors||[]).find(x=>x.key===kind+'|'+q);if(e){e.due=today;e.stage=0;e.misses=(e.misses||0)+1;e.done=false;save();refreshDue()}};
function dueErrors(){return (db.labErrors||[]).filter(e=>!e.done&&(!e.due||e.due<=today)).sort((a,b)=>(b.misses||0)-(a.misses||0))}
const norm=s=>String(s||'').toLowerCase().trim().replace(/[’]/g,"'").replace(/[.,!?]+$/,'').replace(/\s+/g,' ');
let rv=null,rvPos=0;
function retryError(root){root.replaceChildren();const queue=dueErrors();if(!queue.length){root.textContent='今天没有到期错题。继续学习，答错会自动加入。';return}rv=queue[0];const e=rv;let h=document.createElement('h3');h.textContent=e.kind==='高清听写'?'高清听写 · 重听整句':e.kind+' · '+e.q;root.append(h);let prompt=document.createElement('p');prompt.textContent='先独立重答，不能直接看参考答案。';root.append(prompt);
const read=readingSets.flatMap(r=>r.qs.map(q=>({q,r}))).find(x=>x.q[0]===e.q);
const gram=coachLessons.find(l=>l[3]===e.q);const basic=quizzes.find(l=>l[0]===e.q);
const answer=read?read.q[1][read.q[2]]:gram?gram[4][gram[5]]:basic?basic[1][basic[2]]:e.expected;
if(read){let d=document.createElement('details');d.innerHTML='<summary>阅读原文</summary>';let p=document.createElement('p');p.textContent=read.r.text;d.append(p);root.append(d)}
if(e.kind==='高清听写'){const a=atlas.find(x=>x[7]===e.expected||x[9]===e.expected);if(a){let b=document.createElement('button');b.textContent='🔊 重听高清原句';b.onclick=()=>window.yykiPlay?.(e.expected,'review');root.append(b)}}
if(e.kind==='听力'){let sentence=listenSets.flatMap(s=>s[1]).find(x=>x[0].replace(x[1],'____')===e.q);if(sentence){let b=document.createElement('button');b.textContent='🔊 重听原句';b.onclick=()=>window.yykiPlay?.(sentence[0],'review');root.append(b)}}
let input=document.createElement('input');input.placeholder='重新输入答案';root.append(input);
let b=document.createElement('button');b.className='primary';b.textContent='提交复习';root.append(b);let out=document.createElement('p');out.setAttribute('role','status');root.append(out);let next=document.createElement('button');next.textContent='继续下一题';next.hidden=true;root.append(next);
const choices=read?read.q[1]:gram?gram[4]:basic?basic[1]:null;if(choices){input.hidden=true;for(let c of choices){let a=document.createElement('button');a.textContent=c;a.onclick=()=>{input.value=c;b.click()};root.insertBefore(a,b)}b.hidden=true}
b.onclick=()=>{if(!input.value.trim()||next.hidden===false)return;let ok=norm(input.value)===norm(answer);let stage=ok?Math.min(3,(e.stage||0)+1):0;e.stage=stage;e.due=addDays(today,ok?[0,1,3,7][stage]:1);e.done=ok&&stage===3;if(!ok)e.misses=(e.misses||0)+1;e.lastReview=today;out.textContent=(ok?'正确！':'参考答案：'+answer)+' · 下次复习 '+e.due+(read?' · '+read.q[3]:'');next.hidden=false;save();refreshDue()};next.onclick=()=>retryError(root)}
const dueCard=document.createElement('div');dueCard.className='card';dueCard.innerHTML='<h3>今日错题复习</h3><p id="v8Due"></p><button class="primary" id="v8Retry">开始复习</button><div id="v8RetryBody" hidden style="margin-top:12px"></div>';const quick=$('quickGrid')?.closest('.card');if(quick)quick.after(dueCard);else $('today').prepend(dueCard);
function refreshDue(){const box=$('v8Due');if(box){let es=dueErrors(),counts={};es.forEach(e=>counts[e.kind]=(counts[e.kind]||0)+1);box.textContent=es.length?'到期 '+es.length+' 题 · '+Object.entries(counts).map(([k,n])=>k+' '+n).join(' / '):'今日没有到期错题。'}}
$('v8Retry').onclick=()=>{$('v8RetryBody').hidden=false;retryError($('v8RetryBody'))};refreshDue();
const listenBank=[];for(const a of atlas){for(const [prefix,idx] of [['ex',7],['ex2',9]]){const k=prefix+'/'+a[0];if(audio[k]&&a[idx])listenBank.push({key:k,text:a[idx],zh:a[idx+1],word:a[1],level:a[5],topic:a[6]})}}
let listenIndex=0,listenMode='neural',listenLevel='short';
function neuralListening(root){if(!listenBank.length)return;const filtered=listenBank.filter(x=>listenLevel==='long'?x.key.startsWith('ex2/'):x.key.startsWith('ex/'));const pool=filtered.length?filtered:listenBank;const item=pool[listenIndex%pool.length];const card=document.createElement('div');card.className='card';card.innerHTML='<h2>高清音频 · 句子精听</h2><p class="muted">预录制神经网络合成音 · 非雅思原音 · '+esc(item.level)+' · '+(listenIndex%pool.length+1)+'/'+pool.length+'</p><p>先听两遍，再写下整句。不会的词可以用空格或 ? 标记。</p><audio controls preload="none" style="width:100%" id="v8ListenPlayer"></audio><div class="actions"><button id="v8ListenPlay" class="primary">▶ 播放</button><button id="v8ListenSlow">0.75× 慢速</button><button id="v8ListenNormal">1× 正常</button></div><textarea id="v8ListenInput" placeholder="听写英文整句"></textarea><div class="actions"><button id="v8ListenCheck" class="primary">对照并纠错</button><button id="v8ListenNext">下一句</button></div><div id="v8ListenResult" role="status"></div><details><summary>原文和中文（先听后看）</summary><p>'+esc(item.text)+'</p><p>'+esc(item.zh)+'</p></details><p class="muted">听不懂时：先用0.75倍速，最多重复3遍；看中英文理解句意，再跟读并用正常速度重听。不要直接看答案。</p>';
root.append(card);const p=$('v8ListenPlayer');p.src='data:audio/mpeg;base64,'+audio[item.key];p.onerror=()=>{$('v8ListenResult').textContent='本地音频解码失败，请使用下方官方音频课程。'};function play(speed){p.playbackRate=speed;p.currentTime=0;p.play().catch(()=>{$('v8ListenResult').textContent='点击播放器自身的 ▶ 尝试播放。'})}$('v8ListenPlay').onclick=()=>play(1);$('v8ListenSlow').onclick=()=>play(.75);$('v8ListenNormal').onclick=()=>play(1);$('v8ListenCheck').onclick=()=>{let ans=$('v8ListenInput').value.trim();if(!ans)return;let ok=norm(ans)===norm(item.text);$('v8ListenResult').textContent=(ok?'正确！':'参考原文：')+item.text+' / '+item.zh;if(!ok)addError('高清听写','整句听写：'+item.key,ans,item.text);else{labState()['HD-'+item.key]=true;save()}};$('v8ListenNext').onclick=()=>{listenIndex=(listenIndex+1)%pool.length;renderLab()}}
function officialLinks(root){const card=document.createElement('div');card.className='card';card.innerHTML='<h3>真实音频 · 按难度练</h3><p>优先真人音频：先 A2 日常对话，再 B1 校园与工作，最后雅思 Section 1–4。点击去原站听，含各自的练习和文本。</p><div class="actions"><a class="action primary" href="https://learnenglish.britishcouncil.org/free-resources/listening/a2" target="_blank" rel="noopener">A2 基础听力</a><a class="action" href="https://learnenglish.britishcouncil.org/free-resources/listening/b1" target="_blank" rel="noopener">B1 进阶听力</a><a class="action" href="https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test" target="_blank" rel="noopener">IELTS 官方样题</a><a class="action" href="https://www.idictation.cn/" target="_blank" rel="noopener">爱听写</a></div>';root.append(card)}
const writingDrills=[
['主谓一致','She ___ English every day.',['study','studies','studying'],1,'第三人称单数主语，动词用 studies。','She studies English every day.','她每天学习英语。'],
['过去时','Yesterday I ___ my homework.',['finish','finished','finishing'],1,'Yesterday 提示过去式。','Yesterday I finished my homework.','昨天我完成了作业。'],
['不可数名词','My teacher gave me some ___.',['advices','advice','an advice'],1,'advice 不可数。','My teacher gave me some advice.','老师给了我一些建议。'],
['原因连接','I study English ___ I want to study abroad.',['because','because of','although'],0,'because 后面接完整从句。','I study English because I want to study abroad.','我学英语因为我想出国留学。'],
['情态动词','Students should ___ more often.',['practise','practises','practising'],0,'should 后接原形。','Students should practise more often.','学生应该更经常练习。'],
['比较级','Online learning is ___ than before.',['convenient','more convenient','most convenient'],1,'多音节形容词比较级用 more。','Online learning is more convenient than before.','线上学习比以前更方便。'],
['图表趋势','The number of visitors ___ from 100 to 150.',['increased','increase','increasing'],0,'用过去时描述过去数据。','The number of visitors increased from 100 to 150.','游客数从100增至150。'],
['让步从句','___ studying was difficult, I kept trying.',['Although','Despite of','Because of'],0,'Although 接从句。','Although studying was difficult, I kept trying.','虽然学习很难，我仍然坚持。']];
let drillIndex=0;
function writingExtra(root){const c=document.createElement('div');c.className='card';c.innerHTML='<h3>写作升级 · 先学句子，再学段落</h3><div class="actions"><button id="v8Sent" class="primary">句子纠错</button><button id="v8Para">主体段训练</button><button id="v8Chart">Task 1 图表</button></div><div id="v8WriteBody" style="margin-top:12px"></div>';root.prepend(c);const b=$('v8WriteBody');
function drill(){let d=writingDrills[drillIndex];b.innerHTML='<p><strong>'+esc(d[0])+'</strong> · '+(drillIndex+1)+'/'+writingDrills.length+'</p><p class="question">'+esc(d[1])+'</p><div id="v8Choices"></div><p id="v8WriteFeedback"></p><button id="v8WriteNext">下一题</button>';d[2].forEach((x,i)=>{let btn=document.createElement('button');btn.className='choice';btn.textContent=x;btn.onclick=()=>{const ok=i===d[3];$('v8WriteFeedback').textContent=(ok?'正确！':'正确答案：'+d[2][d[3]]+'。')+d[4]+' '+d[5]+' '+d[6];if(!ok)addError('写作语法',d[1],x,d[2][d[3]])};$('v8Choices').append(btn)});$('v8WriteNext').onclick=()=>{drillIndex=(drillIndex+1)%writingDrills.length;drill()}}
function paragraph(){let data=day().v8Paragraph||{};b.innerHTML='<p><b>练习：</b>Should students learn practical skills at school?</p><p>观点 → 解释 → 例子 → 回扣观点。先写4句，不强求250词。</p>'+['观点（Topic sentence）','原因（Reason）','例子（Example）','结果（Link）'].map((s,i)=>'<label class="field">'+s+'<textarea id="v8Para'+i+'" rows="2">'+esc(data[i]||'')+'</textarea></label>').join('')+'<button id="v8ParaSave" class="primary">保存并检查</button><p id="v8ParaResult"></p><details><summary>示例（写完再看）</summary><p>Schools should teach practical skills. This is because students need these skills in everyday life. For example, learning to manage money can help young people avoid unnecessary debt. Therefore, practical lessons can prepare students for adult life.</p></details>';$('v8ParaSave').onclick=()=>{let vals=[0,1,2,3].map(i=>$('v8Para'+i).value.trim());day().v8Paragraph=vals;save();$('v8ParaResult').textContent=vals.every(Boolean)?'已保存四句。检查每句主谓、时态与例子是否支持观点；具体语法请交老师批改。':'已保存草稿，还有 '+vals.filter(x=>!x).length+' 项未完成。'}}
function chart(){b.innerHTML='<p><b>Task 1 基础图表题：</b>2020–2023年图书馆访客人数</p><table style="width:100%;text-align:center"><tr><th>2020</th><th>2021</th><th>2022</th><th>2023</th></tr><tr><td>120</td><td>150</td><td>140</td><td>210</td></tr></table><p>写两句：总趋势 + 一个重要比较。不要分析原因。</p><textarea id="v8ChartDraft" placeholder="Overall,...">'+esc(day().v8Chart||'')+'</textarea><button id="v8ChartSave" class="primary">保存</button><details><summary>参考答案</summary><p>Overall, the number of visitors increased between 2020 and 2023. It peaked at 210 in 2023, despite a slight decline in 2022.</p></details>';$('v8ChartSave').onclick=()=>{day().v8Chart=$('v8ChartDraft').value;save();$('v8ChartSave').textContent='已保存'}};$('v8Sent').onclick=drill;$('v8Para').onclick=paragraph;$('v8Chart').onclick=chart;drill()}
const oldLab=renderLab;renderLab=function(){oldLab();const root=$('labBody');if(activeLab==='listening'){let old=root.firstElementChild;let toggle=document.createElement('div');toggle.className='card';toggle.innerHTML='<div class="actions"><button id="v8HD" class="'+(listenMode==='neural'?'primary':'')+'">高清精听</button><button id="v8Basic" class="'+(listenMode==='basic'?'primary':'')+'">基础填词</button></div>';root.prepend(toggle);if(listenMode==='neural'){const row=document.createElement('div');row.className='actions';for(const [k,label] of [['short','日常短句'],['long','雅思语境长句']]){const btn=document.createElement('button');btn.textContent=label;btn.className=listenLevel===k?'primary':'';btn.onclick=()=>{listenLevel=k;listenIndex=0;renderLab()};row.append(btn)}toggle.append(row)}$('v8HD').onclick=()=>{listenMode='neural';renderLab()};$('v8Basic').onclick=()=>{listenMode='basic';renderLab()};if(listenMode==='neural'&&listenBank.length){old.hidden=true;neuralListening(root)}officialLinks(root)}else if(activeLab==='writing')writingExtra(root);else if(activeLab==='errors'){const c=document.createElement('div');c.className='card';c.innerHTML='<h3>按计划重新练习错题</h3><div id="v8ErrorQueue"></div>';root.prepend(c);retryError($('v8ErrorQueue'))}};renderLab();
document.querySelector('.eyebrow').textContent='YYKI · IELTS STUDY CENTER / V8.0';
window.yykiV8={atlas:atlas.length,words:base.length,clips:Object.keys(audio).length,listening:listenBank.length};
})();



/* V8.3: mirrored, compact, single-hand stylus controls. */
(function(){
const panel=$('words'), flash=panel.querySelector('.flash'), ratings=$('ratings');
const pronounce=$('pronounce'), reveal=$('reveal'), again=$('again'), good=$('good');
const status=$('wordStatus'), audioBox=$('v7audioBox');
if(!flash||!ratings||!pronounce||!reveal||!again||!good||!status||!audioBox||$('v9WordStage'))return;
const style=document.createElement('style');
style.textContent=`
main:has(#words.active){max-width:1500px}
#words #v9WordStage{display:grid;grid-template-columns:clamp(148px,17vw,202px) minmax(0,1fr) clamp(148px,17vw,202px);grid-template-areas:"left center right";gap:12px;align-items:start;scroll-margin-top:72px}
#words .v9WordRail{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:sticky;top:76px;min-width:0;padding:7px;border:1px solid var(--line);border-radius:14px;background:var(--white)}
#words .v9WordRail.left{grid-area:left;grid-template-areas:"flip play" "good again" "daily ielts" "slow stop"}
#words .v9WordRail.right{grid-area:right;grid-template-areas:"play flip" "again good" "ielts daily" "stop slow"}
#words #v9WordCenter{grid-area:center;min-width:0}
#words #v9WordStage .v9WordRail button{width:100%;min-width:0;min-height:46px;margin:0;padding:6px 2px;line-height:1.25;font-size:clamp(12px,1.1vw,15px);font-weight:700;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#words .v9WordRail [data-word-action=flip]{grid-area:flip}
#words .v9WordRail [data-word-action=play]{grid-area:play}
#words .v9WordRail [data-word-action=good]{grid-area:good;background:#187451;color:white;border-color:#187451}
#words .v9WordRail [data-word-action=again]{grid-area:again;border-color:#c78851}
#words .v9WordRail [data-word-action=daily]{grid-area:daily}
#words .v9WordRail [data-word-action=ielts]{grid-area:ielts}
#words .v9WordRail [data-word-action=slow]{grid-area:slow}
#words .v9WordRail [data-word-action=stop]{grid-area:stop}
#words .v9WordRail button:disabled{opacity:.38;cursor:default}
#words #v9WordStage .flash{height:clamp(240px,37vh,350px);min-height:0;overflow:auto;overscroll-behavior:contain;display:block;padding:16px 12px;scrollbar-width:thin;scrollbar-gutter:stable}
#words #v9WordStage .flash:not(.v9Flipped){display:block}
#words #v9WordStage #wordText{overflow-wrap:anywhere;max-width:100%;line-height:1.2}
#words #v9WordStage #wordAnswer{width:100%;min-width:0}
#words #v9WordStage #v8Details{overflow-wrap:anywhere}
#words #v9WordCenter #v7Example,#words #v9WordCenter #v8Details>button,#words #ratings{display:none!important}
#words #v9WordCenter #v7audioBox #v7Stop,#words #v9WordCenter #v7audioBox #v7Replay,#words #v9WordCenter #v7audioBox #v7Slow{display:none!important}
#words #v9WordCenter #v7audioBox audio{max-width:100%}
#words #v9WordCenter #wordStatus{min-height:24px;overflow-wrap:anywhere}
@media(max-width:690px){
#words #v9WordStage{grid-template-columns:minmax(0,1fr);grid-template-areas:"center" "right";gap:8px}
#words .v9WordRail.left{display:none}
#words .v9WordRail.right{position:static;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-areas:"play flip again good" "slow stop ielts daily";gap:6px}
#words #v9WordStage .v9WordRail button{min-height:46px;font-size:13px}
#words #v9WordStage .flash{height:clamp(205px,38vh,310px);padding:12px 8px}
}
@media(max-height:460px) and (min-width:691px){#words .v9WordRail{top:60px;gap:4px;padding:4px}#words #v9WordStage .v9WordRail button{min-height:40px;font-size:12px}#words #v9WordStage{scroll-margin-top:60px}#words #v9WordStage .flash{height:210px}}
`;
document.head.append(style);
const stage=document.createElement('div');stage.id='v9WordStage';
const center=document.createElement('div');center.id='v9WordCenter';
const left=document.createElement('div');left.className='v9WordRail left';left.setAttribute('role','group');left.setAttribute('aria-label','左手完整单词操作');
const right=document.createElement('div');right.className='v9WordRail right';right.setAttribute('role','group');right.setAttribute('aria-label','右手完整单词操作');
flash.before(stage);stage.append(left,center,right);center.append(flash,status);
const originalRow=pronounce.parentElement;
const controls={flip:reveal,play:pronounce,good,again};
function make(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
controls.slow=make('慢速',()=>{if(!current)return;if(!audioBox.hidden&&audioBox.parentElement===center)$('v7Slow').click();else window.yykiPlay?.(current.en,'word','local',true)});
controls.stop=make('停止',()=>{$('v7Stop').click()});
controls.daily=make('日常例句',()=>{if(current?.ex&&!$('wordAnswer').hidden)window.yykiPlay?.(current.ex,'example')});
controls.ielts=make('雅思例句',()=>{if(current?.atlas?.[9]&&!$('wordAnswer').hidden)window.yykiPlay?.(current.atlas[9],'example')});
const labels={flip:'翻卡',play:'发音',good:'记住了',again:'没记住',daily:'日常例句',ielts:'雅思例句',slow:'慢速',stop:'停止'};
const clones={};
for(const key of Object.keys(labels)){
 const b=controls[key];b.dataset.wordAction=key;b.textContent=labels[key];left.append(b);
 const c=make(labels[key],()=>{if(!b.disabled)b.click()});c.dataset.wordAction=key;c.id='v83Right-'+key;c.className=b.className;right.append(c);clones[key]=c;
}
if(originalRow&&!originalRow.children.length)originalRow.remove();
const brief=stage.previousElementSibling;if(brief?.matches('p.muted'))brief.textContent='左右完全对称，任选一侧即可完成背词。翻卡后评分；长释义在卡片内滚动。';
function sync(){
 const available=!!current, flipped=available&&!ratings.hidden&&!$('wordAnswer').hidden;
 const disabled={flip:!available||flipped,play:!available,good:!flipped,again:!flipped,daily:!flipped||!current?.ex,ielts:!flipped||!current?.atlas?.[9],slow:!available,stop:!available};
 flash.classList.toggle('v9Flipped',flipped);
 for(const key of Object.keys(labels)){
  const label=key==='flip'&&flipped?'已翻卡':labels[key];
  controls[key].textContent=clones[key].textContent=label;
  controls[key].disabled=clones[key].disabled=disabled[key];
 }
}
const oldRender=renderWord;renderWord=function(){oldRender();flash.scrollTop=0;sync()};
const oldReveal=reveal.onclick;reveal.onclick=function(e){oldReveal.call(this,e);flash.scrollTop=0;sync()};
function returnToCard(){requestAnimationFrame(()=>{if(!panel.classList.contains('active'))return;const top=stage.getBoundingClientRect().top, navBottom=document.querySelector('nav').getBoundingClientRect().bottom;if(top<navBottom||top>innerHeight-120)stage.scrollIntoView({block:'start',behavior:'auto'})})}
again.addEventListener('click',returnToCard);good.addEventListener('click',returnToCard);
sync();
document.querySelector('.eyebrow').textContent='YYKI · IELTS STUDY CENTER / V8.3';
})();
