(function(root){
  'use strict';
  function runner(ctx,x,y,{outfit:o,grounded=true,step=0,time=0,crown=false}){
    const r=(dx,dy,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+dx),Math.round(y+dy),Math.ceil(w),Math.ceil(h));};
    r(-10,19,14,5,o.scarfShade);r(-14,17+Math.sin(time*13)*2,9,4,o.scarf);r(-18,21,9,3,o.scarf);
    r(-3,20,9,17,'#645b56');r(-4,22,7,11,'#9b906e');r(-2,23,4,6,'#c0ae85');
    r(7,10,17,13,'#493f46');r(9,10,17,11,'#efbe92');r(20,12,7,6,'#f3c99b');r(20,11,2,4,'#293d4f');r(10,17,10,5,'#d89a7b');
    r(5,3,17,8,'#414c5b');r(7,0,15,4,o.cap);r(4,3,20,7,o.cap);r(3,8,27,4,o.capShade);r(6,6,18,3,o.band);r(6,1,4,5,o.capLight);
    r(6,22,17,13,o.coat);r(8,23,12,8,o.coatLight);r(7,20,17,5,o.scarf);r(13,23,9,3,o.scarfLight);r(7,33,17,4,'#be9a69');r(16,33,3,4,'#edce86');
    if(grounded){const arms=[-2,2,4,0][step];r(20,25+arms,6,9,o.coat);r(21,31+arms,6,5,'#edba8d');const a=[0,5,2,-3][step],b=[4,-2,0,5][step];r(7,36,6,5+a,o.pants);r(6,39+a,9,4,o.boots);r(17,36,6,5+b,o.pants);r(17,39+b,10,4,o.boots);}
    else{r(20,20,6,10,o.coat);r(23,18,5,5,'#f0be91');r(7,36,7,8,o.pants);r(2,41,12,4,o.boots);r(18,33,6,8,o.pants);r(22,37,8,4,o.boots);}
    if(crown){r(4,-16,4,7,'#a87630');r(12,-19,4,10,'#a87630');r(22,-16,4,7,'#a87630');r(5,-13,20,8,'#a87630');r(6,-15,2,8,'#ffe17a');r(13,-18,2,10,'#fff0a0');r(23,-15,2,8,'#ffe17a');r(7,-11,16,5,'#ffd05e');r(8,-5,14,2,'#e7aa42');r(13,-9,3,3,'#ec7b72');}
  }
  root.PixelDashArt={runner};
})(window);
