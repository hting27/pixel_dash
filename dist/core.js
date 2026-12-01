(function(root){
  'use strict';
  const GRAVITY=1550,JUMP=-550,SECOND_JUMP=-490,MAX_HAZARD_HEIGHT=64,SCENE_COUNT=7;
  const POWERUPS={fast:{duration:8,multiplier:2},slow:{duration:8,multiplier:.5},shield:{duration:6},heal:{hearts:1}};
  const paceAt=distance=>230*Math.min(2,Math.pow(1.02,Math.floor(Math.max(0,distance)/1000)));
  function sceneAt(distance,order){const section=Math.floor(distance/450),t=Math.max(0,Math.min(1,(distance%450-350)/100)),at=i=>order?order[i%SCENE_COUNT]:i%SCENE_COUNT;return {from:at(section),to:at(section+1),mix:t*t*(3-2*t)};}
  function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  class Run {
    constructor(width=960,height=540,random=Math.random){this.random=random;this.resize(width,height);this.reset();}
    resize(width,height){const old=this.base;this.width=width;this.height=height;this.base=height-128;if(old!==undefined){const d=this.base-old;for(const list of [this.platforms,this.coins,this.obstacles,this.pickups])for(const item of list||[])item.y+=d;if(this.player)this.player.y+=d;}}
    reset(){
      const previousScene=this.sceneOrder?.[0];this.sceneOrder=Array.from({length:SCENE_COUNT},(_,i)=>i);
      for(let i=SCENE_COUNT-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[this.sceneOrder[i],this.sceneOrder[j]]=[this.sceneOrder[j],this.sceneOrder[i]];}
      if(this.sceneOrder[0]===previousScene)[this.sceneOrder[0],this.sceneOrder[1]]=[this.sceneOrder[1],this.sceneOrder[0]];
      this.scenerySeed=Math.floor(this.random()*65536);
      this.camera=0;this.distance=0;this.time=0;this.baseSpeed=paceAt(0);this.speed=this.baseSpeed;this.health=3;this.coinCount=0;this.score=0;this.state='ready';this.cause='';this.events=[];this.platformSerial=0;this.powerupSerial=1;
      this.effects={speedMode:null,speedTime:0,speedFactor:1,shieldTime:0};
      this.platforms=[{x:-200,y:this.base,w:1580+Math.floor(this.random()*180),seed:this.scenerySeed}];
      const ox=this.anchor()+420+Math.floor(this.random()*80),kind=Math.floor(this.random()*3),h=kind===0?28:kind===1?44+Math.floor(this.random()*21):26;
      this.obstacles=[{x:this.anchor()+155+Math.floor(this.random()*70),y:this.base-118,w:40,h:32,type:'overhead',hit:false},{x:ox,y:this.base-h,w:kind===0?56:kind===1?30:28,h,type:['pair','tall','rock'][kind],hit:false}];
      this.coins=[];this.pickups=[{x:ox+220,y:this.base-84,w:30,h:30,type:['fast','slow','shield'][Math.floor(this.random()*3)],taken:false}];
      this.player={x:this.anchor(),y:this.base-38,w:22,h:38,vy:0,grounded:true,jumps:0,invincible:0,coyote:.1,buffer:0,gravityScale:1};
      for(let i=0;i<5;i++)this.coins.push({x:340+i*35,y:this.base-29,w:14,h:18,taken:false});this.generate();
    }
    anchor(){return Math.min(200,this.width*.22);}
    get speedMultiplier(){return this.effects.speedTime>0?this.effects.speedFactor:1;}
    start(){this.reset();this.state='playing';}
    pause(){if(this.state==='playing')this.state='paused';else if(this.state==='paused')this.state='playing';}
    jump(){
      if(this.state!=='playing')return false;const p=this.player;
      if(p.grounded||p.coyote>0||p.jumps<2){const second=!(p.grounded||p.coyote>0);p.gravityScale=Math.min(1,this.speedMultiplier);p.vy=(second?SECOND_JUMP:JUMP)*Math.sqrt(p.gravityScale);p.jumps=second?2:1;p.grounded=false;p.coyote=0;p.buffer=0;this.events.push({type:second?'doubleJump':'jump',x:p.x,y:p.y+p.h});return true;}
      p.buffer=.12;return false;
    }
    applyPowerup(type){
      if(!POWERUPS[type])return false;
      if(type==='heal'){if(this.health>=3)return false;const before=this.health;this.health=Math.min(3,this.health+POWERUPS.heal.hearts);if(this.health===3)this.pickups=this.pickups.filter(item=>item.type!=='heal');this.events.push({type:'heal',amount:this.health-before,x:this.player.x+10,y:this.player.y});return true;}
      if(type==='shield')this.effects.shieldTime=POWERUPS.shield.duration;
      else{this.effects.speedFactor=this.speedMultiplier*POWERUPS[type].multiplier;this.effects.speedMode=type;this.effects.speedTime=POWERUPS[type].duration;}
      this.speed=this.baseSpeed*this.speedMultiplier;this.events.push({type:'powerup',powerup:type,x:this.player.x+10,y:this.player.y});return true;
    }
    generate(){
      let last=this.platforms[this.platforms.length-1];
      while(last.x+last.w<this.camera+this.width+1000){
        const r=()=>this.random(),difficulty=Math.max(0,Math.min(1,(this.baseSpeed-230)/210));
        const gap=72+difficulty*15+r()*(38+difficulty*25),powerLane=++this.platformSerial%4===2;
        const width=powerLane?620+r()*150:500+r()*260,y=this.base-Math.floor(r()*3)*16;
        const next={x:last.x+last.w+gap,y,w:width,seed:Math.floor(r()*65536)};this.platforms.push(next);
        const pattern=r(),ox=next.x+170+r()*Math.max(0,width-390);let hazard=null;
        if(powerLane){const planned=['heal','fast','heal','slow','heal','shield'][this.powerupSerial++%6],type=planned==='heal'&&this.health>=3?['fast','slow','shield'][Math.floor(r()*3)]:planned;this.pickups.push({x:next.x+width*.5,y:y-84,w:30,h:30,type,taken:false});}
        else if(pattern<.2)hazard={x:ox,y:y-118,w:40,h:32,type:'overhead',hit:false};
        else if(pattern<.4)hazard={x:ox,y:y-28,w:56,h:28,type:'pair',hit:false};
        else if(pattern<.62){const h=44+Math.floor(r()*21);hazard={x:ox,y:y-h,w:30,h,type:'tall',hit:false};}
        else if(pattern<.8){const low=r()<.5;hazard={x:next.x+width-150,y:y-(low?40:100),w:38,h:24,type:'flying',vx:-(65+r()*35),active:false,leftLimit:next.x+150,hit:false,seed:next.seed};}
        else if(pattern<.94){const h=r()<.5?26:34;hazard={x:ox,y:y-h,w:h===26?28:24,h,type:h===26?'rock':'stump',hit:false};}
        if(hazard)this.obstacles.push(hazard);
        for(let j=0;j<5;j++){const x=next.x+38+j*34;let cy=y-29;if(hazard&&!['overhead','flying'].includes(hazard.type)&&x+14>hazard.x-80&&x<hazard.x+hazard.w+80)cy=y-Math.max(80,hazard.h+28);this.coins.push({x,y:cy,w:14,h:18,taken:false});}
        if(r()<.7){const center=last.x+last.w+gap/2;for(let j=-1;j<=1;j++)this.coins.push({x:center+j*27,y:Math.min(last.y,y)-77-Math.max(0,1-Math.abs(j))*18,w:14,h:18,taken:false});}
        last=next;
      }
    }
    die(cause){if(this.state!=='playing')return;this.state='dead';this.cause=cause;this.events.push({type:'die',cause});}
    update(dt){if(this.state!=='playing'||!Number.isFinite(dt)||dt<=0)return;let remaining=Math.min(dt,.1);while(remaining>1e-8&&this.state==='playing'){const step=Math.min(remaining,1/120,4/Math.max(1,paceAt(this.distance)*this.speedMultiplier+100));this.step(step);remaining-=step;}}
    step(dt){
      const p=this.player;this.time+=dt;
      this.effects.speedTime=Math.max(0,this.effects.speedTime-dt);this.effects.shieldTime=Math.max(0,this.effects.shieldTime-dt);
      if(this.effects.speedTime===0){this.effects.speedMode=null;this.effects.speedFactor=1;}
      this.baseSpeed=paceAt(this.distance);this.speed=this.baseSpeed*this.speedMultiplier;
      const dx=this.speed*dt;this.camera+=dx;this.distance+=dx/10;p.x=this.camera+this.anchor();
      this.baseSpeed=paceAt(this.distance);this.speed=this.baseSpeed*this.speedMultiplier;
      p.invincible=Math.max(0,p.invincible-dt);p.buffer=Math.max(0,p.buffer-dt);p.coyote=Math.max(0,p.coyote-dt);
      for(const o of this.obstacles){if(o.type!=='flying'||o.expired)continue;if(o.x<this.camera+Math.max(this.width,this.speed*1.6)+180)o.active=true;if(o.active)o.x+=o.vx*dt;if(o.x<o.leftLimit)o.expired=true;}
      const oldBottom=p.y+p.h;p.vy+=GRAVITY*(p.gravityScale||1)*dt;p.y+=p.vy*dt;p.grounded=false;
      for(const ground of this.platforms){if(p.x+p.w-3>ground.x&&p.x+3<ground.x+ground.w&&oldBottom<=ground.y+1&&p.y+p.h>=ground.y&&p.vy>=0){p.y=ground.y-p.h;p.vy=0;p.grounded=true;p.coyote=.1;p.jumps=0;p.gravityScale=1;break;}}
      if(!p.grounded&&p.jumps===0&&p.coyote===0)p.jumps=1;
      if(p.grounded&&p.buffer>0)this.jump();
      const body={x:p.x+4,y:p.y+3,w:p.w-8,h:p.h-5};
      for(const c of this.coins){if(!c.taken&&overlap({x:body.x-4,y:body.y-4,w:body.w+8,h:body.h+8},c)){c.taken=true;this.coinCount++;this.events.push({type:'coin',x:c.x+7,y:c.y+9});}}
      for(const item of this.pickups){if(!item.taken&&(item.type!=='heal'||this.health<3)&&overlap(body,item)){item.taken=true;this.applyPowerup(item.type);}}
      for(const o of this.obstacles){if(o.hit||o.expired||!overlap(body,{x:o.x+3,y:o.y+3,w:o.w-6,h:o.h-3}))continue;
        if(this.effects.shieldTime>0){o.hit=true;this.events.push({type:'shieldBlock',x:o.x+o.w/2,y:o.y+o.h/2});continue;}
        if(p.invincible===0){o.hit=true;this.health--;p.invincible=1.45;this.events.push({type:'hit',x:p.x,y:p.y+16});if(this.health<=0)this.die('obstacle');}}
      this.score=Math.floor(this.distance)+this.coinCount*25;
      if(p.y>this.height+70){if(this.effects.shieldTime>0){const safe=this.platforms.find(land=>land.x+land.w>p.x+20);p.y=(safe?.y??this.base)-p.h-16;p.vy=-220;p.jumps=0;p.gravityScale=1;p.invincible=.4;this.events.push({type:'shieldSave',x:p.x,y:p.y});}else this.die('fall');}
      this.generate();const cutoff=this.camera-250;this.platforms=this.platforms.filter(o=>o.x+o.w>cutoff);this.obstacles=this.obstacles.filter(o=>!o.expired&&o.x+o.w>cutoff);this.coins=this.coins.filter(c=>!c.taken&&c.x>cutoff);this.pickups=this.pickups.filter(c=>!c.taken&&c.x>cutoff);
    }
  }
  const api={Run,overlap,paceAt,sceneAt,GRAVITY,JUMP,SECOND_JUMP,MAX_HAZARD_HEIGHT,SCENE_COUNT,POWERUPS};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelDashCore=api;
})(typeof window!=='undefined'?window:globalThis);
