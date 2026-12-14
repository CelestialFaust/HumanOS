// Run with node --test tests/engine.test.js. Routes are integration fixtures;
// 0 sends a turn to Trash, 1-3 are the visible choices.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = ['story','engine'].map(name =>
  fs.readFileSync(path.join(__dirname,'../docs',name+'.js'),'utf8')).join('\n');
const {Game,Story} = vm.runInNewContext(source+'\n;({Game,Story})');
const routes = {
  pillow: [0, '022313310233232231133'],
  broke: [1, '132223203'],
  friends: [2, '231223221223130223133'],
  millionaire: [0, '231133333023332221331'],
  sky: [1, '222211133123123232233'],
  exhausted: [3, '32110111211313132'],
  song: [1, '131033223232211221221'],
  work: [3, '231123332131112121231'],
  duet: [1, '223101120121211132011'],
  loop: [0, '032113233231220233231'],
  cat: [0, '211231323321121231221'],
  offline: [3, '23301311'],
  blue: [3, '2031333322'],
  ordinary: [2, '213233111212121333223']
};
for(const ending of Object.keys(Game.endings)){
  test('reachable ending: '+ending,()=>{
    const [variant,steps]=routes[ending];
    let s=Game.start(variant);
    for(const step of steps){
      const ev=Story.current(s);
      assert.equal(ev.options.length,3);
      for(const line of [ev.title, ev.body, ...ev.options.flatMap(o=>[o.label,o.reply])])
        assert.equal(line.split('|').filter(Boolean).length,2);
      assert.ok(Game.choose(s,Number(step)-1));
      assert.equal(Game.choose(s,0),false);
      s=JSON.parse(JSON.stringify(s));
      assert.ok(Game.next(s));
      assert.ok(s.values.every(v=>v>=0 && v<=100));
    }
    assert.equal(s.ending,ending);
    assert.equal(Game.undo(s),false);
    assert.equal(Game.choose(s,0),false);
  });
}
test('undo restores settled nights, discarded events and flags without refunding a rewind',()=>{
  const s=Game.start();
  Game.choose(s,-1);Game.next(s);
  assert.equal(Game.canBin(s),false);
  assert.ok(Game.undo(s));
  assert.equal(s.bin.length,0);
  for(let i=0;i<2;i++){Game.choose(s,1);Game.next(s);}
  const before=Array.from(s.values);
  Game.choose(s,0);Game.next(s);
  assert.ok(s.flags.band);
  assert.equal(Game.day(s),1);
  Game.undo(s);
  assert.equal(s.flags.band,undefined);
  assert.deepEqual(Array.from(s.values),before);
  assert.equal(s.rewinds,0);
  assert.equal(Game.undo(s),false);
});
test('fish bonus is granted at most once and survives undo',()=>{
  const s=Game.start();
  const initial=s.values[1];
  Game.choose(s,0);
  assert.ok(Game.bonus(s));
  Game.undo(s);
  assert.equal(s.values[1],initial+8);
  assert.equal(Game.bonus(s),false);
});
test('a costly last action can still crash, and cannot be discarded',()=>{
  const s=Game.start();
  s.turn=20;s.values[2]=7;
  assert.equal(Game.canBin(s),false);
  Game.choose(s,2);Game.next(s);
  assert.equal(s.ending,'broke');
});
