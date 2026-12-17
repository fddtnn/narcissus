// node review/shots.js [tag]   (serve the site on 4320 first)
const path=require('path');const fs=require('fs');const {launch,attach,sleep}=require('./cdp');
const TAG=process.argv[2]||'before';const OUT=path.join(__dirname,'shots',TAG);fs.mkdirSync(OUT,{recursive:true});
const BASE=process.env.URL||'http://127.0.0.1:4320/index.html';
(async()=>{const proc=await launch();const b=await attach();await b.send('Page.enable');await b.send('Runtime.enable');const log=[];
async function page(lang,w,h,mobile){
  await b.metrics(w,h,mobile);await b.touch(mobile);await b.goto(BASE+'?lang='+lang);await sleep(1800);

  const info=await b.evaluate(`(()=>({h:document.documentElement.scrollHeight,ox:document.documentElement.scrollWidth>innerWidth+1,
    small:[...document.querySelectorAll('body *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.tagName+':'+getComputedStyle(e).fontSize+':'+e.textContent.trim().slice(0,20)).slice(0,15),
    tiny:[...document.querySelectorAll('button,a,input,select')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height,(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,14)]}).filter(r=>r[0]<44||r[1]<44).map(r=>r.map(x=>typeof x=='number'?Math.round(x):x).join('x')).slice(0,20)}))()`);
  log.push(`${lang} ${w}: h=${info.h} overflowX=${info.ox}\n small<12px: ${JSON.stringify(info.small)}\n targets<44: ${JSON.stringify(info.tiny)}`);
  for(let y=0,i=0;y<info.h;y+=h,i++){await b.evaluate(`scrollTo(0,${y}),1`);await sleep(900);
    await b.shot(path.join(OUT,`${lang}-${w}-${String(i).padStart(2,'0')}.jpg`),{format:'jpeg',quality:55});}
}
await page('en',1440,900,false);await page('ar',1440,900,false);await page('ar',390,844,true);await page('en',390,844,true);
console.log(log.join('\n'));proc.kill();process.exit(0);})().catch(e=>{console.error(e);process.exit(1)});
