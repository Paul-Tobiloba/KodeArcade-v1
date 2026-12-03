// Static-SVG review only. Does not generate or edit native RML.
const path=require('path');
const fs=require('fs');
const {createRequire}=require('module');
const runtimeRequire=createRequire(path.join(process.env.CODEX_NODE_MODULES,'package.json'));
const sharp=runtimeRequire('sharp');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'output/adventure-cast');
const projects=['byte','dash','gigi','milo','fix','nova','pip','customers'];
(async()=>{
 const inputs=projects.flatMap(slug=>fs.readdirSync(path.join(root,'assets/rive',slug,'fallback')).filter(n=>n.endsWith('.svg')).map(n=>path.join(root,'assets/rive',slug,'fallback',n)));
 const all=[];let largest=null;
 for(let i=0;i<inputs.length;i++){
  const buf=await sharp(inputs[i]).resize(104,112,{fit:'contain',background:'#f7f4ff'}).flatten({background:'#f7f4ff'}).png().toBuffer();
  const label=path.basename(inputs[i],'.svg');
  const text=Buffer.from(`<svg width="216" height="140"><text x="6" y="132" font-size="11" fill="#241259">${label}</text></svg>`);
  const cell=await sharp({create:{width:216,height:140,channels:3,background:'#f7f4ff'}}).composite([{input:buf,left:56,top:0},{input:text,left:0,top:0}]).png().toBuffer();
  all.push({input:cell,left:(i%6)*216,top:Math.floor(i/6)*140});
 }
 await sharp({create:{width:1296,height:Math.ceil(inputs.length/6)*140,channels:3,background:'#f7f4ff'}}).composite(all).png().toFile(path.join(out,'fallback-review.png'));
 console.log('Rendered',inputs.length,'fallback SVGs.');
})();
