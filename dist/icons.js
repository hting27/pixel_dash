(function(root){
  'use strict';
  // Shared integer-pixel art for both world pickups and HUD indicators.
  const shapes={fast:[],slow:[],shield:[],heal:[]};
  for(const type of ['fast','slow']){
    const widths=type==='fast'?[26,20,14]:[14,20,26];
    widths.forEach((width,tier)=>{
      const left=(32-width)/2,steps=(width-2)/4;
      for(let i=0;i<=steps;i++){
        const y=tier*10+(type==='fast'?steps-i:i);
        shapes[type].push([left+i*2,y,2,3],[30-left-i*2,y,2,3]);
      }
    });
  }
  const shieldRows=['    ########    ','  ############  ','################','################','################','################','################',' ############## ',' ############## ','  ############  ','  ############  ','   ##########   ','    ########    ','     ######     ','      ####      ','       ##       '];
  shieldRows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='#')shapes.shield.push([x*2,y*2,2,2]);}));
  const heartRows=['  ####    ####  ',' ######  ###### ','################','################','################','################',' ############## ','  ############  ','   ##########   ','    ########    ','     ######     ','      ####      ','       ##       '];
  heartRows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='#')shapes.heal.push([x*2,y*2+3,2,2]);}));
  const colors={fast:'#4fae65',slow:'#df5e62',shield:'#87939f',heal:'#e66870'};
  function draw(ctx,type,x,y,size=32){
    const scale=size/32;ctx.fillStyle='#344554';
    for(const [rx,ry,w,h] of shapes[type])ctx.fillRect(Math.round(x+(rx+1)*scale),Math.round(y+(ry+1)*scale),Math.ceil(w*scale),Math.ceil(h*scale));
    ctx.fillStyle=colors[type];
    for(const [rx,ry,w,h] of shapes[type])ctx.fillRect(Math.round(x+rx*scale),Math.round(y+ry*scale),Math.ceil(w*scale),Math.ceil(h*scale));
    if(type==='shield'){ctx.fillStyle='#c7cdd0';ctx.fillRect(Math.round(x+6*scale),Math.round(y+6*scale),Math.ceil(4*scale),Math.ceil(13*scale));ctx.fillStyle='#727d89';ctx.fillRect(Math.round(x+22*scale),Math.round(y+8*scale),Math.ceil(3*scale),Math.ceil(12*scale));}
    if(type==='heal'){ctx.fillStyle='#ffaaa0';ctx.fillRect(Math.round(x+6*scale),Math.round(y+7*scale),Math.ceil(5*scale),Math.ceil(3*scale));ctx.fillRect(Math.round(x+4*scale),Math.round(y+10*scale),Math.ceil(3*scale),Math.ceil(5*scale));}
  }
  function svg(type){const pixels=shapes[type].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');return `<svg class="pickup-icon" viewBox="0 0 33 33" aria-hidden="true" shape-rendering="crispEdges"><g fill="#344554" transform="translate(1 1)">${pixels}</g><g fill="${colors[type]}">${pixels}</g>${type==='shield'?'<path fill="#c7cdd0" d="M6 6h4v13H6z"/><path fill="#727d89" d="M22 8h3v12h-3z"/>':type==='heal'?'<path fill="#ffaaa0" d="M6 7h5v3H6zM4 10h3v5H4z"/>':''}</svg>`;}
  const api={draw,svg};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelDashIcons=api;
})(typeof window!=='undefined'?window:globalThis);
