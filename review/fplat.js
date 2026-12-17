const {launch,attach,sleep}=require('./cdp');(async()=>{const p=await launch();const b=await attach();await b.send('Page.enable');await b.send('DOM.enable');await b.send('CSS.enable');await b.metrics(1440,900,false);
await b.goto('http://127.0.0.1:4320/index.html');await sleep(2500);
const doc=await b.send('DOM.getDocument',{depth:-1});
for(const sel of ['#headline','#services h2','.hero-copy p','.card h3']){const {nodeId}=await b.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:sel});const r=await b.send('CSS.getPlatformFontsForNode',{nodeId});const cs=await b.send('CSS.getComputedStyleForNode',{nodeId});console.log(sel,JSON.stringify(r.fonts),cs.computedStyle.find(x=>x.name=='font-family').value)}
console.log(await b.evaluate('document.documentElement.dir+" "+document.querySelector("#lang").textContent'));p.kill();process.exit(0)})();
