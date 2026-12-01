const test=require('node:test');
const assert=require('node:assert/strict');
const {Run,paceAt,sceneAt}=require('../dist/core.js');
function run(){const g=new Run(960,540,()=>.5);g.start();return g;}
function advance(g,seconds){for(let i=0;i<seconds*120;i++)g.update(1/120);}
test('first and second jumps work; a third airborne jump is rejected; landing restores jumps',()=>{
  const g=run();g.obstacles=[];g.platforms[0].w=10000;
  assert.equal(g.jump(),true);advance(g,.18);const y=g.player.y;
  assert.equal(g.jump(),true);assert.equal(g.player.jumps,2);assert.equal(g.jump(),false);
  advance(g,.1);assert.ok(g.player.y<y);advance(g,1.2);
  assert.equal(g.player.grounded,true);assert.equal(g.player.jumps,0);assert.equal(g.jump(),true);
});
test('a collision costs exactly one heart with brief immunity, third separate hit ends the run',()=>{
  const g=run();g.platforms[0].w=10000;
  const hit=()=>{g.obstacles=[{x:g.player.x+2,y:g.base-26,w:28,h:26,hit:false}];g.update(1/120);};
  hit();assert.equal(g.health,2);g.update(1/120);assert.equal(g.health,2);
  hit();assert.equal(g.health,2);advance(g,1.5);hit();assert.equal(g.health,1);
  advance(g,1.5);hit();assert.equal(g.health,0);assert.equal(g.state,'dead');assert.equal(g.cause,'obstacle');
});
test('falling into a gap ends the run even with remaining hearts',()=>{
  const g=run();g.platforms[0].w=450;g.platforms.splice(1);g.obstacles=[];advance(g,3);
  assert.equal(g.state,'dead');assert.equal(g.cause,'fall');assert.equal(g.health,3);
});
test('coins are collected once and each adds 25 points',()=>{
  const g=run();g.coins=[{x:g.player.x+9,y:g.base-30,w:14,h:18,taken:false}];g.update(1/120);
  assert.equal(g.coinCount,1);assert.equal(g.score,25);g.update(1/120);assert.equal(g.coinCount,1);
});
test('pause freezes physics and resume continues; reset removes previous run state',()=>{
  const g=run();advance(g,.3);g.pause();const camera=g.camera;advance(g,1);assert.equal(g.camera,camera);
  g.pause();advance(g,.1);assert.ok(g.camera>camera);g.health=1;g.coinCount=10;g.start();
  assert.equal(g.health,3);assert.equal(g.coinCount,0);assert.equal(g.score,0);assert.equal(g.camera,0);
});
test('endless generator keeps gap widths and elevation changes within jump range and bounds memory',()=>{
  let seed=17;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const g=new Run(960,540,random);g.start();
  for(let i=0;i<1000;i++){
    g.camera=i*200;g.player.x=g.camera+g.anchor();g.player.y=g.base-38;g.player.vy=0;g.health=3;g.state='playing';g.update(1/120);
    for(let j=1;j<g.platforms.length;j++){const a=g.platforms[j-1],b=g.platforms[j];const gap=b.x-a.x-a.w;assert.ok(gap>=72&&gap<=150);assert.ok(Math.abs(b.y-a.y)<=32);}
    assert.ok(g.platforms.at(-1).x+g.platforms.at(-1).w>g.camera+g.width);
    assert.ok(g.platforms.length<12);assert.ok(g.coins.length<80);assert.ok(g.obstacles.length<12);
  }
});
test('all five opening coins can be collected by running without jumping',()=>{
  const g=run();advance(g,1.3);assert.equal(g.player.grounded,true);assert.equal(g.player.jumps,0);assert.equal(g.coinCount,5);assert.equal(g.health,3);
});
test('generated unobstructed ground coins are within reach of a grounded runner',()=>{
  const g=new Run(960,540,()=>.99);g.start();const land=g.platforms[1];g.camera=land.x-g.anchor()+5;g.player.y=land.y-g.player.h;g.player.vy=0;advance(g,1.2);assert.equal(g.coinCount,5);assert.equal(g.player.grounded,true);
});
test('faster pace still rises continuously and approaches a bounded maximum',()=>{
  assert.equal(paceAt(0),230);assert.ok(paceAt(30)>300&&paceAt(30)<315);assert.ok(paceAt(120)>400);assert.ok(paceAt(1000)<=440);
  let previous=paceAt(0);for(let t=1;t<=3000;t++){const current=paceAt(t/10);assert.ok(current>=previous);assert.ok(current-previous<.33);previous=current;}
});
test('floating hazards can be run under but punish jumping into them',()=>{
  const g=run();g.coins=[];g.obstacles=[{x:g.player.x+50,y:g.base-118,w:40,h:32,type:'overhead',hit:false}];advance(g,.5);assert.equal(g.health,3);
  g.start();g.coins=[];g.obstacles=[{x:g.player.x+45,y:g.base-118,w:40,h:32,type:'overhead',hit:false}];g.jump();advance(g,.4);assert.equal(g.health,2);
});
test('a connected ground pair is cleared by one well-timed jump',()=>{
  const g=run();g.coins=[];g.obstacles=[{x:g.player.x+75,y:g.base-28,w:56,h:28,type:'pair',hit:false}];g.jump();advance(g,.8);assert.equal(g.health,3);assert.equal(g.player.grounded,true);
  g.start();g.obstacles=[{x:g.player.x+30,y:g.base-28,w:56,h:28,type:'pair',hit:false}];advance(g,.4);assert.equal(g.health,2);
});
test('generated patterns include floating and connected hazards with safe platform margins',()=>{
  let seed=77;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const g=new Run(960,540,random);const types=new Set();
  for(let i=0;i<60;i++){g.camera=i*1200;g.generate();for(const o of g.obstacles){if(o.x<880)continue;types.add(o.type);const p=g.platforms.find(p=>o.x>=p.x&&o.x+o.w<=p.x+p.w);assert.ok(p);assert.ok(o.x-p.x>=120-1e-8);assert.ok(p.x+p.w-o.x-o.w>=100);if(o.type==='overhead')assert.ok(p.y-o.y-o.h>=80);}}
  assert.ok(types.has('overhead'));assert.ok(types.has('pair'));
});
test('worlds cycle meadow, volcano, moon with a smooth blend at each boundary',()=>{
  assert.deepEqual(sceneAt(0),{from:0,to:1,mix:0});assert.equal(sceneAt(350).mix,0);assert.equal(sceneAt(400).mix,.5);assert.ok(sceneAt(449.99).mix>.9999);assert.deepEqual(sceneAt(450),{from:1,to:2,mix:0});assert.equal(sceneAt(850).mix,.5);assert.equal(sceneAt(900).from,2);assert.equal(sceneAt(1350).from,0);
});
