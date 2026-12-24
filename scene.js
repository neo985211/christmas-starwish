(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const sky = $('sky').getContext('2d');
  const magic = $('magic').getContext('2d');
  const {PI, cos, sin, pow, sqrt, abs, max, min} = Math;
  const tau = 2*PI;
  let seed, w, s, starY, portrait, ctx, flakes, snow;
  const rand = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
  const between = (a,b) => a+rand()*(b-a);
  const noise = () => (rand()+rand()+rand()+rand()-2)*1.7;
  const pick = list => list[Math.floor(rand()*list.length)];
  const gold = ['#ffa435','#ffe198','#ffbe52','#fff7c1','#ffe8a2','#ffcf70','#fffde6'];
  const ice = ['#96b8ff','#e0e3ff','#b8ceff','#fff5d8','#ffffff','#ffe6b3'];
  const fir = ['#35905d','#81bf52','#95c660','#49bb86','#547835','#63a362'];
  const red = ['#ff2a24','#ff7045','#ffa830','#ff4042'];
  function dot(x,y,r,color,a=1) {
    ctx.globalAlpha=min(1,max(0,a));
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }

  // Reuse tiny radial textures instead of blurring each point individually.
  const glows = new Map();
  function glow(x,y,r,color,a=1,ry=r) {
    let tex=glows.get(color);
    if (!tex) {
      tex=document.createElement('canvas');
      tex.width=tex.height=128;
      const c=tex.getContext('2d');
      const grad=c.createRadialGradient(64,64,0,64,64,64);
      for(const [t,alpha] of [[0,'ff'],[.09,'ac'],[.25,'54'],[.55,'19'],[1,'00']]) grad.addColorStop(t,color+alpha);
      c.fillStyle=grad;
      c.fillRect(0,0,128,128);
      glows.set(color,tex);
    }
    ctx.globalAlpha=min(a,1);
    ctx.drawImage(tex,x-r,y-ry,2*r,2*ry);
  }
  function gleam(x,y,r,a=1,c='#ff9d32',angle=0) {
    glow(x,y,r*1.55,c,a*.8);
    glow(x,y,r*.5,'#ffe88d',a);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.fillStyle='#fffbda';
    ctx.globalAlpha=a;
    ctx.beginPath();
    for(let j=0;j<8;j++) {
      const radius=r*(j%2?.084:j%4?.99:.78);
      ctx.lineTo(cos(j*PI/4)*radius,sin(j*PI/4)*radius);
    }
    ctx.fill();
    dot(0,0,r*.123,'#fff',a);
    ctx.restore();
  }

  function flake(x,y,r,rot,a) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rot);
    glow(0,0,r*2.1,'#acbbff',a*.35);
    ctx.scale(r,r);
    ctx.strokeStyle='#e3eeff';
    ctx.lineWidth=.055;
    ctx.globalAlpha=a;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.beginPath();
    for(let j=0;j<6;j++) {
      ctx.moveTo(0,0);
      ctx.lineTo(0,-.99);
      for(const k of [-1,1]) {
        ctx.moveTo(.15*k,-.89);
        ctx.lineTo(0,-.74);
        ctx.moveTo(.23*k,-.72);
        ctx.lineTo(0,-.5);
        ctx.moveTo(.24*k,-.42);
        ctx.lineTo(0,-.23);
      }
      ctx.rotate(PI/3);
    }
    ctx.stroke();
    ctx.restore();
  }

  function atmosphere() {
    ctx=sky;
    ctx.globalCompositeOperation='source-over';
    const night=ctx.createLinearGradient(0,0,0,1000);
    ['#080e25','#060d21','#030819','#080916','#040615'].forEach((color,i)=>night.addColorStop(i/4,color));
    ctx.fillStyle=night;
    ctx.fillRect(-w/2,0,w,1000);
    ctx.globalCompositeOperation='lighter';
    glow(-w*.42,380,w*.49,'#152f64',.42,720);
    glow(w*.4,100,w*.52,'#36235c',.5,760);
    glow(0,610,w*.42,'#6b3343',.32,650);
    for(let i=0;i<130;i++) {
      const x=between(-.55,.55)*w;
      const y=340-370*x/w+noise()*130;
      glow(x,y,between(45,340),pick(['#674481','#426ed2','#7760b1']),rand()*.044);
    }
    for(let i=0;i<w*1.94;i++) {
      const x=between(-.5,.5)*w,y=rand()*1000;
      const nearText=!portrait && abs(abs(x/w)-.29)<.145 && y>260 && y<580;
      const a=between(.18,.88)*(nearText?.36:1);
      const r=.33+pow(rand(),5)*1.65;
      const c=pick(rand()<.37?gold:ice);
      dot(x,y,r,c,a);
      if(r>1.3) glow(x,y,r*5,c,a*.38);
    }
    for(let i=0;i<w*.085;i++) {
      const x=between(-.51,.51)*w,y=rand()*1000;
      if (y>230 && y<580 && abs(x/w)<.45 && abs(x/w)>.15) continue;
      const r=between(1.8,3.7);
      const c=pick(rand()<.5?gold:ice);
      dot(x,y,r,c,.8);
      glow(x,y,r*6,c,.46);
    }
    for(let i=0;i<w*.048;i++) {
      const x=between(-.5,.5)*w,y=rand()*1000;
      if(y>235 && y<570 && abs(x/w)<.42) continue;
      const r=between(4,19),a=between(.03,.21);
      const c=pick(['#ffb849','#ffc961','#7399ff','#ffd789']);
      glow(x,y,r*2.6,c,a*1.25);
      dot(x,y,r*.66,c,a*.7);
    }
    for(const [x,y,r,tilt] of [[-.43,147,19,.17],[-.18,248,11,-.22],[-.355,654,14,.1],[.279,172,16,-.1],[.45,495,13,.23],[.182,588,21,.1],[.38,746,9,-.2]]) {
      gleam(x*w,y,r,.9,'#ffae42',tilt);
    }
    for(const [x,y,len] of [[-.238,127,164],[.154,260,104],[.38,94,95],[-.417,556,80]]) {
      ctx.save();
      ctx.translate(x*w,y);
      ctx.rotate(-.44);
      const meteor=ctx.createLinearGradient(0,0,len,0);
      meteor.addColorStop(0,'#fff7dfee');
      meteor.addColorStop(.26,'#ffdda472');
      meteor.addColorStop(1,'#fff4cd00');
      ctx.globalAlpha=.8;
      ctx.fillStyle=meteor;
      ctx.beginPath();ctx.moveTo(0,-1.05);ctx.lineTo(len,0);ctx.lineTo(0,1.05);ctx.fill();
      glow(0,0,15,'#ffd37c',.95);
      ctx.restore();
    }
    flakes=portrait ? [[-.37,247,12],[.34,307,10],[.425,512,14],[-.39,459,16],[-.33,828,11],[.38,776,9]] :
    [[-.456,342,18],[-.316,182,12],[-.13,415,21],[-.241,639,16],[-.402,782,27],[.123,87,14],[.224,282,17],[.4,215,26],[.44,626,16],[.294,698,22],[.147,505,11]];

  }

  // Work in tree coordinates, with the centre of the star at the origin.
  function floor() {
    ctx=sky;
    const spread=w/s;
    glow(0,620,spread*.66,'#885328',.44,225);
    glow(0,641,520,'#ff9424',.48,117);
    glow(0,633,420,'#ffc661',.65,25);
    for(let i=0;i<13500;i++) {
      const x=between(-.5,.5)*spread;
      const z=pow(rand(),2);
      const y=586+z*335+noise()*(14+z*25);
      const r=between(.25,1.42)*(1+z*1.6);
      const a=between(.09,.81)*(1-z*.77)*(1-.82*abs(x)/spread);
      const c=pick(rand()<.86?gold:ice);
      dot(x,y,r,c,a);
      if(r>1.15 && rand()<.45) glow(x,y,6*r,c,a*.76);
    }
    // Interrupted, elliptical arcs of light and their scattered dust.
    for(let j=0;j<6;j++) {
      const size=[253,314,366,469,625,816][j];
      const start=between(0,tau);
      for(let i=0;i<3000;i++) {
        const angle=start+rand()*tau;
        const rad=size+noise()*(i%2?4:24);
        const x=cos(angle)*rad;
        const y=622+sin(angle)*rad*.21+x*.025+noise()*2;
        const a=pow(.5+.5*cos((angle-start)*3),2)*(.86-j*.119);
        const r=between(.25,1.4);
        dot(x,y,r,pick(gold),a);
        if (i%15===0) glow(x,y,17,'#ff9f25',a*.48,5);
      }
    }
    for(let i=0;i<87;i++) {
      const x=between(-.52,.52)*spread, y=590+pow(rand(),1.6)*306;
      if(abs(x)<193 && y>737) continue;
      const r=between(3,17)*(y-410)/380;
      const c=pick(['#ffd477','#ffcc51','#ff8b2e','#90acff']);
      glow(x,y,r*2,c,.49);
      dot(x,y,r*.48,c,rand()*.34);
    }
    for(let i=0;i<30;i++) {
      const x=between(-.5,.5)*spread,y=between(585,774);
      if(abs(x)>180) gleam(x,y,between(4,16),rand()*.7+.3);
    }
  }

  function shade() {
    ctx=sky;
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    const radius=portrait?500:395;
    const y=((portrait?810:948)-starY)/s;
    glow(0,y,radius,'#030515',1,portrait?320:142);
    glow(0,y,radius,'#030515',.92,portrait?320:142);
    ctx.restore();
  }

  function bauble(x,y,r) {
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    const grad=ctx.createRadialGradient(x-r*.35,y-r*.48,0,x,y,r);
    ['#ffdf98','#ff4532','#ce0b18','#60051a','#f43916'].forEach((c,i)=>grad.addColorStop([0,.18,.49,.86,1][i],c));
    ctx.fillStyle=grad;
    ctx.fillRect(x-r*.2,y-r*1.18,r*.4,r*.3);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    dot(x-.36*r,y-.47*r,r*.13,'#fffbe4');
    ctx.restore();
    glow(x,y,3.1*r,'#ff2c0a',.32);
  }

  function buildTree() {
    seed=251224;
    const positions=[],colors=[],details=[],hearts=[],bursts=[];
    const palette=new Map();
    // kind 0: needles, 1: garland, 2: lights, 3: glints.
    function emit(x,y,z,r,c,a,kind=0) {
      if(!palette.has(c)) palette.set(c,c.slice(1).match(/../g).map(v=>parseInt(v,16)/255));
      positions.push(x,y,z);
      colors.push(...palette.get(c));
      details.push(2*r,a,kind,rand());
      const h=rand()*tau, radial=1+noise()*(rand()<.32?.14:.034);
      hearts.push(274*pow(sin(h),3)*radial,
        322-17*radial*(13*cos(h)-5*cos(h*2)-2*cos(h*3)-cos(h*4)),noise()*32);
      const az=rand()*tau,u=between(-1,1);
      const speed=between(90,540),dist=speed*sqrt(1-u*u);
      bursts.push(dist*cos(az),speed*u*.81,dist*sin(az));
    }
    for(let n=0;n<580;n++) {
      const level=pow(rand(),.75);
      const start=36+level*525;
      const angle=rand()*tau;
      const width=(13+213*pow(level,1.19))*between(.75,1.11);
      const length=20+level*61;
      for(let k=0;k<59;k++) {
        const t=pow(rand(),.64);
        const d=width*(.29+t*.71);
        const phi=angle+.15*t+noise()*.061;
        const x=cos(phi)*d+noise()*(1+5*t);
        const z=sin(phi)*d;
        const y=start+length*(.81*t+.14*sin(t*PI))+noise()*(3+9*t);
        const a=(.44+.25*t)*between(.2,1)*(.38+.52*level);
        emit(x,y,z,between(.37,1.68),pick(rand()<.71?fir:gold),a);
        if(k===22 && t>.4) emit(x,y,z,between(1.2,3.75),pick(rand()<.16?red:gold),.94,n%9?2:3);
      }
    }
    for(let i=0;i<2200;i++) {
      const t=sqrt(rand()),angle=rand()*tau;
      const d=(18+246*t)*(1+abs(noise())*.25);
      emit(d*cos(angle),43+585*t+noise()*24,d*sin(angle),between(.3,1.66),pick(rand()<.8?gold:fir),rand()*.85);
    }
    for(let i=0;i<19400;i++) {
      const t=rand();
      const phi=t*tau*4.68-1.32;
      const width=3+14*t;
      const radius=9+pow(t,1.18)*238+noise()*width*.31;
      const lane=i%5;
      const offset=lane<3?noise()*.53:lane===3?.73+noise()*.064:-.65+noise()*.065;
      const x=radius*cos(phi), z=radius*sin(phi), y=37+t*584+offset*width;
      const a=between(.31,1)*(.34+.59*t);
      emit(x,y,z,between(.35,1.44)*(1+t*.28),pick(gold),a,1);
      if(i%43===0) emit(x,y,z,between(1.2,2.45),'#ffbe55',.59,i%301?2:3);
    }
    return {positions,colors,details,hearts,bursts};
  }
  const points=buildTree();
  let cloud=createParticles($('tree'),points);
  const ornaments=Array.from({length:34},(_,i)=>{
    const t=pow((i+1)/35,.74);
    return {angle:i*2.4,t,r:between(4.3,7.5)+t*5};
  });

  function decorate(time,angle,phase) {
    ctx=magic;
    ctx.globalCompositeOperation='lighter';
    glow(0,0,130,'#ffb332',.26+.11*sin(2.6*time)+.45*sin(phase*PI));
    gleam(0,-54,12+sin(time*2)*5,.87,'#ffb248',time*.5);
    if(phase<.22) {
      for(const ball of ornaments) {
        const {t}=ball;
        const az=ball.angle-angle, radius=10+204*pow(t,1.16);
        const z=sin(az)*radius;
        const size=ball.r*min(1,max(0,z/radius+.4))*(1-phase/.22);
        if(size<.4) continue;
        const x=cos(az)*radius*(1+.00029*z),y=39+557*t+z*.17;
        bauble(x,y,size);
      }
    }
    for(let i=0;i<54;i++) {
      const a=i*4.35+time*.16,r=244+i*7.6;
      const shine=pow(.5+.5*sin(i*39+time*2.8),4);
      if(shine>.05) gleam(cos(a)*r,622+sin(a)*r*.21,4+10*shine,shine*.83);
    }
  }

  function snowfall(t) {
    ctx=magic;
    ctx.globalCompositeOperation='lighter';
    for(const f of snow) {
      const x=f.x+sin(t*.66+f.spin)*24+sin(.29*t)*13;
      const y=(f.y+50+f.speed*t)%1100-50;
      const ax=abs(x/w);
      const nearText=portrait ? (y<180 || y>718) : (ax>.17 && ax<.47 && y>220 && y<576);
      const a=f.a*(nearText?.28:1);
      if(f.r>6) flake(x,y,f.r,f.spin+t*.33,a);
      else {
        dot(x,y,f.r,'#edf5ff',a);
        if(f.r>1.6) glow(x,y,5*f.r,'#cde4ff',a*.44);
      }
    }
  }

  function topper() {
    ctx=sky;
    glow(0,0,221,'#ff9020',.54);
    glow(0,0,100,'#ffb51e',.8);
    glow(0,0,226,'#ffbc4c',.62,3.5);
    glow(0,0,3,'#ffbe64',.62,140);
    for(let i=0;i<210;i++) {
      const a=rand()*tau,d=between(29,130);
      dot(cos(a)*d,sin(a)*d,between(.4,1.45),pick(gold),rand()*.83);
    }
    const points=[];
    for(let i=0;i<10;i++) {
      const a=i*PI/5-PI/2,r=i%2?23:55;
      points.push([cos(a)*r,sin(a)*r]);
      if(i%2===0) glow(cos(a)*r,sin(a)*r,27,'#ffaf2a',.86);
    }
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    for(let i=0;i<10;i++) {
      const p=points[i],q=points[(i+1)%10];
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.lineTo(...p);ctx.lineTo(...q);ctx.closePath();
      const g=ctx.createLinearGradient(0,0,...(i%2?q:p));
      g.addColorStop(0,'#fffde2');
      g.addColorStop(.68,i%2?'#ffc03d':'#fff7ae');
      g.addColorStop(1,'#fffed5');
      ctx.fillStyle=g;
      ctx.fill();
      ctx.strokeStyle='#fff8cd';ctx.lineWidth=1.15;ctx.stroke();
    }
    ctx.restore();
    glow(0,0,70,'#ffc83b',.86);
    gleam(0,-54,12);
  }

  let time=0, progress=0, target=0, hold=11, paused=false;
  let last=0, frame=0;
  function draw() {
    const width=$('scene').clientWidth, height=$('scene').clientHeight;
    if (!width || !height) return;
    const scale=min(max(window.devicePixelRatio||1,1.25),2,sqrt(3200000/(width*height)));
    w=width/height*1000;
    portrait=matchMedia('(max-aspect-ratio: 11/10)').matches;
    starY=portrait?280:135;
    s=portrait?min(.6,w/630):min(1,w/1320);
    seed=1225;
    for(const c of [sky,magic]) {
      c.canvas.width=Math.round(width*scale);
      c.canvas.height=Math.round(height*scale);
      const unit=c.canvas.height/1000;
      c.setTransform(unit,0,0,unit,c.canvas.width/2,0);
    }
    atmosphere();
    sky.translate(0,starY);
    sky.scale(s,s);
    floor();
    shade();
    topper();
    snow=Array.from({length:Math.ceil(w*.145)},()=>{
      const depth=rand();
      return {x:between(-w/2,w/2),y:rand()*1000,r:.55+2.35*depth*depth,
        spin:rand()*tau,speed:21+depth*58,a:between(.23,.84)};
    });
    for(const [x,y,r] of flakes) snow.push({x:x*w,y,r,spin:rand()*tau,speed:between(24,46),a:between(.55,.85)});
    cloud.resize(sky.canvas.width,sky.canvas.height,w,s,starY);
    render();
  }

  function render() {
    const angle=time*.265;
    magic.clearRect(-w/2,0,w,1000);
    cloud.render(time,progress,angle);
    magic.save();
    magic.translate(0,starY);
    magic.scale(s,s);
    decorate(time,angle,progress);
    magic.restore();
    snowfall(time);
    $('scene').classList.toggle('open',progress>.85);
  }
  function toggle() {
    target=1-target;
    hold=target?6:11;
    const title=target?'轻触星星点亮圣诞树':'轻触星星许愿';
    $('prompt').querySelector('span').textContent=title;
    $('star').setAttribute('aria-label',title);
    if(paused) {
      progress=target;
      render();
    }
  }
  function tick(now) {
    const delta=last?(now-last)*.001:0;
    last=now;
    time+=delta;
    if (target!==progress) {
      progress=target?min(1,progress+delta/2.55):max(0,progress-delta/2.55);
    } else {
      hold-=delta;
      if(hold<=0) toggle();
    }
    render();
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last=0;
    if(!paused && !document.hidden) frame=requestAnimationFrame(tick);
  }
  $('playback').onclick=()=>{
    paused=!paused;
    $('playback').setAttribute('aria-label',paused?'继续播放':'暂停动画');
    $('playback').querySelector('path').setAttribute('d',paused?'M6 3L21 12 6 21Z':'M6 4h4v16H6zm8 0h4v16h-4z');
    schedule();
  };
  $('prompt').onclick=$('star').onclick=toggle;
  document.addEventListener('visibilitychange',schedule);
  $('tree').addEventListener('webglcontextlost',()=>{
    const replacement=$('tree').cloneNode();
    $('tree').replaceWith(replacement);
    cloud=softwareParticles(replacement,points);
    draw();
  });
  const fs=$('fullscreen');
  fs.hidden=!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function isFull() {return document.fullscreenElement || document.webkitFullscreenElement}
  function updateFull() {
    fs.setAttribute('aria-label',isFull()?'退出全屏':'全屏');
    fs.querySelector('path').setAttribute('d',isFull()?
      'M9 4V9H4 M20 9H15V4 M15 20V15H20 M4 15H9V20':
      'M4 9V4H9 M15 4H20V9 M20 15V20H15 M9 20H4V15');
  }
  fs.onclick=async()=>{
    const el=document.documentElement;
    try {
      if(isFull()) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
    } catch { fs.hidden=true; }
  };
  document.addEventListener('fullscreenchange',updateFull);
  document.addEventListener('webkitfullscreenchange',updateFull);
  let timer;
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(draw,120)});
  draw();
  schedule();
})();
