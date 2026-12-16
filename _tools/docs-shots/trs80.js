// Annotated screenshots for trs80/docs. The ROM is not in the repo: pass your own Level I (4K) or Level II (12K) ROM.
// Run: TRS_ROM=/path/to/level1.rom node trs80.js && python3 compress.py ../../trs80/docs/img
// The memory bitmap draws ROM bits as pixels, so its ROM band(s) are covered in every shot that shows it, and the
// memory view and the disassembly are pointed at a small program in RAM (7000h).
const S=require('./shot.js');const path=require('path');const fs=require('fs');const root=path.resolve(__dirname,'../..');const out=root+'/trs80/docs/img/';fs.mkdirSync(out,{recursive:true});
const rom=process.env.TRS_ROM;if(!rom){console.error('set TRS_ROM');process.exit(1)}
const url='file://'+root+'/trs80/app/index.html';
const chk=m=>{if(m.length)console.log('MISSING',m)};
const clean=p=>p.evaluate(()=>document.querySelectorAll('.docmark').forEach(e=>e.remove()));
const coverRom=async p=>{
  const romBytes=fs.statSync(rom).size, bands=romBytes>8192?2:1;      // 8K bands: 0000-1FFF, 2000-3FFF
  for(let i=0;i<bands;i++)if(!await S.cover(p,'#bmpBands canvas',i,'ROM: contents not shown in this picture'))throw new Error('cover failed');
};
(async()=>{const {b,p}=await S.open(url,{width:1440,height:1000});
await p.setInputFiles('#romIn',rom);await p.waitForTimeout(400);
await p.click('#btnRun');await p.waitForTimeout(1500);
const type=async t=>{await p.fill('#typeIn',t);await p.click('#btnType');for(let i=0;i<120;i++){await p.waitForTimeout(250);if(/Typed/.test(await p.textContent('#typeMsg')))break}};
await type('10 FOR I=0 TO 127\n20 SET(I,40+I/16)\n30 NEXT I\nPRINT "Z80 BENCH ON THE TRS-80 MODEL I"\nRUN');await p.waitForTimeout(6000);
await type('PRINT "SHIFT-CLICK A CHARACTER TO SEE IT IN THE VIDEO CIRCUIT"');await p.waitForTimeout(1500);
// the screen panel
chk(await S.mark(p,[['#trsScreen',1,'tl',18,18],['#scrSize',2,'t',0,-2],['.scrinfo',3,'l',-16,0],['#keyBtns',4,'tl',-4,-6],['#typeIn',5,'tl',-6,-6],['#btnType',6,'l',-16,0],['#btnTrsReset',7,'t',0,-2],['#btnPower',8,'t',0,-2],['#speed',9,'t',0,-2]]));
await S.snap(p,out+'screen.png',await S.clip(p,['.toolbar','#pScreen'],14));
await clean(p);
// a video RAM fault on the same picture: Z61 (bit 4) output held low
await p.evaluate(()=>{trsBench.trs.setFault('Z61','DOUT',0);trsBench.render()});await p.waitForTimeout(400);
await p.locator('#trsScreen').screenshot({path:out+'vfault.png'});
await p.evaluate(()=>{trsBench.trs.clearFaults();trsBench.render()});
// shift-click a character, for the video circuit panel
const box=await p.locator('#trsScreen').boundingBox();
await p.keyboard.down('Shift');await p.mouse.click(box.x+box.width*(2.5/64),box.y+box.height*(1.5/16));await p.keyboard.up('Shift');await p.waitForTimeout(300);
await p.click('#btnRun');await p.waitForTimeout(300);                          // pause
chk(await S.mark(p,[['#vidCell',1,'tr',8,8],['#vidChain',2,'tl',-8,-4],['#vidData',3,'tl',-8,-4],['label:has(#snowOn)',4,'t',0,-4],['#vidBeam',5,'t',0,-4]]));
await S.snap(p,out+'video.png',await S.clip(p,['#pVideo'],10));
await clean(p);
// the chips panel with a fault set on Z61's DOUT
await p.click('.ctile[data-id="Z61"]');await p.selectOption('#chipSel select[data-pin="DOUT"]','0');await p.waitForTimeout(400);
chk(await S.mark(p,[['#vTiles',1,'tl',-6,-6],['.ctile.virt',2,'tr',6,6],['#rTiles',3,'tl',-6,-6],['#lTiles',4,'tl',-6,-6],['#chipSel .pinlist',5,'tl',-12,8],['#chipClr',6,'t',0,-2],['#chipClrAll',7,'t',0,-2]]));
await S.snap(p,out+'chips.png',await S.clip(p,['#pChips'],10));
await clean(p);await p.evaluate(()=>{trsBench.trs.clearFaults();trsBench.render()});
// the cassette: CSAVE the program on screen, rewind, CLOAD it, and take the shot while it loads
const motorOff=async()=>{for(let i=0;i<240;i++){await p.waitForTimeout(250);if(!await p.evaluate(()=>trsBench.trs.motor))break}};
await p.click('#cassRec');await type('CSAVE');await motorOff();await p.click('#cassStop');
await type('NEW');await p.click('#cassRew');await p.click('#cassPlay');await type('CLOAD');await p.waitForTimeout(2500);
await p.click('#btnRun');await p.waitForTimeout(300);
chk(await S.mark(p,[['.cassbtns',1,'l',-16,0],['#cassLoad',2,'l',-16,0],['#cassWav',3,'t',0,-2],['#cassBlank',4,'l',-16,0],['#cassScope',5,'tl',-6,-6],['#pCass .scrinfo',6,'l',-16,0],['#cassMsg',7,'l',-16,0]]));
await S.snap(p,out+'cassette.png',await S.clip(p,['#pCass'],10));
await clean(p);await p.click('#btnRun');await motorOff();await p.click('#cassStop');await type('LIST');await p.waitForTimeout(1000);
// a program in RAM at 7000h that writes the video RAM in a loop: the overview, with its snow
await p.click('#modeHex');await p.fill('#hexIn','7000:\n21 00 3C\n77\n3C\n18 FC\n');await p.uncheck('#clearFirst');await p.uncheck('#resetAfter');await p.fill('#loadAddr','7000');await p.click('#btnLoad');await p.waitForTimeout(300);
await p.evaluate(()=>{trsBench.cpu.pc=0x7000;trsBench.followBeam();trsBench.render()});
await p.click('#btnRun');await p.waitForTimeout(700);await p.click('#btnRun');await p.waitForTimeout(300);
await p.uncheck('#memFollow');await p.fill('#memFrom','7000');await p.press('#memFrom','Enter');await p.waitForTimeout(300);
await coverRom(p);
chk(await S.mark(p,[['.toolbar',1,'tl',0,-2],['#pScreen',2],['#pVideo',3],['#pChips',4],['#pRom',5],['#pCass',6],['panel:program',7],['panel:pinout',8],['panel:disassembly',9],['section.panel:has(#memView)',10],['#pBitmap',11],['#pRegs',12],['#pDebug',13],['#pTiming',14],['#pSystem',15]]));
await S.snap(p,out+'overview.png',{x:0,y:0,width:1440,height:await p.evaluate(()=>document.documentElement.scrollHeight)});
await clean(p);
// the TRS-80 panel
chk(await S.mark(p,[['#btnRom',1,'l',-16,0],['#ramK',2,'r',8,0],['#romMsg',3,'l',-16,0]]));
await S.snap(p,out+'rom.png',await S.clip(p,['#pRom'],10));
await clean(p);
await b.close()})();
