const {launch,attach,sleep}=require('./cdp');(async()=>{const p=await launch();const b=await attach();await b.send('Page.enable');await b.metrics(1440,900,false);
await b.goto('http://127.0.0.1:4320/index.html');await sleep(1500);await b.evaluate("document.querySelector('#theme').click(),1");
for(const [i,y] of [[0,900],[1,2600],[2,3900]]){await b.evaluate(`scrollTo(0,${y}),1`);await sleep(900);await b.shot(`shots/final/dark-${i}.jpg`,{format:'jpeg',quality:55})}p.kill();process.exit(0)})();
