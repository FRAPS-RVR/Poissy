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
let page='',jour=[],envois=[];const bilans=[],etats=[];
const srv=http.createServer(async(q,r)=>{const u=q.url.split('?')[0];
 if(u==='/exec'){let b='';for await(const c of q)b+=c;const {f,a}=JSON.parse(b);let ok=true;if(f==='getData')ok=donnees(jour);else if(f==='getShape')ok={L:[]};else{envois.push(f);if(f==='saveState')etats.push(a[0]);if(f==='addReport'){bilans.push(a[0]);ok=[...sport,['20/01/2027','Test',a[0],'Fait']]}}r.setHeader('content-type','application/json');return r.end(JSON.stringify({ok}))}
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
 // 3 bis. Séance enrichie, avec des bilans anciens et volontairement hors ordre.
 const debut=sport.length;
 sport.push(['12/06/2026','Test','Bilan Jambes, Viriat, séance du 12/06/2026 : Squat : fait comme prévu (80 kg — 3×8) ; Presse : pas fait. Carnet à mettre à jour.','Fait'],
 ['17/01/2027','Test','Bilan Pull, Péronnas, séance du 17/01/2027 : Curl incliné : 12,5 kg × 10, 12,5 kg × 8 ; Extension : 30 kg × 7. Carnet à mettre à jour. Ressenti : dur.','Fait'],
 ['10/01/2027','Test','Bilan Pull, Viriat, séance du 10/01/2027 : Rowing : 40 kg × 10, 45 kg × 8 ; SQUAT : pas fait. Carnet à mettre à jour.','Fait'],
 ['03/02/2025','Test','Bilan Push, Viriat, séance du 03/02/2025 : SQUAT : 60 kg × 6 ; Extension : 10 kg × 8. Carnet à mettre à jour.','Fait']);
 for(const w of [390,320]){
  const p=await ouvre(neuf,[['Muscu : Push','2027-01-20T09:30:00Z',90]],w);
  const clic=s=>p.click(s),ajout=()=>clic('[data-ajoutex]'),nom=async n=>{await p.fill('#nomAjout',n);await clic('#nomEx button')};
  const creer=async n=>{await ajout();await clic('[data-neufex]');await nom(n)};
  const lignes=i=>p.$$eval('#x'+i+' input[data-f]',L=>L.map(x=>x.value).join('|'));
  const vue=async n=>{await p.waitForTimeout(150);ok(n+' sans débordement '+w,await p.$eval('.sheet',x=>x.scrollWidth<=x.clientWidth));await p.screenshot({path:path.join(IMG,n+'-'+w+'.png')})};
  await clic('h2[data-see]');await clic('[data-start]');await ajout();
  const choix=await p.$$eval('#menuEx button',L=>L.map(x=>x.innerText.replace(/\s+/g,' ')));
  ok('menu par date sans doublon ni exercice prévu ou ignoré',choix.join('|')==='Curl incliné 12,5 kg, 10/8, le 17 janvier à Péronnas|Extension 30 kg, 1×7, le 17 janvier à Péronnas|Rowing 40 kg × 10, 45 kg × 8, le 10 janvier|Squat 80 kg, 3×8, le 12 juin|Nouvel exercice',choix.join('|'));
  await vue('menu');await clic('[data-choixex="Curl incliné"]');
  ok('autre salle, poids vides et repère',await lignes(2)==='|10||8'&&/Péronnas/.test(await p.innerText('#x2')));
  await vue('autre-salle');await clic('[data-supprime="2"]');await ajout();await clic('[data-choixex="Extension"]');
  ok('priorité à la salle actuelle même si plus ancienne',await lignes(2)==='10|8'&&(await p.innerText('#x2')).includes('le 3 février'));
  await clic('[data-supprime="2"]');await ajout();await clic('[data-choixex="Rowing"]');
  ok('charges et répétitions distinctes',await lignes(2)==='40|10|45|8');await clic('[data-supprime="2"]');
  await ajout();await clic('[data-choixex="Squat"]');
  ok('charge de plus de six mois, trois séries',await lignes(2)==='80|8|80|8|80|8'&&(await p.innerText('#x2')).includes('Dernière fois : 80 kg, 3×8, le 12 juin'));
  await vue('memoire');await clic('[data-all="2"]');
  ok('retrait bloqué après validation',await p.isDisabled('[data-supprime="2"]'));
  await ajout();await clic('[data-neufex]');
  ok('limite du nom à 40 caractères',await p.$eval('#nomAjout',x=>x.maxLength===40));
  for(const n of ['Essai : nom','Essai ; nom','DEVELOPPE COUCHE','sqUat']){await nom(n);ok('nom refusé '+n,!!await p.$('#nomAjout')&&!await p.$('#x3'));await p.clock.runFor(3600)}
  await p.fill('#nomAjout','Écarté libre');await vue('nom');await clic('#nomEx button');ok('nouvel exercice, trois séries vides',await lignes(3)==='|||||');
  await vue('nouveau');await clic('[data-add="3"]');ok('série en plus',await lignes(3)==='|||||||');
  await clic('[data-moins="3"]');await clic('[data-moins="3"]');ok('deux séries restantes',await lignes(3)==='|||');
  for(const [j,k,r] of [[0,'18','10'],[1,'20','8']]){await p.fill('[data-f="3,'+j+',0"]',k);await p.fill('[data-f="3,'+j+',1"]',r)}
  await clic('[data-all="3"]');await creer('Planche latérale');await clic('#sheet [data-x]');
  await p.clock.runFor(1000);await p.reload();
  for(const n of [1500,3500,1500]){await p.clock.runFor(n);await p.waitForTimeout(350)}
  for(let i=0;i<6&&await p.$('#gc [data-x],.grande [data-x]');i++)await p.keyboard.press('Escape');
  await clic('[data-seance],[data-resume]');
  ok('séance rouverte, valeurs et cases conservées',await lignes(3)==='18|10|20|8'&&await p.locator('.set.ok').count()===5&&!!await p.$('#x4'));
  await clic('[data-end]');ok('ajout non fait absent du résumé',!(await p.innerText('#sheet')).includes('Planche latérale'));
  const attendu='Bilan Push, Viriat, séance du 20/01/2027 : Développé couché : pas fait ; Tirage vertical : pas fait ; Squat : 80 kg × 8, 80 kg × 8, 80 kg × 8 ; Écarté libre : 18 kg × 10, 20 kg × 8. Carnet à mettre à jour.';
  const avant=bilans.length;await clic('[data-send]');await p.waitForSelector('#recap');
  ok('texte exact du bilan',bilans.length===avant+1&&bilans.at(-1)===attendu,bilans.at(-1));
  await clic('#recap [data-x]');await p.clock.runFor(1200);await p.waitForTimeout(200);
  const precedent=await p.evaluate(()=>[localStorage.etat,localStorage.exercicesAjoutes].join('|'));
  await clic('nav [data-go="week"]');await clic('[data-see*="Muscu : Push"]');await clic('[data-essai]');await ajout();
  ok('nom local conservé même sans résultat',!!await p.$('[data-choixex="Planche latérale"]'));
  await clic('[data-neufex]');await nom('Exercice temporaire');await p.fill('[data-f="2,0,1"]','10');await clic('[data-ck="2,0"]');
  await p.clock.runFor(1000);await clic('[data-rest="0"]');await clic('[data-end]');await clic('[data-finessai]');await p.clock.runFor(1000);
  ok('essai sans enregistrement',bilans.length===avant+1&&precedent===await p.evaluate(()=>[localStorage.etat,localStorage.exercicesAjoutes].join('|'))&&!etats.some(e=>e.includes('Exercice temporaire')));
  ok('ajouts sans erreur en '+w,!p.err.length,p.err.join(', '));await p.context().close()
 }
 ok('état léger sans bibliothèque',etats.some(e=>e.includes('Écarté libre'))&&etats.every(e=>e.length<=8500&&!e.includes('Curl incliné 12,5')&&!e.includes('exercicesAjoutes')));
 sport.length=debut;
 // 4. Cartes gagnées à vie : l'album créé par la version publiée est rouvert avec la nouvelle, rien ne doit bouger
 if(vieux){const album=p=>p.evaluate(()=>JSON.parse(localStorage.album||'{}')),cle=A=>JSON.stringify((A.L||[]).map(x=>[x.id,x.i,x.c]).sort());
  let p=await ouvre(vieux,[]);const brut=await p.evaluate(()=>localStorage.album),a=JSON.parse(brut||'{}');await p.context().close();
  p=await ouvre(neuf,[],390,brut);const c=await album(p);await p.context().close();ok('cartes : test utile (au moins une carte)',(a.L||[]).length>0);ok('cartes gagnées inchangées',cle(a)===cle(c))}
 else console.log('--  pas de version publiée à comparer (git fetch origin main)');
 await b.close();srv.close();console.log('Envois simulés :',[...new Set(envois)].join(', ')||'aucun');console.log(ko?ko+' échec(s)':'Tout est bon. Images : '+IMG);process.exit(ko?1:0)
})().catch(e=>{console.error('KO ',e.message);process.exit(1)});
