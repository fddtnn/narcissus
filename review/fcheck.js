const {launch,attach,sleep}=require('./cdp');(async()=>{const p=await launch();const b=await attach();await b.send('Page.enable');await b.metrics(1440,900,false);
await b.goto('http://127.0.0.1:4320/index.html?lang=ar');await sleep(2500);
console.log(await b.evaluate(`(async()=>{await document.fonts.ready;return JSON.stringify({loaded:[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+' '+f.weight),markazi:document.fonts.check('500 40px "Markazi Text"','جمال'),h2:getComputedStyle(document.querySelector('h2')).fontFamily,body:getComputedStyle(document.body).fontFamily})})()`));
await b.evaluate(`scrollTo(0,0),1`);await sleep(500);await b.shot('zoom-hero.png',{clip:{x:700,y:40,width:740,height:560,scale:1}});p.kill();process.exit(0)})();
