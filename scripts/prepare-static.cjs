const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const output=html.replace(/(src|href)="dist\/([^\"]+)"/g,'$1="$2"');
fs.writeFileSync(path.join(root,'dist','index.html'),output);
console.log('Prepared dist/index.html from the root index.html.');
