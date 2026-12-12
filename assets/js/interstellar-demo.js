/* Interstellar live demos.
   One mission model drives two screens, as in the real project:
     - the laptop's 3D view, which only knows what the board reported (and estimates during blackout)
     - the FPGA's own VGA cockpit, which always shows the truth
   Plus a free-roam solar system. Three.js r147 is loaded lazily when the section comes near. */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
const OC_URL='https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js';
const load=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
let threeP=null;const getThree=()=>threeP||(threeP=(window.threeCore||(window.threeCore=load(THREE_URL))).then(()=>load(OC_URL)).then(()=>window.THREE));

/* ================= mission model ================= */
const TRIP=259, D0=Date.UTC(2026,10,15);      // the Earth -> Mars plan: 259 days
const CD=500, FL=3000, TAIL=300;          // ticks at 100 Hz, the board's fixed mission clock
const FUEL0=1760979, FUEL_DEP=1179314;   // grams: starting fuel and the departure burn (capture uses the rest)
const BO_A=.25, BO_B=.85;                 // blackout window, fraction of flight
const M={phase:'IDLE',start:0,tick:0,f:0,burns:0,copies:[1,1,1],faults:0,safe:false,fuel:1,
         sw0:false,sw1:false,events:[],seen:null,link:'ok',syncAt:0,mSeen:false,nSeen:false};
const listeners=[];
function snapshot(){return{phase:M.phase,f:M.f,burns:M.burns,faults:M.faults,safe:M.safe,fuel:M.fuel,tick:M.tick}}
function reset(){Object.assign(M,{phase:'IDLE',start:0,tick:0,f:0,burns:0,copies:[1,1,1],faults:0,safe:false,fuel:1,sw0:false,sw1:false,events:[],link:'ok',syncAt:0,mSeen:false,nSeen:false});M.seen=snapshot();ui()}
function launch(){if(M.phase!=='IDLE')return;document.querySelector('#dl3d .orbit-hint')?.classList.add('gone');M.phase='LOADED';M.start=performance.now();M.events=[];ui()}
function inBlackout(){return M.phase==='RUNNING'&&M.f>BO_A&&M.f<BO_B}
function step(now){
  if(M.phase==='IDLE'){M.seen=snapshot();return}
  const ms=now-M.start;
  if(ms<500)M.phase='LOADED';else if(ms<1000)M.phase='ARMED';
  else{
    const t=Math.floor((ms-1000)/10);M.tick=t;
    if(t<CD){M.phase='COUNTDOWN'}
    else{
      const ft=t-CD;M.f=Math.max(0,ft/FL);
      if(M.burns===0){M.burns=1;M.fuel=.32;M.phase='RUNNING';
        if(M.sw0&&!M.faults){M.faults++;note('SW0: copy B corrupted, outvoted')}}
      if(M.sw1&&!M.safe&&M.burns<2){M.safe=true;M.faults++;note('SW1: no two copies agree, SAFE latched')}
      if(M.f>=1&&M.burns===1&&!M.safe){M.burns=2;M.fuel=.07;M.phase='COMPLETE';note('Capture burn fired at Mars')}
      if(M.safe&&M.f>=1.2&&M.phase!=='SAFE'){M.phase='SAFE'}
    }
  }
  const lost=inBlackout();
  if(lost&&M.link==='ok'){M.link='lost'}
  if(!lost&&M.link==='lost'){M.link='ok';M.syncAt=now}
  if(M.link==='ok')M.seen=snapshot();
}
function note(t){M.events.push({t,lost:M.link==='lost'})}
function flip(which){
  if(which==='sw0'){M.sw0=!M.sw0;if(M.sw0){M.mSeen=true;M.copies[1]=0;if(['RUNNING','COUNTDOWN','ARMED'].includes(M.phase)){M.faults++;note('SW0: copy B corrupted, outvoted')}}else M.copies[1]=1}
  if(which==='sw1'){M.sw1=!M.sw1;if(M.sw1){M.nSeen=true;M.copies=[1,0,2];if(M.phase==='RUNNING'&&M.burns<2){M.safe=true;M.faults++;note('SW1: no two copies agree, SAFE latched')}}else M.copies=[1,M.sw0?0:1,1]}
  ui();
}
function ui(){listeners.forEach(f=>f())}
M.seen=snapshot();

/* ================= controls + timeline ================= */
function bindControls(){
  const b0=$('#dSw0'),b1=$('#dSw1'),bR=$('#dReset'),
        banner=$('#dBanner'),hDate=$('#dDate'),hLink=$('#dLink'),hLinkT=$('#dLinkT'),hDays=$('#dDays');
  // the big launch button: starts the mission, counts 5 to 1 while its colour heats up, then reports the flight
  const go=$('#dGo'),goT=$('#dGoT'),goS=$('#dGoS'),goF=$('#dGoF');
  const HEAT=['#c94a2a','#df692c','#ec8b32','#f2ab3a','#f5c842'];   // index = seconds left - 1
  const reduceM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  go.addEventListener('click',()=>{if(M.phase==='IDLE')launch();else if(M.phase==='COMPLETE'||M.phase==='SAFE'){reset();launch()}});
  bR.addEventListener('click',reset);
  b0.addEventListener('click',()=>flip('sw0'));b1.addEventListener('click',()=>flip('sw1'));
  listeners.push(()=>{b0.setAttribute('aria-pressed',M.sw0);b1.setAttribute('aria-pressed',M.sw1)});
  let lastBanner='',lastKey='';
  function goSet(key,mode,t,s,bg,dark){
    if(key===lastKey)return;const digit=mode==='count'&&key!==lastKey;lastKey=key;
    go.dataset.mode=mode;goT.textContent=t;goS.textContent=s;go.style.setProperty('--lc',bg);go.classList.toggle('lt',!!dark);
    go.setAttribute('aria-disabled',mode==='idle'||mode==='done'?'false':'true');
    if(digit&&!reduceM)goT.animate([{transform:'scale(1.35)',opacity:.4},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1.3)'});
  }
  return function(now){
    const tot=CD+FL;
    const S=M.seen||snapshot(), lost=M.link==='lost';
    // what the laptop believes
    let est=S.f;if(lost){est=clamp(M.f,0,1)} // extrapolated at 100 ticks/s from last telemetry
    const days=Math.round(clamp(lost?est:S.f,0,1)*TRIP);
    hDate.textContent=new Date(D0+days*864e5).toISOString().slice(0,10)+(lost?' · estimate':'');
    hDays.textContent=M.phase==='IDLE'||M.phase==='LOADED'||M.phase==='ARMED'?'—':M.phase==='COUNTDOWN'?`T−${Math.ceil((CD-M.tick)/100)}`:`${Math.max(0,TRIP-days)} d to arrival`;
    hLink.className='link '+(lost?'lost':(now-M.syncAt<2500&&M.syncAt?'sync':''));
    hLinkT.textContent=lost?'FPGA · link inactive':'FPGA · link active';
    let label={IDLE:'Docked at Earth',LOADED:'Plan uploaded',ARMED:'Armed',COUNTDOWN:'Countdown',RUNNING:'In flight',COMPLETE:'Arrived at Mars',SAFE:'Board in SAFE mode'}[lost?'RUNNING':M.phase];

    let b='';
    if(lost)b='<b>Contact lost</b>No telemetry. The dashed path is an estimate only; the board keeps flying.';
    else if(M.syncAt&&now-M.syncAt<4200){
      const ev=M.events.filter(e=>e.lost).map(e=>e.t);
      b='<b>Contact restored</b>'+(ev.length?'While out of contact: '+ev.join('; ')+'.':'Board record matches the estimate.')}
    else if(M.phase==='SAFE'||(M.safe&&M.f>=1))b='<b>No capture burn</b>The board latched SAFE, so the shuttle sails past Mars.';
    if(b!==lastBanner){banner.innerHTML=b;banner.classList.toggle('on',!!b);lastBanner=b}
    // launch button
    const ph=M.phase,left=Math.max(0,TRIP-Math.round(clamp(M.f,0,1)*TRIP));
    goF.style.transform=`scaleX(${ph==='RUNNING'||ph==='COMPLETE'||ph==='SAFE'?clamp(M.f,0,1):0})`;
    if(ph==='IDLE')goSet('idle','idle','Launch Earth → Mars','5 s countdown, then 30 s of flight','#f5c842');
    else if(ph==='LOADED')goSet('load','busy','Uploading the plan: 28 Bytes',TRIP+' days to Mars · laptop to board over serial','#f5c842');
    else if(ph==='ARMED')goSet('arm','busy','Armed · '+TRIP+' days to Mars','Plan accepted by the board','#f5c842');
    else if(ph==='COUNTDOWN'){const n=clamp(Math.ceil((CD-M.tick)/100),1,5);goSet('c'+n,'count','T−'+n,'Launching to Mars · '+TRIP+' days',HEAT[n-1],n<=2)}
    else if(ph==='COMPLETE')goSet('done','done','Arrived at Mars','Capture burn fired · fly again','#e9a94a');
    else if(ph==='SAFE'||(M.safe&&M.f>=1))goSet('safe','done','SAFE mode','No capture burn · fly again','#c94a2a',true);
    else if(lost)goSet('lost-'+left,'fly','Contact lost · ~'+left+' days to Mars','Estimated: the board keeps flying on its own','#3d2d21',true);
    else if(M.safe)goSet('safe-'+left,'fly','SAFE latched · '+left+' days to Mars','No two copies agree, so no capture burn','#c94a2a',true);
    else if(M.syncAt&&now-M.syncAt<4200)goSet('sync-'+left,'fly','Contact restored · '+left+' days to Mars','Board record matches the estimate','#e9a94a');
    else goSet('fly-'+left,'fly','In flight · '+left+' days to Mars',M.f<.1?'Departure burn':'Telemetry live','#e9a94a');
  };
}

/* ================= FPGA VGA cockpit =================
   A pixel-for-pixel port of the board's RTL (Interstellar app/hardware/fpga/rtl):
   vga_cockpit.v, vga_stars.v, vga_text.v and vga_font.v. 640 x 480, 4 bits per colour.
   Same board values in, same per-frame registers, same star random numbers, same pixels out.
   Board clock 50 MHz, 800 x 525 pixel clocks of 2 cycles = 840,000 cycles (16.8 ms) per frame. */
/*VGA-CORE-START*/
function cockpitCore(NSTARS){
  const W=640,H=480,FRAME_CLKS=840000,TICK_CLKS=768003;   // star pass starts 2 clocks after frame_tick (x 0, y 480)
  // ---- vga_font.v (from tools/gen_vga_tables.py)
  const ORDER='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ -:.';
  const GL=['.###. #...# #..## #.#.# ##..# #...# .###.','..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.','.###. #...# ....# ...#. ..#.. .#... #####',
   '##### ...#. ..#.. ...#. ....# #...# .###.','...#. ..##. .#.#. #..#. ##### ...#. ...#.','##### #.... ####. ....# ....# #...# .###.',
   '..##. .#... #.... ####. #...# #...# .###.','##### ....# ...#. ..#.. .#... .#... .#...','.###. #...# #...# .###. #...# #...# .###.',
   '.###. #...# #...# .#### ....# ...#. .##..','.###. #...# #...# ##### #...# #...# #...#','####. #...# #...# ####. #...# #...# ####.',
   '.###. #...# #.... #.... #.... #...# .###.','####. #...# #...# #...# #...# #...# ####.','##### #.... #.... ####. #.... #.... #####',
   '##### #.... #.... ####. #.... #.... #....','.###. #...# #.... #.### #...# #...# .####','#...# #...# #...# ##### #...# #...# #...#',
   '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.','..### ...#. ...#. ...#. ...#. #..#. .##..','#...# #..#. #.#.. ##... #.#.. #..#. #...#',
   '#.... #.... #.... #.... #.... #.... #####','#...# ##.## #.#.# #.#.# #...# #...# #...#','#...# ##..# #.#.# #..## #...# #...# #...#',
   '.###. #...# #...# #...# #...# #...# .###.','####. #...# #...# ####. #.... #.... #....','.###. #...# #...# #...# #.#.# #..#. .##.#',
   '####. #...# #...# ####. #.#.. #..#. #...#','.#### #.... #.... .###. ....# ....# ####.','##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
   '#...# #...# #...# #...# #...# #...# .###.','#...# #...# #...# #...# #...# .#.#. ..#..','#...# #...# #...# #.#.# #.#.# ##.## #...#',
   '#...# #...# .#.#. ..#.. .#.#. #...# #...#','#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..','##### ....# ...#. ..#.. .#... #.... #####',
   '..... ..... ..... ..... ..... ..... .....','..... ..... ..... .###. ..... ..... .....','..... ..#.. ..#.. ..... ..#.. ..#.. .....',
   '..... ..... ..... ..... ..... .##.. .##..'];
  const FB=new Uint8Array(64*8);
  GL.forEach((g,c)=>g.split(' ').forEach((r,y)=>{FB[c*8+y]=parseInt(r.replace(/#/g,'1').replace(/\./g,'0'),2)}));
  // ---- vga_text.v: 40 x 30 cells of 16 x 16 pixels; codes 44-55 are live digits
  const LIVE='abcdefghijkl',code=ch=>LIVE.includes(ch)?44+LIVE.indexOf(ch):ORDER.indexOf(ch);
  const NAMES=['DOCKED','DOCKED','DOCKED - ARMED','COUNTDOWN','LIFTOFF','CRUISE','ARRIVAL','ARRIVED','SAFE MODE','ABORTED'];
  const FUEL='FUEL efghi KG';
  const DASH=[['STATUS  IDLE','NO PLAN LOADED'],['STATUS  LOADED','TRIP abcd DAYS',FUEL],['STATUS  ARMED','TRIP abcd DAYS',FUEL],
   ['T-MINUS  jk.l','TRIP abcd DAYS',FUEL],['DEPARTURE BURN','DAYS LEFT abcd',FUEL],['CRUISE','DAYS LEFT abcd',FUEL],
   ['APPROACH','DAYS LEFT abcd',FUEL],['CAPTURE DONE','DAYS LEFT abcd',FUEL],['SAFE MODE','DAYS LEFT abcd',FUEL],['ABORTED','DAYS LEFT abcd',FUEL]];
  const BANNER=['','NO LINK - AUTONOMOUS','FAULT - SAFE MODE','MISSION ABORTED'],LINK=['NO STATION YET','LINK OK','LINK LOST'];
  const PAGE=new Uint8Array(10*30*40).fill(255),BAN=new Uint8Array(4*40).fill(255),LNK=new Uint8Array(3*40).fill(255);
  const put=(arr,base,col,s)=>{for(let i=0;i<s.length;i++)if(s[i]!==' ')arr[base+col+i]=code(s[i])};
  for(let p=0;p<10;p++){const b=p*1200;put(PAGE,b+40,2,NAMES[p]);put(PAGE,b+40,22,'INTERSTELLAR');put(PAGE,b+24*40,3,'FUEL');
    DASH[p].forEach((l,i)=>put(PAGE,b+(24+i)*40,13,l))}
  for(let k=1;k<4;k++)put(BAN,k*40,20-(BANNER[k].length>>1),BANNER[k]);
  for(let k=0;k<3;k++)put(LNK,k*40,13,LINK[k]);
  // ---- 12-bit colour to canvas pixels
  const PAL=new Uint32Array(4096);
  for(let c=0;c<4096;c++)PAL[c]=(0xFF000000|((c&15)*17)<<16|(((c>>4)&15)*17)<<8|((c>>8)*17))>>>0;
  const STC=[0x888,0x24F,0x24F,0x0F0,0xFA0,0xFFF,0xF00,0x000];
  // ---- vga_stars.v random numbers: 32-bit LFSR stepped every 50 MHz clock, jumped with GF(2) matrices
  const lstep=v=>((v<<1)|(((v>>>31)^(v>>>21)^(v>>>1)^v)&1))>>>0;
  const mat=f=>{const m=new Uint32Array(32);for(let i=0;i<32;i++)m[i]=f((1<<i)>>>0);return m};
  const app=(m,v)=>{let r=0;for(let i=0;v;i++,v>>>=1)if(v&1)r^=m[i];return r>>>0};
  const pow=(m,n)=>{let r=mat(v=>v);while(n){if(n&1){const a=r;r=mat(v=>app(a,app(m,v)))}const b=m;m=mat(v=>app(b,app(b,v)));n=Math.floor(n/2)}return r};
  const S=mat(lstep),S2=pow(S,2),SF=pow(S,FRAME_CLKS);
  let Lk=app(pow(S,TICK_CLKS),0xC0FFEE01);
  const fx=new Int32Array(NSTARS),fy=new Int32Array(NSTARS),ox=new Int16Array(NSTARS),oy=new Int16Array(NSTARS),
        mx=new Int16Array(NSTARS),my=new Int16Array(NSTARS);
  let first=true;
  // ---- per-frame registers (reset values)
  const R={fc:0,rand:0xACE1,scene:0,arrivedQ:0,el:0,cd:0,at:0,fuelStart:0,fuelSh:0,lvl:0,
           page:0,ban:0,link:0,lf:0,ls:0,abortQ:0,prog:0,acc:0,histN:0,hist:new Uint8Array(64)};
  const fshift=v=>{const top=v?31-Math.clz32(v):0;return top>5?top-5:0};
  function cfg(){
    const sc=R.scene,lt=R.el>>1,drop=(sc===2?lt>>1:0)+(sc===2&&lt<180?R.rand&3:0);
    let speed=0,ccx=320,ccy=210,cr=0,ground=false;
    if(sc<=1){ccy=1150;cr=900;ground=true}
    else if(sc===2){ccy=1150+drop;cr=900;ground=true;speed=lt<150?0:1}
    else if(sc===3){speed=2;ccx=430;ccy=170;cr=10}
    else if(sc===4)speed=3;
    else if(sc===5){speed=R.arrivedQ?0:1;cr=20+(R.at>>1)}
    else cr=120;
    return {sc,lt,drop,speed,ccx,ccy,cr,ground};
  }
  // trip progress lamps and fuel history: once per mission tick
  function tick(I,t){
    const docked=I.state<=2;
    if(!I.dep){R.prog=0;R.acc=0}
    else if(I.cap)R.prog=16;
    else if(I.state===3){if(R.acc+1>=(I.tripTicks>>>4)){R.acc=0;if(R.prog!==16)R.prog++}else R.acc++}
    if(docked)R.histN=0;
    else if(I.state===3&&(t&127)===1&&R.histN!==64){R.hist[R.histN]=R.lvl;R.histN++}
  }
  // the resets in that block act on every clock, not only on ticks
  function hold(I){if(!I.dep){R.prog=0;R.acc=0}else if(I.cap)R.prog=16;if(I.state<=2)R.histN=0}
  // frame_tick (x 0, y 480): every register takes its next value from the old ones, then the star pass
  function frame(I){
    const docked=I.state<=2,arrived=I.cap||I.state===5,sc=R.scene;
    const next=docked?0:(I.state===4||I.state===6)?7:arrived?5:!I.dep?1:R.el<720?2:R.prog>=14?5:(R.prog>=4&&R.prog<12)?4:3;
    const page=[0,1,2,-1,8,-1,9][I.state];
    R.page=page>=0?page:arrived?7:sc===1?3:sc===2?4:sc===5?6:5;
    R.ban=I.state===4?2:I.state===6?3:I.lost?1:0;
    R.link=I.lost?2:I.linkSeen?1:0;
    R.lf=(I.rxSeen<<5)|(I.nSeen<<4)|(I.mSeen<<3)|((I.state===6)<<2)|((I.state===4)<<1)|(+I.lost);
    R.ls=(I.daysValid<<7)|(I.session<<6)|((I.state===5)<<5)|(I.cap<<4)|(I.dep<<3)|((I.state===3)<<2)|
         ((I.state===2||I.state===3||I.state===5)<<1)|(+(I.state!==0));
    R.abortQ=I.state===6;
    R.at=sc!==5?0:R.at!==359?R.at+1:359;
    R.fc=(R.fc+1)&255;R.scene=next;R.arrivedQ=+arrived;
    const r=R.rand;R.rand=((r<<1)&0xFFFF)|(((r>>15)^(r>>13)^(r>>12)^(r>>10))&1);
    const since=(I.tick-I.depTick)>>>0,until=(I.depTick-I.tick)>>>0;
    R.el=!I.dep?0:since>1023?1023:since;
    R.cd=(I.dep||I.tick>=I.depTick)?0:until>9999?9999:until;
    const sh=R.fuelSh;
    if(I.state===1||I.state===2){R.fuelSh=fshift(R.fuelStart);R.fuelStart=I.fuel}else R.fuelSh=fshift(R.fuelStart);
    const fs=I.fuel>>>sh;R.lvl=fs>63?63:fs;
    // stars: one pass, 2 clocks per star
    const speed=cfg().speed,wide=first||speed===0,k=speed===1?6:speed===2?5:3;
    let L=Lk;
    for(let g=0;g<NSTARS;g++){
      const cx=fx[g],cy=fy[g],sx=speed?cx>>k:0,sy=speed?cy>>k:0,nx=cx+sx,ny=cy+sy;
      const cxi=cx>>6,cyi=cy>>6,nxi=nx>>6,nyi=ny>>6;
      const gone=nxi>318||nxi<-319||nyi>238||nyi<-239||(cx===0&&cy===0);
      if(gone||first){
        const ex=wide?(L&511)-256:(L&127)-64,ey=wide?((L>>>11)&511)-256:((L>>>11)&127)-64;
        fx[g]=ex*64;fy[g]=ey*64;ox[g]=mx[g]=ex;oy[g]=my[g]=ey;
      }else{fx[g]=nx;fy[g]=ny;ox[g]=cxi;oy[g]=cyi;mx[g]=(cxi+nxi)>>1;my[g]=(cyi+nyi)>>1}
      L=app(S2,L);
    }
    first=false;Lk=app(SF,Lk);
  }
  // skip frames without moving the stars (tab was hidden); keeps the random numbers on the board's clock
  function skip(n){for(let i=0;i<n;i++)Lk=app(SF,Lk)}
  const LV=new Uint8Array(W*H),G=new Uint8Array(30*40);
  const dot=(px,py,v)=>{const x=px+320,y=py+240;if(x>=0&&x<W&&y>=0&&y<H){const i=y*W+x;if(LV[i]<v)LV[i]=v}};
  const dot2=(hx,hy,v)=>{dot(hx*2,hy*2,v);dot(hx*2+1,hy*2,v);dot(hx*2,hy*2+1,v);dot(hx*2+1,hy*2+1,v)};
  // one visible frame, worked out pixel by pixel as vga_cockpit.v step 2 does
  function render(I,buf){
    const {sc,lt,drop,speed,ccx,ccy,cr,ground}=cfg();
    LV.fill(0);
    for(let g=0;g<NSTARS;g++){
      const sx=fx[g]>>6,sy=fy[g]>>6,far=sx>96||sx<-96||sy>96||sy<-96;
      if(far)dot2(sx>>1,sy>>1,3);else dot(sx,sy,2);
      if(speed===3){dot2(mx[g]>>1,my[g]>>1,1);dot2(ox[g]>>1,oy[g]>>1,1)}
    }
    // the words, with live digits filled in
    const dv=Math.min(I.days>>>0,9999),fk=Math.floor(Math.min(I.fuel>>>0,99999999)/1000),cdv=R.cd;
    const D=[(dv/1000|0)%10,(dv/100|0)%10,(dv/10|0)%10,dv%10],F=[(fk/10000|0)%10,(fk/1000|0)%10,(fk/100|0)%10,(fk/10|0)%10,fk%10],
          T=[(cdv/1000|0)%10,(cdv/100|0)%10,(cdv/10|0)%10];
    for(let r=0;r<30;r++)for(let c=0;c<40;c++){
      let v=r===5?BAN[R.ban*40+c]:r===27?LNK[R.link*40+c]:PAGE[R.page*1200+r*40+c];
      if(v>=44&&v<=47)v=I.daysValid?D[v-44]:37;else if(v>=48&&v<=52)v=F[v-48];else if(v>=53&&v<=55)v=T[v-53];
      G[r*40+c]=v;
    }
    const towerScene=sc<=2,retScene=sc>=3&&sc<=5,fc4=(R.fc>>4)&1,rb4=(R.rand>>4)&1;
    const glowOn=(sc===1&&R.cd<=200)||(sc===2&&lt<240),fade=sc===2?(lt>>6)&7:0;
    const r2=cr*cr,rr=(cr+5)*(cr+5),r3x=3*cr,r2x=2*cr,half=cr>>1;
    const prog=R.prog,histN=R.histN,hist=R.hist,lvl=R.lvl,lf=R.lf,ls=R.ls,ban=R.ban;
    let i=0;
    for(let y=0;y<H;y++){
      const top=y<40,dash=y>=360,y4=y>>2,sl=150-y4,sr=490+y4,trow=(y>>1)&7,grow=(y>>4)*40;
      const dy=y-ccy,dyy=dy*dy,dy4=(dy*4)&0x3FFF;   // {dy,2'b00} is unsigned: zero-extended, never negative (as on the board)
      const band=(dy4>-r3x)^(dy4>-r2x)^(dy4>-cr)^(dy4>0)^(dy4>cr)^(dy4>r2x)^(dy4>r3x),equ=dy4>-cr&&dy4<cr;
      const skyC=towerScene?(((towerScene&&(y&256)&&fade===0)?1:0)<<4)|((1+((y>>6)&7))>>fade):0;
      const gr=y>=280?((((y-280)>>2)&15)+rb4)&15:0,glow=!glowOn?0:sc===1?gr>>1:gr;
      const gy=(y-drop)&1023,ady=Math.abs(y-200);
      const banRow=ban!==0&&y>=72&&y<104,alertRow=sc===7&&fc4&&((y>=42&&y<48)||(y>=352&&y<358));
      const scrY=y>=376&&y<456,yEdge=y===376||y===455,gRow=y>=384&&y<448,gh=448-y,y15=y&15,lrow=(y>>4)&3,ly=(y>>4)&7;
      for(let x=0;x<W;x++,i++){
        let txt=0;const cd=G[grow+(x>>4)];
        if(cd!==255&&trow!==7){const f=(x>>1)&7;if(f>=1&&f<=5)txt=(FB[cd*8+trow]>>(5-f))&1}
        const inL=x+10>=sl&&x<sl+10,inR=x+10>=sr&&x<sr+10;
        let c;
        if(!top&&!dash&&!inL&&!inR){
          c=skyC;const lv=LV[i];if(lv===2)c=0x99A;else if(lv===3)c=0xFFF;else if(lv===1)c=0x7AF;
          if(towerScene){
            if(x>=392&&x<424&&y>=130+drop)c=((x&7)===0||(gy&7)===0||(x&31)===(gy&31))?0x667:0x112;
            if(x>=336&&x<392&&y>=150+drop&&y<158+drop)c=0x556;
            if(fc4&&x>=404&&x<412&&y>=120+drop&&y<130+drop)c=0xF22;
          }
          if(cr){
            const dx=x-ccx,d2=(dx*dx+dyy)&0xFFFFFF;
            if(d2>=r2&&d2<rr)c=ground?0x37C:0x46A;
            else if(d2<r2){
              if(ground){
                const cm=((dx>>2)&255)^((((dy>>2)&31)<<3)|((dy>>7)&7))^((((dx>>2)&7)<<5)|((dx>>5)&31));
                c=(cm&63)===17?0xFD6:(((r2-d2)>>15)&1)?0x143:0x132;
              }else if(dx+dy>half)c=equ?0x321:0x210;
              else c=equ?(band?0xDA6:0xC84):(band?0xA63:0x974);
            }
          }
          if(glow){if(glow>(c>>8))c=(c&0x0FF)|(glow<<8);if((glow>>1)>((c>>4)&15))c=(c&0xF0F)|((glow>>1)<<4)}
          if(retScene){const adx=Math.abs(x-320);
            if((y===200&&adx>=14&&adx<44)||(x===320&&ady>=14&&ady<44)||(adx===80&&ady>=60&&ady<=80)||(ady===80&&adx>=60&&adx<=80))c=0x0CC}
          if(alertRow)c=R.abortQ?0xF00:0xFA0;
          if(banRow&&x>=128&&x<512){c=ban===2?(fc4?0x850:0x420):(fc4?0xA00:0x300);if(txt)c=0xFFF}
        }else if(txt)c=top?0xFFF:0x0FC;
        else if(y>=12&&y<28&&x>=592&&x<608)c=STC[I.state];
        else if(y>=12&&y<28&&x>=616&&x<632)c=I.lost?(I.blink?0xF00:0x300):0x0C0;
        else{
          const sC=scrY&&x>=200&&x<440,sL=scrY&&x>=40&&x<184,sR=scrY&&x>=456&&x<600;
          if((sC&&(x===200||x===439||yEdge))||(sL&&(x===40||x===183||yEdge))||(sR&&(x===456||x===599||yEdge)))c=0x0AA;
          else{
            const gIn=sL&&x>=48&&x<176&&gRow;let gCol=false,gCap=false,gNow=false,gGrid=false;
            if(gIn){const col=(x-48)>>1,hv=hist[col];gCol=col<histN&&gh<=hv;gCap=gCol&&gh+2>hv;gNow=lvl!==0&&gh===lvl&&(x&4)!==0;
              gGrid=y15===0||(x&31)===16}
            const x15=x&15,lIn=sR&&x>=464&&x<592&&gRow&&x15>=3&&x15<=12&&y15>=3&&y15<=12;
            let lOn=false;
            if(lIn){const lc=(((x>>4)&7)-5)&7;lOn=lrow===0?(lf>>lc)&1:lrow===1?(ls>>lc)&1:((((lrow&1)<<3)|lc)<prog)}
            if(gCap||gNow)c=0xFB0;
            else if(gCol)c=0x075;
            else if(gGrid)c=0x033;
            else if(lIn&&lOn)c=ly===0?0xE22:ly===1?0xEA0:0x0C4;
            else if(lIn)c=0x122;
            else if(sC||sL||sR)c=0x011;
            else if((dash&&y<363)||(top&&y>=38))c=0x0AC;
            else if(!top&&!dash&&(x===sl-10||x===sl-9||x===sr+9||x===sr+8||x===sl+9||x===sr-10))c=0x667;
            else c=0x223;
          }
        }
        buf[i]=c;
      }
    }
  }
  // why one pixel has its colour: the same decisions as render() for a single (x, y), recording which
  // branch of vga_cockpit.v step 2 set the colour and the signal that caused it. Checked against render()
  // on every pixel of many frames, so the answer always matches the picture.
  function why(I,x,y){
    const {sc,lt,drop,speed,ccx,ccy,cr,ground}=cfg();
    let lv=0,star=-1;
    const hit=(px,py,v,g)=>{if(px+320===x&&py+240===y&&lv<v){lv=v;star=g}};
    const hit2=(hx,hy,v,g)=>{hit(hx*2,hy*2,v,g);hit(hx*2+1,hy*2,v,g);hit(hx*2,hy*2+1,v,g);hit(hx*2+1,hy*2+1,v,g)};
    for(let g=0;g<NSTARS;g++){
      const sx=fx[g]>>6,sy=fy[g]>>6,far=sx>96||sx<-96||sy>96||sy<-96;
      if(far)hit2(sx>>1,sy>>1,3,g);else hit(sx,sy,2,g);
      if(speed===3){hit2(mx[g]>>1,my[g]>>1,1,g);hit2(ox[g]>>1,oy[g]>>1,1,g)}
    }
    const dv=Math.min(I.days>>>0,9999),fk=Math.floor(Math.min(I.fuel>>>0,99999999)/1000),cdv=R.cd;
    const D=[(dv/1000|0)%10,(dv/100|0)%10,(dv/10|0)%10,dv%10],F=[(fk/10000|0)%10,(fk/1000|0)%10,(fk/100|0)%10,(fk/10|0)%10,fk%10],
          T=[(cdv/1000|0)%10,(cdv/100|0)%10,(cdv/10|0)%10];
    const row=y>>4,col=x>>4;
    const raw=row===5?BAN[R.ban*40+col]:row===27?LNK[R.link*40+col]:PAGE[R.page*1200+row*40+col];
    let cd=raw;
    if(cd>=44&&cd<=47)cd=I.daysValid?D[cd-44]:37;else if(cd>=48&&cd<=52)cd=F[cd-48];else if(cd>=53&&cd<=55)cd=T[cd-53];
    const trow=(y>>1)&7;let txt=0;
    if(cd!==255&&trow!==7){const f=(x>>1)&7;if(f>=1&&f<=5)txt=(FB[cd*8+trow]>>(5-f))&1}
    const text={raw,code:cd,row,col,frow:trow,page:R.page,ban:R.ban,link:R.link};
    const towerScene=sc<=2,retScene=sc>=3&&sc<=5,fc4=(R.fc>>4)&1,rb4=(R.rand>>4)&1;
    const glowOn=(sc===1&&R.cd<=200)||(sc===2&&lt<240),fade=sc===2?(lt>>6)&7:0;
    const r2=cr*cr,rr=(cr+5)*(cr+5),r3x=3*cr,r2x=2*cr,half=cr>>1,ban=R.ban;
    const top=y<40,dash=y>=360,y4=y>>2,sl=150-y4,sr=490+y4;
    const dy=y-ccy,dyy=dy*dy,dy4=(dy*4)&0x3FFF;
    const band=(dy4>-r3x)^(dy4>-r2x)^(dy4>-cr)^(dy4>0)^(dy4>cr)^(dy4>r2x)^(dy4>r3x),equ=dy4>-cr&&dy4<cr;
    const inL=x+10>=sl&&x<sl+10,inR=x+10>=sr&&x<sr+10;
    let c,tag,sub=null,under=null;
    if(!top&&!dash&&!inL&&!inR){
      c=towerScene?(((towerScene&&(y&256)&&fade===0)?1:0)<<4)|((1+((y>>6)&7))>>fade):0;tag='sky';
      if(lv===2){c=0x99A;tag='star_dim'}else if(lv===3){c=0xFFF;tag='star_bright'}else if(lv===1){c=0x7AF;tag='star_tail'}
      if(towerScene){const gy=(y-drop)&1023;
        if(x>=392&&x<424&&y>=130+drop){c=((x&7)===0||(gy&7)===0||(x&31)===(gy&31))?0x667:0x112;tag='tower'}
        if(x>=336&&x<392&&y>=150+drop&&y<158+drop){c=0x556;tag='arm'}
        if(fc4&&x>=404&&x<412&&y>=120+drop&&y<130+drop){c=0xF22;tag='beacon'}
      }
      if(cr){
        const dx=x-ccx,d2=(dx*dx+dyy)&0xFFFFFF;
        if(d2>=r2&&d2<rr){c=ground?0x37C:0x46A;tag='rim'}
        else if(d2<r2){
          if(ground){
            const cm=((dx>>2)&255)^((((dy>>2)&31)<<3)|((dy>>7)&7))^((((dx>>2)&7)<<5)|((dx>>5)&31));
            const city=(cm&63)===17,stripe=((r2-d2)>>15)&1;
            c=city?0xFD6:stripe?0x143:0x132;tag='ground';sub=city?'city':stripe?'stripe':'body';
          }else if(dx+dy>half){c=equ?0x321:0x210;tag='shadow'}
          else{c=equ?(band?0xDA6:0xC84):(band?0xA63:0x974);tag='lit';sub=equ?'equator':'band'}
        }
      }
      const gr=y>=280?((((y-280)>>2)&15)+rb4)&15:0,glow=!glowOn?0:sc===1?gr>>1:gr;
      if(glow){const c0=c;if(glow>(c>>8))c=(c&0x0FF)|(glow<<8);if((glow>>1)>((c>>4)&15))c=(c&0xF0F)|((glow>>1)<<4);if(c!==c0){under=tag;tag='glow'}}
      if(retScene){const adx=Math.abs(x-320),ady=Math.abs(y-200);
        if((y===200&&adx>=14&&adx<44)||(x===320&&ady>=14&&ady<44)||(adx===80&&ady>=60&&ady<=80)||(ady===80&&adx>=60&&adx<=80)){c=0x0CC;tag='reticle'}}
      if(sc===7&&fc4&&((y>=42&&y<48)||(y>=352&&y<358))){c=R.abortQ?0xF00:0xFA0;tag='alert'}
      if(ban!==0&&y>=72&&y<104&&x>=128&&x<512){c=ban===2?(fc4?0x850:0x420):(fc4?0xA00:0x300);tag='banner';if(txt){c=0xFFF;tag='banner_txt'}}
    }else if(txt){c=top?0xFFF:0x0FC;tag='txt'}
    else if(y>=12&&y<28&&x>=592&&x<608){c=STC[I.state];tag='lamp_state'}
    else if(y>=12&&y<28&&x>=616&&x<632){c=I.lost?(I.blink?0xF00:0x300):0x0C0;tag='lamp_link'}
    else{
      const scrY=y>=376&&y<456,yEdge=y===376||y===455,gRow=y>=384&&y<448,gh=448-y,y15=y&15,lrow=(y>>4)&3,ly=(y>>4)&7;
      const sC=scrY&&x>=200&&x<440,sL=scrY&&x>=40&&x<184,sR=scrY&&x>=456&&x<600;
      if((sC&&(x===200||x===439||yEdge))||(sL&&(x===40||x===183||yEdge))||(sR&&(x===456||x===599||yEdge))){c=0x0AA;tag='scr_edge';sub=sC?'c':sL?'l':'r'}
      else{
        const gIn=sL&&x>=48&&x<176&&gRow;let gCol=false,gCap=false,gNow=false,gGrid=false;
        if(gIn){const cl=(x-48)>>1,hv=R.hist[cl];gCol=cl<R.histN&&gh<=hv;gCap=gCol&&gh+2>hv;gNow=R.lvl!==0&&gh===R.lvl&&(x&4)!==0;gGrid=y15===0||(x&31)===16}
        const x15=x&15,lIn=sR&&x>=464&&x<592&&gRow&&x15>=3&&x15<=12&&y15>=3&&y15<=12;
        let lOn=false;const lc=(((x>>4)&7)-5)&7;
        if(lIn)lOn=lrow===0?(R.lf>>lc)&1:lrow===1?(R.ls>>lc)&1:((((lrow&1)<<3)|lc)<R.prog);
        if(gCap){c=0xFB0;tag='g_cap'}else if(gNow){c=0xFB0;tag='g_now'}
        else if(gCol){c=0x075;tag='g_col'}else if(gGrid){c=0x033;tag='g_grid'}
        else if(lIn&&lOn){c=ly===0?0xE22:ly===1?0xEA0:0x0C4;tag='lamp_lit';sub={row:lrow,col:lc}}
        else if(lIn){c=0x122;tag='lamp_off';sub={row:lrow,col:lc}}
        else if(sC||sL||sR){c=0x011;tag='scr_bg';sub=sC?'c':sL?'l':'r'}
        else if((dash&&y<363)||(top&&y>=38)){c=0x0AC;tag='trim'}
        else if(!top&&!dash&&(x===sl-10||x===sl-9||x===sr+9||x===sr+8||x===sl+9||x===sr-10)){c=0x667;tag='strut_edge'}
        else{c=0x223;tag='body'}
      }
    }
    return {x,y,c,tag,sub,under,star,text,state:I.state,scene:sc};
  }
  return {W,H,R,PAL,frame,tick,hold,skip,render,why};
}
/*VGA-CORE-END*/

// The board's inputs to vga_cockpit.v, from the mission model
function boardIn(blink){
  const dep=M.burns>=1,cap=M.burns>=2;
  let state={IDLE:0,LOADED:1,ARMED:2,COUNTDOWN:3,RUNNING:3,COMPLETE:5,SAFE:4}[M.phase];
  if(M.safe&&state===3)state=4;                               // no majority while flying: SAFE latches at once
  const tick=state<=2?0:clamp(M.tick,0,cap?CD+FL:CD+FL+TAIL); // the clock stops at capture, or at end_tick
  const fuel=state===0?0:cap?0:dep?FUEL0-FUEL_DEP:FUEL0;
  const days=TRIP-Math.floor(clamp(tick-CD,0,FL)*TRIP/FL);    // trip_clock.v
  return {state,dep:+dep,cap:+cap,tick,depTick:CD,tripTicks:FL,daysValid:+(state!==0),days,fuel,
          linkSeen:1,lost:M.link==='lost',session:1,mSeen:+M.mSeen,nSeen:+M.nSeen,rxSeen:0,blink};
}
// A scripted flight for the cockpit in the page header: the same board inputs as a real Earth to Mars run,
// with the planned blackout, looping every 44 s. Docked, plan, armed, 5 s countdown, 30 s of flight, arrival.
function autoIn(t,blink){
  const ms=t%44000;let state,tick=0;
  if(ms<600)state=0;else if(ms<1200)state=1;else if(ms<2400)state=2;else{state=3;tick=Math.floor((ms-2400)/10)}
  tick=Math.min(tick,CD+FL);
  const dep=state===3&&tick>=CD,cap=tick>=CD+FL;if(cap)state=5;
  const fuel=state===0?0:cap?0:dep?FUEL0-FUEL_DEP:FUEL0;
  const days=TRIP-Math.floor(clamp(tick-CD,0,FL)*TRIP/FL),f=(tick-CD)/FL;
  return {state,dep:+dep,cap:+cap,tick,depTick:CD,tripTicks:FL,daysValid:+(state!==0),days,fuel,
          linkSeen:1,lost:state===3&&f>BO_A&&f<BO_B,session:1,mSeen:0,nSeen:0,rxSeen:0,blink};
}
// every = draw one board frame in every n (the frames in between still run, so the stars stay exact)
function vga(cv,input,every){
  input=input||((t,blink)=>boardIn(blink));every=every||1;
  const core=cockpitCore(48),ctx=cv.getContext('2d'),img=ctx.createImageData(640,480),
        out=new Uint32Array(img.data.buffer),buf=new Uint16Array(640*480),PAL=core.PAL;
  const FRAME_MS=16.8;                       // 840,000 clocks at 50 MHz
  let t0=0,done=0,drawn=-1,lastTick=-1,lastI=null;      // done = frame_ticks so far since the board powered on
  function draw(now){
    if(!t0)t0=now;
    const f=Math.floor((now-t0)/FRAME_MS);
    if(f===drawn||(drawn>=0&&f-drawn<every))return;
    if(f-done>90){core.skip(f-done-90);done=f-90}   // tab was hidden: jump ahead
    const I=input(now-t0,Math.floor(f*840000/25e6)&1);   // heartbeat: toggles every 50 ticks of the free 100 Hz clock
    core.hold(I);
    if(I.tick<lastTick)lastTick=-1;
    for(let t=Math.max(lastTick+1,I.tick-400);t<=I.tick;t++)core.tick(I,t);
    lastTick=I.tick;
    while(done<f){core.frame(I);done++}
    core.render(I,buf);lastI=I;
    for(let i=0;i<buf.length;i++)out[i]=PAL[buf[i]];
    ctx.putImageData(img,0,0);drawn=f;
  }
  draw.inspect=(x,y)=>lastI?core.why(lastI,x,y):null;
  draw.rgb=c=>'#'+[c>>8,(c>>4)&15,c&15].map(v=>v.toString(16)).join('');
  return draw;
}

/* ================= pixel inspector: click a cockpit pixel, see the Verilog line that coloured it ================= */
const RTL_SHA='c62ab2cb974d6e992bcff52e1a17c7ec6e80c780';   // tools/sync_rtl.py copies assets/rtl/ from this commit
const RTL_GH='https://github.com/Zain-Usmani10/Interstellar/blob/'+RTL_SHA+'/app/hardware/fpga/rtl/';
const VC='vga_cockpit.v',VS='vga_stars.v',VT='vga_text.v',VF='vga_font.v';
let rtlP=null;
const getRTL=()=>rtlP||(rtlP=Promise.all([VC,VS,VT,VF].map(f=>fetch('assets/rtl/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.text()})))
  .then(t=>({[VC]:t[0].split(/\r?\n/),[VS]:t[1].split(/\r?\n/),[VT]:t[2].split(/\r?\n/),[VF]:t[3].split(/\r?\n/)})).catch(e=>{rtlP=null;throw e}));
const findL=(R,f,re,from)=>{const L=R[f];for(let i=from||0;i<L.length;i++)if(re.test(L[i]))return i;return -1};
const GLYPHS='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ -:.';
const STATE_N=['IDLE','LOADED','ARMED','RUNNING','SAFE','COMPLETE','ABORTED'];
const LAMP_F=['link lost','safe mode','aborted','masked fault seen','no majority seen','receive error seen','spare','spare'];
const LAMP_S=['plan loaded','armed','running','departure burn done','capture burn done','complete','session open','trip days set'];
const BAN_N=['','NO LINK - AUTONOMOUS','FAULT - SAFE MODE','MISSION ABORTED'];
const SCR_N={c:'centre screen',l:'fuel-history screen',r:'lamp screen'};
// per branch of step 2: the line that sets the colour (regex, line offset)
const PICK={
 sky:[/glass_colour = \{4'd0, sky_g, sky_b\}/],star_dim:[/2'd1: glass_colour = 12'h99A/],star_bright:[/2'd2: glass_colour = 12'hFFF/],
 star_tail:[/2'd3: glass_colour = 12'h7AF/],tower:[/if \(tower\)\s+glass_colour/],arm:[/if \(arm\)\s+glass_colour/],beacon:[/if \(beacon\)\s+glass_colour/],
 rim:[/if \(rim1\)\s+glass_colour/],ground:[/glass_colour = city1/],shadow:[/glass_colour = equator1 \? 12'h321/],lit:[/glass_colour = equator1 \? \(band1/],
 glow:[/if \(glow > glass_colour/],reticle:[/if \(reticle\)\s+glass_colour/],alert:[/if \(alert_edge\)/],banner:[/if \(banner\)\s+glass_colour/],
 banner_txt:[/if \(banner && txt1\)/],txt:[/colour = top_bar \?/],lamp_state:[/colour = state_colour;/],lamp_link:[/colour = link_lost \?/],
 scr_edge:[/colour = 12'h0AA;/],g_cap:[/else if \(g_cap\)/,1],g_now:[/else if \(g_now\)/,1],g_col:[/else if \(g_col\)/,1],g_grid:[/else if \(g_grid\)/,1],
 lamp_lit:[/colour = \(y1\[6:4\] == 3'd0\)/],lamp_off:[/else if \(lamp_in\)/,1],scr_bg:[/colour = 12'h011;/],trim:[/colour = 12'h0AC;/],
 strut_edge:[/^\s*colour = 12'h667;/],body:[/colour = 12'h223;/]
};
// the signal behind that branch
function causes(w){
  const C=[],add=(f,re)=>C.push([f,re]);
  switch(w.tag){
    case'sky':add(VC,/wire \[3:0\] sky_b\s+=/);break;
    case'star_dim':add(VS,/assign hit_dim/);break;case'star_bright':add(VS,/assign hit_bright/);break;case'star_tail':add(VS,/assign hit_tail/);break;
    case'tower':add(VC,/wire tower_bar/);break;case'arm':add(VC,/wire arm\s/);break;case'beacon':add(VC,/wire beacon/);break;
    case'rim':add(VC,/wire\s+in_rim/);break;
    case'ground':add(VC,w.sub==='city'?/wire\s+city\s+=/:w.sub==='stripe'?/stripe1\s+<= depth\[15\]/:/wire\s+in_body/);break;
    case'shadow':add(VC,/wire\s+shadow\s+=/);break;case'lit':add(VC,w.sub==='equator'?/wire equator/:/wire band\s/);break;
    case'glow':add(VC,/wire \[3:0\] glow\s+=/);break;case'reticle':add(VC,/wire reticle\s+=/);break;case'alert':add(VC,/wire alert_edge/);break;
    case'banner':add(VC,/wire banner\s+=/);break;
    case'banner_txt':case'txt':C.push(['text']);break;
    case'lamp_state':add(VC,new RegExp("3'd"+w.state+":\\s+state_colour"));break;
    case'scr_edge':add(VC,new RegExp('wire scr_'+w.sub+'_edge'));break;case'scr_bg':add(VC,new RegExp('wire scr_'+w.sub+'\\s+='));break;
    case'g_cap':add(VC,/wire\s+g_cap/);break;case'g_now':add(VC,/wire\s+g_now/);break;case'g_col':add(VC,/wire\s+g_col/);break;case'g_grid':add(VC,/wire\s+g_grid/);break;
    case'lamp_lit':case'lamp_off':{const r=w.sub.row;add(VC,r===0?/2'd0:\s+lamp_on = lamps_fault/:r===1?/2'd1:\s+lamp_on = lamps_step/:/default: lamp_on = \(lamp_num < prog\)/);break}
    case'strut_edge':add(VC,/wire strut_edge/);break;case'body':add(VC,/wire glass\s+=/);break;
  }
  return C;
}
// a letter: its cell in vga_text.v, the live digit (if any) in vga_cockpit.v, its row in vga_font.v
function textLines(R,t){
  const out=[];let n;
  if(t.row===5)n=findL(R,VT,new RegExp("\\{2'd"+t.ban+", 6'd"+t.col+"\\}: code"),findL(R,VT,/row == 5'd5\)/));
  else if(t.row===27)n=findL(R,VT,new RegExp("\\{2'd"+t.link+", 6'd"+t.col+"\\}: code"),findL(R,VT,/row == 5'd27\)/));
  else n=findL(R,VT,new RegExp("\\{4'd"+t.page+", 5'd"+t.row+", 6'd"+t.col+"\\}: code"));
  if(n>=0)out.push([VT,n]);
  if(t.raw>=44&&t.raw<=55){const d=findL(R,VC,new RegExp("6'd"+t.raw+":\\s+txt_code"));if(d>=0)out.push([VC,d])}
  const g=findL(R,VF,new RegExp("\\{6'd"+t.code+", 3'd"+t.frow+"\\}: bits"));if(g>=0)out.push([VF,g]);
  return out;
}
function say(w){
  const n=w.star+1,t=w.text,ch=GLYPHS[t.code]||'?';
  const live=t.raw>=44&&t.raw<=55?(t.raw<=47?'days to arrival':t.raw<=52?'fuel in kg':'T-minus'):'';
  const lamp=s=>s.row===0?LAMP_F[s.col]:s.row===1?LAMP_S[s.col]:'trip progress, lamp '+((s.row&1)*8+s.col+1)+' of 16';
  switch(w.tag){
    case'sky':return'Sky through the windshield: blue near the planet, fading to black as the shuttle climbs.';
    case'star_dim':return'Star '+n+' of 48, near the centre, so it is one dim pixel. All 48 move once per frame.';
    case'star_bright':return'Star '+n+' of 48, far from the centre, so it is drawn 2 × 2 and bright.';
    case'star_tail':return'The streak behind star '+n+' of 48 in fast cruise: where it was last frame, and halfway.';
    case'tower':return'The launch tower: a lattice made from three bit tests on x and y.';
    case'arm':return'The arm of the launch tower.';
    case'beacon':return'The beacon on the tower, blinking on bit 4 of the frame counter.';
    case'rim':return'The thin glow of air at the edge of the planet.';
    case'ground':return w.sub==='city'?'A city light on the ground: this 4 × 4 cell number scrambles to 17.':w.sub==='stripe'?'Ground below the shuttle, banded by bit 15 of r² − d².':'Ground below the shuttle, inside the circle test d² < r².';
    case'shadow':return'The night side of the planet: dx + dy is past half the radius.';
    case'lit':return w.sub==='equator'?'The day side, on the equator band: 4·dy within one radius.':'A cloud band on the day side: 4·dy compared with multiples of the radius.';
    case'glow':return'Engine glow from below the windshield, brightening the red and green of what is behind it.';
    case'reticle':return'The targeting reticle, drawn in cruise and arrival.';
    case'alert':return'The blinking alert edge: amber in safe mode, red when aborted.';
    case'banner':return'The banner behind '+BAN_N[t.ban]+'.';
    case'banner_txt':return'Letter "'+ch+'" of '+BAN_N[t.ban]+'.';
    case'txt':return live?'Digit '+ch+' of the '+live+', filled in live from the board value.':'Letter "'+ch+'" on the '+(w.y<40?'top bar':'dashboard')+'.';
    case'lamp_state':return'The mission state lamp: '+STATE_N[w.state]+'.';
    case'lamp_link':return'The link lamp: green while the keep-alive arrives, blinking red once the watchdog calls the link lost.';
    case'scr_edge':return'The edge of the '+SCR_N[w.sub]+'.';
    case'scr_bg':return'The background of the '+SCR_N[w.sub]+'.';
    case'g_cap':return'The top of a fuel-history column: fuel left at that point of the flight.';
    case'g_now':return'The dotted line: fuel left right now.';
    case'g_col':return'A fuel-history column, one for every 128 mission ticks.';
    case'g_grid':return'The grid of the fuel-history graph.';
    case'lamp_lit':return'Lamp lit: '+lamp(w.sub)+'.';
    case'lamp_off':return'Lamp off: '+lamp(w.sub)+'.';
    case'trim':return'A glowing trim line on the cockpit frame.';
    case'strut_edge':return'The edge of a windshield strut, slanted by y / 4.';
    default:return'The cockpit body: not glass, not a screen, not a lamp.';
  }
}
const escH=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function excerpt(R,f,n,before,after){
  const L=R[f],a=Math.max(0,n-before),b=Math.min(L.length-1,n+after),rows=[];
  let ind=1e9;for(let i=a;i<=b;i++)if(L[i].trim())ind=Math.min(ind,L[i].match(/^\s*/)[0].length);if(ind===1e9)ind=0;
  for(let i=a;i<=b;i++)rows.push(`<span${i===n?' class="hl"':''}><i>${i+1}</i>${escH(L[i].slice(ind))||' '}</span>`);
  return `<div class="insp-src"><a href="${RTL_GH}${f}#L${n+1}" target="_blank" rel="noopener">${f} · line ${n+1} ↗</a><pre>${rows.join('')}</pre></div>`;
}
function inspector(cv,api){
  const host=cv.closest('.insp-host')||cv.parentElement;host.classList.add('insp-host');
  const mk=document.createElement('span');mk.className='insp-mark';mk.setAttribute('aria-hidden','true');host.appendChild(mk);
  const pn=document.createElement('div');pn.className='insp';pn.setAttribute('aria-live','polite');host.appendChild(pn);
  let seq=0;
  const close=()=>{seq++;pn.classList.remove('on');mk.classList.remove('on')};
  cv.addEventListener('click',async e=>{
    const r=cv.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-r.left)/r.width*640),0,639),y=clamp(Math.floor((e.clientY-r.top)/r.height*480),0,479);
    const w=api.inspect(x,y);if(!w)return;const my=++seq;
    cv.dispatchEvent(new CustomEvent('cockpit-pick',{bubbles:true,detail:{tag:w.tag,x,y}}));
    host.querySelectorAll('.insp-hint').forEach(h=>h.classList.add('gone'));
    const hr=host.getBoundingClientRect();
    mk.style.transform=`translate(${r.left-hr.left+(x+.5)/640*r.width}px,${r.top-hr.top+(y+.5)/480*r.height}px)`;mk.classList.add('on');
    pn.classList.toggle('lft',x>=320);
    const head=`<div class="insp-h"><i class="sw" style="background:${api.rgb(w.c)}"></i><b>x ${x} · y ${y}</b><span>12'h${w.c.toString(16).toUpperCase().padStart(3,'0')}</span><button type="button" class="insp-x" aria-label="Close">×</button></div><p>${say(w)}</p>`;
    pn.innerHTML=head+'<div class="insp-wait">Reading the Verilog…</div>';pn.classList.add('on');
    let R;try{R=await getRTL()}catch(_){if(my===seq)pn.querySelector('.insp-wait').textContent='The Verilog source could not be loaded.';return}
    if(my!==seq)return;
    const pk=PICK[w.tag]||PICK.body,n=findL(R,VC,pk[0])+(pk[1]||0);
    let html=head+'<div class="insp-k">Colour set here</div>'+excerpt(R,VC,n,1,1);
    const cs=[];causes(w).forEach(c=>{if(c[0]==='text')textLines(R,w.text).forEach(t=>cs.push(t));else{const m=findL(R,c[0],c[1]);if(m>=0)cs.push([c[0],m])}});
    if(cs.length)html+='<div class="insp-k">Because of</div>'+cs.map(([f,m])=>excerpt(R,f,m,0,/;\s*(\/\/.*)?$/.test(R[f][m])?0:1)).join('');
    pn.innerHTML=html;
  });
  pn.addEventListener('click',e=>{if(e.target.closest('.insp-x'))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pn.classList.contains('on'))close()});
}

/* ================= shared three helpers ================= */
function makeStars(THREE,n,r){
  const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);
  for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u);p[i*3]=r*s*Math.cos(a);p[i*3+1]=r*u;p[i*3+2]=r*s*Math.sin(a)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  return new THREE.Points(g,new THREE.PointsMaterial({color:0xcfd8ff,size:1.1,sizeAttenuation:false,transparent:true,opacity:.75}));
}
function glowTex(THREE,inner,outer){
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,inner);g.addColorStop(.25,outer);g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(cv);return t;
}
function texLoader(THREE){const L=new THREE.TextureLoader();return n=>{const t=L.load('assets/tex/'+n);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}}
function sizer(R,cam,box){
  const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  new ResizeObserver(fit).observe(box);fit();
}
function visible(el){let v=false;new IntersectionObserver(es=>{v=es[0].isIntersecting}).observe(el);return()=>v}
function hint(box){
  const h=box.querySelector('.orbit-hint');if(!h)return;
  const off=()=>{h.classList.add('gone');['pointerdown','wheel','touchstart'].forEach(e=>box.removeEventListener(e,off))};
  ['pointerdown','wheel','touchstart'].forEach(e=>box.addEventListener(e,off,{passive:true}));
}
function shuttle(THREE){
  const g=new THREE.Group();
  const metal=new THREE.MeshStandardMaterial({color:0xd9dde4,metalness:.65,roughness:.32});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1.3,24),metal);g.add(body);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.22,.55,24),metal);nose.position.y=.92;g.add(nose);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.268,.268,.12,24),new THREE.MeshStandardMaterial({color:0xe07a3a,roughness:.5}));band.position.y=-.3;g.add(band);
  const finM=new THREE.MeshStandardMaterial({color:0x8a93a6,metalness:.4,roughness:.5});
  for(let i=0;i<3;i++){const fin=new THREE.Mesh(new THREE.BoxGeometry(.04,.38,.32),finM);const a=i*Math.PI*2/3;fin.position.set(Math.cos(a)*.3,-.5,Math.sin(a)*.3);fin.rotation.y=-a;g.add(fin)}
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.17,.9,16),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  flame.rotation.x=Math.PI;flame.position.y=-1.1;flame.visible=false;g.add(flame);g.userData.flame=flame;
  return g;
}

/* ================= 3D launch view (laptop) ================= */
function launchView(THREE){
  const box=$('#dl3d'),cv=box.querySelector('canvas'),tex=texLoader(THREE);
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.outputEncoding=THREE.sRGBEncoding;
  const S=new THREE.Scene();S.background=new THREE.Color(0x070b16);
  const cam=new THREE.PerspectiveCamera(42,1,.1,3000);
  const ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.minDistance=2.5;ctl.maxDistance=400;
  sizer(R,cam,box);hint(box);
  S.add(new THREE.AmbientLight(0x50618a,.55));
  const sun=new THREE.DirectionalLight(0xfff1dd,1.45);sun.position.set(-80,40,70);S.add(sun);
  S.add(makeStars(THREE,1600,900));
  const earth=new THREE.Mesh(new THREE.SphereGeometry(10,72,48),new THREE.MeshStandardMaterial({map:tex('earth.jpg'),roughness:.9}));
  earth.rotation.y=-1.2;S.add(earth);
  const atmo=new THREE.Mesh(new THREE.SphereGeometry(10.45,48,32),new THREE.MeshBasicMaterial({color:0x6aa4e8,transparent:true,opacity:.09,side:THREE.BackSide}));S.add(atmo);
  const MP=new THREE.Vector3(110,46,-150);
  const mars=new THREE.Mesh(new THREE.SphereGeometry(5,48,32),new THREE.MeshStandardMaterial({map:tex('mars.jpg'),roughness:.95}));mars.position.copy(MP);S.add(mars);
  // pad on the surface
  const n=new THREE.Vector3(0,.6,.8).normalize(),padPos=n.clone().multiplyScalar(10);
  const pad=new THREE.Group();pad.position.copy(padPos);pad.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);pad.scale.setScalar(.55);S.add(pad);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.4,.22,6),new THREE.MeshStandardMaterial({color:0x7c8598,metalness:.3,roughness:.6}));base.position.y=.05;pad.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.32,.035,8,48),new THREE.MeshBasicMaterial({color:0x7fe0d0}));ring.rotation.x=Math.PI/2;ring.position.y=.17;pad.add(ring);
  const stM=new THREE.MeshStandardMaterial({color:0x2a3350,roughness:.7});
  const station=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.9),stM);station.position.set(-2.4,.3,.2);pad.add(station);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(.42,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xc9ced8,metalness:.5,roughness:.3}));dome.position.set(-2.4,.65,.2);pad.add(dome);
  const tower=new THREE.Mesh(new THREE.BoxGeometry(.12,2.4,.12),new THREE.MeshStandardMaterial({color:0x8a93a6}));tower.position.set(.75,1.2,0);pad.add(tower);
  const ship=shuttle(THREE);ship.scale.setScalar(.62);S.add(ship);
  const p0=padPos.clone().add(n.clone().multiplyScalar(.62));
  const toM=MP.clone().sub(p0).normalize();
  const capDir=new THREE.Vector3(-1,.25,.7).normalize();
  const curve=new THREE.CubicBezierCurve3(p0,p0.clone().add(n.clone().multiplyScalar(34)),MP.clone().add(capDir.clone().multiplyScalar(46)).add(new THREE.Vector3(0,12,0)),MP.clone().add(capDir.clone().multiplyScalar(8)));
  const NP=400,pts=curve.getSpacedPoints(NP);
  const lineGeo=()=>new THREE.BufferGeometry().setFromPoints(pts);
  const path=new THREE.Line(lineGeo(),new THREE.LineDashedMaterial({color:0x3b4a74,dashSize:.9,gapSize:1.1}));path.computeLineDistances();S.add(path);
  const flown=new THREE.Line(lineGeo(),new THREE.LineBasicMaterial({color:0xf2c46d}));flown.geometry.setDrawRange(0,0);S.add(flown);
  const ghost=new THREE.Line(lineGeo(),new THREE.LineDashedMaterial({color:0x9fd8ff,dashSize:1.6,gapSize:1.4}));ghost.computeLineDistances();ghost.geometry.setDrawRange(0,0);S.add(ghost);
  const ghostShip=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.6,wireframe:true}));ghostShip.visible=false;S.add(ghostShip);
  // ease: slow lift-off, cruise, slow capture
  const sAt=f=>{f=clamp(f,0,1);const a=.08;return f<a?Math.pow(f/a,2)*a*.5:(a*.5+(f-a)*(1-a*.5)/(1-a))};
  const up=new THREE.Vector3(0,1,0),tmp=new THREE.Vector3(),q=new THREE.Quaternion();
  function placeShip(f,obj){
    if(f<=0){obj.position.copy(p0);obj.quaternion.setFromUnitVectors(up,n);return}
    if(f<=1){const s=sAt(f),p=curve.getPointAt(s),tg=curve.getTangentAt(s);obj.position.copy(p);q.setFromUnitVectors(up,tg);obj.quaternion.slerp(q,obj===ship?.25:1);return}
    if(!M.safe){ // parking orbit around Mars
      const a=(f-1)*9,r=8,ax=capDir.clone(),side=new THREE.Vector3().crossVectors(capDir,up).normalize();
      obj.position.copy(MP).addScaledVector(ax,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a));
      tmp.copy(ax).multiplyScalar(-Math.sin(a)).addScaledVector(side,Math.cos(a));q.setFromUnitVectors(up,tmp);obj.quaternion.slerp(q,.2);
    }else{const tg=curve.getTangentAt(1);obj.position.copy(curve.getPointAt(1)).addScaledVector(tg,(f-1)*160);q.setFromUnitVectors(up,tg);obj.quaternion.slerp(q,.2)}
  }
  // camera: start framed on the pad, then chase unless the viewer takes over
  const homeT=padPos.clone().add(n.clone().multiplyScalar(1.1)),homeC=padPos.clone().add(n.clone().multiplyScalar(2.4)).add(new THREE.Vector3(6.2,0,0)).add(new THREE.Vector3(0,.8,-.6).multiplyScalar(-1.2));
  cam.position.copy(homeC);ctl.target.copy(homeT);
  let user=false;ctl.addEventListener('start',()=>{user=true});
  listeners.push(()=>{if(M.phase==='IDLE'){user=false;cam.position.copy(homeC);ctl.target.copy(homeT);placeShip(0,ship)}});
  placeShip(0,ship);
  const isVis=visible(box),desC=new THREE.Vector3(),desT=new THREE.Vector3();
  return function(now){
    if(!isVis())return;
    const ph=M.phase,lost=M.link==='lost',S0=M.seen||snapshot();
    const fTrue=ph==='COUNTDOWN'||ph==='IDLE'||ph==='LOADED'||ph==='ARMED'?0:M.f;
    const fSeen=lost?S0.f:fTrue;                      // laptop only draws confirmed board state…
    const fEst=lost?clamp(M.f,0,1):fTrue;             // …plus a labelled estimate during blackout
    placeShip(fSeen,ship);
    const burning=(ph==='RUNNING'&&fTrue<.09)||(ph==='COUNTDOWN'&&M.tick>CD-30)||(fTrue>.97&&fTrue<1.02&&!M.safe&&M.burns>=1);
    const fl=ship.userData.flame;fl.visible=burning&&!lost;if(fl.visible)fl.scale.set(1,.8+Math.random()*.5,1);
    const iS=Math.round(sAt(Math.min(fSeen,1))*NP),iE=Math.round(sAt(Math.min(fEst,1))*NP);
    flown.geometry.setDrawRange(0,fSeen>0?iS+1:0);
    ghost.geometry.setDrawRange(iS,lost?Math.max(0,iE-iS+1):0);
    ghostShip.visible=lost;if(lost)placeShip(fEst,ghostShip);
    atmo.rotation.y+=.0004;mars.rotation.y+=.001;earth.rotation.y+=ph==='IDLE'?0:.0002;
    // camera follow
    const focus=lost?ghostShip.position:ship.position;
    if(ph!=='IDLE'&&ph!=='LOADED'&&ph!=='ARMED'&&ph!=='COUNTDOWN'){
      if(!user){
        if(fSeen<1||M.safe){desT.copy(focus);desC.copy(focus).addScaledVector(toM,-13).add(tmp.set(0,4.5,0)).addScaledVector(n,2)}
        else{desT.copy(MP);desC.copy(MP).add(tmp.set(-14,9,22))}
        ctl.target.lerp(desT,.06);cam.position.lerp(desC,.035);
      }else{tmp.copy(focus).sub(ctl.target).multiplyScalar(.08);ctl.target.add(tmp);cam.position.add(tmp)}
    }
    ctl.update();R.render(S,cam);
  };
}

/* ================= free-roam solar system ================= */
function solarView(THREE){
  const box=$('#dsolar'),cv=box.querySelector('canvas'),tex=texLoader(THREE),lab=$('#dsolarLabels');
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.outputEncoding=THREE.sRGBEncoding;
  const S=new THREE.Scene();S.background=new THREE.Color(0x060912);
  const cam=new THREE.PerspectiveCamera(45,1,.1,4000);cam.position.set(0,46,78);
  const ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.minDistance=3;ctl.maxDistance=420;ctl.screenSpacePanning=true;
  sizer(R,cam,box);hint(box);
  S.add(makeStars(THREE,2400,1400));
  S.add(new THREE.AmbientLight(0x404a66,.35));
  const light=new THREE.PointLight(0xfff0d8,2.1,0,0);S.add(light);
  const sun=new THREE.Mesh(new THREE.SphereGeometry(4,48,32),new THREE.MeshBasicMaterial({map:tex('sun.jpg')}));S.add(sun);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(THREE,'rgba(255,236,190,.95)','rgba(255,170,80,.35)'),blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.set(17,17,1);S.add(glow);
  // mean orbital elements (deg, deg/day, AU): approximate positions for today's date
  const days=(Date.now()-Date.UTC(2000,0,1,12))/864e5;
  const P=[['Mercury','mercury.jpg',.387,252.25,4.09233,.35],['Venus','venus.jpg',.723,181.98,1.60213,.62],['Earth','earth.jpg',1,100.46,.985609,.66],
           ['Mars','mars.jpg',1.524,355.45,.524033,.46],['Jupiter','jupiter.jpg',5.203,34.40,.083091,1.9],['Saturn','saturn.jpg',9.537,49.94,.033460,1.6]];
  const rOf=a=>15*Math.pow(a,.62);
  const bodies={Sun:{mesh:sun,r:4}};
  P.forEach(([name,map,a,L0,nd,rad])=>{
    const r=rOf(a),L=(L0+nd*days)*Math.PI/180;
    const orbit=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:256},(_,i)=>{const t=i/256*Math.PI*2;return new THREE.Vector3(Math.cos(t)*r,0,-Math.sin(t)*r)})),
      new THREE.LineBasicMaterial({color:0x2d3a5f,transparent:true,opacity:.8}));S.add(orbit);
    const m=new THREE.Mesh(new THREE.SphereGeometry(rad,40,28),new THREE.MeshStandardMaterial({map:tex(map),roughness:.95}));
    m.position.set(Math.cos(L)*r,0,-Math.sin(L)*r);S.add(m);
    if(name==='Saturn'){const rg=new THREE.Mesh(new THREE.RingGeometry(rad*1.3,rad*2.3,64),new THREE.MeshBasicMaterial({color:0xd8c9a3,transparent:true,opacity:.45,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2+.45;m.add(rg)}
    bodies[name]={mesh:m,r:rad,L,R:r};
  });
  // illustrative Earth -> Mars transfer (half ellipse, periapsis at Earth)
  const E=bodies.Earth,Mr=bodies.Mars.R,a=(E.R+Mr)/2,c0=(Mr-E.R)/2,b=Math.sqrt(E.R*Mr);
  const tp=Array.from({length:200},(_,i)=>{const t=i/199*Math.PI;const x=-c0+a*Math.cos(t),y=b*Math.sin(t);const ang=E.L;return new THREE.Vector3(x*Math.cos(ang)-y*Math.sin(ang),0,-(x*Math.sin(ang)+y*Math.cos(ang)))});
  const tline=new THREE.Line(new THREE.BufferGeometry().setFromPoints(tp),new THREE.LineDashedMaterial({color:0xf2c46d,dashSize:.8,gapSize:.7}));tline.computeLineDistances();S.add(tline);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),new THREE.MeshBasicMaterial({color:0xffd98a}));S.add(dot);
  // HTML labels
  const tags={};Object.keys(bodies).forEach(k=>{const s=document.createElement('span');s.textContent=k;lab.appendChild(s);tags[k]=s});
  // fly-to buttons
  let fly=null;
  document.querySelectorAll('#dsolarBar button').forEach(btn=>btn.addEventListener('click',()=>{
    const k=btn.dataset.p;document.querySelectorAll('#dsolarBar button').forEach(x=>x.setAttribute('aria-pressed',x===btn));
    if(k==='Overview'){fly={t:new THREE.Vector3(0,0,0),c:new THREE.Vector3(0,46,78)};return}
    const B=bodies[k],p=B.mesh.position.clone(),d=Math.max(4,B.r*6);
    fly={t:p,c:p.clone().add(new THREE.Vector3(d*.6,d*.45,d))};
    box.querySelector('.orbit-hint')?.classList.add('gone');
  }));
  ctl.addEventListener('start',()=>{fly=null});
  const isVis=visible(box),v=new THREE.Vector3();
  return function(now){
    if(!isVis())return;
    const t=now/1000;
    Object.values(bodies).forEach(B=>{B.mesh.rotation.y+=.002});
    const k=(t*.06)%1;dot.position.copy(tp[Math.floor(k*199)]);
    if(fly){ctl.target.lerp(fly.t,.07);cam.position.lerp(fly.c,.05);if(cam.position.distanceTo(fly.c)<.05)fly=null}
    ctl.update();R.render(S,cam);
    const w=box.clientWidth,h=box.clientHeight;
    Object.entries(bodies).forEach(([k,B])=>{v.copy(B.mesh.position);v.y+=B.r*1.6;v.project(cam);const el=tags[k];
      if(v.z>1){el.style.opacity=0;return}el.style.opacity=1;el.style.transform=`translate(${(v.x*.5+.5)*w}px,${(-v.y*.5+.5)*h}px) translate(-50%,-100%)`});
  };
}

/* ================= boot ================= */
/* header cockpit: the scripted run, with the visitor's fault switches on top (same rules as vga_cockpit.v and the sequencer) */
const HF={b:false,c:false,link:false,m:false,n:false,safe:false,st:0};
function heroIn(t,blink){
  const I=autoIn(t,blink);
  if(I.state===0){HF.m=HF.b;HF.n=HF.c;HF.safe=false}        // a fresh run: the board was reset
  if(HF.b&&!HF.c)HF.m=true;                                  // one copy off: outvoted, lamp latches
  if(HF.c){HF.n=true;if(I.state===3)HF.safe=true}            // no two agree in flight: SAFE latches
  I.mSeen=+HF.m;I.nSeen=+HF.n;
  if(HF.safe&&(I.state===3||I.state===5))I.state=4;
  if(HF.link&&I.state===3)I.lost=true;
  HF.st=I.state;return I;
}
function benchBind(){
  const box=$('#hbench');if(!box)return()=>{};
  const sws=[...box.querySelectorAll('.fsw')],cells=[...box.querySelectorAll('.vote span')],em=box.querySelector('.vote em'),say=box.querySelector('.fault-say');
  let last='';
  sws.forEach(b=>b.addEventListener('click',()=>{HF[b.dataset.f]=!HF[b.dataset.f];b.setAttribute('aria-checked',HF[b.dataset.f])}));
  return()=>{
    const key=[HF.b,HF.c,HF.link,HF.safe,HF.st].join();if(key===last)return;last=key;
    const bad=HF.c?[0,1,1]:HF.b?[0,1,0]:[0,0,0];cells.forEach((c,i)=>c.classList.toggle('bad',!!bad[i]));
    em.textContent=HF.c?'no two agree':HF.b?'2 of 3 agree, B outvoted':'3 of 3 agree';em.classList.toggle('safe',HF.c);
    let t='Each flight value is held in three copies, A, B and C, and voted on every clock.';
    if(HF.c)t=HF.safe?'B and C disagree with A and with each other. With no majority, the board latched SAFE and will skip the capture burn. It clears on the next run.'
                     :'No two copies agree. If this is still on during flight, the board latches SAFE and skips the capture burn.';
    else if(HF.b)t='B is wrong, but A and C agree, so their value wins. The flight carries on and the cockpit lights its masked-fault lamp.';
    if(HF.link)t+=(HF.st===3?' The link is down: the watchdog calls it lost and the board keeps flying on its own.':' With the link cut, the watchdog calls it lost once the flight starts.');
    say.textContent=t;
  };
}
function heroVga(){
  const cv=$('#heroVga');if(!cv)return;
  const draw=vga(cv,heroIn,2),isVis=visible(cv),bench=benchBind();inspector(cv,draw);
  const on=()=>!cv.closest('.stagebox')||cv.closest('.stagebox').dataset.mode==='vga';
  let first=true;
  (function loop(now){if(first||(isVis()&&on()&&!document.hidden)){draw(now);bench();first=false}requestAnimationFrame(loop)})(performance.now());
}
function boot(){
  try{heroVga()}catch(e){console.warn('header cockpit unavailable',e)}
  const root=$('#interstellar');if(!root)return;
  const vcv=$('#dVga');if(!vcv)return;
  const drawVga=vga(vcv),ctlTick=bindControls();inspector(vcv,drawVga);
  const loops=[(n)=>{step(n);ctlTick(n);drawVga(n)}];
  const vgaVis=visible(vcv);
  let running=false;
  const idle=window.requestIdleCallback?(f,o)=>requestIdleCallback(f,o):f=>setTimeout(f,60);
  function loop(now){loops.forEach((f,i)=>{if(i===0&&!vgaVis()&&M.phase==='IDLE')return;f(now)});requestAnimationFrame(loop)}
  const start=()=>{if(running)return;running=true;requestAnimationFrame(loop);
    // each 3D view is built in its own idle slot so neither lands on a scroll frame
    getThree().then(THREE=>{
      idle(()=>{try{loops.push(launchView(THREE))}catch(e){fail('#dl3d',e)}},{timeout:1500});
      idle(()=>{try{loops.push(solarView(THREE))}catch(e){fail('#dsolar',e)}},{timeout:1500});
    }).catch(e=>{fail('#dl3d',e);fail('#dsolar',e)});
  };
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){start();o.disconnect()}},{rootMargin:'900px 0px'}).observe(root);
  // load and compile the 3D views in idle time after the page loads, so nothing stalls when the section scrolls in
  const warm=()=>idle(start,{timeout:4000});
  if(document.readyState==='complete')warm();else addEventListener('load',warm,{once:true});
  reset();
}
function fail(sel,e){const b=$(sel);if(b)b.classList.add('nogl');console.warn('3D demo unavailable',e)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
