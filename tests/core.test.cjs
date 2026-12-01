const test=require('node:test');
const assert=require('node:assert/strict');
const {Run,paceAt,sceneAt,SCENE_COUNT,MAX_HAZARD_HEIGHT}=require('../dist/core.js');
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
test('base pace multiplies by 1.02 every 1000 meters and caps at twice the initial pace',()=>{
  assert.equal(paceAt(0),230);assert.equal(paceAt(200),230);assert.equal(paceAt(999.999),230);
  for(let level=1;level<=50;level++){assert.equal(paceAt(level*1000),230*Math.min(2,Math.pow(1.02,level)));assert.equal(paceAt(level*1000+999.999),paceAt(level*1000));assert.ok(paceAt(level*1000)<=460);}
  assert.ok(paceAt(35999.999)<460);assert.equal(paceAt(36000),460);assert.equal(paceAt(1000000000),460);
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
test('seven worlds cycle with a smooth blend at every boundary',()=>{
  assert.equal(SCENE_COUNT,7);assert.deepEqual(sceneAt(0),{from:0,to:1,mix:0});assert.equal(sceneAt(350).mix,0);assert.equal(sceneAt(400).mix,.5);assert.ok(sceneAt(449.99).mix>.9999);assert.deepEqual(sceneAt(450),{from:1,to:2,mix:0});assert.equal(sceneAt(850).mix,.5);assert.equal(sceneAt(900).from,2);assert.equal(sceneAt(1350).from,3);assert.equal(sceneAt(3150).from,0);
  for(let i=0;i<7;i++){assert.equal(sceneAt(i*450).from,i);assert.equal(sceneAt(i*450+400).mix,.5);assert.equal(sceneAt(i*450+449.999).to,(i+1)%7);}
});
function flat(){const g=run();g.platforms[0].w=100000;g.obstacles=[];g.coins=[];g.pickups=[];g.events=[];return g;}
test('each run shuffles all seven worlds and starts in a different world from the last run',()=>{
  let seed=119;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const g=new Run(960,540,random),orders=new Set();
  for(let run=0;run<30;run++){const previous=g.sceneOrder[0];g.start();assert.notEqual(g.sceneOrder[0],previous);assert.deepEqual([...g.sceneOrder].sort(),[0,1,2,3,4,5,6]);orders.add(g.sceneOrder.join(','));for(let i=0;i<7;i++){const scene=sceneAt(i*450+400,g.sceneOrder);assert.equal(scene.from,g.sceneOrder[i]);assert.equal(scene.to,g.sceneOrder[(i+1)%7]);assert.equal(scene.mix,.5);}}
  assert.ok(orders.size>20);
});
test('opening terrain, hazards, pickups and scenery vary while preserving the safe run-in',()=>{
  let seed=432;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const g=new Run(960,540,random),layouts=new Set(),types=new Set(),pickups=new Set();
  for(let i=0;i<60;i++){g.start();const floor=g.platforms[0],hazard=g.obstacles[1],pickup=g.pickups[0];assert.ok(hazard.x>=g.anchor()+420);assert.ok(hazard.h<=MAX_HAZARD_HEIGHT);assert.ok(pickup.x>=hazard.x+220);assert.ok(pickup.x+pickup.w<floor.x+floor.w-150);layouts.add(JSON.stringify([floor,hazard,pickup,g.scenerySeed]));types.add(hazard.type);pickups.add(pickup.type);advance(g,1.3);assert.equal(g.health,3);assert.equal(g.coinCount,5);}
  assert.equal(layouts.size,60);assert.equal(types.size,3);assert.equal(pickups.size,3);assert.ok(!pickups.has('heal'));
});
test('optional power-ups can be skipped by running and collected by jumping',()=>{
  const g=flat();g.pickups=[{x:g.player.x+50,y:g.base-84,w:30,h:30,type:'fast',taken:false}];advance(g,.5);assert.equal(g.speedMultiplier,1);assert.equal(g.pickups[0].taken,false);
  const jumping=flat();jumping.pickups=[{x:jumping.player.x+50,y:jumping.base-84,w:30,h:30,type:'fast',taken:false}];jumping.jump();advance(jumping,.4);assert.equal(jumping.speedMultiplier,2);assert.equal(jumping.events.filter(e=>e.type==='powerup').length,1);
});
test('speed pickups multiply actual current speed and refresh the eight-second timer',()=>{
  const g=flat();g.distance=300;g.update(1/120);const before=g.speed;
  g.applyPowerup('fast');assert.equal(g.speed,before*2);g.applyPowerup('fast');assert.equal(g.speed,before*4);
  g.applyPowerup('slow');assert.equal(g.speed,before*2);g.applyPowerup('slow');assert.equal(g.speed,before);g.applyPowerup('slow');assert.equal(g.speed,before*.5);
  advance(g,1);g.applyPowerup('fast');assert.equal(g.effects.speedTime,8);assert.equal(g.speed,g.baseSpeed);
  advance(g,8.1);assert.equal(g.speedMultiplier,1);assert.equal(g.effects.speedMode,null);assert.equal(g.speed,paceAt(g.distance));
});
test('distance milestones apply to active speed effects, then expiration restores the distance pace',()=>{
  for(const power of [null,'fast','slow']){const g=flat();g.distance=999.99;g.time=1000;if(power)g.applyPowerup(power);const factor=g.speedMultiplier;g.update(1/120);assert.ok(g.distance>=1000);assert.equal(g.baseSpeed,paceAt(1000));assert.equal(g.speed,paceAt(1000)*factor);g.pause();const speed=g.speed;advance(g,2);assert.equal(g.speed,speed);g.pause();if(power){advance(g,8.1);assert.equal(g.speed,paceAt(g.distance));}g.start();assert.equal(g.speed,230);}
});
test('the distance cap preserves current-speed pickups and restores capped pace on expiry',()=>{
  const g=flat();g.distance=36000;g.update(1/120);assert.equal(g.speed,460);g.applyPowerup('fast');assert.equal(g.speed,920);g.applyPowerup('slow');assert.equal(g.speed,460);g.applyPowerup('slow');assert.equal(g.speed,230);advance(g,8.1);assert.equal(g.baseSpeed,460);assert.equal(g.speed,460);
});
test('heart packs restore one heart once, cap at three, and preserve other effects',()=>{
  const g=flat();g.health=1;g.applyPowerup('fast');g.applyPowerup('shield');const factor=g.speedMultiplier;
  g.pickups=[{x:g.player.x+4,y:g.base-38,w:30,h:30,type:'heal',taken:false}];g.update(1/120);assert.equal(g.health,2);assert.equal(g.events.filter(e=>e.type==='heal').length,1);g.update(1/120);assert.equal(g.health,2);
  g.pickups.push({x:g.player.x+100,y:g.base-84,w:30,h:30,type:'heal',taken:false});g.applyPowerup('heal');assert.equal(g.health,3);assert.ok(!g.pickups.some(item=>item.type==='heal'));const count=g.events.length;assert.equal(g.applyPowerup('heal'),false);assert.equal(g.health,3);assert.equal(g.events.length,count);assert.equal(g.speedMultiplier,factor);assert.ok(g.effects.shieldTime>0);g.start();assert.equal(g.health,3);
});
test('heart packs spawn only after health is lost and disappear when health is full',()=>{
  const g=run();for(let i=0;i<25;i++){g.camera=i*1400;g.generate();assert.ok(!g.pickups.some(item=>item.type==='heal'));}
  g.health=2;for(let i=25;i<40;i++){g.camera=i*1400;g.generate();}assert.ok(g.pickups.some(item=>item.type==='heal'));
  g.applyPowerup('heal');assert.equal(g.health,3);assert.ok(!g.pickups.some(item=>item.type==='heal'));
  g.camera=0;g.player.x=g.anchor();g.pickups=[{x:g.player.x+4,y:g.base-38,w:30,h:30,type:'heal',taken:false}];g.platforms=[{x:-200,y:g.base,w:100000,seed:1}];g.obstacles=[];g.events=[];g.update(1/120);assert.equal(g.health,3);assert.equal(g.pickups[0].taken,false);assert.ok(!g.events.some(e=>e.type==='heal'));
});
test('power-up timers freeze while paused and reset for a new run',()=>{
  const g=flat();g.applyPowerup('fast');g.applyPowerup('shield');g.pause();advance(g,2);assert.equal(g.effects.speedTime,8);assert.equal(g.effects.shieldTime,6);g.pause();advance(g,.5);assert.ok(g.effects.speedTime<8);g.start();assert.equal(g.speedMultiplier,1);assert.equal(g.effects.shieldTime,0);
});
test('invincibility blocks collisions, catches falls, and wears off',()=>{
  const g=flat();g.health=1;g.applyPowerup('shield');g.obstacles=[{x:g.player.x+20,y:g.base-64,w:30,h:64,type:'tall',hit:false}];advance(g,.3);assert.equal(g.health,1);assert.ok(g.events.some(e=>e.type==='shieldBlock'));g.obstacles=[];advance(g,6);assert.equal(g.effects.shieldTime,0);g.obstacles=[{x:g.player.x+20,y:g.base-26,w:28,h:26,type:'rock',hit:false}];advance(g,.3);assert.equal(g.state,'dead');
  const gap=run();gap.platforms[0].w=450;gap.platforms.splice(1);gap.obstacles=[];gap.applyPowerup('shield');advance(gap,2);assert.equal(gap.state,'playing');assert.equal(gap.health,3);assert.ok(gap.events.some(e=>e.type==='shieldSave'));
});
test('the maximum-height obstacle can be jumped at normal, half, and doubled speeds',()=>{
  for(const distance of [0,1000])for(const power of [null,'slow','fast']){const g=flat();g.distance=distance;g.baseSpeed=paceAt(distance);if(power)g.applyPowerup(power);else g.speed=g.baseSpeed;g.obstacles=[{x:g.player.x+g.speed*.24+22,y:g.base-MAX_HAZARD_HEIGHT,w:30,h:MAX_HAZARD_HEIGHT,type:'tall',hit:false}];g.jump();advance(g,power==='slow'?1.4:.9);assert.equal(g.health,3,`distance=${distance} power=${power}`);}
});
test('the longest uphill gap remains clearable with a double jump at half starting speed',()=>{
  const g=flat();g.platforms=[{x:-200,y:g.base,w:450,seed:1},{x:400,y:g.base-32,w:10000,seed:2}];g.applyPowerup('slow');g.jump();advance(g,.55);g.jump();advance(g,1.25);assert.equal(g.state,'playing');assert.equal(g.player.grounded,true);assert.ok(g.player.x+g.player.w>400);
});
test('flying hazards move toward the runner and low flights can be jumped',()=>{
  const g=flat();g.obstacles=[{x:g.player.x+100,y:g.base-40,w:38,h:24,type:'flying',vx:-80,leftLimit:0,active:false,hit:false}];const firstX=g.obstacles[0].x;advance(g,.1);assert.ok(g.obstacles[0].x<firstX);advance(g,.4);assert.equal(g.health,2);
  const jump=flat();jump.obstacles=[{x:jump.player.x+100,y:jump.base-40,w:38,h:24,type:'flying',vx:-80,leftLimit:0,active:false,hit:false}];jump.jump();advance(jump,.6);assert.equal(jump.health,3);
});
test('double speed uses substeps so narrow moving obstacles cannot be skipped',()=>{
  const g=flat();g.distance=2000;g.baseSpeed=paceAt(g.distance);g.applyPowerup('fast');g.obstacles=[{x:g.player.x+43,y:g.base-38,w:12,h:38,type:'flying',vx:-100,leftLimit:0,active:true,hit:false}];g.update(.1);assert.equal(g.health,2);
});
test('all power-up types and varied bounded obstacle heights are generated in safe lanes',()=>{
  let seed=25;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const g=new Run(960,540,random),types=new Set(),heights=new Set();
  for(let i=0;i<70;i++){g.health=2;g.camera=i*1300;g.generate();for(const o of g.obstacles){if(o.type==='tall'){assert.ok(o.h<=MAX_HAZARD_HEIGHT);heights.add(o.h);}types.add(o.type);}for(const item of g.pickups){const p=g.platforms.find(p=>item.x>=p.x&&item.x+item.w<=p.x+p.w);assert.ok(p);assert.ok(item.y+item.h<p.y-38);assert.ok(!g.obstacles.some(o=>o.x>=p.x&&o.x<p.x+p.w&&Math.abs(o.x-item.x)<160));types.add(item.type);}}
  for(const type of ['fast','slow','shield','heal','flying','pair','tall'])assert.ok(types.has(type));assert.ok(heights.size>5);
});
