const {launch,attach,sleep}=require('./cdp');(async()=>{const p=await launch();const b=await attach();await b.send('Page.enable');await b.send('DOM.enable');await b.send('CSS.enable');await b.metrics(1150,880,false);
await b.goto('http://127.0.0.1:4320/review/fonts2.html');await sleep(3500);await b.evaluate('document.fonts.ready.then(()=>1)');await sleep(500);
const doc=await b.send('DOM.getDocument',{depth:-1});const {nodeIds}=await b.send('DOM.querySelectorAll',{nodeId:doc.root.nodeId,selector:'h1'});
for(const n of nodeIds){const r=await b.send('CSS.getPlatformFontsForNode',{nodeId:n});console.log(r.fonts.map(f=>f.familyName).join(','))}
await b.shot('fonts2.png');p.kill();process.exit(0)})();
