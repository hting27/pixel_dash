(function(root){
  'use strict';
  const GRAVITY=1550, JUMP=-550, SECOND_JUMP=-490;
  const paceAt=seconds=>230+210*(1-Math.exp(-Math.max(0,seconds)/65));
  function sceneAt(distance){const section=Math.floor(distance/450);const t=Math.max(0,Math.min(1,(distance%450-350)/100));return {from:section%3,to:(section+1)%3,mix:t*t*(3-2*t)};}
  function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  class Run {
    constructor(width=960,height=540,random=Math.random){this.random=random;this.resize(width,height);this.reset();}
    resize(width,height){const old=this.base;this.width=width;this.height=height;this.base=height-128;if(old!==undefined){const d=this.base-old;for(const p of this.platforms||[])p.y+=d;for(const c of this.coins||[])c.y+=d;for(const o of this.obstacles||[])o.y+=d;if(this.player)this.player.y+=d;}}
    reset(){this.camera=0;this.distance=0;this.time=0;this.speed=paceAt(0);this.health=3;this.coinCount=0;this.score=0;this.state='ready';this.cause='';this.events=[];this.platforms=[{x:-200,y:this.base,w:1080,seed:1}];this.obstacles=[{x:365,y:this.base-118,w:40,h:32,type:'overhead',hit:false},{x:610,y:this.base-28,w:56,h:28,type:'pair',hit:false}];this.coins=[];this.particles=[];this.player={x:this.anchor(),y:this.base-38,w:22,h:38,vy:0,grounded:true,jumps:0,invincible:0,coyote:.1,buffer:0};for(let i=0;i<5;i++)this.coins.push({x:340+i*35,y:this.base-29,w:14,h:18,taken:false});this.generate();}
    anchor(){return Math.min(200,this.width*.22);}
    start(){this.reset();this.state='playing';}
    pause(){if(this.state==='playing')this.state='paused';else if(this.state==='paused')this.state='playing';}
    jump(){if(this.state!=='playing')return false;const p=this.player;if(p.grounded||p.coyote>0||p.jumps<2){const second=!(p.grounded||p.coyote>0);p.vy=second?SECOND_JUMP:JUMP;p.jumps=second?2:1;p.grounded=false;p.coyote=0;p.buffer=0;this.events.push({type:second?'doubleJump':'jump',x:p.x,y:p.y+p.h});return true;}p.buffer=.12;return false;}
    generate(){let last=this.platforms[this.platforms.length-1];while(last.x+last.w<this.camera+this.width+700){const r=()=>this.random();const difficulty=Math.max(0,Math.min(1,(this.speed-230)/210));const gap=72+difficulty*15+r()*(38+difficulty*25);const width=350+r()*340;const y=this.base-Math.floor(r()*3)*16;const next={x:last.x+last.w+gap,y,w:width,seed:Math.floor(r()*65536)};this.platforms.push(next);const pattern=r();const ox=next.x+120+r()*Math.max(0,width-290);let groundHazard=false;
      if(pattern<.3){this.obstacles.push({x:ox,y:y-118,w:40,h:32,type:'overhead',hit:false});}
      else if(pattern<.62){groundHazard=true;this.obstacles.push({x:ox,y:y-28,w:56,h:28,type:'pair',hit:false});}
      else if(pattern<.88){groundHazard=true;const h=r()<.5?26:34;this.obstacles.push({x:ox,y:y-h,w:h===26?28:24,h,type:h===26?'rock':'stump',hit:false});}
      const cx=next.x+38;for(let j=0;j<5;j++){const x=cx+j*34;let cy=y-29;if(groundHazard&&x+14>ox-70&&x<ox+126)cy=y-80-Math.max(0,1-Math.abs(x-(ox+28))/100)*22;this.coins.push({x,y:cy,w:14,h:18,taken:false});}
      if(r()<.7){const center=last.x+last.w+gap/2;for(let j=-1;j<=1;j++)this.coins.push({x:center+j*27,y:Math.min(last.y,y)-77-Math.max(0,1-Math.abs(j))*18,w:14,h:18,taken:false});}last=next;}}
    die(cause){if(this.state!=='playing')return;this.state='dead';this.cause=cause;this.events.push({type:'die',cause});}
    update(dt){if(this.state!=='playing')return;dt=Math.min(dt,1/30);const p=this.player;this.time+=dt;this.speed=paceAt(this.time);const dx=this.speed*dt;this.camera+=dx;this.distance+=dx/10;p.x=this.camera+this.anchor();p.invincible=Math.max(0,p.invincible-dt);p.buffer=Math.max(0,p.buffer-dt);p.coyote=Math.max(0,p.coyote-dt);const oldBottom=p.y+p.h;p.vy+=GRAVITY*dt;p.y+=p.vy*dt;p.grounded=false;
      for(const ground of this.platforms){if(p.x+p.w-3>ground.x&&p.x+3<ground.x+ground.w&&oldBottom<=ground.y+1&&p.y+p.h>=ground.y&&p.vy>=0){p.y=ground.y-p.h;p.vy=0;p.grounded=true;p.coyote=.1;p.jumps=0;break;}}
      if(!p.grounded&&p.jumps===0&&p.coyote===0)p.jumps=1;
      if(p.grounded&&p.buffer>0)this.jump();
      const body={x:p.x+4,y:p.y+3,w:p.w-8,h:p.h-5};
      for(const c of this.coins){if(!c.taken&&overlap({x:body.x-4,y:body.y-4,w:body.w+8,h:body.h+8},c)){c.taken=true;this.coinCount++;this.events.push({type:'coin',x:c.x+7,y:c.y+9});}}
      for(const o of this.obstacles){if(!o.hit&&p.invincible===0&&overlap(body,{x:o.x+3,y:o.y+3,w:o.w-6,h:o.h-3})){o.hit=true;this.health--;p.invincible=1.45;this.events.push({type:'hit',x:p.x,y:p.y+16});if(this.health<=0)this.die('obstacle');}}
      this.score=Math.floor(this.distance)+this.coinCount*25;
      if(p.y>this.height+70)this.die('fall');
      this.generate();const cutoff=this.camera-250;this.platforms=this.platforms.filter(o=>o.x+o.w>cutoff);this.obstacles=this.obstacles.filter(o=>o.x+o.w>cutoff);this.coins=this.coins.filter(c=>!c.taken&&c.x>cutoff);
    }
  }
  const api={Run,overlap,paceAt,sceneAt,GRAVITY,JUMP,SECOND_JUMP};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelDashCore=api;
})(typeof window!=='undefined'?window:globalThis);
