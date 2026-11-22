// Annotated screenshots for sym1/docs. The ROMs are not in the repo: pass the folder that holds your own SYM-1 ROM
// files (SUPERMON, symon1_1.bin). Run: SYM_ROMS=/path/to/roms node sym1.js && python3 compress.py ../../sym1/docs/img
// The pictures show the display and SUPERMON's replies but no ROM contents: every ROM band of the memory bitmap is
// covered, and the hex view points at RAM.
const S=require('./shot.js');const fs=require('fs');const path=require('path');const root=path.resolve(__dirname,'../..');const out=root+'/sym1/docs/img/';fs.mkdirSync(out,{recursive:true});
const dir=process.env.SYM_ROMS;if(!dir){console.error('set SYM_ROMS');process.exit(1)}
const roms=fs.readdirSync(dir).filter(f=>/symon|supermon/i.test(f)).map(f=>path.join(dir,f));
const url='file://'+root+'/sym1/app/index.html';
const tmp=require('os').tmpdir();
const bin=path.join(tmp,'count.bin');fs.writeFileSync(bin,Buffer.from([0xA9,0x01,0x85,0x10,0x60]));
(async()=>{const {b,p}=await S.open(url,{width:1440,height:1000});
const chk=m=>{if(m.length)console.log('MISSING',m)};
const key=async k=>{await p.dispatchEvent(`#syKp [data-k="${k}"]`,'pointerdown');await p.waitForTimeout(90);await p.dispatchEvent(`#syKp [data-k="${k}"]`,'pointerup');await p.waitForTimeout(160)};
await p.setInputFiles('#syRomFile',roms);await p.waitForTimeout(1500);
// a terminal session: log on with Q, look at memory and the registers
await p.click('#syTerm');await p.keyboard.type('Q');await p.waitForTimeout(900);
for(const c of ['M200','\r','R']){if(c==='\r')await p.keyboard.press('Enter');else{await p.keyboard.type(c);await p.keyboard.press('Enter')}await p.waitForTimeout(900)}
await p.keyboard.press('Enter');await p.waitForTimeout(600);
// the sample program, loaded and started from the keypad: it counts on the display
await p.click('#btnLoad');await p.waitForTimeout(300);
await key('RST');await p.waitForTimeout(900);for(const k of ['CR','GO','2','0','0','CR'])await key(k);await p.waitForTimeout(1800);
await p.fill('#syBinAddr','0300');await p.setInputFiles('#syTapeBinFile',bin);await p.waitForTimeout(300);
await p.fill('#syPaste','M300');
console.log(await p.evaluate(()=>[document.querySelector('#status').textContent,document.querySelector('#syInfo').textContent,document.querySelector('#syMsg').textContent]));
await p.click('#btnRun');await p.waitForTimeout(300);
// stop in the program, in RAM, so the disassembly shows no ROM
for(let i=0;i<20000&&await p.evaluate(()=>window.symBench.ap.cpu.pc>=0x1000);i++)await p.click('#btnStep');
await p.uncheck('#memFollow');await p.fill('#memFrom','0200');await p.press('#memFrom','Enter');await p.waitForTimeout(300);
const bands=await p.evaluate(()=>[...document.querySelectorAll('#mmBands > *')].map(e=>(e.innerText||'').trim().split('\n')[0]));console.log(bands);
if(bands.length!==await p.evaluate(()=>document.querySelectorAll('#mmBands canvas').length))throw new Error('bands and canvases do not match');
const cover=async()=>{for(let i=0;i<bands.length;i++)if(/ROM/i.test(bands[i])&&!/System RAM/.test(bands[i]))if(!await S.cover(p,'#mmBands canvas',i,'ROM: contents not shown in this picture'))throw new Error('cover failed')};
await cover();
chk(await S.mark(p,[['#btnReset',1,'tl',0,-2],['#pScreen',2],['#pMemChips',3],['panel:pinout',4],['panel:program',5],['panel:i/o',6],['panel:disassembly',7],['section.panel:has(#memView)',8],['#pMemMap',9],['#pRegs',10],['#pDebug',11],['#pTiming',12],['#pMach',13]]));
await S.snap(p,out+'overview.png',{x:0,y:0,width:1440,height:await p.evaluate(()=>document.documentElement.scrollHeight)});
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// the board: display, keypad and the buttons under the display
chk(await S.mark(p,[['#syDisp',1,'tl',8,8],['#syKp',2,'tr',-8,8],['#syKp [data-k="RST"]',3,'t',0,-2],['#syKp [data-k="DEBUG ON"]',4,'t',0,-2],['#syKp [data-k="SHIFT"]',5,'r',-6,0],['#syLoadRom',6,'b',0,4],['#syRestart',7,'b',0,4],['#syRam',8,'b',0,4],['label[for=sySound]',9,'r',8,0]]));
await S.snap(p,out+'board.png',await S.clip(p,['.symboard'],16));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// the terminal and programs
chk(await S.mark(p,[['#syLink',1,'t',0,-2],['#syBaud',2,'t',0,-2],['label:has(#syCaps)',3,'t',0,-2],['#syClear',4,'t',0,-2],['#syTermInfo',5,'r',14,0],['#syTerm',6,'tr',-20,14],['#syPaste',7,'tl',-2,6],['#sySend',8,'t',0,-2],['#syBinIn',9,'t',0,-2],['#syListing',10,'t',0,-2]]));
await S.snap(p,out+'terminal.png',await S.clip(p,['#syLink','#syListing','#syTerm'],18));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// cassette, jumpers and sockets
chk(await S.mark(p,[['#syTapeIn',1,'t',0,-2],['#syTapeBin',2,'t',0,-2],['#syPlay',3,'t',0,-2],['#syRec',4,'t',0,-2],['#syTapeInfo',5,'r',14,0],['label:has(#syJMM)',6,'t',0,-2],['label:has(#syJWX)',7,'t',0,-2],['label:has(#syJWP)',8,'t',0,-2],['label:has(#syVia2)',9,'t',0,-2],['#sySockets',10,'tl',-2,6]]));
await S.snap(p,out+'cassette.png',await S.clip(p,['#syTapeIn','#sySockets'],20));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// memory chips, with a fault and the pin menu open
await p.click('#mcTiles button:has-text("U13")');await p.waitForTimeout(200);
await p.click('#mcChip g.pin[data-pin="I/O4"]');await p.waitForTimeout(200);await p.check('.mcpop input[type=checkbox]');await p.waitForTimeout(150);await p.click('.mcpop button:has-text("High")');await p.waitForTimeout(200);
await p.keyboard.press('Escape');await p.click('#mcChip g.pin[data-pin="A1"]');await p.waitForTimeout(200);await p.evaluate(()=>{const e=document.querySelector('.mcpop, .pinpop');e.style.left=(-e.offsetWidth-14)+'px';e.style.top='0px';});await p.waitForTimeout(100);
chk(await S.mark(p,[['text:#mcTiles button|U12',1,'l',-4,0],['text:#mcTiles button|U14',2,'l',-4,0],['text:#mcTiles button|U20',3,'l',-4,0],['#mcChip',4,'tr',-30,10],['.mcpop, .pinpop',5,'tr',6,0],['#mcFaults',6,'r',-50,0],['#mcClear',7,'l',-16,0]]));
await S.snap(p,out+'memchips.png',await S.clip(p,['#mcTiles','#mcFig','#mcInfo'],18));
await p.keyboard.press('Escape');await p.click('#pMemChips h2');await p.click('#mcClear');await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// the SYM-1 hardware panel
chk(await S.mark(p,[['text:#syState .hd|6532 RIOT',1,'r',-12,0],['text:#syState .hd|Serial',2,'r',-12,0],['text:#syState .hd|VIA 1',3,'r',-12,0],['text:#syState .hd|VIA 3',4,'r',-12,0],['text:#syState .hd|Machine',5,'r',-12,0]]));
await S.snap(p,out+'hardware.png',await S.clip(p,['#pMach']));
await p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
// memory bitmap
await cover();
chk(await S.mark(p,[['#mmBands',1,'tr',-30,60],['#mmLegend',2,'tl',-4,10],['#mmRead',3,'l',-4,0]]));
await S.snap(p,out+'bitmap.png',await S.clip(p,['#pMemMap']));
await b.close();
// toolbar at a narrower width
{const {b,p}=await S.open(url,{width:940,height:800});await p.setInputFiles('#syRomFile',roms);await p.waitForTimeout(2000);
await S.mark(p,[['#btnReset',1,'b',0,6],['#btnMaster',2,'b',0,6],['#btnClock',3,'b',0,6],['#btnStep',4,'b',0,6],['#btnRun',5,'b',0,6],['#speed',6,'b',0,6],['#status',7,'r',16,0]]);
const y=await p.evaluate(()=>document.querySelector('section.panel').getBoundingClientRect().top+scrollY);
await S.snap(p,out+'toolbar.png',{x:0,y:0,width:940,height:y+6});await b.close()}
})();
