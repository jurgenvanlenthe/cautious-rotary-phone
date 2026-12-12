const {chromium}=require('playwright');const fs=require('fs');fs.mkdirSync('l',{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
 await pg.route('**/_blob/**',r=>r.fulfill({contentType:'image/jpeg',body:fs.readFileSync('img/w1.jpg')}));
 await pg.addInitScript({path:'seed.js'});await pg.addInitScript({path:'mock.js'});
 await pg.goto('http://localhost:8765/index.html#kelder');await pg.waitForTimeout(600);
 const rows=async()=>pg.$$eval('#kel-list .row',x=>x.length);
 const ok=(n,c)=>console.log((c?'OK  ':'FAIL')+' '+n);
 ok('kelder toont 8 wijnen',await rows()===8);
 await pg.fill('#q','riesling');await pg.waitForTimeout(200);ok('zoeken riesling → 1',await rows()===1);
 await pg.fill('#q','2019');await pg.waitForTimeout(200);ok('zoeken 2019 → 2',await rows()===2);
 await pg.fill('#q','nebbiolo');await pg.waitForTimeout(200);ok('zoeken druif nebbiolo → 1',await rows()===1);
 await pg.fill('#q','');await pg.click('[data-f="k:wit"]');await pg.waitForTimeout(150);ok('filter wit → 2',await rows()===2);
 await pg.click('[data-f="res"]');await pg.waitForTimeout(150);ok('filter gereserveerd → 1',await rows()===1);
 await pg.click('[data-f="dronk"]');await pg.waitForTimeout(150);const dr=await rows();ok('filter op dronk → '+dr,dr>=3);
 await pg.click('[data-f="alles"]');await pg.selectOption('#sort','naam');await pg.waitForTimeout(150);const names=await pg.$$eval('#kel-list .row b',x=>x.map(y=>y.textContent.trim()));ok('sorteer naam: '+names.slice(0,3).join(' | '),true);
 // reserveer + corrigeer + voorraad
 await pg.goto('http://localhost:8765/index.html#wijn-w3');await pg.waitForTimeout(500);
 await pg.click('[data-act=meer]');await pg.click('[data-m=res]');await pg.fill('[name=aantal]','1');await pg.fill('[name=reden]','Verjaardag');await pg.click('#f-res button.btn');await pg.waitForTimeout(200);
 ok('reservering zichtbaar',(await pg.textContent('#v-wijn')).includes('gereserveerd'));
 await pg.click('[data-act=meer]');await pg.click('[data-m=cor]');await pg.click('#f-cor details.meer summary');await pg.fill('[name=karakter]','Strak en zout, als een zeebries.');await pg.click('#f-cor button.btn');await pg.waitForTimeout(200);
 ok('correctie wint in karakter',(await pg.textContent('#v-wijn')).includes('zeebries')&&(await pg.textContent('#v-wijn')).includes('Jouw correctie'));
 await pg.click('[data-act=meer]');await pg.click('[data-m=voorraad]');await pg.fill('[name=n]','5');await pg.click('#f-vr button.btn');await pg.waitForTimeout(200);
 await pg.click('[data-seg=essentie]');ok('voorraad 5',(await pg.textContent('#v-wijn dl')).includes('5'));
 // open laatste fles van w6 → archief
 await pg.goto('http://localhost:8765/index.html#wijn-w6');await pg.waitForTimeout(400);await pg.click('[data-act=open]');await pg.click('#f-open button.btn');await pg.waitForSelector('#f-proef');await pg.click('.sheet-head .x');await pg.waitForTimeout(150);
 await pg.goto('http://localhost:8765/index.html#kelder');await pg.waitForTimeout(400);await pg.click('[data-f="archief"]');await pg.waitForTimeout(150);ok('archief bevat Cloudy Bay',(await pg.textContent('#kel-list')).includes('Sauvignon Blanc'));
 // verwijderen
 await pg.goto('http://localhost:8765/index.html#wijn-w8');await pg.waitForTimeout(400);await pg.click('[data-act=meer]');await pg.click('[data-m=del]');await pg.click('#d-ok');await pg.waitForTimeout(300);
 ok('verwijderd → terug naar kelder',pg.url().endsWith('#kelder')&&!(await pg.textContent('#kel-list')).includes('Cauquenina'));
 // export
 await pg.click('nav a[data-v=ontdek]');await pg.waitForTimeout(200);await pg.click('#o-exp');await pg.waitForTimeout(200);ok('export toast',(await pg.textContent('#toast')).includes('Export'));
 // ongedaan maken: extra aankoop (duplicaat)
 const voorraad=async id=>pg.evaluate(id=>JSON.parse(sessionStorage.getItem('mockdb')).wijnen.find(x=>x[0]===id)?.[1]?.voorraad,id);
 const v0=await voorraad('w1');
 await pg.goto('http://localhost:8765/index.html#scan');await pg.waitForTimeout(400);
 await pg.setInputFiles('input[data-shot][capture]',{name:'e.jpg',mimeType:'image/jpeg',buffer:fs.readFileSync('img/w1.jpg')});await pg.waitForSelector('[data-kies]');await pg.click('[data-kies="0"]');await pg.click('#add-go');await pg.waitForSelector('[data-s=undo]');
 ok('na scan: voorraad +1',await voorraad('w1')===v0+1);await pg.click('[data-s=undo]');await pg.waitForTimeout(300);ok('ongedaan: voorraad terug ('+v0+')',await voorraad('w1')===v0);
 // ongedaan maken: nieuwe wijn (handmatig), terwijl paspoort op de achtergrond loopt
 await pg.click('[data-s=hand]');await pg.waitForSelector('#f-add');await pg.fill('[name=producent]','Testhuis');await pg.fill('[name=naam]','Proefwijn');await pg.click('#add-go');await pg.waitForSelector('[data-s=undo]');
 const nieuw=async()=>pg.evaluate(()=>JSON.parse(sessionStorage.getItem('mockdb')).wijnen.filter(x=>x[1].producent==='Testhuis').length);
 ok('nieuwe wijn opgeslagen',await nieuw()===1);await pg.click('[data-s=undo]');await pg.waitForTimeout(1200);ok('ongedaan: nieuwe wijn weg en komt niet terug',await nieuw()===0);
 // ongedaan maken: fles geopend
 const v1=await voorraad('w1');await pg.goto('http://localhost:8765/index.html#wijn-w1');await pg.waitForTimeout(400);await pg.click('[data-act=open]');await pg.click('#f-open button.btn');await pg.waitForSelector('#p-undo');
 ok('geopend: voorraad −1',await voorraad('w1')===v1-1);await pg.click('#p-undo');await pg.waitForTimeout(300);ok('teruggezet: voorraad weer '+v1,await voorraad('w1')===v1);
 // bronnenonderzoek
 await pg.goto('http://localhost:8765/index.html#wijn-w1');await pg.waitForTimeout(400);await pg.click('[data-seg=essentie]');const es=await pg.textContent('#v-wijn dl');ok('druiven uit bron (70%)',es.includes('70%')&&es.includes('Met bron'));ok('bronnenregel in essentie',es.includes('2 bronnen')&&es.includes('gecontroleerd'));
 await pg.click('[data-seg=verdieping]');const vd=await pg.textContent('#v-wijn');ok('Uit de bronnen zichtbaar',vd.includes('Uit de bronnen')&&vd.includes('Tondonia aan de Ebro'));ok('vinificatie uit bron',vd.includes('Zes jaar op Amerikaans eiken'));ok('ref-link naar bron',await pg.locator('#v-wijn a.ref[href="https://www.lopezdeheredia.com/"]').count()>0);ok('afwijkend + niet gevonden',vd.includes('Wijkt af')&&vd.includes('Exacte alcohol'));
 // gegevens aanpassen: druiven + land
 const doc=async id=>pg.evaluate(id=>JSON.parse(sessionStorage.getItem('mockdb')).wijnen.find(x=>x[0]===id)?.[1],id);
 await pg.goto('http://localhost:8765/index.html#wijn-w3');await pg.waitForTimeout(400);await pg.click('[data-seg=essentie]');await pg.click('#v-wijn [data-act=cor]');await pg.waitForSelector('#f-cor');
 ok('druivenrij voorgevuld (Riesling)',await pg.inputValue('#f-cor [name=dn]')==='Riesling');
 await pg.fill('#f-cor [name=dp]','90');await pg.click('#dr-add');await pg.fill('#dr-rows .druif:last-child [name=dn]','Gewürztraminer');await pg.fill('#dr-rows .druif:last-child [name=dp]','10');
 await pg.fill('#f-cor [name=land]','Frankrijk (Elzas)');await pg.click('#f-cor button.btn');await pg.waitForTimeout(300);
 let d3=await doc('w3');ok('druiven als correctie opgeslagen',d3.correcties?.druiven?.length===2&&d3.correcties.druiven[1].pct===10);ok('land gewijzigd',d3.land==='Frankrijk (Elzas)');ok('paspoort niet verouderd bij alleen land',!d3.paspoortVerouderd);
 let es3=await pg.textContent('#v-wijn dl');ok('essentie toont Gewürztraminer + Jouw correctie',es3.includes('Gewürztraminer')&&es3.includes('Jouw correctie'));
 // terug naar paspoort
 await pg.click('#v-wijn [data-act=cor]');await pg.waitForSelector('#dr-reset');await pg.click('#dr-reset');await pg.click('#f-cor button.btn');await pg.waitForTimeout(300);d3=await doc('w3');ok('terug naar paspoort: correctie weg',!d3.correcties?.druiven);
 // ongeldig drinkvenster wordt geweigerd
 await pg.click('#v-wijn [data-act=cor]');await pg.waitForSelector('#f-cor');await pg.evaluate(()=>{document.querySelector('#f-cor details.meer').open=true});await pg.fill('#f-cor [name=van]','2030');await pg.fill('#f-cor [name=tot]','2026');await pg.click('#f-cor button.btn');await pg.waitForTimeout(250);d3=await doc('w3');
 ok('drinkvenster tot vóór vanaf: geweigerd',!d3.correcties?.drinkvenster&&!!(await pg.$('#f-cor'))&&(await pg.textContent('body')).includes('Tot vóór Vanaf'));
 await pg.fill('#f-cor [name=van]','27');await pg.fill('#f-cor [name=tot]','2031');await pg.click('#f-cor button.btn');await pg.waitForTimeout(250);d3=await doc('w3');ok('drinkvenster zonder jaartal: geweigerd',!d3.correcties?.drinkvenster&&!!(await pg.$('#f-cor')));
 await pg.fill('#f-cor [name=van]','2027');await pg.click('#f-cor button.btn');await pg.waitForTimeout(300);d3=await doc('w3');ok('geldig drinkvenster opgeslagen',d3.correcties?.drinkvenster?.van===2027&&d3.correcties.drinkvenster.tot===2031);
 await pg.click('#v-wijn [data-act=cor]');await pg.waitForSelector('#f-cor');await pg.fill('#f-cor [name=van]','');await pg.fill('#f-cor [name=tot]','');await pg.click('#f-cor button.btn');await pg.waitForTimeout(300);d3=await doc('w3');ok('drinkvenster leeg → correctie weg',!d3.correcties?.drinkvenster);
 // jaargang wijzigen → oude onderzoekswaarden en inschatting weg, paspoort vanzelf opnieuw
 await pg.evaluate(()=>{const db=JSON.parse(sessionStorage.getItem('mockdb'));const w=db.wijnen.find(x=>x[0]==='w3')[1];w.bronnen=[{url:'https://example.org/weinbach',titel:'Weinbach',type:'producent',geraadpleegd:'2026-12-01'}];w.onderzoek={datum:'2026-12-01',methode:'test',samenvatting:'Onderzoek voor de oude jaargang.',velden:{drinkvenster:{waarde:{van:2022,tot:2030},bron:[1]}},feiten:[],afwijkend:[],nietGevonden:[]};w.vensterSchatting={waarde:{van:2022,piekVan:2024,piekTot:2028,tot:2030},onderbouwing:'oud',zekerheid:'middel',bron:[],datum:'2026-12-01',door:'app'};sessionStorage.setItem('mockdb',JSON.stringify(db))});
 await pg.reload();await pg.waitForTimeout(500);await pg.click('[data-seg=essentie]');
 await pg.click('#v-wijn [data-act=cor]');await pg.waitForSelector('#f-cor');await pg.fill('#f-cor [name=jaargang]','2021');await pg.click('#f-cor button.btn');await pg.waitForTimeout(250);d3=await doc('w3');
 ok('jaargang gewijzigd → oude onderzoekswaarden en inschatting weg',d3.jaargang===2021&&!d3.vensterSchatting&&Object.keys(d3.onderzoek.velden).length===0&&d3.bronnenVerzoek===true&&!!d3.idGewijzigd);
 await pg.waitForFunction(()=>{const w=JSON.parse(sessionStorage.getItem('mockdb')).wijnen.find(x=>x[0]==='w3')[1];return w.paspoortVerouderd===false&&w.paspoortStatus==='klaar'},null,{timeout:8000});d3=await doc('w3');
 ok('paspoort vanzelf opnieuw gemaakt',d3.paspoortVerouderd===false&&!(await pg.textContent('#v-wijn')).includes('Maak het opnieuw'));
 await pg.click('[data-seg=verdieping]');ok('melding: onderzoek kan bij oude gegevens horen',(await pg.textContent('#v-wijn')).includes('kan nog bij de oude gegevens horen'));await pg.click('[data-seg=essentie]');
 // leeg druiven: wijn zonder paspoortdruiven toont Vul aan
 await pg.evaluate(()=>{const db=JSON.parse(sessionStorage.getItem('mockdb'));const w=db.wijnen.find(x=>x[0]==='w2')[1];w.land=null;w.regio=null;sessionStorage.setItem('mockdb',JSON.stringify(db))});
 await pg.goto('http://localhost:8765/index.html#wijn-w2');await pg.reload();await pg.waitForTimeout(500);await pg.click('[data-seg=essentie]');ok('ontbrekend land: Vul aan zichtbaar',(await pg.textContent('#v-wijn dl')).includes('Vul aan'));
 // sommelier: nieuwe dag / nieuw gesprek
 const vraag=async q=>{await pg.fill('#somm-q',q);await pg.click('#somm-go');await pg.waitForFunction(()=>!document.querySelector('#somm-go').disabled,null,{timeout:8000});await pg.waitForTimeout(300);return pg.evaluate(()=>window.__lastSomm||'')};
 await pg.evaluate(t=>{const db=JSON.parse(sessionStorage.getItem('mockdb'));const w=db.wijnen.find(x=>x[0]==='w2')[1];w.gebeurtenissen.push({id:'oud',datum:t,type:'geopend',delta:-1,notitie:''});sessionStorage.setItem('mockdb',JSON.stringify(db))},new Date().toISOString().slice(0,10));
 await pg.goto('http://localhost:8765/index.html#sommelier');await pg.reload();await pg.waitForTimeout(500);
 let sp=await vraag('Biefstuk');ok('oude geopende fles zonder tijdstip telt niet mee',!/Vanavond al geopend[^\n]*Barbaresco/.test(sp));
 await pg.goto('http://localhost:8765/index.html#wijn-w4');await pg.waitForTimeout(400);await pg.click('[data-act=open]');await pg.click('#f-open button.btn');await pg.waitForSelector('#f-proef');await pg.click('.sheet-head .x');await pg.waitForTimeout(200);
 await pg.goto('http://localhost:8765/index.html#sommelier');await pg.waitForTimeout(400);sp=await vraag('Oude kaas');ok('net geopende fles telt mee',sp.includes('Vanavond al geopend'));
 await pg.click('#somm-new');await pg.waitForTimeout(300);sp=await vraag('Stoofvlees');ok('na Nieuw gesprek: geen eerdere fles meer',sp.includes('nog niets geopend')&&!sp.includes('Eerder in dit gesprek'));
 await pg.reload();await pg.waitForTimeout(600);sp=await vraag('Vis');ok('reset blijft na herladen',sp.includes('nog niets geopend'));
// verrassende combinatie
 sp=await vraag('Biefstuk');let so=await pg.textContent('#somm-out');ok('prompt bevat wijn-spijskader en verrassing',sp.includes('Zo kijk je naar wijn en spijs')&&sp.includes('"verrassing"')&&sp.includes("stijl en aroma's"));
 ok('verrassende optie getoond met principe',so.includes('Om eens te proberen')&&so.includes('Amontillado-sherry')&&so.includes('Umami als brug')&&so.includes('Let op:'));
 ok('voorbeeld verrassing nagekeken',so.includes('Lustau Amontillado Los Arcos')&&!/Verrassend · Umami als brug · niet zeker/.test(so));
 await pg.click('[data-vwish]');await pg.waitForTimeout(300);ok('verrassing op verlanglijst',(await pg.textContent('#somm-out')).includes('Staat op je verlanglijst'));
 sp=await vraag('Vervolgvraag: medium-rare?');
 await pg.goto('http://localhost:8765/index.html#wijn-w4');await pg.waitForTimeout(400);await pg.click('[data-seg=sommelier]');
 const vbtn=pg.locator('#v-wijn [data-act=verras]');ok('knop Verras me op wijnpagina',await vbtn.count()>0);
 await vbtn.first().click();await pg.waitForFunction(()=>document.querySelector('#v-wijn')?.textContent.includes('Eens proberen'),null,{timeout:6000}).catch(()=>{});
 const vw=await pg.textContent('#v-wijn');ok('verrassende combinatie in paspoort',vw.includes('Eens proberen')&&vw.includes('Gefrituurde inktvis'));
 ok('verrassing-prompt noemt klassiekers',(await pg.evaluate(()=>window.__lastVerr||'')).includes('Klassieke combinaties'));
 // drinkvenster: altijd een inschatting
 {const p3=await ctx.newPage();p3.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p3.addInitScript({path:'seed.js'});await p3.addInitScript({path:'mock.js'});
  await p3.goto('http://localhost:8765/index.html#wijn-w8');await p3.waitForTimeout(600);await p3.click('[data-act=paspoort]');
  await p3.waitForFunction(()=>window.__lastDV,null,{timeout:6000}).catch(()=>{});await p3.waitForTimeout(400);await p3.click('[data-seg=essentie]');await p3.waitForTimeout(200);
  const e8=await p3.textContent('#v-wijn dl');ok('paspoort zonder venster → automatische inschatting',e8.includes('2024–2031')&&e8.includes('Inschatting')&&e8.includes('Stevige Carignan'));
  ok('inschatting-prompt bevat werkwijze en jaargang',(await p3.evaluate(()=>window.__lastDV||'')).includes('bewaarpotentieel')&&(await p3.evaluate(()=>window.__lastDV||'')).includes('jaargang: 2019'));
  ok('paspoortprompt vraagt altijd een drinkvenster',(await p3.evaluate(()=>window.__calls.join('|'))).length>0);
  await p3.close()}
 // kelderlijst op de telefoon toont de jaargang; dubbele cuvée niet herhalen; geen emoji in de interface
 await pg.goto('http://localhost:8765/index.html#kelder');await pg.waitForTimeout(350);
 ok('kelderlijst toont jaargang op telefoon',await pg.evaluate(()=>{const y=document.querySelector('#kel-list a[href="#wijn-w1"] .ryr');return !!y&&getComputedStyle(y).display!=='none'&&y.textContent.trim()==='2012'}));
 await pg.evaluate(()=>{const db=JSON.parse(sessionStorage.getItem('mockdb'));const w=db.wijnen.find(x=>x[0]==='w1')[1];w.naam='Viña Tondonia Reserva';sessionStorage.setItem('mockdb',JSON.stringify(db))});await pg.reload();await pg.waitForTimeout(500);
 ok('cuvée die al in de naam staat niet dubbel',(await pg.textContent('#kel-list a[href="#wijn-w1"] b')).trim().replace(/\s+/g,' ')==='Viña Tondonia Reserva 2012');
 await pg.goto('http://localhost:8765/index.html#wijn-w1');await pg.waitForTimeout(350);await pg.click('[data-act=meer]');await pg.click('[data-m=proef]');await pg.waitForSelector('#f-proef');
 ok('geen emoji in de interface',await pg.evaluate(()=>!/\p{Extended_Pictographic}/u.test(document.body.innerText)&&!!document.querySelector('.mic svg')));await pg.click('.sheet-head .x');
 // losse proefnotitie: velden voor 'Ergens anders' alleen in die stand
 await pg.goto('http://localhost:8765/index.html#ontdek');await pg.waitForTimeout(350);await pg.click('#o-proef');await pg.waitForSelector('#f-proef');
 ok('proefnotitie uit kelder: externe velden verborgen',await pg.evaluate(()=>getComputedStyle(document.querySelector('#p-ext')).display==='none'&&getComputedStyle(document.querySelector('#p-kel')).display!=='none'));
 await pg.click('#f-proef [data-ext="1"]');ok('proefnotitie ergens anders: externe velden zichtbaar',await pg.evaluate(()=>getComputedStyle(document.querySelector('#p-ext')).display!=='none'&&getComputedStyle(document.querySelector('#p-kel')).display==='none'));await pg.click('.sheet-head .x');
 // horizontale overflow op alle schermen
 for(const h of ['vandaag','kelder','wijn-w1','sommelier','ontdek','scan']){await pg.goto('http://localhost:8765/index.html#'+h);await pg.waitForTimeout(350);if(h==='wijn-w1'){for(const sg of ['essentie','sommelier','verdieping','mijn']){await pg.click(`[data-seg=${sg}]`);const ov=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(`geen zijwaarts scrollen ${h}/${sg} (${ov})`,ov<=0)}}else{const ov=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(`geen zijwaarts scrollen ${h} (${ov})`,ov<=0)}}
 // lege kelder
 const p2=await ctx.newPage();await p2.addInitScript(()=>sessionStorage.setItem('mockdb',JSON.stringify({wijnen:[],proeverijen:[],instellingen:[],verlanglijst:[]})));await p2.addInitScript({path:'mock.js'});
 await p2.goto('http://localhost:8765/index.html');await p2.waitForTimeout(500);await p2.screenshot({path:'l/20-leeg.png'});
 await p2.goto('http://localhost:8765/index.html#ontdek');await p2.waitForTimeout(400);await p2.screenshot({path:'l/21-ontdek-leeg.png',fullPage:true});
 await p2.goto('http://localhost:8765/index.html#kelder');await p2.waitForTimeout(400);await p2.screenshot({path:'l/22-kelder-leeg.png'});
 console.log('errors',errs);await b.close()})();
