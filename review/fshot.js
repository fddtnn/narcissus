const {launch,attach,sleep}=require('./cdp');(async()=>{const p=await launch();const b=await attach();await b.send('Page.enable');await b.metrics(1100,1300,false);
await b.goto('http://127.0.0.1:4320/review/'+(process.argv[2]||'fonts.html'));await sleep(3000);await b.shot(process.argv[3]||'fonts.png');p.kill();process.exit(0)})();
