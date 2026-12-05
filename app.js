let BANK=[],queue=[],idx=0,mode="practice",score=0,answered=false,wrongSession=[];
const $=id=>document.getElementById(id);
const fa=n=>new Intl.NumberFormat('fa-IR').format(n);
async function init(){try{const r=await fetch('data/questions.json');BANK=await r.json();renderCategories();refreshStats();}catch(e){$('categories').innerText='بارگذاری سؤال‌ها انجام نشد. اتصال فایل‌ها را بررسی کنید.'}}
function readStats(){try{return JSON.parse(localStorage.getItem('raninoStats')||'{"done":0,"wrong":[],"best":0}')}catch(e){return {done:0,wrong:[],best:0}}}
function saveStats(s){localStorage.setItem('raninoStats',JSON.stringify(s));refreshStats()}
function refreshStats(){let s=readStats();$('done').textContent=fa(s.done);$('best').textContent=fa(s.best)+'٪';$('wrongCount').textContent=fa(s.wrong.length)}
function renderCategories(){let cats=[...new Set(BANK.map(q=>q.category))];$('categories').innerHTML=cats.map(c=>`<button class="category" onclick="startCategory('${c}')">${c}<small>${fa(BANK.filter(q=>q.category===c).length)} پرسش تمرینی</small></button>`).join('')}
function show(id){['home','quiz','result','wrong','about'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
function goHome(){show('home');refreshStats()}
function startCategory(c){mode='practice';queue=BANK.filter(q=>q.category===c);begin()}
function startExam(){mode='exam';queue=[...BANK].sort(()=>Math.random()-.5).slice(0,10);begin()}
function begin(){idx=0;score=0;wrongSession=[];show('quiz');renderQuestion()}
function renderQuestion(){answered=false;let q=queue[idx];$('modeLabel').textContent=mode==='exam'?'آزمون آزمایشی':'تمرین موضوعی';$('counter').textContent=`${fa(idx+1)} از ${fa(queue.length)}`;$('bar').style.width=((idx)/queue.length*100)+'%';$('categoryLabel').textContent=q.category;$('question').textContent=q.question;$('options').innerHTML=q.options.map((o,i)=>`<button class="option" onclick="choose(${i})">${['الف','ب','ج','د'][i]}) ${o}</button>`).join('');$('feedback').classList.add('hidden');$('next').disabled=true;$('next').textContent=idx===queue.length-1?'پایان':'سؤال بعدی'}
function choose(n){if(answered)return;answered=true;let q=queue[idx],ok=n===q.answer;let opts=[...$('options').children];opts.forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('correct');if(i===n&&!ok)b.classList.add('wrong')});if(ok)score++;else wrongSession.push(q.id);let s=readStats();s.done++;if(!ok&&!s.wrong.includes(q.id))s.wrong.push(q.id);saveStats(s);$('feedback').classList.remove('hidden');$('feedback').innerHTML=`<b>${ok?'پاسخ درست':'پاسخ نادرست'}</b><br>پاسخ صحیح: ${q.options[q.answer]}<br><span class="muted">${q.explanation}</span>`;$('next').disabled=false}
function nextQuestion(){if(!answered)return;if(idx<queue.length-1){idx++;renderQuestion()}else finish()}
function finish(){if(mode==='exam'){let pct=Math.round(score/queue.length*100),s=readStats();s.best=Math.max(s.best,pct);saveStats(s);$('resultText').innerHTML=`<p>تعداد پاسخ درست: <b>${fa(score)} از ${fa(queue.length)}</b></p><p>درصد نتیجه: <b>${fa(pct)}٪</b></p><p class="muted">این نتیجه صرفاً برای تمرین است و معیار قبولی رسمی محسوب نمی‌شود.</p>`;show('result')}else{$('resultText').innerHTML=`<p>پاسخ درست: ${fa(score)} از ${fa(queue.length)}</p>`;show('result')}}
function showWrong(){let s=readStats(),items=BANK.filter(q=>s.wrong.includes(q.id));$('wrongList').innerHTML=items.length?items.map(q=>`<div class="feedback"><b>${q.question}</b><p>پاسخ صحیح: ${q.options[q.answer]}</p><small>${q.explanation}</small></div>`).join(''):'<p class="muted">هنوز پاسخ اشتباهی ثبت نشده است.</p>';show('wrong')}
function showAbout(){show('about')}
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
init();