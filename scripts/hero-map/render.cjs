// Draws the start page map (public/brand/hero-map*.webp) and saves its road lines (src/lib/heroRoads.json).
// Usage: node scripts/hero-map/render.cjs <node_modules folder with playwright>. Needs Chrome.
const http=require('http'),fs=require('fs'),path=require('path');const [,,pw]=process.argv;const {chromium}=require(path.resolve(pw,'playwright'));
const root=path.resolve(__dirname,'../..');const three=path.join(root,'node_modules/three');
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u.startsWith('/three/')?path.join(three,u.slice(7)):path.join(root,u);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'text/html'});r.end(d)})}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=d3d11']});try{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
 await p.goto(`http://127.0.0.1:${s.address().port}/scripts/hero-map/map.html`);await p.waitForFunction('window.done',null,{timeout:60000});console.log('houses',await p.evaluate('done'));
 const save=async(name,w,h,q)=>{const d=await p.evaluate(([w,h,q])=>{const c=document.getElementById('c'),o=document.createElement('canvas');o.width=w;o.height=h;const k=h/c.height;o.getContext('2d').drawImage(c,(c.width-w/k)/2,0,w/k,c.height,0,0,w,h);return o.toDataURL('image/webp',q)},[w,h,q]);fs.writeFileSync(path.join(root,'public/brand',name),Buffer.from(d.split(',')[1],'base64'))};
 await save('hero-map.webp',2240,1250,.78);await save('hero-map-phone.webp',1040,1300,.78);
 fs.writeFileSync(path.join(root,'src/lib/heroRoads.json'),JSON.stringify(await p.evaluate('paths'))+'\n');if(process.env.OUT)await p.locator('#c').screenshot({path:process.env.OUT})}finally{await b.close();s.close()}});
