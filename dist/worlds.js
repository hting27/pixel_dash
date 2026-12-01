(function(root){
  'use strict';
  const names=['WINDY MEADOWS','VOLCANIC RIDGE','LUNAR WASTES','FROSTBOUND PEAKS','AMBER DUNES','CRYSTAL HOLLOW','NEON HORIZON'];
  const details=['A WORLD WITHOUT END','FOLLOW THE MOLTEN HORIZON','ONE MORE GIANT LEAP','RUN THROUGH THE SNOWFALL','CHASE THE DESERT SUN','WHERE THE EARTH GLOWS','AFTER DARK, KEEP RUNNING'];
  const tokens=['meadow','volcano','moon','snow','desert','crystal','city'];
  const tones=[null,null,null,
    ['#7194a8','#91b1bd','#4b6e89','#e1f7ef','#a5d6df','#6097b2'],
    ['#ad7752','#c79564','#80583e','#ffe2a0','#e9b56b','#b48250'],
    ['#53436e','#73618c','#332e51','#b7f4e6','#75cdd0','#4b7899'],
    ['#4f526b','#6c6d8a','#30384c','#b5f3e9','#5cbec6','#397d98']];
  const palettes=tones.map(t=>t?{'#776553':t[0],'#8f7659':t[1],'#6c5c51':t[2],'#a08763':t[1],'#514e48':t[2],'#9b815e':t[1],'#826c54':t[0],'#756453':t[0],'#655849':t[2],'#5d584f':t[2],'#a6c76a':t[3],'#74a25e':t[4],'#4e7e55':t[5],'#5f8a51':t[5],'#86aa59':t[4],'#99bd62':t[3],'#86ae5c':t[4],'#5f8b54':t[5],'#e9d989':t[3],'#f0e4cb':t[3],'#9a9a5e':t[1],'#7f8b53':t[0],'#88b15f':t[4],'#5d8d51':t[5],'#91a55d':t[4],'#658451':t[5]}:null);
  function draw(scene,a){
    if(scene<3)return false;
    const {rect:r,poly:p,mountain:m,pine,cloud,W,H,base:b,camera:c,time:t,hash,wrap}=a;
    if(scene===3){
      r(0,0,W,H,'#6e9cb7');r(0,b*.35,W,H,'#9fc5d2');r(0,b*.7,W,H,'#c3dce0');r(W*.78,68,35,35,'#e5f0df');
      for(let i=-1;i<W/330+2;i++){const x=i*330-wrap(c*.09,330);m(x,b+10,460,190+hash(i+42)*60,'#7b9aac','#e8f4e8');}
      for(let i=-1;i<W/250+2;i++){const x=i*250-wrap(c*.2,250);m(x,b+36,330,120+hash(i+24)*45,'#91b3c2','#d8ece7');}
      r(0,b+32,W,H,'#b3ccd0');for(let i=-1;i<W/80+2;i++)pine(i*80-wrap(c*.3,80),b+26,.55+hash(i)*.45,'#598290');
      for(let i=0;i<55;i++){const x=wrap(hash(i+10)*W-t*(9+hash(i)*9)-c*.035,W),y=wrap(hash(i+100)*H+t*(12+hash(i)*18),H);r(x,y,i%4===0?3:2,2,'#e9f4e9');}
    }else if(scene===4){
      r(0,0,W,H,'#b67889');r(0,b*.35,W,H,'#d99b8a');r(0,b*.65,W,H,'#edba8c');r(W*.74,72,62,50,'#ffdf9d');r(W*.74+7,65,48,65,'#ffdf9d');
      for(let i=0;i<5;i++)cloud(wrap(i*280-c*.03,W+250)-120,55+hash(i)*100,.7,.65);
      for(let layer=0;layer<3;layer++){const points=[[0,H]];for(let x=0;x<=W+12;x+=12){const y=b-60+layer*35-Math.sin((x+c*(.07+layer*.08))*.007+layer)*38;points.push([x,y],[x+12,y]);}points.push([W,H]);p(points,['#c38a6b','#d39c73','#bc8a63'][layer]);}
      for(let i=-1;i<W/400+1;i++){const x=i*400+170-wrap(c*.3,400);r(x,b-48,8,78,'#7f775b');r(x+3,b-56,5,55,'#a18d65');p([[x+3,b-57],[x-38,b-71],[x-56,b-50],[x-20,b-58]],'#647b66');p([[x+3,b-57],[x+30,b-78],[x+58,b-60],[x+25,b-64]],'#738568');p([[x+3,b-57],[x-2,b-84],[x-23,b-92],[x-15,b-72]],'#87916d');}
    }else if(scene===5){
      r(0,0,W,H,'#292a49');r(0,b*.4,W,H,'#3c365c');r(0,b*.75,W,H,'#51446d');
      for(let i=-1;i<W/110+1;i++){const x=i*110-wrap(c*.06,110);p([[x,0],[x+72,0],[x+49,70+hash(i)*70],[x+29,37]],'#252640');}
      for(let i=-1;i<W/250+1;i++){const x=i*250-wrap(c*.12,250);m(x,b+30,360,120+hash(i)*100,'#54496f');}
      r(0,b+32,W,H,'#514663');
      for(let i=-1;i<W/150+1;i++){const x=i*150+30-wrap(c*.3,150),h=44+hash(i+3)*60;p([[x,b+25],[x+3,b-h],[x+19,b-h-12],[x+33,b+25]],'#71c4ca');p([[x+19,b-h-12],[x+33,b+25],[x+18,b+25]],'#467eaa');p([[x-20,b+25],[x-27,b-22],[x-15,b-35],[x+2,b+25]],'#b49add');r(x+8,b-h+7,3,h*.7,'#c4efe4');}
      for(let i=0;i<35;i++){const x=wrap(hash(i+30)*W-c*.08+t*5,W),y=hash(i+70)*b+Math.sin(t+i)*6;r(x,y,2,2,i%2?'#b9eee4':'#d5b9f0');}
    }else{
      r(0,0,W,H,'#172b46');r(0,b*.36,W,H,'#303654');r(0,b*.7,W,H,'#4a4162');r(W*.78,66,43,43,'#d6c5d7');
      for(let layer=0;layer<2;layer++)for(let i=-1;i<W/70+2;i++){const x=i*70-wrap(c*(.07+layer*.1),70),height=50+hash(i+layer*41)*140,y=b+24-height;r(x,y,58,height,layer?'#334359':'#29354e');r(x+19,y-9,3,10,'#49677c');for(let row=0;row<height/17-1;row++)for(let col=0;col<3;col++){if(hash(i*80+row*7+col)>.35)r(x+7+col*15,y+10+row*17,5,7,layer?'#79b7b4':'#7a839b');}if(i%3===0){r(x+4,y+20,46,4,'#d592b8');r(x+4,y+25,3,21,'#d592b8');}}
      r(0,b+22,W,H,'#4e546c');for(let i=-1;i<W/175+1;i++){const x=i*175-wrap(c*.35,175);r(x,b-29,3,55,'#859ba5');r(x-8,b-30,20,4,'#adf4de');r(x-4,b-26,12,3,'#648e9c');}
      for(let i=0;i<15;i++){const x=wrap(i*137+t*(i%2?13:-18)-c*.08,W+100)-50,y=100+hash(i)*120;r(x,y,15,3,i%2?'#d6a2c9':'#8dd4d4');r(x+2,y+3,11,2,'#4a697d');}
    }
    return true;
  }
  root.PixelDashWorlds={names,details,tokens,palettes,draw};
})(window);
