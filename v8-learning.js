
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

function retryError(root){
 root.replaceChildren();const queue=dueErrors();if(!queue.length){root.textContent='今天的到期错题已完成。';return}
 const e=queue[0];let submitted=false;
 const make=(tag,txt)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;return el};
 const button=(txt,fn,primary=false)=>{const el=make('button',txt);el.type='button';if(primary)el.className='primary';el.onclick=fn;return el};
 const read=readingSets.flatMap(r=>r.qs.map(q=>({q,r}))).find(x=>x.q[0]===e.q);
 const gram=coachLessons.find(l=>l[3]===e.q),basic=quizzes.find(l=>l[0]===e.q);
 const expected=String(read?read.q[1][read.q[2]]:gram?gram[4][gram[5]]:basic?basic[1][basic[2]]:e.expected??'');
 root.append(make('h3',e.kind+' · '+(e.kind==='高清听写'?'重听整句':e.q)));
 const vocab=e.kind==='词汇'||e.kind==='词汇自测';
 root.append(make('p',vocab?'回忆并选择正确答案，也可以点“不认识”。':'先独立作答，不会可以查看答案。'));
 if(read){const d=make('details');d.append(make('summary','阅读原文'),make('p',read.r.text));root.append(d)}
 if(e.kind==='高清听写')root.append(button('重听原句',()=>window.yykiPlay?.(expected,'review')));
 if(e.kind==='听力'){const sentence=listenSets.flatMap(s=>s[1]).find(x=>x[0].replace(x[1],'____')===e.q);if(sentence)root.append(button('重听原句',()=>window.yykiPlay?.(sentence[0],'review')))}
 let choices=read?read.q[1]:gram?gram[4]:basic?basic[1]:null;
 if(vocab&&expected){const isChinese=e.kind==='词汇自测',key=isChinese?'zh':'en',pool=allWords(),seen=new Set([norm(expected)]),other=[];const start=Math.floor(Math.random()*Math.max(1,pool.length));for(let i=0;i<pool.length&&other.length<2;i++){const v=String(pool[(start+i)%pool.length]?.[key]||'').trim();if(!v||v.length>100||seen.has(norm(v)))continue;seen.add(norm(v));other.push(v)}if(other.length===2){choices=[expected,...other];for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}}}
 const controls=make('div');controls.className='v86RetryControls';root.append(controls);
 const out=make('p');out.className='status';out.setAttribute('role','status');out.setAttribute('aria-live','polite');
 const input=make('input');input.placeholder='输入答案，或点“不会”';input.autocomplete='off';
 const next=button('下一题',()=>{retryError(root)},true);next.hidden=true;
 const actionButtons=[];
 function submit(value,skip=false){
  if(submitted)return;
  if(!skip&&!String(value).trim()){out.textContent='请先输入答案，或点击“不会”。';input.focus();return}
  submitted=true;
  const ok=!skip&&norm(value)===norm(expected),stage=ok?Math.min(3,(Number(e.stage)||0)+1):0;
  e.stage=stage;e.due=addDays(today,ok?[0,1,3,7][stage]:1);e.done=ok&&stage===3;if(!ok)e.misses=(Number(e.misses)||0)+1;e.lastReview=today;
  save();refreshDue();
  out.textContent=(ok?'回答正确！':'正确答案：'+expected)+' · 下次复习 '+e.due+(read?' · '+read.q[3]:'');
  for(const btn of actionButtons)btn.disabled=true;input.disabled=true;next.hidden=false;
 }
 if(choices){for(const c of choices){const btn=button(c,()=>submit(c));btn.className='choice';actionButtons.push(btn);controls.append(btn)}}else{controls.append(input);const submitBtn=button('提交复习',()=>submit(input.value),true);actionButtons.push(submitBtn);controls.append(submitBtn);input.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();submit(input.value)}})}
 const skip=button(vocab?'不认识':'不会 · 看答案',()=>submit('',true));actionButtons.push(skip);controls.append(skip);
 root.append(out,next);
}
const dueCard=document.createElement('div');dueCard.className='card';dueCard.innerHTML='<h3>今日错题复习</h3><p id="v8Due"></p><button type="button" class="primary" id="v8Retry">开始复习</button><div id="v8RetryBody" hidden style="margin-top:12px"></div>';const quick=$('quickGrid')?.closest('.card');if(quick)quick.after(dueCard);else $('today').prepend(dueCard);
function refreshDue(){const box=$('v8Due');if(box){let es=dueErrors(),counts={};es.forEach(e=>counts[e.kind]=(counts[e.kind]||0)+1);box.textContent=es.length?'到期 '+es.length+' 题 · '+Object.entries(counts).map(([k,n])=>k+' '+n).join(' / '):'今日没有到期错题。'}}
$('v8Retry').onclick=()=>{const root=$('v8RetryBody');root.hidden=!root.hidden;if(!root.hidden){retryError(root);$('v8Retry').textContent='收起复习'}else $('v8Retry').textContent='开始复习'};refreshDue();
const listenBank=[];for(const a of atlas){for(const [prefix,idx] of [['ex',7],['ex2',9]]){const k=prefix+'/'+a[0];if(audio[k]&&a[idx])listenBank.push({key:k,text:a[idx],zh:a[idx+1],word:a[1],level:a[5],topic:a[6]})}}
let listenIndex=0,listenMode='neural',listenLevel='short';
function neuralListening(root){if(!listenBank.length)return;const filtered=listenBank.filter(x=>listenLevel==='long'?x.key.startsWith('ex2/'):x.key.startsWith('ex/'));const pool=filtered.length?filtered:listenBank;const item=pool[listenIndex%pool.length];const card=document.createElement('div');card.className='card';card.innerHTML='<h2>高清音频 · 句子精听</h2><p class="muted">预录制神经网络合成音 · 非雅思原音 · '+esc(item.level)+' · '+(listenIndex%pool.length+1)+'/'+pool.length+'</p><p>先听两遍，再写下整句。不会的词可以用空格或 ? 标记。</p><audio controls preload="none" style="width:100%" id="v8ListenPlayer"></audio><div class="actions"><button id="v8ListenPlay" class="primary">▶ 播放</button><button id="v8ListenSlow">0.75× 慢速</button><button id="v8ListenNormal">1× 正常</button></div><textarea id="v8ListenInput" placeholder="听写英文整句"></textarea><div class="actions"><button id="v8ListenCheck" class="primary">对照并纠错</button><button id="v8ListenNext">下一句</button></div><div id="v8ListenResult" role="status"></div><details><summary>原文和中文（先听后看）</summary><p>'+esc(item.text)+'</p><p>'+esc(item.zh)+'</p></details><p class="muted">听不懂时：先用0.75倍速，最多重复3遍；看中英文理解句意，再跟读并用正常速度重听。不要直接看答案。</p>';
root.append(card);const p=$('v8ListenPlayer');p.src='data:audio/mpeg;base64,'+audio[item.key];p.onerror=()=>{$('v8ListenResult').textContent='本地音频解码失败，请使用下方官方音频课程。'};function play(speed){p.playbackRate=speed;p.currentTime=0;p.play().catch(()=>{$('v8ListenResult').textContent='点击播放器自身的 ▶ 尝试播放。'})}$('v8ListenPlay').onclick=()=>play(1);$('v8ListenSlow').onclick=()=>play(.75);$('v8ListenNormal').onclick=()=>play(1);$('v8ListenCheck').onclick=()=>{let ans=$('v8ListenInput').value.trim();if(!ans){$('v8ListenResult').textContent='请先输入听到的英文，或查看原文。';$('v8ListenInput').focus();return}let ok=norm(ans)===norm(item.text);$('v8ListenResult').textContent=(ok?'正确！':'参考原文：')+item.text+' / '+item.zh;if(!ok)addError('高清听写','整句听写：'+item.key,ans,item.text);else{labState()['HD-'+item.key]=true;save()}};$('v8ListenNext').onclick=()=>{listenIndex=(listenIndex+1)%pool.length;renderLab()}}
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




/* V8.4: minimal mirrored flashcards and optional English-to-Chinese quiz. */
(function(){
const panel=$('words'),card=panel.firstElementChild,flash=card.querySelector('.flash'),ratings=$('ratings');
const reveal=$('reveal'),again=$('again'),good=$('good'),pronounce=$('pronounce'),answer=$('wordAnswer'),status=$('wordStatus'),prefs=$('v7WordPrefs'),audio=$('v7audioBox');
if(!flash||!ratings||!reveal||!again||!good||!pronounce||!answer||!status||!prefs||!audio||$('v9WordStage'))return;
const style=document.createElement('style');
style.textContent=`
main:has(#words.active){max-width:1500px}
#words #v9WordStage{display:grid;grid-template-columns:clamp(160px,20vw,245px) minmax(0,1fr) clamp(160px,20vw,245px);grid-template-areas:"left center right";gap:12px;align-items:start;scroll-margin-top:76px}
#words #v9WordCenter{grid-area:center;min-width:0}\n.v86RetryControls{display:grid;gap:8px;max-width:720px}.v86RetryControls button{min-height:48px}.v86RetryControls input{min-height:46px}
#words .v9WordRail{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;position:sticky;top:76px;margin-top:24px;min-width:0}
#words .v9WordRail.left{grid-area:left;grid-template-areas:"play" "flip" "good" "again"}
#words .v9WordRail.right{grid-area:right;grid-template-areas:"play" "flip" "good" "again"}
#words #v9WordStage .v9WordRail button{width:100%;min-width:0;min-height:54px;margin:0;padding:8px 6px;font-size:clamp(13px,1.2vw,16px);line-height:1.3;font-weight:700;white-space:normal;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#words .v9WordRail [data-word-action=play]{grid-area:play}\n#words .v9WordRail [data-word-action=flip]{grid-area:flip}
#words .v9WordRail [data-word-action=good]{grid-area:good;background:var(--green);color:white;border-color:var(--green)}
#words .v9WordRail [data-word-action=again]{grid-area:again}
#words .v9WordRail button:disabled{opacity:.4;cursor:default}
#words #v9WordStage.v84Quiz .v9WordRail.left{grid-template-areas:"play" "a" "b" "c" "next"}
#words #v9WordStage.v84Quiz .v9WordRail.right{grid-template-areas:"play" "a" "b" "c" "next"}
#words .v9WordRail [data-word-action=a]{grid-area:a}
#words .v9WordRail [data-word-action=b]{grid-area:b}
#words .v9WordRail [data-word-action=c]{grid-area:c}
#words .v9WordRail [data-word-action=next]{grid-area:next}
#words #v9WordStage .flash{height:clamp(220px,32vh,290px);min-height:0;overflow:auto;overscroll-behavior:contain;display:block;padding:16px 12px;scrollbar-gutter:stable}
#words #v9WordStage #wordText{overflow-wrap:anywhere;max-width:100%;line-height:1.3;margin:12px 0 4px}
#words #v9WordStage #wordAnswer{width:100%;min-width:0}
#words #v9WordStage #meaning{font-size:clamp(19px,2vw,26px);font-weight:650;margin:16px 0 10px;overflow-wrap:anywhere}
#words #v84Sound{min-height:32px;font-size:12px;padding:4px 10px;margin:2px 0;color:var(--muted)}
#words #v84Sound #pronounce{min-height:32px;padding:4px 10px;font-size:12px}
#words #v84DetailFold{text-align:left;font-size:13px;margin:12px 0 0}
#words #v84DetailFold summary{color:var(--muted);font-weight:400}
#words #v84DetailFold #v8Details{overflow-wrap:anywhere}
#words #v84Choices{text-align:left;margin:10px auto;max-width:520px;display:grid;gap:5px}
#words #v84Choices p{margin:0;border:1px solid var(--line);border-radius:9px;padding:6px 9px;overflow-wrap:anywhere;background:var(--white);font-size:14px}
#words #v84Choices p.v84Correct{border:2px solid var(--green);font-weight:700}
#words #v84Choices p.v84Wrong{border:2px solid #bf7950}
#words #v84Feedback{font-weight:650;margin:8px 0;font-size:14px}
#words #ratings{display:none!important}
#words #v9WordCenter #v7audioBox{font-size:12px;margin:6px 0;padding:8px}
#words #v9WordCenter #v7audioBox audio{max-width:100%}
#words #v9WordCenter #v7audioBox p.muted{display:none}
#words #v9WordCenter #wordStatus{font-size:12px;min-height:20px;margin:3px 0}
#words #v7WordPrefs{margin:6px 0}
#words #v84More{margin:8px 0;padding:10px 14px}
@media(max-width:690px){
#words #v9WordStage{grid-template-columns:minmax(0,1fr);grid-template-areas:"center" "right";gap:8px}
#words .v9WordRail.left{display:none}
#words .v9WordRail.right{position:static;margin:0;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-areas:"play flip good again"}
#words #v9WordStage.v84Quiz .v9WordRail.right{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-areas:"play play play play" "a b c next"}
#words #v9WordStage .v9WordRail button{min-height:48px;font-size:14px}
#words #v9WordStage .flash{height:clamp(245px,42vh,350px)}
}
@media(max-height:460px) and (min-width:691px){#words .v9WordRail{top:60px;margin-top:10px}#words #v9WordStage .flash{height:225px}#words #v9WordStage .v9WordRail button{min-height:42px}}
`;
document.head.append(style);
const stage=document.createElement('div');stage.id='v9WordStage';
const center=document.createElement('div');center.id='v9WordCenter';
const left=document.createElement('div');left.className='v9WordRail left';left.setAttribute('role','group');left.setAttribute('aria-label','左手操作');
const right=document.createElement('div');right.className='v9WordRail right';right.setAttribute('role','group');right.setAttribute('aria-label','右手操作');
const brief=flash.previousElementSibling;if(brief?.matches('p.muted'))brief.remove();
for(const p of card.querySelectorAll(':scope > p.muted'))prefs.append(p);
flash.before(stage);stage.append(left,center,right);center.append(flash,status);
const originalRow=pronounce.parentElement;
pronounce.textContent='🔊 发音';
const detailFold=document.createElement('details');detailFold.id='v84DetailFold';const detailTitle=document.createElement('summary');detailTitle.textContent='例句与搭配';detailFold.append(detailTitle);answer.append(detailFold);
for(const id of ['example','v7Example','v8Details']){const el=$(id);if(el)detailFold.append(el)}
const choicesBox=document.createElement('div');choicesBox.id='v84Choices';choicesBox.hidden=true;
const feedback=document.createElement('p');feedback.id='v84Feedback';feedback.setAttribute('role','status');feedback.hidden=true;
flash.append(choicesBox,feedback);
const label=document.createElement('label');label.className='field';label.textContent='练习方式';
const modeSelect=document.createElement('select');modeSelect.id='v84Mode';modeSelect.innerHTML='<option value="flip">翻卡记忆（默认）</option><option value="quiz">英文选中文</option>';label.append(modeSelect);prefs.prepend(label);
const more=document.createElement('details');more.id='v84More';more.className='v7fold';const moreTitle=document.createElement('summary');moreTitle.textContent='更多单词工具';more.append(moreTitle);
const spellingCard=$('vTestStart')?.closest('.card');
for(const child of [...panel.children]){if(child!==card&&(child.matches('details,.card,p.muted')))more.append(child)}
for(const b of card.querySelectorAll(':scope > button'))if(b.textContent.includes('拼写小测'))more.prepend(b);
panel.append(more);
let mode='flip',options=[],chosen=null,quizResult=null;
try{mode=localStorage.getItem('yyki-word-mode-v84')==='quiz'?'quiz':'flip'}catch(e){}
modeSelect.value=mode;
const controls={play:pronounce,flip:reveal,good,again};
function make(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
const letters=['A','B','C'];
function quizActive(){return mode==='quiz'&&options.length===3}
function prepareOptions(){
 options=[];chosen=null;quizResult=null;
 if(mode!=='quiz'||!current||!String(current.zh||'').trim())return;
 const correct=String(current.zh).trim();const tokens=s=>String(s).toLowerCase().split(/[；;、，,／/｜|]/).map(t=>t.trim()).filter(Boolean);
 const correctParts=tokens(correct);const distractors=[];const seen=new Set([correct]);
 const pool=allWords();const start=Math.floor(Math.random()*Math.max(1,pool.length));
 for(let i=0;i<pool.length&&distractors.length<2;i++){const w=pool[(start+i)%pool.length],z=String(w.zh||'').trim();if(!z||z.length>100||seen.has(z)||w.id===current.id||tokens(z).some(t=>correctParts.includes(t)))continue;seen.add(z);distractors.push(z)}
 if(distractors.length!==2)return;
 options=[{text:correct,ok:true},...distractors.map(text=>({text,ok:false}))];
 for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
}
function selectOption(i){
 if(!quizActive()||chosen!==null||!current)return;
 chosen=i;quizResult=i>=0&&options[i]?.ok===true;
 reveal.onclick();sync();
}
function nextOption(){
 if(chosen===null){selectOption(-1);return}
 if(quizResult)good.click();else again.click();
}
controls.a=make('A',()=>selectOption(0));controls.b=make('B',()=>selectOption(1));controls.c=make('C',()=>selectOption(2));controls.next=make('不认识',nextOption);
const labels={play:'发音',flip:'翻卡',good:'记住了',again:'没记住',a:'A',b:'B',c:'C',next:'不认识'},clones={};
for(const key of Object.keys(labels)){
 const b=controls[key];b.dataset.wordAction=key;b.textContent=labels[key];left.append(b);
 const c=make(labels[key],()=>{if(!b.disabled)b.click()});c.dataset.wordAction=key;c.id='v84Right-'+key;c.className=b.className;right.append(c);clones[key]=c;
}
if(originalRow&&!originalRow.children.length)originalRow.remove();
function sync(){
 const available=!!current, flipped=available&&!ratings.hidden&&!answer.hidden,quiz=quizActive();
 stage.classList.toggle('v84Quiz',quiz);
 pronounce.textContent='🔊 发音';pronounce.disabled=!available;
 choicesBox.hidden=!quiz;feedback.hidden=!quiz||chosen===null;
 choicesBox.replaceChildren();
 if(quiz){options.forEach((o,i)=>{const p=document.createElement('p');p.textContent=letters[i]+' · '+o.text;if(chosen!==null){if(o.ok)p.className='v84Correct';else if(chosen===i)p.className='v84Wrong'}choicesBox.append(p)})}
 feedback.textContent=chosen===null?'':quizResult?'答对了 ✓':'正确答案：'+(options.find(o=>o.ok)?.text||'');
 answer.hidden=quiz||!flipped;
 for(const key of Object.keys(labels)){
  const isQuiz=['a','b','c','next'].includes(key),visible=key==='play'||quiz===isQuiz;
  let disabled=!available;
  if(key==='flip')disabled=disabled||flipped;
  if(key==='good'||key==='again')disabled=disabled||!flipped;
  if(['a','b','c'].includes(key))disabled=disabled||chosen!==null;
  const text=key==='next'&&chosen!==null?'下一词':key==='flip'&&flipped?'已翻卡':labels[key];
  controls[key].hidden=clones[key].hidden=!visible;
  controls[key].disabled=clones[key].disabled=disabled;
  controls[key].textContent=clones[key].textContent=text;
 }
 // The hidden original rating buttons still serve as the single recording pathway.
 if(quiz&&chosen!==null){good.disabled=false;again.disabled=false}
}
const oldRender=renderWord;renderWord=function(){oldRender();detailFold.open=false;flash.scrollTop=0;prepareOptions();sync()};
const oldReveal=reveal.onclick;reveal.onclick=function(e){oldReveal.call(this,e);flash.scrollTop=0;sync()};
modeSelect.onchange=()=>{mode=modeSelect.value;try{localStorage.setItem('yyki-word-mode-v84',mode)}catch(e){}renderWord()};
function returnToCard(){requestAnimationFrame(()=>{if(!panel.classList.contains('active'))return;const top=stage.getBoundingClientRect().top,navBottom=document.querySelector('nav').getBoundingClientRect().bottom;if(top<navBottom||top>innerHeight-120)stage.scrollIntoView({block:'start',behavior:'auto'})})}
again.addEventListener('click',returnToCard);good.addEventListener('click',returnToCard);
prepareOptions();sync();
document.querySelector('.eyebrow').textContent='YYKI · IELTS STUDY CENTER / V8.9';
})();


/* V8.7: dedicated phrase deck and isolated teacher lists. */
(function(){
const panel=$('words'),card=panel.firstElementChild,stage=$('v9WordStage'),deck=$('deckSelect'),mode=$('v84Mode');
if(!stage||!deck||!mode||$('v87Teacher'))return;
const phraseRows="take responsibility for|承担……的责任\nkeep a promise|遵守承诺\nmake an effort|努力\nput in the effort|付出努力\nreach an agreement|达成一致\nhave difficulty doing something|做某事有困难\nbe willing to|愿意……\nbe able to|能够……\nbe likely to|很可能……\nbe aware of|意识到……\nbe familiar with|熟悉……\nbe satisfied with|对……满意\nbe concerned about|担心；关心……\nbe interested in|对……感兴趣\nbe involved in|参与……\nbe responsible for|负责……\nbe accustomed to|习惯于……\ntake part in|参加……\nparticipate in|参与……\napply for|申请……\nprepare for|为……做准备\nfocus on|专注于……\nconcentrate on|集中注意力于……\npay attention to|注意……\nlook forward to|期待……\nmake the most of|充分利用……\ntake advantage of|利用……\nkeep track of|记录；跟踪……\ncatch up with|赶上……\nfall behind|落后\nwork out|锻炼；解决\nfigure out|弄明白\ncarry out|实施；执行\ncome up with|想出……\nfind out|查明……\ngive up|放弃\nput off|推迟\nset aside|留出（时间、钱等）\nrun out of|用完……\nget rid of|摆脱……\nlook after|照顾……\nlook for|寻找……\nlook into|调查……\nturn down|拒绝；调低\ntake up|开始从事；占用\npick up|捡起；学会；接人\nbring about|引起；导致\nresult in|导致……\nresult from|由……引起\ncontribute to|促成；为……做贡献\ndepend on|依赖；取决于……\nhave an impact on|对……产生影响\nmake a difference|产生影响；有所改变\nhave access to|有机会使用；接触……\nmeet the needs of|满足……的需求\nprovide someone with something|为某人提供某物\noffer an opportunity to|提供……的机会\ndevelop practical skills|培养实用技能\ngain valuable experience|获得宝贵经验\nimprove academic performance|提高学业成绩\nachieve academic success|取得学业成功\nreceive higher education|接受高等教育\nacquire knowledge|获取知识\ndevelop critical thinking|培养批判性思维\nsolve a problem|解决问题\nform a habit|养成习惯\nbreak a bad habit|改掉坏习惯\nmaintain a healthy lifestyle|保持健康的生活方式\nget regular exercise|定期锻炼\neat a balanced diet|均衡饮食\nreduce stress|减轻压力\nimprove mental health|改善心理健康\nbuild self-confidence|建立自信\nmanage time effectively|有效管理时间\nstrike a balance|取得平衡\nmaintain a work-life balance|保持工作与生活的平衡\nspend quality time with|与……共度高质量时光\nkeep an open mind|保持开放心态\nshare common interests|有共同兴趣\nbuild strong relationships|建立牢固的人际关系\ngive practical advice|提供实用建议\nmake a positive impression|留下好印象\ntake public transport|乘坐公共交通\nease traffic congestion|缓解交通拥堵\nreduce carbon emissions|减少碳排放\nprotect the environment|保护环境\nraise public awareness|提高公众意识\nsave natural resources|节约自然资源\nrecycle household waste|回收家庭垃圾\nuse renewable energy|使用可再生能源\nimprove air quality|改善空气质量\ntake effective measures|采取有效措施\naddress a serious issue|解决严重问题\nface a major challenge|面临重大挑战\nplay a key role in|在……中发挥关键作用\nfrom my point of view|在我看来\nin my opinion|在我看来\nto a certain extent|在一定程度上\nin the long run|从长远来看\nin the short term|在短期内\nfor the time being|暂时；目前\nas far as I know|据我所知\nas a result|因此；结果\nas a consequence|因此；结果\nfor instance|例如\nin particular|尤其\nin addition to|除了……之外（还有）\napart from|除了……\nin contrast|相比之下\non the other hand|另一方面\nrather than|而不是\ninstead of|代替；而不是\nin terms of|就……而言\nwith regard to|关于……\ncompared with|与……相比\ndue to|由于……\nbecause of|因为……\nin order to|为了……\nso as to|以便……\neven though|即使；尽管\nas long as|只要……\na wide range of|各种各样的……\na growing number of|越来越多的……\nthe majority of|大多数……\na lack of|缺乏……\na high proportion of|很高比例的……\naccount for|占（比例）；解释\nreach a peak|达到峰值\nremain stable|保持稳定\nrise sharply|急剧上升\nfall gradually|逐渐下降\nincrease significantly|显著增长\nexperience a decline|经历下降\nshow an upward trend|呈现上升趋势\nmake an appointment|预约\nfill in a form|填写表格\nsubmit an application|提交申请\npay a deposit|支付押金\nbook in advance|提前预订\nconfirm a reservation|确认预订\ncheck the timetable|查看时间表\nwithin walking distance|在步行距离内\nopening hours|开放时间\nadmission fee|入场费\nstudent discount|学生折扣\ncontact details|联系方式\nemergency contact|紧急联系人\nshared accommodation|合租住宿\nutility bills|水电等公共事业账单\nmonthly rent|月租金\na valid passport|有效护照\na return ticket|往返票\na single ticket|单程票\ndeparture time|出发时间\narrival time|到达时间\na connecting flight|转机航班\nlost property|失物\nacademic qualifications|学术资格\nwork experience|工作经验\na part-time job|兼职工作\na full-time job|全职工作\njob interview|求职面试\njob vacancy|职位空缺\nmeet a deadline|按时完成\nhand in an assignment|提交作业\ntake notes|记笔记\ndo research|做研究\ncollect data|收集数据\ndraw a conclusion|得出结论\nconduct an experiment|进行实验\ncompare the results|比较结果\nprovide evidence|提供证据\nsupport an argument|支持论点\nidentify the main idea|识别主旨\nfind relevant information|找到相关信息\nmake an informed decision|作出知情决定\nlearn from experience|从经验中学习\novercome difficulties|克服困难\nachieve a goal|实现目标\nmake steady progress|稳步进步\ntake a break|休息一下\nkeep practising|持续练习";
const canonical=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const wordMap=new Map(base.map(w=>[canonical(w.en),w]));
let added=0;
for(const line of phraseRows.split('\n')){
 const [en,zh]=line.split('|');const k=canonical(en);if(!k||!zh)continue;
 if(wordMap.has(k))continue;
 const w={id:'p87-'+k.replace(/[^a-z0-9]+/g,'-'),en,zh,ex:'',groups:['雅思高频词组'],level:'B1'};base.push(w);wordMap.set(k,w);added++;
}
const isPhrase=w=>/^[a-z][a-z'’-]*(?:\s+[a-z][a-z'’-]*)+$/i.test(String(w.en).trim());
for(const w of base)if(isPhrase(w))w.groups=[...new Set([...(w.groups||[]),'雅思高频词组'])];
const phraseCount=base.filter(w=>w.groups?.includes('雅思高频词组')).length;
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o}
deck.append(option('雅思高频词组','雅思词组（'+phraseCount+'）'),option('teacher-v87','自定义单词书 · 独立学习'));
const css=document.createElement('style');css.textContent=`
#v87Teacher{margin:8px 0 12px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--white)}
#v87Teacher summary{font-size:14px;cursor:pointer}
#v87Teacher .actions button{min-width:105px;min-height:43px}
#v87Teacher .v87Fields{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#v87Teacher .v87Fields label{margin:4px 0}
#v87Teacher textarea{min-height:112px}
#v87Teacher .v87Photo{margin:8px 0;padding:8px 0}
#v87Teacher #v87Info{font-size:13px;color:var(--muted);min-height:20px}
#v87Teacher #v87ImportStatus{white-space:pre-wrap;overflow-wrap:anywhere}
#v87QuestionLinks{margin:8px 0 12px}
#v87QuestionLinks .actions a{font-size:13px;min-width:110px}
@media(max-width:650px){#v87Teacher .v87Fields{grid-template-columns:1fr}}
`;document.head.append(css);
const teacher=document.createElement('details');teacher.id='v87Teacher';teacher.innerHTML='<summary>自定义单词书 · 老师布置的词汇</summary><div class="v87Fields"><label class="field">选择词表<select id="v87List"></select></label><label class="field">新词表名称<input id="v87Title" maxlength="60" placeholder="例如：今天老师布置的词汇"></label></div><p id="v87Info" role="status"></p><div class="actions"><button type="button" class="primary" id="v87Study">只背这份</button><button type="button" id="v87Test">检查全部</button><button type="button" id="v87Missed">重练错词</button><button type="button" id="v87Normal">普通词库</button></div><details id="v88TeacherImport"><summary>新建 / 导入词汇（支持拍照文字）</summary><p class="muted">每行 英文或词组 | 中文。已有英文可尝试从内置词库补全中文；核对后再导入。输入新词表名称可新建，不填则添加到所选词表。</p><textarea id="v87Text" placeholder="take notes | 记笔记&#10;make progress | 取得进步"></textarea><div class="actions"><button type="button" id="v87Import" class="primary">导入到老师词表</button><button type="button" id="v87PhotoHelp">拍照录入说明</button></div><div id="v87PhotoBox" class="v87Photo" hidden><p>可在手机相册使用提取文字，或把照片发给 ChatGPT，复制识别后的中英词表到上方。请核对手写或模糊内容。</p><button type="button" id="v87CopyPrompt">复制照片识别指令</button> <a href="https://chatgpt.com/" target="_blank" rel="noopener">打开 ChatGPT ↗</a><div id="v87NativeOCR" hidden><label class="field">浏览器支持时直接识别图片<input id="v87Image" type="file" accept="image/*"></label><button type="button" id="v87OCR">识别图片文字</button></div></div><p id="v87ImportStatus" class="status" role="status"></p></details>';
stage.before(teacher);
const listSelect=$('v87List'),title=$('v87Title'),input=$('v87Text'),message=$('v87ImportStatus'),info=$('v87Info');let pendingImport=null;let normalMode=mode.value;try{normalMode=localStorage.getItem('yyki-v87-normal-mode')||normalMode}catch(e){}
function data(){let x=db.teacherV87;if(!x||!Array.isArray(x.lists))db.teacherV87={lists:[],selected:'',active:false};return db.teacherV87}
function selected(){const x=data();return x.lists.find(l=>l.id===x.selected)||null}
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
function parse(raw){
 const rows=[],errors=[];const known=new Map(allWords().map(w=>[canonical(w.en),w]));
 for(const [i,original] of raw.split(/\r?\n/).entries()){
  let line=original.trim().replace(/^\s*(?:\d+[.)、．]\s*|[-•·]\s+)/,'');if(!line)continue;
  let en='',zh='',ex='';
  if(/[|｜\t]/.test(line)){[en,zh='',ex='']=line.split(/[|｜\t]/).map(s=>s.trim())}
  else{const n=line.search(/[\u3400-\u9fff]/);if(n>0){en=line.slice(0,n).trim().replace(/\s*[:：–—-]\s*$/,'');zh=line.slice(n).trim()}else en=line}
  const k=canonical(en);if(!zh&&known.has(k))zh=known.get(k).zh;
  if(!en||!/[a-z]/i.test(en)||/[\u3400-\u9fff]/.test(en)||!zh||/待核对|待补充|无法辨认|无法识别/.test(en+' '+zh)||en.length>100||zh.length>300){errors.push('第'+(i+1)+'行：'+original.slice(0,90));continue}
  rows.push({en,zh,ex:ex.slice(0,250)});
 }
 return {rows,errors};
}
function round(l){return l?.round||null}
function stats(l){const r=round(l);if(!r)return {total:l?.items.length||0,done:0,good:0,bad:0};const vals=r.ids.filter(id=>Object.prototype.hasOwnProperty.call(r.answers,id)).map(id=>r.answers[id]);return{total:r.ids.length,done:vals.length,good:vals.filter(Boolean).length,bad:vals.filter(x=>!x).length}}
function refresh(){
 const x=data(),l=selected();listSelect.replaceChildren(option('','选择或新建词表'),...x.lists.map(a=>option(a.id,a.title+'（'+a.items.length+'）')));
 listSelect.value=l?.id||'';const s=stats(l);info.textContent=l?l.title+' · 共 '+l.items.length+' 词'+(round(l)?' · 本轮 '+s.done+'/'+s.total+' · 记住 '+s.good+' · 错 '+s.bad:''):'还没有老师词表，先导入。';
 $('v87Study').disabled=!l?.items.length;$('v87Test').disabled=!l?.items.length;$('v87Missed').disabled=!l?.items.some(w=>l.missed?.[w.id]===true);
}
listSelect.onchange=()=>{pendingImport=null;data().selected=listSelect.value;save();refresh();if(deck.value==='teacher-v87'){const l=selected();if(l?.round){mode.value=l.round.kind==='study'?'flip':'quiz';mode.onchange()}else renderWord()}};
$('v87Import').onclick=()=>{
 const {rows,errors}=parse(input.value);if(errors.length){message.textContent='请先修正以下行（未导入任何词）：\n'+errors.slice(0,12).join('\n')+(errors.length>12?'\n另有 '+(errors.length-12)+' 行':'');return}
 if(!rows.length){message.textContent='请先粘贴老师的词汇。';return}
 if(rows.length>1000){message.textContent='一次最多录入1000行。请分批导入。';return}
 const signature=JSON.stringify([title.value,listSelect.value,input.value]);if(pendingImport!==signature){pendingImport=signature;message.textContent='请核对以下词表（共 '+rows.length+' 项），确认后再次点击导入：\n'+rows.slice(0,20).map(w=>w.en+' | '+w.zh).join('\n')+(rows.length>20?'\n其余 '+(rows.length-20)+' 项请核对输入框。':'');$('v87Import').textContent='确认导入';return}pendingImport=null;$('v87Import').textContent='导入到老师词表';
 const x=data(),name=title.value.trim();let l=name?x.lists.find(a=>a.title===name):selected();
 if(!l){l={id:uid(),title:name||today+' 老师词汇',items:[],missed:{},round:null};x.lists.push(l)}
 const map=new Map(l.items.map(w=>[canonical(w.en),w]));let n=0,dup=0;
 for(const w of rows){const k=canonical(w.en);if(map.has(k)){dup++;continue}const item={...w,id:'teacher-'+uid(),groups:['老师词汇']};l.items.push(item);map.set(k,item);n++}
 x.selected=l.id;title.value='';input.value='';save();refresh();message.textContent='已加入 '+n+' 个词或词组，跳过 '+dup+' 个重复项。点击“只背这份”开始。';
};
for(const el of [input,title])el.addEventListener('input',()=>{pendingImport=null;$('v87Import').textContent='导入到老师词表'});
function start(kind){
 const l=selected();if(!l||!l.items.length)return;let ids=l.items.filter(w=>kind!=='missed'||l.missed?.[w.id]===true).map(w=>w.id);if(!ids.length)return;
 if(kind!=='study'){for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}}
 // Resume an unfinished round of the same type; otherwise start a fresh round.
 if(!l.round||l.round.kind!==kind||stats(l).done===stats(l).total)l.round={kind,ids,answers:{}};else if(kind!=='missed'){for(const id of ids)if(!l.round.ids.includes(id))l.round.ids.push(id)}
 if(deck.value!=='teacher-v87'){normalMode=mode.value;try{localStorage.setItem('yyki-v87-normal-mode',normalMode)}catch(e){}}data().active=true;deck.value='teacher-v87';mode.value=kind==='study'?'flip':'quiz';save();mode.onchange();teacher.open=false;
}
$('v87Study').onclick=()=>start('study');$('v87Test').onclick=()=>start('test');$('v87Missed').onclick=()=>start('missed');
$('v87Normal').onclick=()=>{deck.value='all';deck.onchange();teacher.open=false};
const priorPick=pickWord;
pickWord=function(){
 if(deck.value!=='teacher-v87')return priorPick();
 const l=selected(),r=round(l);const id=r?.ids.find(id=>!Object.prototype.hasOwnProperty.call(r.answers,id));current=l?.items.find(w=>w.id===id)||null;return {due:0,fresh:current?1:0};
};
const previousRate=rate;
rate=function(known){
 if(deck.value!=='teacher-v87')return previousRate(known);
 const l=selected(),r=round(l);if(!current||!r||$('ratings').hidden||Object.prototype.hasOwnProperty.call(r.answers,current.id))return;
 r.answers[current.id]=!!known;l.missed??={};l.missed[current.id]=!known;save();renderWord();$('wordStatus').textContent=known?'已记录 · 记住了':'已记录 · 可重练错词';
};
const previousRender=renderWord;
renderWord=function(){
 previousRender();if(deck.value==='teacher-v87'){const l=selected(),s=stats(l);$('deckStats').textContent='老师词表 '+s.done+'/'+s.total+' · 错 '+s.bad;$('wordType').textContent=l?l.title:'老师词表';if(!current)$('wordText').textContent=l&&l.round?'本轮完成 '+s.good+'/'+s.total:'先选择词表并开始';}
 refresh();
};
const oldDeckChange=deck.onchange;
deck.onchange=function(e){const wasActive=data().active;data().active=deck.value==='teacher-v87';if(data().active){if(!wasActive){normalMode=mode.value;try{localStorage.setItem('yyki-v87-normal-mode',normalMode)}catch(e){}}teacher.open=true;const l=selected();if(l?.round){mode.value=l.round.kind==='study'?'flip':'quiz';mode.onchange()}}else if(wasActive){mode.value=normalMode;mode.onchange()}save();oldDeckChange.call(this,e)};
$('v87PhotoHelp').onclick=()=>{$('v87PhotoBox').hidden=!$('v87PhotoBox').hidden};
$('v87CopyPrompt').onclick=async()=>{const prompt='请识别我上传的老师词汇照片，只提取照片中的英文单词、词组和中文释义。每行输出：英文 | 中文。保持原顺序，无法辨认的内容标注待核对；没有中文时标注待补充，不要编造。不加编号或表格。';try{await navigator.clipboard.writeText(prompt);message.textContent='识别指令已复制，发照片时粘贴即可。'}catch(e){message.textContent=prompt}};
if(typeof window.TextDetector==='function'&&typeof createImageBitmap==='function'){
 $('v87NativeOCR').hidden=false;
 $('v87OCR').onclick=async()=>{const file=$('v87Image').files?.[0];if(!file){message.textContent='请选择一张图片。';return}if(file.size>15*1024*1024){message.textContent='图片过大，请裁剪后重试。';return}const button=$('v87OCR');button.disabled=true;let bitmap;try{message.textContent='正在识别图片…';bitmap=await createImageBitmap(file);const result=await new TextDetector().detect(bitmap);const text=result.map(r=>r.rawValue).join('\n');if(!text.trim())throw Error('没有识别到文字');input.value=text;message.textContent='已提取文字，请整理为英文 | 中文并核对后导入。'}catch(e){message.textContent='本机识别失败，请使用相册提取文字或 ChatGPT。'}finally{bitmap?.close();button.disabled=false}};
}
const links=document.createElement('details');links.className='v7fold';links.id='v87QuestionLinks';links.innerHTML='<summary>当季题库与官方练习 · 更新入口</summary><div class="actions"><a class="action" target="_blank" rel="noopener" href="https://www.eictestopia.com/">雅托邦 · 会员题库 ↗</a><a class="action" target="_blank" rel="noopener" href="https://www.zipielts.com/library">当季口语题库 ↗</a><a class="action" target="_blank" rel="noopener" href="https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test">IELTS 官方样题 ↗</a></div><p class="muted">当季机经为第三方整理，非官方真题库。外部网站更新后在原站查看；本站不会自动抓取或复制会员题目。</p>';
$('lab').firstElementChild.append(links);
const v7links=$('v7links');if(v7links){const link=document.createElement('a');link.className='action';link.href='https://www.zipielts.com/library';link.target='_blank';link.rel='noopener';link.textContent='口语题库 ↗';v7links.append(link)}
const prefs=$('v7WordPrefs');if(prefs){const p=document.createElement('p');p.className='muted';p.textContent='已新增 '+added+' 个词组；词组分类共 '+phraseCount+' 项（含原有词组）。老师词表不受普通每日新词上限限制。';prefs.append(p)}
refresh();if(data().active&&selected()){deck.value='teacher-v87';const l=selected();mode.value=l.round?.kind==='study'?'flip':'quiz';mode.onchange()}else renderWord();
window.yykiV87={phrases:phraseCount,addedPhrases:added,parse,getLists:()=>data().lists,selected:()=>selected()};
})();


/* V8.8: visible custom-book entry and continuous, locally generated audio. */
(function(){
const stage=$('v9WordStage'),teacher=$('v87Teacher'),deck=$('deckSelect'),api=window.yykiV87;
if(!stage||!teacher||!api||$('v88ListenPanel'))return;
const css=document.createElement('style');css.textContent=`
#v88WordShortcuts{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
#v88WordShortcuts button{min-height:46px;padding:8px 16px;font-weight:650;flex:1}
#v88ListenPanel{padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--white);margin:8px 0 12px}
#v88ListenPanel .v88Settings{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px}
#v88ListenPanel .v88Settings label{margin:4px 0}
#v88ListenPanel audio{width:100%;max-width:100%;display:block;margin:10px 0}
#v88ListenPanel .actions{margin:8px 0}
#v88ListenPanel .actions button{min-height:46px}
#v88ListenWord{font-size:24px;font-weight:700;overflow-wrap:anywhere;margin:5px 0}
#v88ListenMeaning{overflow-wrap:anywhere;color:var(--muted);margin:2px 0}
#v88ListenStatus{min-height:24px;overflow-wrap:anywhere}
#v88ListenPanel .v88Progress{font-size:13px;color:var(--muted)}
#v88ListenPanel progress{width:100%;accent-color:var(--green);height:10px}
#v88ListenPanel label.v88Loop{display:flex;align-items:center;gap:8px;margin:8px 0}
#v88ListenPanel input[type=checkbox]{accent-color:var(--green)}
#words #v9WordStage .v9WordRail [data-word-action=play]{background:var(--white);color:var(--ink);border-color:var(--line)}
#v88HomeBook{margin-top:8px;width:100%;min-height:42px}
@media(max-width:690px){#v88ListenPanel .v88Settings{grid-template-columns:1fr 1fr}#v88ListenPanel .v88Settings label:first-child{grid-column:1/-1}#v88WordShortcuts button{font-size:14px;padding:7px 9px}}
`;document.head.append(css);
const shortcuts=document.createElement('div');shortcuts.id='v88WordShortcuts';shortcuts.innerHTML='<button type="button" class="primary" id="v88Books">自定义单词书</button><button type="button" id="v88Listen">随身听 · 连续播放</button>';teacher.before(shortcuts);
const listen=document.createElement('section');listen.id='v88ListenPanel';listen.hidden=true;listen.innerHTML='<div class="row between"><h3>单词随身听</h3><button type="button" id="v88Close">收起</button></div><div class="v88Settings"><label class="field">播放词书<select id="v88Source"></select></label><label class="field">每段词数<select id="v88Count"><option>20</option><option selected>40</option><option>60</option></select></label><label class="field">速度<select id="v88Speed"><option value="0.8">慢速 0.8×</option><option value="1" selected>正常 1×</option><option value="1.15">较快 1.15×</option></select></label></div><label class="field">从第几个词开始<input id="v88Offset" type="number" min="1" step="1" value="1"></label><div id="v88ListSummary" class="muted"></div><div class="actions"><button type="button" class="primary" id="v88Generate">生成并播放</button><button type="button" id="v88Cancel" hidden>取消生成</button></div><progress id="v88BuildProgress" value="0" max="1" hidden></progress><p id="v88ListenStatus" role="status">每个词朗读两次，中间留出回忆中文的时间；不自动打卡。</p><div id="v88AudioArea" hidden><div id="v88ListenProgress" class="v88Progress"></div><div id="v88ListenWord"></div><p id="v88ListenMeaning"></p><audio id="v88Audio" controls preload="metadata"></audio><div class="actions"><button type="button" id="v88Prev">上一词</button><button type="button" id="v88Next">下一词</button><button type="button" id="v88Play" class="primary">播放 / 暂停</button></div><label class="v88Loop"><input id="v88Loop" type="checkbox">循环播放整段</label><a class="action" id="v88Download" download="yyki-words.wav">保存整段音频</a><p class="muted">支持的浏览器可以切到后台继续播放；锁屏后若停止，可保存音频到手机，用系统播放器听。中文释义显示在页面上，不在音频中朗读。</p></div>';teacher.before(listen);
const source=$('v88Source'),count=$('v88Count'),offset=$('v88Offset'),speed=$('v88Speed'),audio=$('v88Audio'),status=$('v88ListenStatus'),progress=$('v88BuildProgress'),area=$('v88AudioArea');
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
function opt(v,t){const o=document.createElement('option');o.value=v;o.textContent=t;return o}
function refreshSources(prefer){
 const old=prefer||source.value||'today';const lists=api.getLists();
 source.replaceChildren(opt('today','今日单词（已学、到期及计划新词）'),opt('deck','当前普通词库'),opt('phrases','雅思词组'),opt('all','全部普通词汇'),...lists.map(l=>opt('teacher:'+l.id,l.title+' · '+l.items.length+'词')));
 source.value=[...source.options].some(o=>o.value===old)?old:'today';refreshSummary();
}
function getPool(){
 const all=allWords(),d=day(),v=source.value;
 if(v.startsWith('teacher:'))return api.getLists().find(l=>'teacher:'+l.id===v)?.items||[];
 if(v==='phrases')return all.filter(w=>w.groups?.includes('雅思高频词组'));
 if(v==='all')return all;
 if(v==='deck'){const g=deck.value;return all.filter(w=>g==='all'||g==='teacher-v87'||(g==='custom'?w.id.startsWith('c'):w.groups?.includes(g)))}
 const learned=new Set(d.words||[]),due=all.filter(w=>db.cards[w.id]?.due<=today&&!learned.has(w.id)),studied=all.filter(w=>learned.has(w.id));
 const ranks={A1:0,A2:1,B1:2,B2:3,C1:4,C2:5},fresh=all.filter(w=>!db.cards[w.id]).sort((a,b)=>(ranks[a.level]??1)-(ranks[b.level]??1)).slice(0,Math.max(0,Number($('dailyLimit').value)-(d.newWords||[]).length));
 return [...studied,...due,...fresh];
}
function selection(){const pool=getPool();let start=Math.min(Math.max(0,Math.floor(Number(offset.value)||1)-1),Math.max(0,pool.length-1));offset.max=Math.max(1,pool.length);offset.value=start+1;const items=pool.slice(start,start+Number(count.value));return{pool,start,items}}
function refreshSummary(){const {pool,start,items}=selection();$('v88ListSummary').textContent=pool.length?'共 '+pool.length+' 词 · 本段 '+(start+1)+'–'+(start+items.length)+' 词':'这份词书没有可播放的词。';$('v88Generate').disabled=building||!items.length}
let building=false,run=0,worker=null,ctx=null,url='',segments=[],requestNo=0,pending=null,playIndex=0;
function revoke(){audio.pause();audio.removeAttribute('src');audio.load();if(url)URL.revokeObjectURL(url);url='';segments=[];area.hidden=true}
function cancel(message='已取消生成。'){
 run++;building=false;if(pending){const p=pending;pending=null;p.reject(Error('cancelled'))}if(worker){worker.terminate();worker=null}progress.hidden=true;$('v88Cancel').hidden=true;status.textContent=message;refreshSummary()
}
function setPlaying(){if(!url)return;$('v88Play').textContent=audio.paused?'继续播放':'暂停'}
function showWord(){
 if(!segments.length)return;const t=audio.currentTime||0;let n=0;while(n+1<segments.length&&segments[n+1].start<=t)n++;playIndex=n;
 const w=segments[n].word;$('v88ListenProgress').textContent=(n+1)+' / '+segments.length;$('v88ListenWord').textContent=w.en;$('v88ListenMeaning').textContent=w.zh||'';
}
function seek(n){if(!segments.length)return;playIndex=Math.max(0,Math.min(segments.length-1,n));audio.currentTime=segments[playIndex].start;showWord()}
function openBooks(){listen.hidden=true;teacher.open=true;if(!api.getLists().length)$('v88TeacherImport').open=true;teacher.scrollIntoView({block:'nearest',behavior:'auto'})}
function openListen(prefer){teacher.open=false;listen.hidden=false;refreshSources(prefer||(deck.value==='teacher-v87'&&api.selected()?'teacher:'+api.selected().id:null));listen.scrollIntoView({block:'nearest',behavior:'auto'})}
$('v88Books').onclick=openBooks;$('v88Listen').onclick=()=>openListen();$('v88Close').onclick=()=>{listen.hidden=true};
const homeButton=document.createElement('button');homeButton.id='v88HomeBook';homeButton.type='button';homeButton.textContent='自定义单词书 · 老师词汇';const quick=$('quickGrid');if(quick){quick.after(homeButton);homeButton.onclick=()=>{document.querySelector('nav [data-tab="words"]').click();openBooks()}}
const listenBook=document.createElement('button');listenBook.type='button';listenBook.textContent='听这份词书';listenBook.id='v88BookListen';$('v87Study').after(listenBook);listenBook.onclick=()=>{const l=api.selected();if(!l){$('v87Info').textContent='请先导入或选择一份单词书。';return}openListen('teacher:'+l.id)};
source.onchange=()=>{offset.value='1';refreshSummary()};count.onchange=refreshSummary;offset.onchange=refreshSummary;
speed.onchange=()=>{audio.playbackRate=Number(speed.value)};
$('v88Loop').onchange=()=>{audio.loop=$('v88Loop').checked};
audio.ontimeupdate=showWord;audio.onplay=setPlaying;audio.onpause=setPlaying;audio.onended=()=>{status.textContent='本段播放完成。';setPlaying()};audio.onerror=()=>{if(url)status.textContent='音频播放失败，可尝试保存到本机后播放。'};
$('v88Prev').onclick=()=>seek(playIndex-1);$('v88Next').onclick=()=>seek(playIndex+1);
function tryPlay(){if(!url)return;audio.play().catch(()=>{status.textContent='音频已准备好，请点击播放器的播放键。'});}
$('v88Play').onclick=()=>{if(audio.paused)tryPlay();else audio.pause()};
$('v88Cancel').onclick=()=>cancel();
const atlasMap=new Map((window.yykiAtlas||[]).map(a=>[norm(a[1]),a[0]]));const bank=window.yykiAudio||{};
function base64Bytes(s){const raw=atob(s),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);return u.buffer}
function synth(text,id){
 if(id!==run)return Promise.reject(Error('cancelled'));
 return new Promise((resolve,reject)=>{
  if(!window.Worker){reject(Error('浏览器不支持内置合成'));return}
  try{if(!worker)worker=new Worker('./vendor/speech-worker.js');const token=++requestNo;
   const timer=setTimeout(()=>{if(pending?.token===token){pending=null;reject(Error('合成超时'))}},20000);
   pending={token,reject:e=>{clearTimeout(timer);reject(e)}};
   worker.onmessage=e=>{if(e.data.token!==token||id!==run)return;clearTimeout(timer);pending=null;if(e.data.error||!e.data.wav)reject(Error('音频生成失败'));else{const v=e.data.wav;resolve(v instanceof ArrayBuffer?v:v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength))}};
   worker.onerror=()=>{clearTimeout(timer);pending=null;reject(Error('语音引擎不可用'))};worker.postMessage({token,text,speed:145});
  }catch(e){pending=null;reject(e)}
 })
}
const SR=22050;
function monoPCM(buffer){
 const length=Math.max(1,Math.round(buffer.length*SR/buffer.sampleRate)),out=new Int16Array(length);
 const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
 for(let i=0;i<length;i++){const j=Math.min(buffer.length-1,i*buffer.sampleRate/SR),a=Math.floor(j),b=Math.min(buffer.length-1,a+1),f=j-a;let v=0;for(const c of channels)v+=c[a]*(1-f)+c[b]*f;v=Math.max(-1,Math.min(1,v/channels.length));out[i]=v<0?v*32768:v*32767}
 return out;
}
async function pcmFor(w,id){
 const key='uk/'+atlasMap.get(norm(w.en));if(bank[key]){try{return monoPCM(await ctx.decodeAudioData(base64Bytes(bank[key])))}catch(e){if(id!==run)throw Error('cancelled')}}
 const bytes=await synth(w.en,id);return monoPCM(await ctx.decodeAudioData(bytes));
}
function buildWav(parts,total){
 const buffer=new ArrayBuffer(44+total*2),v=new DataView(buffer);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};str(0,'RIFF');v.setUint32(4,36+total*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,total*2,true);
 let at=44;for(const p of parts){if(typeof p==='number'){at+=p*2;continue}for(let i=0;i<p.length;i++){v.setInt16(at,p[i],true);at+=2}}
 return new Blob([buffer],{type:'audio/wav'});
}
async function generate(){
 if(building)return;const {items}=selection();if(!items.length){status.textContent='请先选择有单词的词书。';return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){status.textContent='当前浏览器不支持连续音频生成。';return}
 const id=++run;building=true;revoke();$('v7Stop')?.click();$('v7audioBox').hidden=true;progress.hidden=false;progress.max=items.length;progress.value=0;$('v88Cancel').hidden=false;refreshSummary();
 let localCtx;try{
  localCtx=new AC();ctx=localCtx;await localCtx.resume().catch(()=>{});
  const parts=[],marks=[];let total=0;
  for(let i=0;i<items.length;i++){if(id!==run)return;const w=items[i];status.textContent='正在准备第 '+(i+1)+' / '+items.length+' 词：'+w.en;
   const pcm=await pcmFor(w,id);if(id!==run)return;if(!pcm.length)throw Error('空音频');
   marks.push({start:total/SR,word:{en:w.en,zh:w.zh}});const gap=Math.round(SR*1.25),endGap=Math.round(SR*2.2);parts.push(pcm,gap,pcm,endGap);total+=pcm.length*2+gap+endGap;progress.value=i+1;
   if(total>SR*60*25)throw Error('本段太长，请减少词数');
  }
  if(id!==run)return;const blob=buildWav(parts,total);url=URL.createObjectURL(blob);segments=marks;audio.src=url;audio.playbackRate=Number(speed.value);audio.loop=$('v88Loop').checked;const dl=$('v88Download');dl.href=url;dl.download='yyki-单词随身听-'+today+'.wav';area.hidden=false;showWord();status.textContent='已生成 '+items.length+' 词 · '+Math.ceil(total/SR/60)+' 分钟以内。';tryPlay();
 }catch(e){if(id===run)status.textContent='生成失败：'+e.message+'。可减少词数或重试。'}
 finally{if(localCtx)try{await localCtx.close()}catch(e){}if(ctx===localCtx)ctx=null;if(id===run){building=false;progress.hidden=true;$('v88Cancel').hidden=true;if(worker){worker.terminate();worker=null}pending=null;refreshSummary()}}
}
$('v88Generate').onclick=generate;
document.addEventListener('click',e=>{if(e.target.closest?.('#pronounce,#v84Right-play,#v7Example,#v8Details button,#lPlay,#v8ListenPlay,#v8ListenSlow,#v8ListenNormal,#v7Replay,#v7Slow,#v7TestSound,#v7Spell,#sRecord')){if(building)cancel('已暂停随身听生成，以便使用其他音频。');if(!audio.paused)audio.pause()}});
window.addEventListener('pagehide',e=>{if(building)cancel();if(!e.persisted&&url)URL.revokeObjectURL(url)});
refreshSources();
window.yykiV88={monoPCM,buildWav,getPool,selection};
})();


/* V8.9: import personal wordbook files without publishing user materials. */
(function(){
const teacher=$('v87Teacher'),api=window.yykiV87;if(!teacher||!api||$('v89ImportFile'))return;
const wrap=document.createElement('div');wrap.style.cssText='margin:10px 0;padding:10px 0;border-top:1px solid var(--line)';
wrap.innerHTML='<label class="field">导入单词书文件（JSON）<input id="v89ImportFile" type="file" accept=".json,application/json"></label><button type="button" class="primary" id="v89ImportBooks">导入文件</button><p id="v89ImportStatus" class="status" role="status" aria-live="polite"></p>';
const target=$('v88TeacherImport');if(target)target.before(wrap);else teacher.append(wrap);
const input=$('v89ImportFile'),button=$('v89ImportBooks'),msg=$('v89ImportStatus');
function checked(payload){
 if(!payload||payload.format!=='yyki-wordbooks-v1'||!Array.isArray(payload.books)||!payload.books.length||payload.books.length>40)throw Error('不是有效的 yyki 单词书文件');
 let total=0;const ids=new Set(),itemIds=new Set();
 return payload.books.map(b=>{
  if(!b||typeof b.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(b.id)||ids.has(b.id)||typeof b.title!=='string'||!b.title.trim()||b.title.length>100||!Array.isArray(b.items)||!b.items.length)throw Error('词书格式有误');
  ids.add(b.id);total+=b.items.length;if(total>15000)throw Error('一次导入最多15000个词条');
  const items=b.items.map(w=>{
   if(!w||typeof w.id!=='string'||!/^[a-zA-Z0-9_-]{1,120}$/.test(w.id)||itemIds.has(w.id)||typeof w.en!=='string'||!w.en.trim()||w.en.length>100||typeof w.zh!=='string'||!w.zh.trim()||w.zh.length>300)throw Error('存在无效或重复词条编号');
   itemIds.add(w.id);
   return {id:w.id,en:w.en.trim(),zh:w.zh.trim(),ex:typeof w.ex==='string'?w.ex.slice(0,600):'',pos:typeof w.pos==='string'?w.pos.slice(0,40):'',priority:['A','B','C'].includes(w.priority)?w.priority:'',groups:['自定义单词书']};
  });
  return {id:b.id,title:b.title.trim(),items};
 });
}
function mergeBooks(books,lists){
 let added=0,existing=0;
 for(const b of books){
  let l=lists.find(x=>x.id===b.id);
  if(!l){l={id:b.id,title:b.title,items:[],missed:{},round:null};lists.push(l)}
  const known=new Set(l.items.map(w=>w.id));
  for(const w of b.items){if(known.has(w.id)){existing++;continue}l.items.push(w);known.add(w.id);added++}
 }
 return {added,existing};
}
button.onclick=async()=>{
 const file=input.files?.[0];if(!file){msg.textContent='请先选择下载好的单词书 JSON 文件。';return}
 if(file.size>12*1024*1024){msg.textContent='文件过大，请分批导入。';return}
 button.disabled=true;
 try{
  const books=checked(JSON.parse(await file.text()));const lists=api.getLists();const result=mergeBooks(books,lists);
  db.teacherV87.selected=books[0].id;save();renderWord();
  const select=$('v87List');select.value=books[0].id;select.onchange();
  msg.textContent='导入完成：'+books.length+' 份词书，新增 '+result.added+' 条，已存在 '+result.existing+' 条。原学习进度保留。请选择词书后点击“只背这份”或“检查全部”。';
  input.value='';
 }catch(e){msg.textContent='导入未完成：'+e.message}
 finally{button.disabled=false}
};
const oldRender=renderWord;renderWord=function(){oldRender();if($('deckSelect').value==='teacher-v87'&&current&&(current.pos||current.priority)){$('wordType').textContent=[api.selected()?.title,current.pos,current.priority?current.priority+'级':''].filter(Boolean).join(' · ')}};
renderWord();
window.yykiV89={checked,mergeBooks};
})();
