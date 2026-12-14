const Game = (() => {
  const endings = {
    exhausted:['强制休眠|Hibernate','体力见底。你在公交上睡了三个来回，醒来时司机给你留了早饭。|Out of energy. Three bus loops later, the driver has saved you breakfast.','bed'],
    blue:['情绪蓝屏|Blue mood screen','最后一根弦断了。你把今天的日程改成了坐在窗边看云。|Out of patience. Today’s calendar is cleared for watching clouds.','roof'],
    broke:['余额不足|Insufficient funds','你和钱包面对面坐了很久。最后你们决定一起回家蹭饭。|You and your wallet stare at each other. Time to go home for a free meal.','food'],
    offline:['单机模式|Offline mode','通讯录掉线。你收到一封来自七年前的定时邮件：“最近过得好吗？”|Your contacts go offline. A scheduled email from your younger self asks, “How are we doing?”','phone'],
    loop:['下周一再说|Maybe next Monday','星期一加载到了 99%。剩下的 1% 需要先完成上周一。|Monday loads to 99%. To continue, please finish last Monday.','office'],
    duet:['天台有两位老板|Two bosses on the roof','你在天台唱完自己的歌。橘猫趴在音箱上，一尾巴扫掉了阿澄的辞职信。你们决定下周还来。|Your own song, live at last. Boss sweeps Chen’s resignation letter off the amp. Same time next week.','band'],
    cat:['猫是管理员|Boss has admin rights','你把家门钥匙挂在门口。现在每天都有一只猫在门内听见你回来。|Every night, someone with whiskers hears your key before you turn it.','desk'],
    song:['还有一首歌|One more song','周日晚的天台演出只有六个听众。第二天你收到七条催更。|Your rooftop gig draws six people. On Monday seven ask for another song.','band'],
    work:['公司最后一盏灯|Last light in the office','你掌握了整层楼的钥匙。路过的人用你窗户的亮度判断几点了。|You have the keys to the floor. Passersby tell the time by your window.','office'],
    millionaire:['零钱自由|Pocket millionaire','钱包很鼓。你终于买下了那台二手收音机，老板随手送了一节电池。|Cash to spare. You buy the old radio. The shopkeeper throws in a battery.','food'],
    pillow:['睡眠模范生|Sleep champion','闹钟和你正式和解。它决定转行，明早只负责给面包计时。|You make peace with your alarm. Tomorrow it starts a new career timing toast.','bed'],
    friends:['常用联系人|Favorite contacts','搬桌子的时候你只发了一条消息。六个人带着六套工具，挤满了小小的客厅。|One message about moving a table. Six friends show up with six toolkits.','food'],
    sky:['海风常驻|Sea breeze resident','你给自己留出了许多没用的时间。最喜欢的那一段，刚好够看完一次日落。|You saved time for nothing in particular. The best part lasted exactly one sunset.','roof'],
    ordinary:['平安关机|A quiet shutdown','你洗了杯子，晾了衣服，在日历上画了一个小小的勾。这个星期过完了。|A clean cup, laundry on the line, a small check on the calendar. A week lived.','roof']
  };
  function start(variant=0,bonus=false) {
    return {values:[52,42+(bonus?8:0),65,42],turn:0,flags:{},history:[],bin:[],variant,bonus,
      receipt:null,undo:null,rewinds:2,ending:null};
  }
  function ending(s) {
    const failed=s.values.findIndex(v=>v<=0);
    if(failed>=0)return ['exhausted','blue','broke','offline'][failed];
    if(s.turn<20)return null;
    const f=s.flags;
    if(f.loop || (s.bin.length>=4 && !f.clean))return 'loop';
    if(f.concert && f.adopt && f.song)return 'duet';
    if(f.adopt)return 'cat';
    if(f.concert)return 'song';
    if(f.key && f.work>=3)return 'work';
    if(s.values[2]>=85)return 'millionaire';
    if(f.nap>=3)return 'pillow';
    if(s.values[3]>=85)return 'friends';
    if(f.sea || f.rest>=2)return 'sky';
    return 'ordinary';
  }
  const day=s=>Math.floor(s.turn/3);
  function canBin(s){
    return !s.ending && !s.receipt && s.turn<20 && !s.bin.some(r=>r.day===day(s));
  }
  function change(s,delta) {
    const before=s.values;
    s.values=before.map((v,i)=>Math.max(0,Math.min(100,v+delta[i])));
    return s.values.map((v,i)=>v-before[i]);
  }
  function choose(s,index) {
    if(s.receipt || s.ending)return false;
    const ev=Story.current(s), skip=index===-1;
    if(skip && !canBin(s))return false;
    const selected=skip ? {label:'丢进回收站|Send to Trash',delta:[4,1,0,-6],
      reply:'眼不见，心不烦。回收站里传来了很轻的一声叹息。|Out of sight, out of mind. A tiny sigh comes from the Trash.'}:ev.options[index];
    if(!selected)return false;
    s.undo={turn:s.turn,values:s.values.slice(),flags:{...s.flags},binLength:s.bin.length,bonus:s.bonus};
    if(skip)s.bin.push({title:ev.title,day:day(s)});
    if(selected.flag)s.flags[selected.flag]=(s.flags[selected.flag]||0)+1;
    const delta=change(s,selected.delta);
    // Check the choice itself before settling overnight costs.
    const overnight=s.turn%3===2 && s.turn<20 && !s.values.includes(0);
    const sleep=overnight ? change(s,[8,0,-7,0]) : null;
    s.receipt={label:selected.label,reply:selected.reply,delta,sleep,title:ev.title,art:ev.art,turn:s.turn};
    s.history.push(s.receipt);
    return true;
  }
  function next(s){
    if(!s.receipt || s.ending)return false;
    s.ending=ending(s);
    if(!s.ending)s.turn++;
    else s.undo=null;
    s.receipt=null;
    return true;
  }
  function undo(s){
    if(!s.undo || !s.rewinds || s.ending)return false;
    const prev=s.undo;
    s.values=prev.values;
    s.turn=prev.turn;
    s.flags=prev.flags;
    s.bin.length=prev.binLength;
    s.history.pop();
    s.receipt=null;
    s.undo=null;
    s.rewinds--;
    if(s.bonus && !prev.bonus) change(s,[0,8,0,0]);
    return true;
  }
  function bonus(s){
    if(!s || s.bonus || s.ending || s.values.includes(0))return false;
    change(s,[0,8,0,0]);s.bonus=true;return true;
  }
  return {start,day,endings,choose,next,canBin,undo,bonus};
})();
