'use strict';
const $=selector=>document.querySelector(selector);
const desktop=$('#desktop'), main=$('#main'), vitals=$('#vitals'), tool=$('#tool'), menu=$('#menu');
const storeKey='humanos:week:1';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let memoryOnly=false;
function restore(){
  try{
    const data=JSON.parse(localStorage.getItem(storeKey));
    if(data && Array.isArray(data.album) && (!data.run || (data.run.values?.length===4 && data.run.history && data.run.turn>=0 && data.run.turn<21)))return data;
  }catch {memoryOnly=true;}
  return {run:null,album:[],attempts:0,lang:'zh',muted:false,record:0,banked:false};
}
const save=restore();
let run=save.run,boot=true,appHidden=false,statsHidden=false,toolName='',detail='',showReport=false,sound=false;
let z=4,frame=0,toastTimer,drag=null,arcade=null,catClicks=0;
const en=()=>save.lang==='en';
function t(pair){
  const [zh,translation]=pair.split('|');
  return en() && translation!==undefined ? translation : zh;
}
const icon=name=>`<canvas class="icon" data-icon="${name}" width="24" height="24" aria-hidden="true"></canvas>`;
function paintIcons(el) {
  for(const canvas of el.querySelectorAll('[data-icon]')) Sprites.icon(canvas,canvas.dataset.icon);
}
function persist(){
  save.run=run;
  try {
    localStorage.setItem(storeKey,JSON.stringify(save));
  }catch {memoryOnly=true;}
}
function toast(pair){
  const el=$('#toast');
  clearTimeout(toastTimer);
  el.textContent=t(pair);el.hidden=false;
  toastTimer=setTimeout(()=>el.hidden=true,2600);
}
const days=()=>t(Story.days[Game.day(run)]);
const date=turn=>t(Story.days[Math.floor(turn/3)])+' '+Story.times[turn%3];
const colors=['#ffb23d','#f57687','#65a6e8','#b48aee'];
const lost=()=>run?.ending && run.values.includes(0);
function mood(){
  if(run.values[0]<22)return 'sleep';
  if(Math.min(...run.values)<20)return 'sad';
  return run.values[1]>65?'happy':'fine';
}
function button(action,label,css='',sprite=''){
  return `<button type="button" class="btn ${css}" data-act="${action}">${sprite?icon(sprite):''}${t(label)}</button>`;
}
const launchers=[
  ['home','pc','我的人生|My Life'],['journal','book','系统日志|Life Log'],
  ['album','album','结局图鉴|Endings'],['bin','bin','回收站|Trash'],['help','help','使用说明|Help']
];
function renderDesktop(){
  document.documentElement.lang=en()?'en':'zh-CN';
  document.title=t('HumanOS · 人类操作系统|HumanOS · A week in your life');
  $('#shortcuts').innerHTML=launchers.map(([action,sprite,label])=>
    `<button class="shortcut" data-act="${action}">${icon(sprite)}<span>${t(label)}</span></button>`).join('');
  paintIcons($('#shortcuts'));
  $('#roofCat').title=t('老板睡着了吗？|Is Boss asleep?');
  $('#roofCat').setAttribute('aria-label',t('天台上的猫|Rooftop cat'));
  const items=launchers.concat([['arcade','cat','摸鱼时间|Fish break'],['audio',sound?'sound':'mute',sound?'关闭音乐|Mute':'打开音乐|Sound on']]);
  if(!boot && run && !run.ending)items.push(['stats','heart','人体监控|Vitals']);
  menu.innerHTML=`<div class="rail">HumanOS 1.0</div>`+items.map(([action,sprite,label])=>
    `<button data-act="${action}">${icon(sprite)}${t(label)}</button>`).join('')+
    `<hr>${run?`<button data-act="restart">${icon('power')}${t('重新开始…|Restart…')}</button>`:''}
    <button data-act="about">${icon('disk')}${t('关于系统|About')}</button>`;
  paintIcons(menu);
}
function clock(){
  if(!boot && run)return Story.times[run.turn%3];
  return new Date().toTimeString().slice(0,5);
}
function appTitle(){
  return boot?'HumanOS':run.ending?t('本周报告|Week report'):t('人生管理器|Life Manager');
}
function taskbar(){
  const soundTitle=sound?t('关闭声音|Mute'):t('开启声音|Enable sound');
  const fullTitle=t('全屏切换|Toggle fullscreen');
  const secondary=toolName ? `<button class="task app extra active" data-act="closeTool">${icon(tool.dataset.sprite)}<span>${tool.querySelector('.title').textContent}</span></button>`:'';
  $('#bar').innerHTML=`<button class="task start" data-act="menu" aria-expanded="${!menu.hidden}">${icon('heart')}${t('开始|Start')}</button>
    <i class="divider"></i>
    <button class="task app ${!appHidden && !toolName?'active':''}" data-act="toggle">${icon('pc')}<span>${appTitle()}</span></button>${secondary}
    <div id="tray">
      <button data-act="audio" title="${soundTitle}" aria-label="${soundTitle}">${icon(sound?'sound':'mute')}</button>
      <button data-act="lang" title="English / 简体中文">${en()?'中':'EN'}</button>
      ${document.fullscreenEnabled?`<button data-act="full" title="${fullTitle}" aria-label="${fullTitle}">${icon('full')}</button>`:''}
      <time id="clock">${clock()}</time>
    </div>`;
  paintIcons($('#bar'));
}
function caption(title,sprite,close,minimize=false){
  return `<div class="caption">${icon(sprite)}<span class="title">${t(title)}</span>
    ${minimize?`<button class="min" data-act="hide" aria-label="${t('最小化|Minimize')}">_</button>`:''}
    <button class="close" data-act="${close}" aria-label="${t('关闭窗口|Close window')}">×</button></div>`;
}
function frameWindow(el,title,sprite,html,close){
  el.dataset.sprite=sprite;
  el.innerHTML=caption(title,sprite,close,el===main)+`<div class="pane">${html}</div>`;
  paintIcons(el);
  el.setAttribute('aria-label',t(title));
}
function bring(el){el.style.zIndex=++z;}
function place(el,x,y){
  const margin=5;
  el.style.left=Math.round(Math.max(margin,Math.min(x,desktop.clientWidth-el.offsetWidth-margin)))+'px';
  el.style.top=Math.round(Math.max(margin,Math.min(y,desktop.clientHeight-el.offsetHeight-margin)))+'px';
}
function layout(reset=false) {
  const w=desktop.clientWidth,h=desktop.clientHeight;
  const side=!boot && run && !run.ending && w>930 && !statsHidden;
  vitals.hidden=!side || appHidden;
  main.classList.toggle('noSide',statsHidden);
  main.hidden=appHidden;
  const leftPad=w>930?(w>1060?106:84):(w>740?78:0);
  const combined=main.offsetWidth+(side ? vitals.offsetWidth+18 : 0);
  let x=Math.max(leftPad,Math.round((w-combined)/2+(side?leftPad*.36:0)));
  let y=Math.round((h-main.offsetHeight)/2);
  if(w<=700 && y<80 && h-main.offsetHeight>82)y=78;
  $('#shortcuts').classList.toggle('compact',w<=700 && !appHidden && y<70);
  if(reset)for(const el of [main,vitals,tool])delete el.dataset.moved;
  for(const [el,xx,yy] of [[main,x,y],[vitals,x+main.offsetWidth+18,y+10],[tool,(w-tool.offsetWidth)/2,(h-tool.offsetHeight)/2]]){
    if(!el.hidden)place(el,el.dataset.moved?el.offsetLeft:xx,el.dataset.moved?el.offsetTop:yy);
  }
}
function renderSky(){
  const pos=Art.skyline($('#sky'),!boot && run && run.turn%3===2);
  const cat=$('#roofCat');
  cat.style.left=pos.x*100+'%';cat.style.top=pos.y*100+'%';
  const random=Art.rng(342);
  $('#twinkle').innerHTML=Array.from({length:20},()=>`<i style="top:${random(29)}%;left:${random(100)}%;animation-delay:-${random(30)/10}s"></i>`).join('');
}
function bootWindow(){
  const pending=run&&!run.ending;
  main.className='window boot';
  const bootLines=[
    ['大脑连接|Brain link','正常|Online',''],
    ['情绪模块|Emotional stability','不稳定|Unstable','warning'],
    ['自律驱动|Self-control driver','未找到|Not found','danger'],
    pending?['发现存档|Saved session',date(run.turn),'']:['人生目标|Life goals','等待配置|Pending','']
  ];
  const html=`<div class="inset splash"><canvas id="splash" width="264" height="78" aria-label="HumanOS"></canvas>
    <div class="cn">${t('人类操作系统|LIFE SIMULATOR')}</div></div>
    <div class="terminal">${bootLines.map(([key,value,type],i)=>`<p><span>${t(key)}</span><i></i><b class="${type}">${t(value)}${i===3?'<em></em>':''}</b></p>`).join('')}</div>
    <div class="row">${button('start',(pending?'继续人生|Resume':'启动人生|Start life').split('|').map(v=>v+' <kbd>F1</kbd>').join('|'),'primary')}
    ${button('arcade','逃避现实 <kbd>F2</kbd>|Escape reality <kbd>F2</kbd>')}</div>`;
  frameWindow(main,'开机自检.exe|SelfTest.exe','pc',html,'hide');
}
function bars(){
  return run.values.map((value,i)=>`<div class="stat ${value<18?'low':''}"><label>${t(Story.names[i])} <b>${value}</b></label>
    <div class="track"><i style="width:${value}%;background:${colors[i]}"></i></div></div>`).join('');
}
function showVitals(){
  const status=run.values.includes(0)?'系统错误|System error':Math.min(...run.values)<15?'资源告急|Critical':
    ({sad:'需要喘口气|Low spirits',happy:'状态不错|Doing well',sleep:'快睡着了|Drowsy',fine:'正常运行|Running'})[mood()];
  frameWindow(vitals,'人体监控.sys|Vitals.sys','heart',`<div class="badge">
    <canvas class="portrait" width="34" height="34"></canvas><div><b>${t('当前用户|Current user')}</b><small>${t(status)}</small></div>
    </div>${bars()}<div class="note">${t('任一项归零，系统崩溃。<br>每晚体力 +8，生活费 −7。|Any zero crashes the system.<br>Nightly: +8 energy, −7 cash.')}</div>`,'hideStats');
}
function effects(delta){
  return `<span class="effects">${delta.map((v,i)=>v?`<span class="${v>0?'plus':'minus'}">${t(Story.names[i])}${v>0?'+':'−'}${Math.abs(v)}</span>`:'').join('')}</span>`;
}
function storyWindow(){
  main.className='window playing';
  const ev=Story.current(run), r=run.receipt;
  const d=Game.day(run), turn=run.turn;
  const slots=Story.days.map((_,i)=>`<i class="${i===d?'now':i<d?'done':''}"></i>`).join('');
  let actions;
  if(r){
    const label=run.values.includes(0)?'查看错误|View error':turn===20?'查看结局|See ending':r.sleep?'明天见|Next day':'继续|Continue';
    actions=`<div class="result"><p>${t(r.reply)}</p>${effects(r.delta)}
      ${r.sleep?`<div class="row night">${t('过夜|Overnight')} ${effects(r.sleep)}</div>`:''}</div>
      ${button('next',label,'primary wide')}`;
  } else {
    actions=ev.options.map((op,i)=>`<button class="choice" data-act="choice" data-i="${i}"><span class="num">${i+1}</span>
      <span class="what">${t(op.label)}</span>${effects(op.delta)}</button>`).join('');
  }
  const recycle=Game.canBin(run)?button('discard','丢进回收站|Trash this','small','bin'):
    button('journal','系统日志|Life log','small','book');
  const undoLabel=t('撤回|Undo')+' ('+run.rewinds+')';
  const html=`<div class="miniHead"><span class="when">${icon('clock')}<strong>${days()}　${Story.times[turn%3]}</strong></span>
    <span class="week" aria-label="${d+1}/7">${slots}</span></div>
    <div class="inlineStats">${bars()}</div>
    <div class="scene inset"><canvas id="scene" width="256" height="76"></canvas></div>
    <div class="story"><h1>${t(r?r.label:ev.title)}</h1>${r?'':`<p>${t(ev.body)}</p>`}</div>
    <div>${actions}</div><div class="bottom">${recycle}
    <button class="btn" data-act="undo" ${run.undo&&run.rewinds?'':'disabled'}>↶ ${undoLabel}</button>
    ${button('help','规则|Rules','small','help')}</div>`;
  frameWindow(main,'人生管理器.exe|Life Manager.exe','pc',html,'hide');
  showVitals();
}
function endingWindow(){
  main.className='window ending';
  const [title,summary]=Game.endings[run.ending];
  const error=lost()&&!showReport;
  if(error){
    const fault=run.values.indexOf(0);
    const code=['BATTERY_FLAT','FEELINGS_OVERFLOW','WALLET_EMPTY','CONNECTION_LOST'][fault];
    const crash=`<div class="crash"><h2>HumanOS</h2><p>${t(Story.names[fault])} = 0</p>
      <p>${t(summary)}</p><code>STOP: 0x0000${String(run.turn+1).padStart(2,'0')}<br>${code}</code>
      ${button('report','查看人生报告|View report','wide')}</div>`;
    frameWindow(main,'系统错误|System error','pc',crash,'hide');
    return;
  }
  frameWindow(main,'本周报告.txt|Weekly report.txt','album',`<div class="outcome">
    <div class="miniHead"><strong>${date(run.turn)}</strong><b>${t('已收集|Collected')} ${save.album.length} / ${Object.keys(Game.endings).length}</b></div>
    <div class="scene inset"><canvas id="scene" width="256" height="76"></canvas></div>
    <h1>${t(title)}</h1><p>${t(summary)}</p>
    <div class="entry">${t('处理事件|Decisions')} ${run.history.length}　${t('丢进回收站|Trashed')} ${run.bin.length}　${t('撤回|Undone')} ${2-run.rewinds}</div>
    <div class="row">${button('card','保存纪念卡|Save card','','disk')}${button('album','结局图鉴|Endings')}${button('new','再来一周|Play again','primary')}</div>
    </div>`,'hide');
}
function renderMain(reset=false){
  if(boot)bootWindow();
  else if(run.ending)endingWindow();
  else storyWindow();
  main.hidden=appHidden;
  renderDesktop();taskbar();layout(reset);animateDesktop();
  if(!toolName)bring(main);
}
function animateDesktop(){
  const catCanvas=$('#roofCat canvas');
  Art.cat(Art.pen(catCanvas,26,18),9,17,frame);
  if(appHidden)return;
  const banner=$('#splash');
  if(banner)Art.splash(banner,frame);
  const scene=$('#scene');
  if(scene && run){
    const name=run.ending?Game.endings[run.ending][2]:Story.current(run).art;
    Sprites.scene(scene,name,run.turn%3,frame,mood());
  }
  const portrait=$('.portrait');
  if(portrait&&!vitals.hidden){
    const p=Art.pen(portrait,34,34);
    p.grad(0,34,['#6974c8','#f8b7ab']);p.star(29,7,'#ffe59f');
    Sprites.person(p,4,6,frame,mood());
  }
}
const clues={
  exhausted:'一直加班，谁会先罢工？|Work late until something shuts down.',
  blue:'让大脑的坏心情塞满整个硬盘。|Fill the disk with bad moods.',
  broke:'打车，加肉，购物。记得还有生活费。|Cabs, treats, impulse buys. And nightly bills.',
  offline:'拒绝每一次邀请，试试彻底断网。|Say no to everyone. Go truly offline.',
  loop:'把麻烦留给周末，再留给下周一。|Put things off until Saturday. Then until Monday.',
  duet:'一只猫、一首自己写完的歌、一场天台演出。缺一不可。|A cat, a song you finished and a rooftop performance. All three.',
  cat:'周二夜里留意那只橘猫，周日把舞台留给别人。|Meet the cat on Tuesday night. Let someone else play on Sunday.',
  song:'别让乐器落灰。周日天台见。|Dust off the guitar. Show up on Sunday.',
  work:'收下办公室钥匙，多赚几次加班费。|Accept the key and work several extra shifts.',
  millionaire:'带着至少 85 块钱过完这周，尽量少接支线。|Finish with 85 or more in cash. Avoid other commitments.',
  pillow:'闹钟想休息了，这周多睡几个回笼觉。|Give your alarm a break. Snooze often.',
  friends:'留点时间给朋友。人缘至少要有 85。|Save time for people. Finish with at least 85 bonds.',
  sky:'去看海，或者给自己多留点闲暇。|Find the sea or make space to do nothing.',
  ordinary:'不追求特殊成就，平平淡淡地过完一周。|Keep things simple. Finish without a special feat.'
};
function toolContent(name){
  switch(name){
    case 'help':return ['help','使用说明.txt|Read me.txt',`<div class="info">
      <h2>${t('熬过七天，看看你会过上什么日子。|Make it to Sunday. See where life takes you.')}</h2>
      <ul><li>${t('每天三件事，点选或按 1、2、3 决定。按回车继续。|Three choices a day. Pick with 1, 2 or 3. Enter advances.')}</li>
      <li>${t('四项数值上限 100，任一项降到 0 就会蓝屏。每晚恢复 8 体力，扣 7 生活费。|Stats cap at 100. A zero ends the run. Each night adds 8 energy and costs 7 cash.')}</li>
      <li>${t('一周能撤回两次。每天可拖动标题栏，把一件事丢进回收站。最后一件事必须自己决定。|Undo twice per week. Drag a window by its title onto Trash once a day, except the last turn.')}</li>
      <li>${t('部分选择会改变之后的剧情。在「开始」里可以玩摸鱼小游戏。|Choices change later events. Start also has a little fishing game.')}</li></ul>
      <p class="subtle">${t(memoryOnly?'此浏览器无法保存进度。|Storage unavailable in this browser.':'进度自动保存在本浏览器。|Progress saves automatically in this browser.')}</p>
      ${button('closeTool','知道了|Got it','wide primary')}</div>`];
    case 'journal':{
      const rows=run?.history.slice().reverse().map(r=>`<div class="entry">
        <small>${date(r.turn)} · ${t(r.title)}</small><p><b>${t(r.label)}</b></p>
        ${effects(r.delta)}<p>${t(r.reply)}</p>${r.sleep?`<div class="row subtle">${t('过夜|Overnight')}${effects(r.sleep)}</div>`:''}</div>`).join('');
      return ['book','系统日志.log|Life Log.txt',rows||`<p>${t('空空如也。你还没做出第一个决定。|No decisions on file yet.')}</p>`];
    }
    case 'album':return ['album','结局图鉴|Endings',`<h2>${t('收集进度|Your collection')}　${save.album.length} / ${Object.keys(Game.endings).length}</h2>
      <div class="collection">${Object.entries(Game.endings).map(([key,data],i)=>{
        const open=save.album.includes(key);
        return `<button data-act="inspect" data-key="${key}" class="${open?'unlocked':'locked'}">${icon(open?i<4?'pc':key==='cat'?'cat':'album':'folder')}${open?t(data[0]):'#'+String(i+1).padStart(2,'0')+'  '+t('线索|Hint')}</button>`;
      }).join('')}</div>`];
    case 'inspect':{
      const entry=Game.endings[detail];
      if(!save.album.includes(detail))return ['folder','结局线索|Ending hint',`<div class="info"><p>${t(clues[detail])}</p>${button('album','返回图鉴|Back to collection','wide')}</div>`];
      return ['album','结局图鉴|Endings',`<div class="info"><h2>${t(entry[0])}</h2><p>${t(entry[1])}</p>${button('album','返回图鉴|Back to collection','wide')}</div>`];
    }
    case 'bin':return ['bin','回收站|Trash',`<div class="info">
      <p>${t('每天可以扔掉一件烦心事。体力 +4，心情 +1，人缘 −6。积得太多，周末要还。|Skip one hassle per day: +4 energy, +1 mood, −6 bonds. A pile may come back on the weekend.')}</p>
      <hr>${run?.bin.length?run.bin.map(item=>`<div class="entry">${t(Story.days[item.day])}　${t(item.title)}</div>`).join(''):t('回收站是空的。|Trash is empty.')}
      ${!boot&&Game.canBin(run)?`<div class="row">${button('discard','丢掉当前事件|Trash current event')}</div>`:''}</div>`];
    case 'discard':return ['bin','确认丢弃|Send to Trash',`<p>${t('今天不处理这件事了？|Leave this one for later?')}</p>
      <div class="entry"><b>${t(Story.current(run).title)}</b>${effects([4,1,0,-6])}</div>
      <p class="subtle">${t('每天一次。积得太多，周末要还。|Once a day. A pile may come back on the weekend.')}</p>
      <div class="row">${button('closeTool','取消|Cancel')}${button('trashYes','丢进去|Trash it','primary')}</div>`];
    case 'restart':return ['power','重新开始|Restart',`<p>${t('放弃本周进度，重新从星期一开始？已收集的结局会保留。|Replace this week with a new Monday? Collected endings stay unlocked.')}</p>
      <div class="row">${button('closeTool','取消|Cancel')}${button('new','重新开始|Restart','primary')}</div>`];
    case 'about':return ['disk','关于 HumanOS|About HumanOS',`<div class="info"><h2>HumanOS 1.0.0</h2>
      <p>${t('人类操作系统 · 七天桌面喜剧|A seven-day desktop comedy')}</p>
      <p>${t('像素画和音乐都由游戏程序实时生成。进度只存在当前设备上。|Pixel art and music are produced by game code. Your save stays on this device.')}</p>
      <p>CelestialFaust · 2026</p>${button('closeTool','确定|OK','wide')}</div>`];
    case 'arcade':return ['cat','摸鱼.exe|Fish Break.exe',`<div class="arcadebar"><span id="score"></span><span id="timer"></span></div>
      <canvas id="arcade" width="210" height="114" aria-label="${t('接住小鱼|Catch the fish')}"></canvas>
      <p class="arctext" id="arcText">${t('左右移动接住 8 条鱼，避开文件夹。拖动、移动鼠标或用方向键都行。每周首次过关心情 +8。|Catch 8 fish. Dodge folders. Use the mouse, drag or press ← →. Win once per week for +8 mood.')}</p>
      <div class="row">${button('closeTool','返回|Back')}${button('play','开始摸鱼|Play','primary')}</div>`];
  }
}
function openTool(name){
  if(toolName==='arcade' && name!=='arcade')arcade=null;
  toolName=name;
  const [sprite,title,body]=toolContent(name);
  frameWindow(tool,title,sprite,body,'closeTool');
  delete tool.dataset.moved;
  tool.hidden=false;bring(tool);layout();taskbar();
  if(name==='arcade')initArcade();
}
function closeTool(){
  if(tool.contains(document.activeElement))document.activeElement.blur();
  toolName='';tool.hidden=true;arcade=null;
  taskbar();
}
function start(fresh){
  closeTool();
  if(fresh || !run || run.ending){
    const variant=(save.attempts++%4);
    run=Game.start(variant,!!save.banked);
    save.banked=false;
    statsHidden=false;
  }
  boot=false;appHidden=false;showReport=false;
  if(!save.muted&&!sound)sound=Synth.set(true);
  persist();renderSky();renderMain(true);
  if(memoryOnly)toast('浏览器禁用了存档，本局仅在当前页面保留。|Storage disabled. This session is temporary.');
  else if(run.turn===0 && !run.receipt)toast('目标：撑到周日。任何一项降到 0 就会蓝屏。|Reach Sunday. Any stat hitting zero ends your week.');
}
function choose(index){
  if(boot || !run || !Game.choose(run,index))return;
  closeTool();appHidden=false;
  Synth.fx(index<0?'skip':'click');
  persist();renderMain();
}
function next(){
  if(!Game.next(run))return;
  closeTool();
  if(run.ending){
    if(!save.album.includes(run.ending))save.album.push(run.ending);
    showReport=false; Synth.fx(lost()?'lose':'finish');
  }else Synth.fx('click');
  persist();renderSky();renderMain();
}
function setLanguage(){
  save.lang=en()?'zh':'en';persist();
  renderMain();if(toolName)openTool(toolName);
}
function toggleSound(){
  sound=Synth.set(!sound);
  save.muted=!sound;persist();renderDesktop();taskbar();
  toast(sound?'声音已开|Sound on':'声音已关|Sound off');
}
function handle(action,el){
  if(action==='menu'){
    menu.hidden=!menu.hidden;
    $('#bar .start').setAttribute('aria-expanded',String(!menu.hidden));
    return;
  }
  menu.hidden=true;
  if(action==='home'||action==='toggle'||action==='hide'){
    const hide=action==='hide'||(action==='toggle'&&!appHidden&&!toolName);
    closeTool();appHidden=hide;layout(action==='home');bring(main);taskbar();animateDesktop();return;
  }
  if(action==='closeTool'){closeTool();return;}
  if(action==='audio'){toggleSound();return;}
  if(action==='lang'){setLanguage();return;}
  if(action==='full'){
    const request=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    request.catch(()=>toast('当前浏览器限制了全屏。|Fullscreen is unavailable.'));return;
  }
  if(action==='stats'){statsHidden=false;appHidden=false;closeTool();layout(true);if(vitals.hidden)toast('数值显示在事件窗口上方。|Stats appear above the event.');return;}
  if(action==='hideStats'){statsHidden=true;layout(true);return;}
  if(action==='start'||action==='new'){start(action==='new');return;}
  if(action==='choice'){choose(Number(el.dataset.i));return;}
  if(action==='next'){next();return;}
  if(action==='undo'){
    if(Game.undo(run)){Synth.fx('undo');persist();renderSky();renderMain();}
    return;
  }
  if(action==='report'){showReport=true;renderMain();return;}
  if(action==='trashYes'){choose(-1);return;}
  if(action==='card'){saveCard();return;}
  if(action==='play'){beginArcade();return;}
  if(action==='inspect')detail=el.dataset.key;
  openTool(action);
}

// Fish Break has its own clock; the weekly simulation never runs in the background.
function initArcade(){
  const canvas=$('#arcade');
  if(!arcade)arcade={x:100,score:0,time:20,active:false,items:[],left:false,right:false};
  function steer(e){
    if(!arcade || !arcade.active)return;
    const rect=canvas.getBoundingClientRect();
    arcade.x=Math.min(198,Math.max(10,(e.clientX-rect.left)/rect.width*210));
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e);};
  canvas.onpointermove=steer;
  drawArcade();
  if(arcade.active)$('[data-act="play"]').disabled=true;
}
function beginArcade(){
  if(!arcade || arcade.active)return;
  if(!save.muted&&!sound){sound=Synth.set(true);renderDesktop();taskbar();}
  Object.assign(arcade,{active:true,score:0,x:100,time:20,items:[],spawn:0,last:performance.now(),index:0,left:false,right:false});
  $('#arcText').textContent=t('接小鱼 +1，撞到文件夹 −2。|Fish +1. Folder −2.');
  $('[data-act="play"]').disabled=true;
  requestAnimationFrame(tickArcade);
}
function tickArcade(now){
  const a=arcade;
  if(!a?.active)return;
  const dt=Math.max(0,Math.min(.08,(now-a.last)/1000));
  a.last=now;
  if(document.hidden){requestAnimationFrame(tickArcade);return;}
  a.time=Math.max(0,a.time-dt);a.spawn-=dt;
  a.x=Math.min(198,Math.max(10,a.x+(Number(a.right)-Number(a.left))*145*dt));
  if(a.spawn<=0){
    const bad=(a.index++%4===2);
    a.items.push({x:12+Math.floor(Math.random()*184),y:-6,bad,speed:41+Math.random()*21});
    a.spawn=.69;
  }
  for(const item of a.items){
    item.y+=dt*item.speed;
    if(item.y>89 && item.y<103 && Math.abs(item.x-a.x)<14){
      a.score=Math.max(0,a.score+(item.bad?-2:1));
      item.y=130;
      Synth.fx(item.bad?'skip':'coin');
    }
  }
  a.items=a.items.filter(item=>item.y<112);
  drawArcade();
  if(a.time>0){requestAnimationFrame(tickArcade);return;}
  a.active=false;
  save.record=Math.max(a.score,save.record);
  const won=a.score>=8;
  let reward='';
  if(won){
    if(!run || run.ending){
      save.banked=true; reward=t('新一周心情 +8。|+8 mood next week.');
    } else if(Game.bonus(run)){
      reward=t('本周心情 +8（上限 100）。|+8 mood this week (cap 100).');
    } else reward=t('本周奖励已用完。|No more bonuses this week.');
  }
  persist();
  if(!boot)renderMain();
  $('#arcText').textContent=(won?t('老板吃饱了！|Boss is full! '):t('老板还饿。|Boss is still hungry. '))+reward+' '+t('最高纪录 |Best ')+save.record;
  $('[data-act="play"]').disabled=false;
  $('[data-act="play"]').textContent=t('再来一次|Retry');
  Synth.fx(won?'finish':'skip');
}
function drawArcade(){
  const a=arcade, p=Art.pen($('#arcade'),210,114);
  p.grad(0,114,['#353576','#9566b8','#ffb986']);
  const rand=Art.rng(923);
  for(let i=0;i<30;i++)p.star(rand(210),rand(76),'#ffd49c',i%5===0?1:0);
  Art.buildings(p,114,8,32,['#664884','#554374'],['#ffcc9e'],72);
  p.box(0,105,210,9,Art.ink);p.box(0,104,210,2,'#d29aae');
  Art.cat(p,Math.round(a.x),103,frame,true);
  const items=a.active?a.items:[{x:51,y:26},{x:167,y:42,bad:true},{x:101,y:59}];
  for(const item of items){
    const x=item.x,y=Math.round(item.y);
    if(item.bad){
      p.box(x-6,y-4,12,8,Art.ink);p.box(x-5,y-3,10,6,Art.gold);p.box(x-6,y-6,6,2,Art.ink);
      p.box(x-5,y-2,10,1,Art.ivory);
    } else {
      p.oval(x,y,6,4,Art.ink);p.oval(x,y,5,3,'#8bdeff');
      p.line(x+4,y,x+8,y-3,Art.ivory,2);p.line(x+4,y,x+8,y+3,Art.ivory,2);
      p.box(x-3,y-1,2,2,Art.ink);
    }
  }
  $('#score').textContent=t('小鱼 |Fish ')+a.score+' / 8';
  $('#timer').textContent=Math.ceil(a.time)+' s';
}
function saveCard(){
  const canvas=document.createElement('canvas');
  const p=Art.pen(canvas,800,830), c=p.ctx;
  const [title,summary,art]=Game.endings[run.ending];
  p.box(0,0,800,830,Art.ink);p.box(9,9,782,812,'#fff1d9');
  p.box(24,24,752,77,'#494399');Art.logo(p,40,43,4);
  const font='"Microsoft YaHei UI",sans-serif';
  function text(msg,x,y,size,color=Art.ink,max=684){
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.fillText(msg,x,y,max);
  }
  text(t('人生周报|Weekly report'),524,76,32,Art.ivory,245);
  const pic=document.createElement('canvas');
  Sprites.scene(pic,art,run.turn%3,3,mood());
  c.drawImage(pic,24,101,752,224);
  text(t(title),48,394,46);
  text(date(run.turn)+'     /     '+run.history.length+' '+t('个决定|decisions'),49,440,24,'#645581');
  let row='',y=493;
  c.font='bold 25px '+font;
  for(const unit of t(summary).split(en()?/(?<= )/:'')){
    if(c.measureText(row+unit).width>695){text(row,49,y,25);row='';y+=38;}
    row+=unit;
  }
  text(row,49,y,25);
  for(let i=0;i<4;i++){
    const x=49+(i%2)*363,y=635+Math.floor(i/2)*65;
    text(t(Story.names[i])+'    '+run.values[i],x,y,22);
    p.box(x,y+9,325,18,Art.ink);p.box(x+3,y+12,Math.round(3.19*run.values[i]),12,colors[i]);
  }
  text('celestialfaust.github.io/HumanOS/',49,788,21,'#514779');
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');link.download='HumanOS-'+run.ending+'.png';link.click();
}

document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]');
  if(button && !button.disabled)handle(button.dataset.act,button);
  else if(!menu.contains(e.target))menu.hidden=true;
});
$('#roofCat').onclick=()=>{
  catClicks++;
  if(catClicks%3===0)openTool('arcade');
  else {Synth.fx('coin');toast(catClicks%3===1?'喵。|Meow.':'老板想吃鱼。|Boss wants fish.');}
};
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#menu,[data-act="menu"]'))menu.hidden=true;
  const win=e.target.closest('.window');
  if(!win)return;
  bring(win);
  const cap=e.target.closest('.caption');
  if(!cap||e.target.closest('button')||e.button!==0)return;
  drag={win,dx:e.clientX-win.offsetLeft,dy:e.clientY-win.offsetTop,id:e.pointerId};
  cap.setPointerCapture(e.pointerId);
});
function overTrash(e){
  if(!drag || drag.win!==main || boot || !Game.canBin(run))return false;
  const r=$('#shortcuts [data-act="bin"]').getBoundingClientRect();
  return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;
}
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  drag.win.dataset.moved='true';
  place(drag.win,e.clientX-drag.dx,e.clientY-drag.dy);
  $('#shortcuts [data-act="bin"]').classList.toggle('target',overTrash(e));
});
function stopDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  if(e.type==='pointerup' && overTrash(e)){
    layout(true);openTool('discard');
  }
  drag=null;$('#shortcuts [data-act="bin"]').classList.remove('target');
}
document.addEventListener('pointerup',stopDrag);
document.addEventListener('pointercancel',stopDrag);
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){
    if(!menu.hidden)menu.hidden=true;
    else if(toolName)closeTool();
    else handle('toggle');
    return;
  }
  if(arcade?.active && ['ArrowLeft','ArrowRight'].includes(e.key)){
    arcade[e.key==='ArrowLeft'?'left':'right']=true;e.preventDefault();return;
  }
  if(e.repeat || toolName || !menu.hidden || appHidden)return;
  if(e.key==='F1'||e.key==='F2'){
    e.preventDefault();
    if(e.key==='F2')openTool('arcade');
    else if(boot)start(false);else openTool('help');
    return;
  }
  if(e.target.closest('button') && (e.key==='Enter'||e.key===' '))return;
  if(boot&&e.key==='Enter'){e.preventDefault();start(false);}
  else if(!boot && run.receipt && (e.key==='Enter'||e.key===' ')){e.preventDefault();next();}
  else if(!boot && /^[123]$/.test(e.key))choose(Number(e.key)-1);
});
document.addEventListener('keyup',e=>{
  if(arcade && ['ArrowLeft','ArrowRight'].includes(e.key))arcade[e.key==='ArrowLeft'?'left':'right']=false;
});
window.addEventListener('blur',()=>{if(arcade)arcade.left=arcade.right=false;});
window.addEventListener('resize',()=>{renderSky();layout(true);animateDesktop();});
renderSky();
renderMain(true);
if(!reduced)setInterval(()=>{if(!document.hidden){frame++;animateDesktop();}},115);
setInterval(()=>{if(boot)$('#clock').textContent=clock();},15000);
if(memoryOnly)toast('自动存档不可用，本局进度只保留到页面关闭。|Autosave unavailable. Progress is temporary.');
