const $=id=>document.getElementById(id),app=$('app'),lang=$('lang'),pick=n=>Math.floor(roundRandom()*n),C=['#bdff53','#ff86be','#a89aff','#ffcd51','#55defd'],ink='#12152b',F=FluxCore;
const tr=(a,b)=>ar?a:b;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),dialog=$('pauseView');
const STORAGE='flux-amir-v3';
function load(){try{const d=JSON.parse(localStorage.getItem(STORAGE)||'{}');return {version:3,records:d.records||{},rounds:d.rounds||{},runBest:d.runBest||{},runCount:d.runCount||0,gameHistory:Array.isArray(d.gameHistory)?d.gameHistory:[],history:Array.isArray(d.history)?d.history:[],language:d.language==='ar'?'ar':'en',letters:d.letters==='ar'?'ar':'en'}}catch{return {version:3,records:{},rounds:{},runBest:{},runCount:0,gameHistory:[],history:[],language:'en',letters:'en'}}}
let roundRandom=Math.random,runKind='practice';
let progress=load(),ar=progress.language==='ar',letterLocale=progress.letters,run=null;
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(progress));return true}catch{return false}}
let g=-1,live=false,paused=false,score=0,life=3,start,last,t=0,duration=60,mode='',seq=[],index=0,until=0,tiles=[],answer,axis,point,ctx,items=[],y,v,d,next,word,hits,words,press,fx,raf,scene,feedback='',flashEnd=0,pauseAt,lockedUntil=0,roundSolved=false,outcome='';
const names=()=>tr(['تيار','طيف','انعكاس','قافز النجوم','مطر الحروف'],['Circuit','Spectrum','Reflection','Star Hopper','Letter Rain']);
const tags=()=>tr(['منطق سريع','ذاكرة بصرية','رد فعل','تحكم وتوقيت','سرعة كتابة'],['Quick logic','Visual memory','Reflexes','Timing & control','Typing speed']);
const rules=()=>tr([
'دوّر القطع لتوصيل الطاقة من اليسار إلى اليمين وإضاءة الصفوف الثلاثة.',
'راقب ترتيب الرموز المضيئة، ثم اضغطها بالترتيب عندما يحين دورك.',
'اختر انعكاس النقطة على الجانب الآخر من خط المرآة. قد يتغير اتجاه الخط.',
'المس ساحة اللعب أو اضغط مسافة لقلب الجاذبية. اجمع النجوم وتجنب الأشواك الحمراء.',
'اضغط الحرف المميز قبل خط النهاية. أكمل الكلمات بدقة؛ ثلاث أخطاء أو سقوط حرف ينهي الجولة.'
],[
'Rotate the tiles to carry power from left to right and light all three rows.',
'Watch the lit symbols, then repeat them in order when it is your turn.',
'Tap the dot’s reflection across the mirror line. The mirror can change direction.',
'Tap the arena or press Space to flip gravity. Collect stars and avoid red spikes.',
'Hit the highlighted letter before the deadline line. Finish words accurately; three mistakes or a dropped letter ends the round.'
]);
const label=m=>m==='keys'?tr('لوحة المفاتيح','Keyboard'):tr('مفاتيح الشاشة','On-screen');
const recKey=(i,m='',locale=letterLocale)=>i===4?i+':'+m+':'+locale:String(i);
function best(i,m='',locale=letterLocale){const k=recKey(i,m,locale);if(progress.records[k]!==undefined)return progress.records[k];try{return i!==4||locale==='en'?+localStorage.getItem('flux2'+i+m)||0:0}catch{return 0}}
function bestAny(i){return i===4?Math.max(...['ar','en'].flatMap(l=>['keys','tap'].map(m=>best(i,m,l)))):best(i)}
function setLocale(){document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.lang=ar?'ar':'en';lang.textContent=ar?'English':'العربية';lang.setAttribute('aria-label',lang.textContent);lang.lang=ar?'en':'ar';$('note').textContent=tr('مشروع مشارك مستقل','Independent participating project');$('privacy').textContent=tr('البطاقات والنتائج محفوظة في هذا المتصفح فقط','Cards and scores are stored in this browser only')}
function stop(){Cards.clearOffer();live=false;paused=false;cancelAnimationFrame(raf);if(dialog.open)dialog.close();document.body.className=''}
function home(){stop();run=null;g=-1;lang.hidden=false;setLocale();app.innerHTML=
'<div class="hero"><div class="hero-content"><div class="eyebrow">AMIR ARCADE</div><h1>FLUX <i>FIVE</i></h1><p>'+tr('خمسة تحديات. اختبر مهاراتك في جولة سريعة أو سباق متكامل.','Five challenges. Test your skills in a quick game or one arcade run.')+'</p></div><div class="hero-action"><button class="hot challenge" id="raid">'+tr('تحدي الفعالية','Event Challenge')+'</button><small>'+tr('5 جولات × 20 ثانية • نتيجة إجمالية من 500','5 rounds × 20 seconds • total / 500')+'</small><small>'+tr('أفضل تحدٍ','Best challenge')+' · '+Math.max(0,...Object.values(progress.runBest))+'/500</small><button class="scoreboard-link" data-action="daily">'+tr('تحدي اليوم الموحّد','Daily seeded challenge')+'</button><button class="scoreboard-link" data-action="leaderboard">'+tr('بطاقات النتائج المحلية','Local score cards')+'</button></div></div><section class="cards">'+names().map((n,i)=>'<button class="card" style="--c:'+C[i]+'" data-game="'+i+'"><div class="art">'+art(i)+'</div><b>'+n+'</b><small class="tag">'+tags()[i]+'</small><small>'+tr('أفضل نتيجة','Best')+' · '+bestAny(i)+'</small><span class="play">'+tr('العب','Play')+'</span></button>').join('')+'</section>'}
lang.onclick=()=>{ar=!ar;progress.language=ar?'ar':'en';save();home()};
function shell(body){app.innerHTML='<article class="s'+g+'" style="--c:'+C[g]+'"><div class="row"><h2>'+names()[g]+'</h2><button data-action="home">'+tr('الألعاب','Games')+'</button></div><p class="instructions">'+rules()[g]+'</p>'+body+'</article>'}
function localeChooser(){return '<div class="locale-choice"><span>'+tr('لغة الكلمات','Word language')+'</span><button data-letter="en" aria-pressed="'+(letterLocale==='en')+'">English</button><button data-letter="ar" aria-pressed="'+(letterLocale==='ar')+'">العربية</button></div>'}
function intro(i){stop();g=i;run=null;lang.hidden=true;shell('<div class="pod intro">'+art(i)+'<h3>'+tags()[i]+'</h3><p>'+tr('جولة مدتها 60 ثانية','60-second round')+'</p>'+(g===4?localeChooser():'')+starts()+'</div>')}
function starts(){return (g===4?['keys','tap']:['']).map(m=>'<button class="hot" data-mode="'+m+'">'+(m?label(m):tr('ابدأ الجولة','Start round'))+'</button> ').join('')}
function runSetup(kind='practice'){stop();g=-1;run=null;runKind=kind;lang.hidden=true;app.innerHTML='<article class="run-setup" style="--c:'+C[0]+'"><div class="row"><h2>'+(runKind==='daily'?tr('تحدي اليوم الموحّد','Daily seeded challenge'):tr('تحدي الفعالية','Event Challenge'))+'</h2><button data-action="home">'+tr('الألعاب','Games')+'</button></div><p>'+tr('خمس مهارات في تجربة واحدة مصممة لزوار جناح الفعالية. كل لعبة لمدة 20 ثانية؛ كل مرحلة تمنح حتى 100 نقطة.','Five skills in one booth-ready experience. Each mini-game takes 20 seconds and earns up to 100 points.')+'</p>'+(runKind==='daily'?'<p class="seed-notice"><bdi>'+F.utcDay()+' UTC</bdi> · '+tr('نفس تسلسل الألغاز لمستخدمي نفس اللغة والإدخال اليوم. النتائج محلية.','Same puzzle sequence today for the same input and word language. Scores are local.')+'</p>':'')+'<div class="mini-line">'+names().map((n,i)=>'<div style="--c:'+C[i]+'">'+art(i)+'<b>'+n+'</b><small>20s</small></div>').join('')+'</div>'+localeChooser()+'<p>'+tr('اختر طريقة الإدخال لمطر الحروف','Choose Letter Rain input')+'</p><div class="actions"><button class="hot" data-run="tap">'+label('tap')+'</button><button class="hot" data-run="keys">'+label('keys')+'</button></div></article>'}
function startRun(input,options={}){const kind=options.kind||runKind;run={stage:options.stage||0,results:options.results||[],input,locale:options.locale||letterLocale,kind,seed:options.seed||(kind==='daily'?F.dailySeed(new Date(),input,letterLocale):null)};letterLocale=run.locale;if(run.stage===5)runSummary();else showStage()}
function runBanner(){return '<div class="run-banner" aria-label="'+tr('تقدم التحدي','Challenge progress')+'">'+names().map((n,i)=>'<span class="'+(i<run.stage?'done':i===run.stage?'current':'')+'" style="--step:'+C[i]+'" title="'+n+'">'+(i<run.stage?'✓':i+1)+'</span>').join('')+'<b>'+tr('المجموع','Total')+' '+run.results.reduce((s,r)=>s+r.points,0)+'/500</b></div>'}
function showStage(){stop();g=run.stage;lang.hidden=true;shell(runBanner()+'<div class="pod intro">'+art(g)+'<h3>'+tr('المرحلة','Stage')+' '+(g+1)+'/5 • 20s</h3><p>'+tags()[g]+'</p><button class="hot" data-mode="'+(g===4?run.input:'')+'">'+tr('ابدأ','Start')+'</button></div>')}
function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function runSummary(){stop();let total=run.results.reduce((a,r)=>a+r.points,0),key=run.input+':'+run.locale;progress=load();let b=Math.max(total,progress.runBest[key]||0);progress.runBest[key]=b;progress.runCount++;progress.history.unshift({id:progress.runCount,day:dayKey(),total,input:run.input,locale:run.locale,kind:run.kind,seed:run.seed,points:run.results.map(r=>r.points)});save();g=-1;const profile=F.profile(run.results.map(r=>r.points));app.innerHTML='<article class="run-summary" style="--c:'+C[0]+'"><div class="row"><h2>'+tr('بصمة مهاراتك','Your skillprint')+'</h2><button data-action="home">'+tr('الألعاب','Games')+'</button></div><div class="score-total"><small>'+tr('نتيجة التحدي','Challenge score')+'</small><strong>'+total+'<span>/500</span></strong><small>'+tr('أفضل نتيجة بنفس الإدخال واللغة','Best with same input / language')+' · '+b+'</small></div><div class="skillprint"><canvas id="skillCard" width="1000" height="1000" aria-label="'+tr('مخطط مهاراتك الخمس','Your five-skill chart')+'"></canvas><div><b>'+tr('مهارتك الأعلى','Strongest skill')+'</b><h3>'+tags()[profile.strongest]+'</h3><b>'+tr('فرصة التحسين','Next skill to practice')+'</b><h3>'+tags()[profile.practice]+'</h3><button data-action="download-card">'+tr('حفظ بطاقة PNG','Save PNG card')+'</button></div></div><div class="scorelist">'+run.results.map((r,i)=>'<div class="scoreline" style="--step:'+C[i]+'"><span>'+names()[i]+'</span><div class="meter"><i style="width:'+r.points+'%"></i></div><b>'+r.points+'/100</b></div>').join('')+'</div>'+'<button class="hot" data-action="runSetup">'+tr('تحدٍّ جديد','New challenge')+'</button></article>';drawSkillCard($('skillCard'),profile,run);Cards.offer('challenge',total)}
function drawSkillCard(canvas,p,r){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;let bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#101632');bg.addColorStop(1,'#1b2a37');c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#bdff53';c.font='bold 35px Arial';c.fillText('AMIR  •  FLUX FIVE',500,78);c.fillStyle='#fff';c.font='bold 84px Arial';c.fillText(p.total+'/500',500,178);c.font='26px Arial';c.fillStyle='#aabbcf';c.fillText(tr('بصمة مهاراتك الخمس','YOUR FIVE-SKILL PRINT'),500,216);
 const center=[500,570],R=208,pt=(i,v)=>[center[0]+Math.sin(i*Math.PI*2/5)*R*v,center[1]-Math.cos(i*Math.PI*2/5)*R*v],poly=(vs)=>{c.beginPath();vs.forEach((v,i)=>{const q=pt(i,v);i?c.lineTo(...q):c.moveTo(...q)});c.closePath()};for(let j=1;j<=5;j++){poly(Array(5).fill(j/5));c.strokeStyle='#495570';c.lineWidth=2;c.stroke()}poly(p.values.map(n=>n/100));c.fillStyle='#bdff534a';c.fill();c.strokeStyle='#bdff53';c.lineWidth=5;c.stroke();p.values.forEach((v,i)=>{c.beginPath();c.arc(...pt(i,v/100),10,0,7);c.fillStyle=C[i];c.fill();let q=pt(i,1.34);c.fillStyle=C[i];c.font='bold 25px Arial';c.fillText(names()[i],q[0],q[1]);c.fillStyle='#fff';c.font='24px Arial';c.fillText(v+'/100',q[0],q[1]+31)});c.fillStyle='#aabbcf';c.font='24px Arial';c.fillText((r.kind==='daily'?'DAILY · ':'PRACTICE · ')+(r.locale==='ar'?'AR':'EN')+' · '+r.input.toUpperCase(),500,900);c.fillText(tr('مشروع مشارك مستقل','INDEPENDENT PARTICIPATING PROJECT'),500,947)}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='raid'){runSetup();return}
 if(b.dataset.game!==undefined){intro(+b.dataset.game);return}if(b.dataset.mode!==undefined){unlockSound();begin(b.dataset.mode);return}
 if(b.dataset.letter){letterLocale=b.dataset.letter;progress.letters=letterLocale;save();if(g===-1)runSetup(runKind);else intro(g);return}
 if(b.dataset.run){startRun(b.dataset.run);return}if(b.dataset.action==='home'){home();return}if(b.dataset.action==='runSetup'){runSetup();return}if(b.dataset.action==='daily'){runSetup('daily');return}if(b.dataset.action==='download-card'){const a=document.createElement('a');a.href=$('skillCard').toDataURL('image/png');a.download='AMIR-Skillprint.png';a.click();return}if(b.dataset.action==='leaderboard'){Cards.show();return}if(b.dataset.action==='sound'){toggleSound(b);return}if(b.dataset.action==='pause'){pause();return}if(b.dataset.action==='flip'){flip();return}if(b.dataset.tile!==undefined){move(+b.dataset.tile);return}if(b.dataset.key){typeLetter(b.dataset.key);return}
 if(b.dataset.action==='next'){if(!run)return;if(run.stage===4)runSummary();else{run.stage++;showStage();}}
});
function pause(){if(!live||paused)return;paused=true;pauseAt=performance.now();cancelAnimationFrame(raf);dialog.style.setProperty('--c',C[g]);$('pausedTitle').textContent=tr('الجولة متوقفة','Paused');$('resume').textContent=tr('استئناف','Resume');$('leave').textContent=tr('الألعاب','Games');dialog.showModal()}
function resumeGame(){if(!paused)return;dialog.close();paused=false;const now=performance.now();start+=now-pauseAt;last=now;raf=requestAnimationFrame(frame)}
dialog.oncancel=e=>{e.preventDefault();resumeGame()};$('resume').onclick=resumeGame;$('leave').onclick=home;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let soundContext=null,soundEnabled=false;
try{soundEnabled=localStorage.getItem('flux-sound')==='on'}catch{}
function soundLabel(){return tr('الصوت','Sound')}
function unlockSound(){
 if(!soundEnabled||!globalThis.AudioContext)return;
 try{
  soundContext??=new AudioContext();
  if(soundContext.state==='suspended')soundContext.resume().catch(()=>{});
 }catch{}
}
function toggleSound(button){
 soundEnabled=!soundEnabled;button.setAttribute('aria-pressed',String(soundEnabled));
 try{localStorage.setItem('flux-sound',soundEnabled?'on':'off')}catch{}
 unlockSound();if(soundEnabled)playFeedback(true);
}
function playFeedback(ok){
 if(!soundEnabled||soundContext?.state!=='running')return;
 const at=soundContext.currentTime,osc=soundContext.createOscillator(),volume=soundContext.createGain();
 osc.type=ok?'sine':'triangle';osc.frequency.setValueAtTime(ok?400+g*70:170,at);
 osc.frequency.exponentialRampToValueAtTime(ok?590+g*90:95,at+.105);
 volume.gain.setValueAtTime(.001,at);volume.gain.linearRampToValueAtTime(.075,at+.018);
 volume.gain.exponentialRampToValueAtTime(.001,at+.14);
 osc.connect(volume);volume.connect(soundContext.destination);osc.start(at);osc.stop(at+.15);
}
function pulse(ok=true){
 playFeedback(ok);
 const field=$('board')||$('field');
 feedback=ok?'✓':'×';flashEnd=t+.42;
 if(!field)return;
 // The puzzle cells already show feedback. Avoid animating the whole board.
 if(g===1||g===2)return;
 field.classList.remove('flash','fail');void field.offsetWidth;
 field.classList.add(ok?'flash':'fail');
 field.onanimationend=()=>field.classList.remove('flash','fail');
}
function updateText(id,text){
 const element=$(id);
 if(element.textContent!==text)element.textContent=text;
}
function setMessage(msg){updateText('msg',msg)}
function renderHUD(seconds,suffix=''){
 const remaining=Math.max(0,seconds-t);
 updateText('timer','◷ '+Math.ceil(remaining)+'s');
 updateText('points','★ '+score+suffix);
 updateText('lives',g===0?'':'♥'.repeat(life));
 const hud=$('hud'),bar=Math.floor(remaining/seconds*100)+'%';
 if(hud.style.getPropertyValue('--time')!==bar)hud.style.setProperty('--time',bar);
}
function begin(m){if(g<0||g>4)return;stop();document.body.className='running';mode=m;roundRandom=run?.seed?F.seededRandom(run.seed+':'+g):Math.random;duration=run?20:60;score=hits=words=press=t=0;life=3;live=true;paused=false;items=[];fx=[];next=0;y=256;v=0;d=1;seq=[];word='';flashEnd=lockedUntil=0;roundSolved=false;outcome='';
 shell((run?runBanner():'')+'<div class="stats" id="hud"><span id="timer"></span><b id="points"></b><i id="lives"></i><button data-action="pause">'+tr('إيقاف','Pause')+'</button><button data-action="sound" aria-pressed="'+soundEnabled+'">'+soundLabel()+'</button></div><div id="msg" role="status" aria-live="polite"></div>'+(g<3?'<div class="board" id="board" aria-label="'+names()[g]+'"></div>':'<canvas width="1040" height="600" id="field" aria-label="'+names()[g]+'"></canvas><div id="controls"></div>'));
 if(g<3)round();else{ctx=$('field').getContext('2d');ctx.scale(2,2);background();if(g===3){$('field').addEventListener('pointerdown',e=>{e.preventDefault();flip()});$('controls').innerHTML='<button class="hot flip-button" data-action="flip">'+tr('اقلب الجاذبية','Flip gravity')+'</button>';setMessage(tr('اتجه نحو النجوم','Aim for the stars'))}
 else{newWord();$('controls').className='keys';const rows=letterLocale==='ar'?['ضصثقفغعه','خحجدشسيب','لاتنمكطذ','ئءؤرىةوزظ']:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];$('controls').innerHTML=(m==='keys'?'<p class="key-hint">'+tr('استخدم لوحة المفاتيح الحقيقية','Use your physical keyboard')+'</p>':rows.map(r=>'<div class="key-row">'+[...r].map(k=>'<button data-key="'+k+'" aria-label="'+k+'">'+k+'</button>').join('')+'</div>').join(''));if(m==='tap')$('controls').querySelectorAll('button').forEach(b=>b.tabIndex=0)}}
 start=last=performance.now();
 frame(start)
}
function renderCircuit(){let b=$('board'),flags=F.rows(tiles);b.innerHTML='';b.className='board circuit';for(let r=0;r<3;r++){let row=document.createElement('div');row.className='circuit-row'+(flags[r]?' powered':'');let source=document.createElement('span');source.className='terminal source';source.textContent='ϟ';source.setAttribute('aria-hidden','true');row.append(source);
 let conducting=true;for(let col=0;col<3;col++){let j=r*3+col,a=document.createElement('button');a.className='circuit-tile'+(tiles[j]?' horizontal':' vertical');conducting=conducting&&!!tiles[j];if(conducting)a.classList.add('lit');a.dataset.tile=j;a.setAttribute('aria-label',tr('قطعة','Tile')+' '+(j+1)+' · '+(tiles[j]?tr('أفقي','Horizontal'):tr('رأسي','Vertical')));a.innerHTML='<span class="wire"><i></i></span>';row.append(a)}
 let sink=document.createElement('span');sink.className='terminal sink';sink.textContent=flags[r]?'✓':'○';sink.setAttribute('aria-hidden','true');row.append(sink);b.append(row)}setMessage(tr('صفوف متصلة','Connected rows')+' '+flags.filter(Boolean).length+'/3')}
function renderReflection(){
 const board=$('board');
 if(!board.classList.contains('mirror')){
  board.className='board mirror';
  board.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
  for(let j=0;j<16;j++){
   const button=document.createElement('button'), dot=document.createElement('span');
   button.dataset.tile=j;button.setAttribute('aria-label',tr('خانة','Cell')+' '+(j+1));
   dot.className='grid-dot';button.append(dot);board.append(button);
  }
 }
 board.classList.toggle('mirror-v',axis==='v');
 board.classList.toggle('mirror-h',axis==='h');
 for(const tile of board.querySelectorAll('.matched,.wrong'))tile.classList.remove('matched','wrong');
 if(board.origin!==point){
  if(board.origin!==undefined){
   const previous=board.children[board.origin];
   previous.classList.remove('origin');previous.firstChild.className='grid-dot';
   previous.setAttribute('aria-label',tr('خانة','Cell')+' '+(board.origin+1));
  }
  const tile=board.children[point];
  tile.classList.add('origin');tile.firstChild.className='source-dot';
  tile.setAttribute('aria-label',tr('خانة','Cell')+' '+(point+1)+' · '+tr('النقطة الأصلية','Source dot'));
  board.origin=point;
 }
 setMessage(axis==='v'?tr('مرآة رأسية','Vertical mirror'):tr('مرآة أفقية','Horizontal mirror'));
}
function showSpectrumCue(next){
 const board=$('board'),cue=next??null;
 if(board.spectrumCue===cue)return;
 board.children[board.spectrumCue]?.classList.remove('hot');
 board.children[cue]?.classList.add('hot');
 board.spectrumCue=cue;
}
function round(){let b=$('board');roundSolved=false;lockedUntil=0;
 if(g===0){tiles=F.circuit(roundRandom);renderCircuit();return}
 if(g===1){b.spectrumCue=null;b.spectrumProgress=-1;if(seq.length===0)seq=[pick(4),pick(4)];else seq.push(pick(4));if(seq.length>9)seq=[pick(4),pick(4)];index=0;until=t+.6+seq.length*.95;b.className='board spectrum';b.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';b.innerHTML='';for(let j=0;j<4;j++){let a=document.createElement('button');a.dataset.tile=j;a.textContent='◆●▲■'[j];a.style.setProperty('--c',C[j]);a.style.setProperty('--wash',C[j]+'40');a.setAttribute('aria-label',[tr('ماسة','Diamond'),tr('دائرة','Circle'),tr('مثلث','Triangle'),tr('مربع','Square')][j]);b.append(a)}return}
 if(g===2){axis=score>=3&&pick(2)?'h':'v';point=pick(16);answer=F.reflect(point,4,axis);renderReflection()}
}
function move(j){if(!live||paused||roundSolved||t<lockedUntil)return;
 if(g===0){const focused=document.activeElement?.dataset.tile===String(j);tiles[j]^=1;renderCircuit();if(focused)$('board').querySelector('[data-tile="'+j+'"]')?.focus({preventScroll:true});if(!tiles.every(Boolean))return;score++;pulse();roundSolved=true;lockedUntil=t+.32;setMessage(tr('اكتمل التيار!','Power restored!'));return}
 if(g===1){if(t<until)return;if(j!==seq[index]){seq=[];miss(tr('ترتيب غير صحيح','Wrong sequence'));if(live){roundSolved=true;lockedUntil=t+.5}return}pulse();index++;if(index<seq.length){$('board').children[j].classList.add('picked');return}score++;roundSolved=true;lockedUntil=t+.4;setMessage(tr('رائع!','Perfect!'));return}
 if(g===2){if(j!==answer){$('board').children[j].classList.add('wrong');miss(tr('انعكاس غير صحيح','Wrong reflection'));lockedUntil=t+.35;return}$('board').children[j].classList.add('matched');score++;pulse();roundSolved=true;lockedUntil=t+.35;setMessage(tr('انعكاس صحيح!','Correct reflection!'))}
}
function miss(reason){pulse(false);if(--life<=0)finish(reason)}
function flip(){if(live&&!paused&&g===3){d*=-1;v=d*290;setMessage(d<0?tr('جاذبية لأعلى','Gravity up'):tr('جاذبية لأسفل','Gravity down'))}}
function newWord(){word=F.chooseWord(letterLocale,word,roundRandom);hits=0;next=t;updateLetterHUD()}
function updateLetterHUD(){const msg=$('msg');if(!msg)return;msg.dir=letterLocale==='ar'?'rtl':'ltr';const html='<span class="word-done">'+word.slice(0,hits)+'</span><strong>'+word.slice(hits,hits+1)+'</strong><span>'+word.slice(hits+1)+'</span>';if(msg.innerHTML!==html)msg.innerHTML=html;if(mode==='tap')for(const b of $('controls')?.querySelectorAll('button')||[])b.classList.toggle('target-key',items[0]?.k===b.dataset.key)}
function typeLetter(k){if(!live||paused||g!==4||!items.length)return;press++;if(letterLocale==='en')k=k.toUpperCase();if(k!==items[0].k){miss(tr('ثلاثة أخطاء','Three mistakes'));return}pulse();let a=items.shift();fx.push({...a,born:t});score++;hits++;if(hits===[...word].length){words++;newWord()}else updateLetterHUD()}
document.addEventListener('keydown',e=>{if(paused)return;if(e.key==='Escape'&&live){e.preventDefault();pause();return}if(!live||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(g===3&&e.code==='Space'){e.preventDefault();flip()}if(g===4&&mode==='keys'&&e.key.length===1&&(/[a-z]/i.test(e.key)||/[\u0600-\u06ff]/.test(e.key))){e.preventDefault();typeLetter(e.key)}});
function draw(s,x,y,c,size=30){ctx.fillStyle=c;ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.fillText(s,x,y)}
function box(x,y,w,h,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function background(){scene=document.createElement('canvas');scene.width=1040;scene.height=600;let c=scene.getContext('2d');c.scale(2,2);let grad=c.createLinearGradient(0,0,0,300);grad.addColorStop(0,g===3?'#17103d':'#0b1934');grad.addColorStop(.65,g===3?'#49346b':'#144966');grad.addColorStop(1,'#101429');c.fillStyle=grad;c.fillRect(0,0,520,300);
 if(g===3){c.save();c.translate(388,114);c.rotate(-.32);let pg=c.createLinearGradient(0,-57,0,57);pg.addColorStop(0,'#ca9bf2');pg.addColorStop(.52,'#7450ae');pg.addColorStop(1,'#39265c');c.fillStyle=pg;c.beginPath();c.arc(0,0,55,0,7);c.fill();c.strokeStyle='#e0c1ff99';c.lineWidth=4;c.beginPath();c.ellipse(0,0,94,16,0,0,Math.PI);c.stroke();c.restore();for(let k=0;k<3;k++){c.fillStyle=['#473366','#30254e','#18182f'][k];c.beginPath();c.moveTo(0,300);for(let i=0;i<23;i++)c.lineTo(i*24,195+26*k+Math.sin(i*45+k)*24);c.lineTo(520,300);c.fill()}}
 else{for(let k=0;k<2;k++)for(let i=0;i<24;i++){let x=i*23,h=50+(i*47%93)-k*40;c.fillStyle=k?'#0c1a32':'#173653';c.fillRect(x,300-h,22,150);for(let j=0;j<6;j++){c.fillStyle='#6be8f43b';c.fillRect(x+4,306-h+j*13,3+(i*j)%13,3)}}c.strokeStyle='#9ad9ff20';for(let x=0;x<520;x+=38){c.beginPath();c.moveTo(x,0);c.lineTo(x,274);c.stroke()}}
}
function pilot(){ctx.save();ctx.translate(78,y);ctx.scale(1,d);if(!reduced.matches){let flame=ctx.createLinearGradient(-48,0,-10,0);flame.addColorStop(0,'#66f7ff00');flame.addColorStop(1,'#87f5ff');ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(-10,-8);ctx.lineTo(-45-5*Math.sin(t*25),0);ctx.lineTo(-10,8);ctx.fill()}box(-19,-11,12,22,4,'#ff8756');box(-14,-18,31,36,13,'#ffbf36');box(-11,-17,26,24,11,'#fff2ac');box(-6,-11,25,19,9,'#142044');box(3,-6,4,8,2,'#72fbff');box(12,-6,4,8,2,'#72fbff');box(-10,11,9,7,3,'#ff8950');box(4,11,9,7,3,'#ff8950');ctx.restore()}
function token(a){ctx.save();ctx.translate(a.x,a.y);if(a.bad){ctx.scale(1,a.y===42?-1:1);ctx.fillStyle='#ff4164';ctx.beginPath();ctx.moveTo(-17,18);ctx.lineTo(0,-18);ctx.lineTo(17,18);ctx.fill();ctx.fillStyle='#ffb0ba';ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(-17,18);ctx.lineTo(-5,12);ctx.fill();draw('!',2,13,'white',18)}else{if(!reduced.matches)ctx.rotate(.18*Math.sin(t*5));ctx.shadowColor='#ffd336';ctx.shadowBlur=13;ctx.fillStyle='#ffd336';ctx.strokeStyle='#fff2b4';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<10;i++){let r=i%2?9:18;ctx.lineTo(Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;draw('✦',0,6,'white',16)}ctx.restore()}
function keycap(a){let on=a===items[0];ctx.save();if(on){ctx.shadowColor='#7befff';ctx.shadowBlur=15}box(a.x-22,a.y-22,44,44,9,on?'#0e8bb7':'#151834');box(a.x-22,a.y-22,44,39,9,on?'#72edff':'#4a5a89');ctx.shadowBlur=0;box(a.x-16,a.y-19,32,2,1,'#ffffff77');draw(a.k,a.x,a.y+8,on?ink:'white',29);ctx.restore()}
function field(dt){ctx.drawImage(scene,0,0,520,300);for(let j=0;j<45;j++)draw('·',((j*79+520-(reduced.matches?0:t*8))%520+520)%520,j*37%300,'#98a0bf70',18)
 if(g===3){v+=d*1800*dt;y=Math.max(42,Math.min(256,y+v*dt));if(y===42||y===256)v=0;if(t>=next){items.push({x:535,y:pick(2)?42:256,bad:next>0&&pick(4)===0});next=t+Math.max(.66,1.22-t*.009)}
 for(const rail of [16,274]){box(0,rail,520,8,4,'#9674e0');for(let i=0;i<26;i++)box(i*20+3,rail+2,9,2,1,'#e5c6ff99')}pilot();
 for(let a of items){const oldX=a.x;a.x-=dt*(165+t*2);token(a);if(oldX>52&&a.x<104&&Math.abs(a.y-y)<29){a.x=-50;if(a.bad)miss(tr('اصطدام بالأشواك','Spike collision'));else{score++;pulse()}if(!live)return}}items=items.filter(a=>a.x>-25);
 }else{const chars=[...word],i=hits+items.length;if(i<chars.length&&t>=next){let direction=letterLocale==='ar'?-1:1;items.push({k:chars[i],x:260+direction*(i-(chars.length-1)/2)*68,y:25});next=t+Math.max(.18,.6-.007*t);updateLetterHUD()}
 ctx.fillStyle='#ff668c';ctx.fillRect(0,272,520,4);ctx.setLineDash([8,6]);ctx.strokeStyle='#ffb2d2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,280);ctx.lineTo(520,280);ctx.stroke();ctx.setLineDash([]);
 for(let a of items){a.y+=dt*(48+2.6*t);if(a.y+22>=272){finish(tr('وصل حرف إلى خط النهاية','A letter reached the deadline'));return}keycap(a)}
 fx=fx.filter(a=>t-a.born<.31);if(!reduced.matches)for(let a of fx)for(let j=0;j<9;j++)draw('✦',a.x+Math.cos(j*.698)*(t-a.born)*210,a.y+Math.sin(j*.698)*(t-a.born)*210,C[j%5],15);

 }
}
function frame(now){if(!live||paused)return;t=Math.max(0,(now-start)/1000);let dt=Math.max(0,Math.min(1,(now-last)/1000));last=now;if(t>=duration){t=duration;finish('');return}
 renderHUD(duration,flashEnd>t?' '+feedback:'');
 if(g<3&&roundSolved&&t>=lockedUntil)round();
 if(g===1&&!roundSolved){let z=t-(until-seq.length*.95);showSpectrumCue(t<until&&z>=0&&z%.95<.68?seq[Math.floor(z/.95)]:null);setMessage(t<until?tr('راقب الترتيب','Watch the sequence'):tr('دورك','Your turn')+' '+index+'/'+seq.length)}
 if(g>=3)field(dt);if(live)raf=requestAnimationFrame(frame)
}
function finish(reason){if(!live)return;stop();const key=recKey(g,mode),record=run?0:Math.max(score,best(g,mode));if(!run){progress.records[key]=record;progress.rounds[key]=(progress.rounds[key]||0)+1;progress.gameHistory.push({game:g,score,mode,locale:letterLocale,playedAt:Date.now()});save()}const stats=g===4?F.lettersStats(score,press,words,t):null;
 if(run){run.results.push({raw:score,points:F.normalize(g,score),stats});}
 shell((run?runBanner():'')+'<div class="pod result">'+art(g)+'<h2>'+tr('نتيجة الجولة','Round complete')+'</h2><p class="finish-reason">'+(reason||tr('انتهى الوقت','Time up'))+'</p><div class="score-number">'+score+'</div><p>'+(run?tr('نقاط التحدي','Challenge points')+' · '+run.results.at(-1).points+'/100':tr('أفضل نتيجة','Best')+' · '+record)+'</p>'+(stats?'<div class="result-metrics"><div><b>'+stats.cpm+'</b><small>'+tr('حروف صحيحة/دقيقة','Correct letters/min')+'</small></div><div><b>'+stats.accuracy+'%</b><small>'+tr('دقة الكتابة','Accuracy')+'</small></div><div><b>'+stats.words+'</b><small>'+tr('كلمات مكتملة','Completed words')+'</small></div></div><small>'+label(mode)+' · '+(letterLocale==='ar'?'العربية':'English')+'</small>':'')+(run?'<button class="hot" data-action="next">'+(g===4?tr('بطاقة الإنجاز','Scorecard'):tr('التحدي التالي','Next challenge'))+'</button>':'<button class="hot" data-mode="'+mode+'">'+tr('العب مجددًا','Play again')+'</button>')+'</div>')
 if(!run)Cards.offer(String(g),score);
}
home();
