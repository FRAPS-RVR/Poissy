// Contrôle de Poissy avec des données INVENTÉES. Aucun vrai serveur n'est appelé.
// Installation (une fois, hors du dépôt) : npm i -g playwright && npx playwright install --with-deps chromium
// Lancement depuis la racine : NODE_PATH=$(npm root -g) node verifier.js
// Compare aussi avec la version déjà publiée (git show origin/main:index.html) : les cartes gagnées ne doivent jamais changer.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
const RACINE=__dirname,IMG=path.join(os.tmpdir(),'poissy-apercus'),NOW='2027-01-20T10:00:00Z';fs.mkdirSync(IMG,{recursive:true});
const NOTES='[POISSY VIRIAT]\n- Développé couché — 60 kg — 3×9 — repos 2 min\n- Tirage vertical — 40 kg — 3×9 — repos 2 min\n[/POISSY]\n[POISSY PERONNAS]\n- Développé couché — 60 kg — 3×9 — repos 2 min\n- Tirage vertical — 40 kg — 3×9 — repos 2 min\n[/POISSY]';
const sport=[['Date','Qui','Détail','Statut']];
for(let i=1;i<=12;i++){const j=String(i).padStart(2,0);sport.push([j+'/01/2027','Test',`Bilan ${i%2?'Push':'Pull'}, Viriat, séance du ${j}/01/2027 : ${i%2?'Développé couché':'Tirage vertical'} : fait comme prévu (${40+i} kg — 3×9). Carnet à mettre à jour.`,'Fait'])}
sport.push(['10/01/2027','Test','Course Suunto 10/01/2027 : 5,00 km en 30:00, FC moy 150.',''],['20/01/2027','Test','Sommeil Suunto, nuit du 19 au 20/01 : 23h00 → 7h00 (environ 8h00), profond 1h30, REM 1h30, score 80','']);
const SUITE=[['Muscu : Pull','2027-01-22T17:00:00Z',90],['Course facile','2027-01-23T09:00:00Z',45],['Muscu : Jambes','2027-01-24T09:00:00Z',90]];
const donnees=jour=>({now:NOW,errors:[],cfg:{race:['2027-03-07T12:00:00Z','Semi'],rooms:[['VIRIAT','Viriat'],['PERONNAS','Péronnas']],goals:{k:1,p:1,l:1}},events:[...jour,...SUITE].map(([title,s,m],i)=>({id:'e'+i,title,start:s,end:new Date(Date.parse(s)+m*6e4).toISOString(),location:'Viriat',notes:/Muscu/.test(title)?NOTES:'',description:''})),sport,prevu:[],repas:[['x']],carnet:[],crans:[],diet:{days:[],items:[]},state:{}});
let page='',jour=[],envois=[];
const srv=http.createServer(async(q,r)=>{const u=q.url.split('?')[0];
 if(u==='/exec'){let b='';for await(const c of q)b+=c;const {f}=JSON.parse(b);let ok=true;if(f==='getData')ok=donnees(jour);else if(f==='getShape')ok={L:[]};else envois.push(f);r.setHeader('content-type','application/json');return r.end(JSON.stringify({ok}))}
 if(u==='/Poissy/'){r.setHeader('content-type','text/html');return r.end(page)}
 const f=path.join(RACINE,path.basename(u));if(/\.(webp|png|mp4)$/.test(f)&&fs.existsSync(f)){r.setHeader('content-type',f.endsWith('mp4')?'video/mp4':'image/'+f.split('.').pop());return r.end(fs.readFileSync(f))}
 r.statusCode=404;r.end()});
let ko=0;const ok=(n,v,d='')=>{console.log(v?'OK ':'KO ',n,v?'':d);if(!v)ko++};
(async()=>{
 await new Promise(r=>srv.listen(0,r));const base='http://localhost:'+srv.address().port;
 const adapte=s=>{const t=s.replaceAll("https://script.google.com/macros/s/'+l.p+'/exec",base+"/exec'+'").replace("connect-src 'self'","connect-src 'self' "+base);if(t===s)throw Error('adresse du serveur introuvable : ne pas lancer le test sur le vrai serveur');return t};
 const neuf=adapte(fs.readFileSync(path.join(RACINE,'index.html'),'utf8'));let vieux=null;try{vieux=adapte(execSync('git show origin/main:index.html',{cwd:RACINE,maxBuffer:5e7,stdio:['ignore','pipe','ignore']}).toString())}catch{}
 const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 const ouvre=async(src,j,w=390,album=null)=>{page=src;jour=j;const c=await b.newContext({viewport:{width:w,height:844},reducedMotion:'reduce',serviceWorkers:'block'});await c.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));if(album)await c.addInitScript(a=>{if(!localStorage.album)localStorage.album=a},album);
  const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.setDefaultTimeout(8000);await p.route(x=>x.origin!==base,r=>r.abort());await p.clock.install({time:new Date(NOW)});await p.goto(base+'/Poissy/#k='+'a'.repeat(64)+'&p='+'B'.repeat(30));
  for(const n of [1500,3500,1500]){await p.clock.runFor(n);await p.waitForTimeout(350)}
  for(let i=0;i<6&&await p.$('#gc [data-x],.grande [data-x]');i++)await p.keyboard.press('Escape');await p.waitForTimeout(200);return p};
 const photo=(p,n)=>p.screenshot({path:path.join(IMG,n+'.png'),fullPage:true});
 // 1. Accueil selon la journée
 for(const [n,t] of [['Push','Muscu : Push'],['Pull','Muscu : Pull'],['Jambes','Muscu : Jambes'],['Course','Course facile'],['Repos',null]]){const p=await ouvre(neuf,t?[[t,'2027-01-20T09:30:00Z',90]]:[]);const h=await p.innerText('.poster h2');ok('accueil '+n,new RegExp(n,'i').test(h),h);ok('accueil '+n+' sans erreur',!p.err.length,p.err[0]);await photo(p,'accueil-'+n.toLowerCase());await p.context().close()}
 // 2. Tous les onglets, en 390 et 320 px
 for(const w of [390,320]){const p=await ouvre(neuf,[['Muscu : Push','2027-01-20T09:30:00Z',90]],w);
  for(const g of await p.$$eval('nav [data-go]',x=>x.map(y=>y.dataset.go))){await p.click(`nav [data-go="${g}"]`);await p.waitForTimeout(300);ok(`onglet ${g} en ${w} px`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#app').innerText.length>20));await photo(p,`onglet-${g}-${w}`)}
  ok(`onglets sans erreur en ${w} px`,!p.err.length,p.err[0]);await p.context().close()}
 // 3. La séance s'ouvre et une série se coche
 {const p=await ouvre(neuf,[['Muscu : Push','2027-01-20T09:30:00Z',90]]);await p.click('[data-seance],[data-resume]');for(let i=0;i<12&&!await p.$('[data-ck]');i++){if(await p.$('[data-start]'))await p.click('[data-start]').catch(()=>{});await p.clock.runFor(700);await p.waitForTimeout(150)}
  ok('séance ouverte',!!await p.$('[data-ck]'));if(await p.$('[data-ck]')){await p.click('[data-ck="0,0"]');await p.waitForTimeout(300);ok('série cochée et gardée',await p.evaluate(()=>Object.keys(localStorage).some(k=>/Muscu : Push/.test(localStorage[k])))) ;await photo(p,'seance')}ok('séance sans erreur',!p.err.length,p.err[0]);await p.context().close()}
 // 4. Cartes gagnées à vie : l'album créé par la version publiée est rouvert avec la nouvelle, rien ne doit bouger
 if(vieux){const album=p=>p.evaluate(()=>JSON.parse(localStorage.album||'{}')),cle=A=>JSON.stringify((A.L||[]).map(x=>[x.id,x.i,x.c]).sort());
  let p=await ouvre(vieux,[]);const brut=await p.evaluate(()=>localStorage.album),a=JSON.parse(brut||'{}');await p.context().close();
  p=await ouvre(neuf,[],390,brut);const c=await album(p);await p.context().close();ok('cartes : test utile (au moins une carte)',(a.L||[]).length>0);ok('cartes gagnées inchangées',cle(a)===cle(c))}
 else console.log('--  pas de version publiée à comparer (git fetch origin main)');
 await b.close();srv.close();console.log('Envois simulés :',[...new Set(envois)].join(', ')||'aucun');console.log(ko?ko+' échec(s)':'Tout est bon. Images : '+IMG);process.exit(ko?1:0)
})().catch(e=>{console.error('KO ',e.message);process.exit(1)});
