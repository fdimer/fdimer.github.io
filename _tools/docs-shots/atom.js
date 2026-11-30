// Annotated screenshots for atom/docs. The ROMs are not in the repo: pass the folder that holds your own Atom ROM files
// (abasic.ic20; afloat.ic21 and the Program Power Toolbox are used too if they are there).
// Run: ATOM_ROMS=/path/to/roms node atom.js && python3 compress.py ../../atom/docs/img
// The pictures show the Atom's screen and BASIC's replies but no ROM contents: every ROM band of the memory bitmap is
// covered, the disassembly is stopped in the sample program in RAM, and the hex view points at RAM.
const S=require('./shot.js');const fs=require('fs');const path=require('path');const root=path.resolve(__dirname,'../..');const out=root+'/atom/docs/img/';fs.mkdirSync(out,{recursive:true});
const dir=process.env.ATOM_ROMS;if(!dir){console.error('set ATOM_ROMS');process.exit(1)}
const all=fs.readdirSync(dir,{recursive:true}).map(f=>path.join(dir,f)).filter(f=>fs.statSync(f).isFile());
const roms=all.filter(f=>/^abasic\.ic20$|^afloat\.ic21$|toolbox.*\.rom$/i.test(path.basename(f)));
const url='file://'+root+'/atom/app/index.html';
(async()=>{const {b,p}=await S.open(url,{width:1440,height:1000});
const chk=m=>{if(m.length)console.log('MISSING',m)};
const scr=()=>p.evaluate(()=>window.atomBench.ap.screenText().join('\n'));
const typed=async(t,ms)=>{await p.fill('#atPaste',t);await p.click('#atType');await p.waitForTimeout(ms||800);for(let i=0;i<120&&await p.evaluate(()=>document.querySelector('#atInfo').textContent.includes('typing'));i++)await p.waitForTimeout(500);await p.waitForTimeout(800)};
await p.setInputFiles('#atRomFile',roms);await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>document.querySelector('#atMsg').textContent));
// a picture in the 256 x 192 mode
await typed('10 CLEAR 4\n20 FOR I=0 TO 255 STEP 8\n30 J=255-I;K=I*3/4;L=191-K\n40 MOVE I,0;DRAW J,191\n50 MOVE 0,K;DRAW 255,L\n60 NEXT I\n70 END\nRUN');
await p.waitForTimeout(2500);
chk(await S.mark(p,[['#atScreen',1,'tl',10,10],['#atInfo',2,'r',10,0]]));
await S.snap(p,out+'screen.png',await S.clip(p,['#pScreen h2','#atScreenWrap'],12));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// back to text: the Toolbox, a listing and the sample program running in RAM
await typed('CLEAR 0\nLINK #AF00\nLIST\n');
console.log(await scr());
// a fault: IC43's I/O4 (bit 7 of the first 1K of video RAM) disconnected and held high: every character inverted
await p.evaluate(()=>{window.atomBench.ap.setPinFault('IC43','I/O4',1);});await p.waitForTimeout(800);
await S.snap(p,out+'fault.png',await S.clip(p,['#atScreenWrap'],4));
await p.evaluate(()=>{window.atomBench.ap.clearFaults();});await p.waitForTimeout(300);
await p.click('#btnLoad');await p.waitForTimeout(400);
await typed('LINK #3A00\n');await p.waitForTimeout(500);
await p.click('#btnRun');await p.waitForTimeout(300);
for(let i=0;i<4000&&await p.evaluate(()=>{const pc=window.atomBench.ap.cpu.pc;return pc<0x3A00||pc>0x3A17});i++)await p.click('#btnStep');
await p.uncheck('#memFollow');await p.fill('#memFrom','3A00');await p.press('#memFrom','Enter');await p.waitForTimeout(300);
const bands=await p.evaluate(()=>[...document.querySelectorAll('#mmBands > *')].map(e=>(e.innerText||'').trim().split('\n')[0]));console.log(bands);
if(bands.length!==await p.evaluate(()=>document.querySelectorAll('#mmBands canvas').length))throw new Error('bands and canvases do not match');
const cover=async()=>{for(let i=0;i<bands.length;i++)if(/ROM/.test(bands[i]))if(!await S.cover(p,'#mmBands canvas',i,'ROM: contents not shown in this picture'))throw new Error('cover failed')};
await cover();
chk(await S.mark(p,[['#btnReset',1,'tl',0,-2],['#pScreen',2],['#pMemChips',3],['panel:pinout',4],['panel:program',5],['panel:i/o',6],['panel:disassembly',7],['section.panel:has(#memView)',8],['#pMemMap',9],['#pRegs',10],['#pDebug',11],['#pTiming',12],['#pMach',13]]));
await S.snap(p,out+'overview.png',{x:0,y:0,width:1440,height:await p.evaluate(()=>document.documentElement.scrollHeight)});
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// the keyboard and the buttons above it
chk(await S.mark(p,[['#atLoadRom',1,'t',0,-2],['#atRestart',2,'t',0,-2],['#atBreak',3,'t',0,-2],['label[for=atSound]',4,'r',8,0],['#atKb [data-k="SHIFT"]',5,'l',-4,0],['#atKb [data-k="REPT"]',6,'t',0,-2],['#atKb [data-k="BREAK"]',7,'t',0,-2],['#atKb [data-k="↔"]',8,'t',0,-2],['#atPaste',9,'tl',-2,6],['#atType',10,'t',0,-2]]));
await S.snap(p,out+'keyboard.png',await S.clip(p,['#atLoadRom','#atKb','#atType'],18));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// what is fitted, programs, cassette, ROM sockets
chk(await S.mark(p,[['#atText',1,'t',0,-2],['#atVideo',2,'t',0,-2],['label:has(#atVia)',3,'t',0,-2],['label:has(#atColour)',4,'t',0,-2],['#atPal',5,'t',0,-2],['#atBinIn',6,'t',0,-2],['#atListing',7,'t',0,-2],['#atShot',8,'t',0,-2],['#atTapeIn',9,'t',0,-2],['#atPlay',10,'t',0,-2],['#atRec',11,'t',0,-2],['#atSockets',12,'tl',-2,6]]));
await S.snap(p,out+'controls.png',await S.clip(p,['#atText','#atSockets','#atTapeIn'],20));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// memory chips, with a fault and the pin menu open
await p.click('#mcTiles button:has-text("IC43")');await p.waitForTimeout(200);
await p.click('#mcChip g.pin[data-pin="I/O4"]');await p.waitForTimeout(200);await p.check('.mcpop input[type=checkbox]');await p.waitForTimeout(150);await p.click('.mcpop button:has-text("High")');await p.waitForTimeout(200);
await p.keyboard.press('Escape');await p.click('#mcChip g.pin[data-pin="A1"]');await p.waitForTimeout(200);await p.evaluate(()=>{const e=document.querySelector('.mcpop, .pinpop');e.style.left=(-e.offsetWidth-14)+'px';e.style.top='0px';});await p.waitForTimeout(100);
chk(await S.mark(p,[['text:#mcTiles button|IC51',1,'l',-4,0],['text:#mcTiles button|IC10',2,'l',-4,0],['text:#mcTiles button|IC42',3,'l',-4,0],['text:#mcTiles button|IC20',4,'l',-4,0],['#mcChip',5,'tr',-30,10],['.mcpop, .pinpop',6,'tr',6,0],['#mcFaults',7,'r',-50,0],['#mcClear',8,'l',-16,0]]));
await S.snap(p,out+'memchips.png',await S.clip(p,['#mcTiles','#mcFig','#mcInfo'],18));
await p.keyboard.press('Escape');await p.click('#pMemChips h2');
await p.click('#mcClear');await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// the Atom hardware panel
chk(await S.mark(p,[['text:#atState .hd|8255',1,'r',-12,0],['text:#atState .hd|6847',2,'r',-12,0],['text:#atState .hd|VIA',3,'r',-12,0],['text:#atState .hd|Machine',4,'r',-12,0]]));
await S.snap(p,out+'hardware.png',await S.clip(p,['#pMach']));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// memory bitmap
await cover();
chk(await S.mark(p,[['#mmBands',1,'tr',-30,60],['#mmLegend',2,'tl',-4,10],['#mmRead',3,'l',-4,0]]));
await S.snap(p,out+'bitmap.png',await S.clip(p,['#pMemMap']));
await b.close();
// toolbar at a narrower width
{const {b,p}=await S.open(url,{width:940,height:800});await p.setInputFiles('#atRomFile',roms);await p.waitForTimeout(2000);
await S.mark(p,[['#btnReset',1,'b',0,6],['#btnMaster',2,'b',0,6],['#btnClock',3,'b',0,6],['#btnStep',4,'b',0,6],['#btnRun',5,'b',0,6],['#speed',6,'b',0,6],['#status',7,'r',16,0]]);
const y=await p.evaluate(()=>document.querySelector('section.panel').getBoundingClientRect().top+scrollY);
await S.snap(p,out+'toolbar.png',{x:0,y:0,width:940,height:y+6});await b.close()}
})();
