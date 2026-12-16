// Annotated screenshots for microbee/docs. The ROMs are not in the repo: pass your own 16K BASIC image.
// Run: BEE_BASIC=/path/to/basic.rom node microbee.js && python3 compress.py ../../microbee/docs/img
// No character ROM is loaded, so the pictures show the bench's stand-in characters, not the MicroBee's own.
// The memory bitmap draws ROM bits as pixels, so the BASIC ROM's bands (8000h-BFFFh) are covered in every shot that
// shows it, and the memory view and the disassembly are pointed at a small program in RAM (3000h).
const S=require('./shot.js');const path=require('path');const fs=require('fs');const root=path.resolve(__dirname,'../..');const out=root+'/microbee/docs/img/';fs.mkdirSync(out,{recursive:true});
const rom=process.env.BEE_BASIC;if(!rom){console.error('set BEE_BASIC');process.exit(1)}
const url='file://'+root+'/microbee/app/index.html';
const chk=m=>{if(m.length)console.log('MISSING',m)};
const clean=p=>p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
const coverRom=async p=>{for(const i of [4,5])if(!await S.cover(p,'#bmpBands canvas',i,'ROM: contents not shown in this picture'))throw new Error('cover failed')};   // 8K bands
(async()=>{const {b,p}=await S.open(url,{width:1440,height:1000});
await p.setInputFiles('#romIn',rom);await p.waitForTimeout(400);
await p.click('#btnRun');await p.waitForTimeout(1500);
const type=async t=>{await p.fill('#typeIn',t);await p.click('#btnType');for(let i=0;i<240;i++){await p.waitForTimeout(250);if(/Typed/.test(await p.textContent('#typeMsg')))break}};
const prompt=async()=>{for(let i=0;i<400;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>beeBench.bee.textLines().filter(s=>s).pop()==='>'))break}};
await type('10 FOR I=1 TO 5\n20 PRINT I, I*I, SQR(FLT(I))\n30 NEXT I\n40 PRINT "Z80 Bench on the MicroBee"\nRUN');await p.waitForTimeout(2500);
// the screen panel
chk(await S.mark(p,[['#beeScreen',1,'tl',18,18],['#scrSize',2,'t',0,-2],['#scrTint',3,'t',0,-2],['.scrinfo',4,'l',-16,0],['#keyBtns',5,'tl',-4,-6],['#typeIn',6,'tl',-6,-6],['#btnType',7,'l',-16,0],['#btnBeeReset',8,'t',0,-2],['#btnPower',9,'t',0,-2],['#speed',10,'t',0,-2]]));
await S.snap(p,out+'screen.png',await S.clip(p,['.toolbar','#pScreen'],14));
await clean(p);
// a screen RAM fault on the same picture: main board U5, data pin 5 held low
await p.evaluate(()=>{beeBench.bee.setFault('MU5','D5',0);beeBench.render()});await p.waitForTimeout(400);
await p.locator('#beeScreen').screenshot({path:out+'vfault.png'});
// the chips panel with that fault
await p.click('.ctile[data-id="MU5"]');await p.waitForTimeout(400);
await p.click('#btnRun');await p.waitForTimeout(300);
chk(await S.mark(p,[['#vTiles',1,'tl',-6,-6],['#lTiles',2,'tl',-6,-6],['#rTiles',3,'tl',-6,-6],['#eTiles',4,'tl',-6,-6],['#chipSel .pinlist',5,'tl',-12,8],['#chipClr',6,'t',0,-2],['#chipClrAll',7,'t',0,-2]]));
await S.snap(p,out+'chips.png',await S.clip(p,['#pChips'],10));
await clean(p);await p.click('#chipClrAll');await p.click('#btnRun');
// the cassette: SAVE the program, rewind, LOAD it, and take the shot while it loads
await p.selectOption('#speed','max');
await p.click('#tapeRec');await type('SAVE "DEMO"');await prompt();await p.waitForTimeout(800);await p.click('#tapeStop');
await type('NEW');await p.click('#tapeRew');await type('LOAD');await p.selectOption('#speed','real');await p.click('#tapePlay');await p.waitForTimeout(4000);
await p.click('#btnRun');await p.waitForTimeout(300);
chk(await S.mark(p,[['#tapeRec',1,'t',0,-2],['#tapePlay',2,'t',0,-2],['#tapeStop',3,'t',0,-2],['#tapeRew',4,'t',0,-2],['#tapeLoad',5,'b',0,2],['#tapeSave',6,'b',0,2],['#tapeNew',7,'b',0,2],['#tapeInfo',8,'l',-16,0],['#tapeMsg',9,'l',-16,0]]));
await S.snap(p,out+'cassette.png',await S.clip(p,['#pTape'],10));
await clean(p);await p.selectOption('#speed','max');await p.click('#btnRun');await prompt();await p.click('#tapeStop');await p.selectOption('#speed','real');await type('LIST');await p.waitForTimeout(1000);
// a program in RAM at 3000h that writes the screen RAM in a loop: the overview
await p.click('#modeHex');await p.fill('#hexIn','3000:\n21 00 F0\n77\n3C\n18 FC\n');await p.uncheck('#clearFirst');await p.uncheck('#resetAfter');await p.fill('#loadAddr','3000');await p.click('#btnLoad');await p.waitForTimeout(300);
await p.evaluate(()=>{beeBench.cpu.pc=0x3000;beeBench.render()});
await p.click('#btnRun');await p.waitForTimeout(700);await p.click('#btnRun');await p.waitForTimeout(300);
await p.uncheck('#memFollow');await p.fill('#memFrom','3000');await p.press('#memFrom','Enter');await p.waitForTimeout(300);
await coverRom(p);
chk(await S.mark(p,[['.toolbar',1,'tl',0,-2],['#pScreen',2],['#pChips',3],['#pRom',4],['#pTape',5],['panel:program',6],['panel:pinout',7],['panel:disassembly',8],['section.panel:has(#memView)',9],['panel:memory bitmap',10],['panel:registers',11],['panel:debug',12],['panel:bus timing',13],['panel:system',14],['panel:i/o',15]]));
await S.snap(p,out+'overview.png',{x:0,y:0,width:1440,height:await p.evaluate(()=>document.documentElement.scrollHeight)});
await clean(p);
// the MicroBee panel
chk(await S.mark(p,[['#btnRom',1,'l',-16,0],['#romList',2,'l',-16,0],['#ramK',3,'r',8,0],['#romMsg',4,'l',-16,0]]));
await S.snap(p,out+'rom.png',await S.clip(p,['#pRom'],10));
await clean(p);
await b.close()})();
