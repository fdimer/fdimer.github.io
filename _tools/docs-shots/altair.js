// Annotated screenshots for altair/docs. No ROMs are needed: the pictures use the built-in echo program.
// Run: node altair.js && python3 compress.py ../../altair/docs/img
const S=require('./shot.js');const root=require('path').resolve(__dirname,'../..');const out=root+'/altair/docs/img/';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const {b,p}=await S.open('file://'+root+'/altair/app/index.html',{width:1440,height:1000});
const chk=m=>{if(m.length)console.log('MISSING',m)};
const ctl=async(k,up)=>{const l=p.locator(`[data-ctl="${k}"]`);const r=await l.boundingBox();await l.click({position:{x:r.width/2,y:up?6:r.height-6}});await p.waitForTimeout(150)};
const sw=async v=>{for(let bit=0;bit<16;bit++){const on=await p.$eval(`[data-sw="${bit}"]`,e=>e.dataset.pos==='up');if(on!==!!(v>>bit&1))await p.click(`[data-sw="${bit}"]`)}};
// examine 0008h (the echo program's loop): the bus timing panel keeps the jammed JMP
await sw(0x0008);await ctl('ex',true);await p.waitForTimeout(300);
// 1 the front panel, stopped on the fetch at 0008h
chk(await S.mark(p,[['[data-led="stINTE"]',1,'t',0,-26],['[data-led="d7"]',2,'l',-16,0],['[data-led="wait"]',3,'l',-14,0],['[data-led="a15"]',4,'t',0,-26],['[data-sw="15"]',5,'l',-16,0],['[data-sw="7"]',6,'b',0,34],['[data-ctl="power"]',7,'r',16,0],['[data-ctl="run"]',8,'r',18,0],['[data-ctl="ss"]',9,'r',18,0],['[data-ctl="ex"]',10,'r',18,0],['[data-ctl="dep"]',11,'r',18,0],['[data-ctl="rst"]',12,'r',18,0],['[data-ctl="prot"]',13,'r',18,0],['#apVfd',14,'l',-14,0],['#apHexA',15,'t',0,-14]]));
await S.snap(p,out+'panel.png',await S.clip(p,['#altPanel'],6));
// 2 the bus timing of the jammed JMP, with the pinout's readout
chk(await S.mark(p,[['#tnow',1,'l',-12,0],['#timing',2,'tl',6,30]]));
await S.snap(p,out+'examine.png',await S.clip(p,['#pTiming']));
// run the echo and type
await sw(0);await ctl('ex',true);await ctl('run',false);await p.waitForTimeout(200);
await p.click('#atTerm');await p.keyboard.type('the altair 8800 echoes in capitals');await p.keyboard.press('Enter');await p.keyboard.press('Control+j');await p.keyboard.type('hello');await p.waitForTimeout(700);
await p.fill('#atPaste','10 PRINT "HELLO"');
// 3 terminal
chk(await S.mark(p,[['#atCaps',1,'l',-14,0],['#atClear',2,'b',0,4],['#atTape',3,'b',0,4],['#atTerm',4,'tr',-16,16],['#atPaste',5,'l',-14,0],['#atSend',6,'r',14,0]]));
await S.snap(p,out+'terminal.png',await S.clip(p,['#atTerm'],40).then(c=>({...c,y:c.y-60,height:c.height+130})));
// 4 the 2SIO panel and the System panel
chk(await S.mark(p,[['#sio2',1,'l',-16,-80],['#iolog',2,'tr',-6,14]]));
await S.snap(p,out+'sio.png',await S.clip(p,['panel:serial ports']));
chk(await S.mark(p,[['#memKind',1,'l',-12,0],['#memCount',2,'l',-12,0],['#baud0',3,'l',-12,0],['#acrJ',4,'l',-12,0],['#intJ',5,'l',-12,0],['#intVec',6,'l',-12,0]]));
await S.snap(p,out+'system.png',await S.clip(p,['#pSystem']));
// 6 ROM board and cassette: an empty 88-PMC and a tape of plain text bytes (no ROMs in the pictures)
{const f=require('path').join(require('os').tmpdir(),'altair-demo.tap');require('fs').writeFileSync(f,Buffer.from('ALTAIR 8800 CASSETTE TEST '.repeat(20)));
await p.setInputFiles('#tapeFile',f);await p.waitForTimeout(400);}
chk(await S.mark(p,[['#romKind',1,'t',0,-12],['#romBase',2,'t',0,-12],['#romWaits',3,'t',0,-12],['#romLoad',4,'l',-14,0],['#romSockets',5,'tl',-14,10],['#tapeLoad',6,'l',-14,0],['#tapePlay',7,'t',0,-12],['#tapeRec',8,'l',-14,0],['#tapeSaveWav',9,'t',0,-12],['#tapeInfo',10,'l',-14,0]]));
await S.snap(p,out+'romtape.png',await S.clip(p,['#romTape']));
// 5 overview
chk(await S.mark(p,[['#altPanel',1,'tl',10,10],['panel:terminal',2],['panel:pinout',3],['panel:program',4],['#romTape',5],['panel:serial ports',6],['panel:disassembly',7],['panel:memory',8],['#pRegs',9],['#pTiming',10],['#pSystem',11]]));
await S.snap(p,out+'overview.png',{x:0,y:0,width:1440,height:await p.evaluate(()=>document.documentElement.scrollHeight)});
await b.close()})();
