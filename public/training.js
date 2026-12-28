'use strict';
// A separate simulation keeps practice out of the player's flight and save.
const training=(()=>{
 const school=$('school'),canvas=$('sim'),g=canvas.getContext('2d'),action=$('lessonAction');
 const lessons=[
  ['Mine on the beat','Drag or tap in the practice area to line up under the diamond. Stay lined up. Your song fires automatically. Kicks add extra shots.','Diamonds pay 5× coins. Buy songs and upgrade them to double or triple time in Music Arsenal.'],
  ['Dodge the blast','Slide out of the striped lane before it fires. You can try as many times as you like.','Clear! Dodge red shots and striped lanes. You start each sector with four hearts.'],
  ['Catch a weapon','Move under the falling rocket token to catch it. Missed it? Another will drop.','Rockets equipped! Pickups switch weapons for 11 seconds. Catch another to change again.'],
  ['Crack the armor','Aim at the blue shield on the left. Hold your position for three beats to break its armor and core.','Shields absorb two hits. Hearts heal one. Bombs clear nearby blocks and earn coins.'],
  ['Break the core','Bosses attack on the beat. Use rapid fire to drain their health. Practice by landing three hits on the core.','Boss down! Overdrive boosts firepower for eight seconds. Spend coins on upgrades between fights.']
 ];
 const flag='star-drill-flight-school-v1';
 let step,x,target,age,beat,hits,done,frame,last,first=false,held=0;
 function begin(i){
   step=i;age=hits=held=0;beat=0;done=false;
   x=target=[160,160,90,238,80][i];
   text('lessonNo','Flight school  /  '+(i+1)+' of '+lessons.length);
   text('lessonTitle',lessons[i][0]);text('lessonText',lessons[i][1]);
   action.hidden=true;
 }
 function success(){
   done=true;held=0;tone(490,980,.32,.08);
   text('lessonText',lessons[step][2]);
   text('lessonAction',step<4?'Next lesson ›':first?'Ready to fly':'Back to pause');
   action.hidden=false;
 }
 function paint(now){
   if(!school.open)return;
   const dt=document.hidden?0:clamp((now-last)/1000,0,.08);last=now;
   age+=dt;
   if(held)target=clamp(target+held*dt*225,19,301);
   x+=clamp(target-x,-dt*540,dt*540);
   const interval=step===4 ? .1 : .6;
   const t=reduceMotion?0:age,phase=age%2.5,cycle=age%interval;
   const aim=[240,160,240,70,208+37*Math.sin(t*1.45)][step];
   const aligned=Math.abs(x-aim)<(step===4?26:23);
   g.fillStyle='#070721';g.fillRect(0,0,320,236);
   for(let j=0;j<90;j++){
     g.fillStyle=j%4?'#5a6492':'#b7caff';g.fillRect(hash(j,9)*320,(hash(j,13)*236+t*7)%236,1.5,1.5);
   }
   if(step===0){
     for(let i=0;i<10;i++)for(let j=0;j<2;j++){
       if(i===7&&j&&done)continue;
       g.drawImage(tiles[(i+j)%3+2],i*32,j*32,32,32);
     }
     if(!done)g.drawImage(jewel,224,32,32,32);
   }
   if(step===1&&!done){
     g.save();g.beginPath();g.rect(110,0,100,236);g.clip();
     g.fillStyle=phase>1.95?'#ff365d':'#7f1c49';g.fillRect(110,0,100,236);
     g.strokeStyle='#ff6a87';g.lineWidth=7;
     for(let y=-110;y<260;y+=22){g.beginPath();g.moveTo(110,y);g.lineTo(210,y+100);g.stroke()}
     g.restore();
     if(phase>=1.95&&phase-dt<1.95){
       if(Math.abs(x-160)>65)success();
       else text('lessonText','Try again. Move all the way to either side and stay there until the blast passes.');
     }
   }
   if(step===2&&!done){
     const y=phase*99;
     drawPickup(g,aim,y,38,1,t);
     if(aligned&&Math.abs(y-185)<24)success();
   }
   if(step===3)for(let i=0;i<3;i++){
     if(!i&&done)continue;
     specials.drawBlock(g,{kind:i,col:i,hp:i?3:3-hits},70+i*90,53,t);
   }
   if(step===4&&!done){
     drawBoss(g,aim,56,124,0,t,false,cycle<.045&&aligned?1:0);
     g.fillStyle='#ff6488';g.fillRect(aim-36,5,24*(3-hits),4);
   }
   if(!done&&step!==1){
     g.save();g.strokeStyle=aligned?'#54ffba':'#ffe082';g.lineWidth=2;g.setLineDash([5,4]);
     g.strokeRect(aim-21,160,42,48);g.restore();
   }
   if(!done&&age>=interval*(beat+1)){
     beat++;tone(beat%4?330:495,180,.1,.045,'triangle');
     if(aligned&&step!==1&&step!==2&&++hits>=(step===0?1:3))success();
   }
   if(step!==1&&step!==2&&cycle<interval*.55&&beat){
     g.fillStyle='#6dfaff';g.fillRect(x-2,58,4,110);
   }
   drawShip(g,x,185,42,state.hull,t,!reduceMotion);
   if(done&&step===3){g.strokeStyle='#62fbff';g.lineWidth=2;g.beginPath();g.arc(x,185,32,0,7);g.stroke()}
   g.fillStyle=done?'#69ffbc':'#ffe387';g.font='12px Russo';g.textAlign='center';
   g.fillText(done?['5× COINS','SAFE','ROCKETS  /  11s','SHIELD ONLINE','SECTOR CLEAR'][step]:
     step===1?'MOVE OUT OF RED':step===2?'CATCH':aligned?'ON TARGET':'AIM HERE',done||step===1?160:aim,229);
   frame=requestAnimationFrame(paint);
 }
 function move(e){
   const rect=canvas.getBoundingClientRect();
   target=clamp((e.clientX-rect.left)*320/rect.width,19,301);
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)};
 document.addEventListener('keydown',e=>{
   if(!school.open)return;
   if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
     e.preventDefault();held=['ArrowLeft','KeyA'].includes(e.code)?-1:1;
     if(!e.repeat)target=clamp(target+held*19,19,301);
   }
   if(done&&e.code==='Enter'){e.preventDefault();if(!e.repeat)action.click()}
 });
 document.addEventListener('keyup',()=>held=0);
 window.addEventListener('blur',()=>held=0);
 function open(){
   begin(0);school.showModal();last=performance.now();paint(last);
 }
 action.onclick=()=>step<4?begin(step+1):school.close();
 $('skipSchool').onclick=()=>school.close();
 school.onclose=()=>{
   cancelAnimationFrame(frame);
   if(first){
     try{localStorage.setItem(flag,'1')}catch{}
     first=false;pause=false;
   }
 };
 $('watchIntro').onclick=cinema.opening;
 $('train').onclick=open;
 function start(){
   if(practice)return;
   let seen=false;
   try{seen=localStorage.getItem(flag)==='1'}catch{}
   if(!seen||location.hash==='#intro'){
     if(location.hash==='#intro'&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search);
     first=true;pause=true;cinema.opening();
   }
 }
 return {start,afterIntro(){if(first)open()}};
})();
training.start();
