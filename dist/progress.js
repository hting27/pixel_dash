(function(root){
  'use strict';
  const SAVE_KEY='pixel-dash-save-v1';
  const OUTFITS=[
    {id:'explorer',name:'Trail Explorer',tag:'The original adventurer',price:0,cap:'#eee3bd',capLight:'#faf2d3',capShade:'#d1bd8e',band:'#798777',scarf:'#d36963',scarfLight:'#ee8e79',scarfShade:'#a94b51',coat:'#3b5d68',coatLight:'#587c83',pants:'#394853',boots:'#343d49'},
    {id:'moss',name:'Moss Ranger',tag:'Made for the meadow',price:2000,cap:'#8db969',capLight:'#c1d991',capShade:'#567a46',band:'#3c6148',scarf:'#f3ca69',scarfLight:'#ffe6a0',scarfShade:'#bf913d',coat:'#4c784f',coatLight:'#78a66a',pants:'#47513f',boots:'#333d37'},
    {id:'sunset',name:'Sunset Scout',tag:'Chase the golden hour',price:3500,cap:'#edb179',capLight:'#ffe0ac',capShade:'#b87554',band:'#8d4b55',scarf:'#9ed4d2',scarfLight:'#d4efdf',scarfShade:'#578f9a',coat:'#ac5c65',coatLight:'#e18680',pants:'#665363',boots:'#443e52'},
    {id:'sky',name:'Sky Courier',tag:'A little closer to the clouds',price:5000,cap:'#c4e8e9',capLight:'#f1ffff',capShade:'#84b1c4',band:'#457b9e',scarf:'#f2ce62',scarfLight:'#fff1a0',scarfShade:'#bd8f31',coat:'#497fa5',coatLight:'#7ab8d1',pants:'#375776',boots:'#283d56'},
    {id:'violet',name:'Violet Rogue',tag:'Leave a purple streak',price:7500,cap:'#b5a0dd',capLight:'#e1c9f6',capShade:'#776394',band:'#4c3f6c',scarf:'#e58fb8',scarfLight:'#ffbfda',scarfShade:'#a75582',coat:'#6c568f',coatLight:'#a18ac7',pants:'#4b4266',boots:'#322f49'},
    {id:'midnight',name:'Midnight Gold',tag:'For the endless explorer',price:10000,cap:'#45536c',capLight:'#7185a1',capShade:'#29394e',band:'#e6bc58',scarf:'#e5bc57',scarfLight:'#fff0a0',scarfShade:'#a98132',coat:'#303e57',coatLight:'#536981',pants:'#303549',boots:'#222b3c'}
  ];
  const integer=v=>Number.isSafeInteger(v)&&v>=0?v:0;
  class Profile {
    constructor(storage){this.storage=storage;this.saving=true;this.data={wallet:0,best:0,owned:['explorer'],equipped:'explorer'};
      try{const raw=storage?.getItem(SAVE_KEY);const saved=raw?JSON.parse(raw):null;const legacy=Number(storage?.getItem('pixel-dash-best'));
        if(saved&&typeof saved==='object'){this.data.wallet=integer(saved.wallet);this.data.best=integer(saved.best);this.data.owned=[...new Set(['explorer',...(Array.isArray(saved.owned)?saved.owned:[]).filter(id=>OUTFITS.some(o=>o.id===id))])];if(this.data.owned.includes(saved.equipped))this.data.equipped=saved.equipped;}
        this.data.best=Math.max(this.data.best,integer(legacy));
      }catch{this.saving=false;}
    }
    save(){try{if(!this.storage)throw new Error('Storage unavailable');this.storage.setItem(SAVE_KEY,JSON.stringify(this.data));this.saving=true;}catch{this.saving=false;}return this.saving;}
    earn(amount=1){amount=integer(amount);if(!amount)return false;this.data.wallet=Math.min(Number.MAX_SAFE_INTEGER,this.data.wallet+amount);this.save();return true;}
    buy(id){const item=OUTFITS.find(o=>o.id===id);if(!item)return 'unknown';if(this.data.owned.includes(id))return 'owned';if(this.data.wallet<item.price)return 'insufficient';this.data.wallet-=item.price;this.data.owned.push(id);this.data.equipped=id;this.save();return 'purchased';}
    equip(id){if(!this.data.owned.includes(id))return false;this.data.equipped=id;this.save();return true;}
    record(score){score=integer(score);if(score<=this.data.best)return false;this.data.best=score;this.save();return true;}
    outfit(){return OUTFITS.find(o=>o.id===this.data.equipped)||OUTFITS[0];}
  }
  const api={Profile,OUTFITS,SAVE_KEY};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PixelDashProgress=api;
})(typeof window!=='undefined'?window:globalThis);
