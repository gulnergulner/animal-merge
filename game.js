'use strict';
const $ = id => document.getElementById(id);
const T = THREE, V = T.Vector3;
const board = $('board');
let renderer;
try {
  renderer = new T.WebGLRenderer({canvas:board,antialias:true,alpha:true});
} catch(error){
  $('stage').textContent='3D 화면에는 WebGL이 필요합니다. 위의 2D 모드를 이용해 주세요.';
  throw error;
}
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
const sun=new T.DirectionalLight(0xfff5de,2.25);
sun.position.set(-4,8,5);
scene.add(sun,new T.HemisphereLight(0xfffaff,0xd4b5eb,2.05));
const names=['햄스터','고양이','강아지','토끼','판다','여우','사자','호랑이','쿨 늑대','드래곤','황금 유니콘 왕'];
const radii=[.46,.58,.71,.84,.98,1.13,1.31,1.52,1.76,2.04,2.4];
const models=animalModels(T);
// Render the guide from the actual pieces before building the playfield.
renderer.setSize(128,128,false);
camera.position.z=6;
const icons=models.map((model,i)=>{
  model.scale.setScalar(.74);
  model.position.y=-.08;
  scene.add(model);
  renderer.render(scene,camera);
  const img=new Image();
  img.src=board.toDataURL();
  img.alt=img.title=names[i];
  if(i) $('guide').append(Object.assign(document.createElement('span'),{textContent:'›'}));
  $('guide').append(img);
  scene.remove(model);
  model.position.y=0;
  return img.src;
});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const box=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,32);
function mesh(g,material,x,y,z,w,h,d){
  const obj=new T.Mesh(g,material);
  obj.scale.set(w,h,d);
  obj.position.set(x,y,z);
  scene.add(obj);
  return obj;
}
const solid=color=>new T.MeshStandardMaterial({color});
const tint=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide});
const half=4, limit=6, spawn=7.25;
const trim=solid(0x6c5acd), base=solid(0x9787ff), glass=tint(0x8bd9ff,.095);
const edge=tint(0xffffff,.85), danger=tint(0xff576b,.56);
mesh(box,trim,0,-.34,0,8.38,.44,8.38);
mesh(box,base,0,-.15,0,8.46,.24,8.46);
const tiles=[solid(0xffefd2),solid(0xffe4ba)];
for(let i=0;i<8;i++)for(let j=0;j<8;j++)
  mesh(box,tiles[(i+j)%2],i-3.5,-.05,j-3.5,1,.1,1);
for(const s of [-1,1]){
  for(const t of [-1,1]){
    mesh(cylinder,edge,s*4.06,3,t*4.06,.055,6,.055);
    mesh(cylinder,base,s*4.06,6,t*4.06,.13,.16,.13);
  }
  for(const swap of [true,false]){
    function rail(material,y,w,h){
      const p=s*4.06;
      mesh(box,material,swap?p:0,y,swap?0:p,swap?w:8.12,h,swap?8.12:w);
    }
    rail(glass,3,.008,6);
    rail(edge,6,.095,.09);
    rail(danger,5.91,.042,.06);
    rail(base,.025,.15,.1);
  }
}
const ring=mesh(new T.TorusGeometry(1,.045,8,64),solid(0x7541ff),0,.04,0,1,1,1);
ring.rotation.x=Math.PI/2;
const line=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V(0,1,0)]),
  new T.LineDashedMaterial({color:0x6438cb,dashSize:.024,gapSize:.018,depthTest:false,transparent:true}));
line.computeLineDistances();
line.renderOrder=4;
scene.add(line);
let view=0, turns=0, angle=.48, pitch=.55, zoom=1;
const target=new V(0,3.45,0);
function frameCamera(){
  const aspect=board.clientWidth/board.clientHeight;
  angle=turns*Math.PI/2+[.48,0,0][view];
  pitch=[.55,.18,Math.PI/2][view];
  camera.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(30).add(target);
  camera.up.set(-Math.sin(angle)*Math.sin(pitch),Math.cos(pitch),-Math.cos(angle)*Math.sin(pitch));
  camera.lookAt(target);
  const span=4.32*(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)));
  zoom=Math.max(span/aspect,span*Math.sin(pitch)+4.68*Math.cos(pitch))*1.06;
  Object.assign(camera,{left:-zoom*aspect,right:zoom*aspect,top:zoom,bottom:-zoom});
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
new ResizeObserver(()=>{
  renderer.setSize(board.clientWidth,board.clientHeight,false);
  frameCamera();
}).observe(board);
const buttons=document.querySelectorAll('[data-view]');
buttons.forEach((button,i)=>button.onclick=()=>{
  view=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('help').textContent=view===1?'화면 위쪽은 상자 뒤로, 아래쪽은 앞으로 · 드래그로 조준하고 탭으로 낙하':'바닥을 드래그해 조준 · 탭하면 낙하 · 방향키와 스페이스도 가능';
  frameCamera();
});
$('rotate').onclick=()=>{turns++;frameCamera()};
const random=()=>Math.floor(Math.random()*5);
const aim=new V(0,0,0);
let balls=[], current=0, next=random(), preview, score=0, cooldown=0, over=false;
let best=Number(localStorage.getItem('animalMerge3D')||0);
$('best').textContent=best;
let audio;
function sound(freq){
  try{
    audio??=new AudioContext();
    const o=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
    o.frequency.value=freq;
    o.frequency.exponentialRampToValueAtTime(freq*1.6,t+.12);
    gain.gain.setValueAtTime(.075,t);
    gain.gain.exponentialRampToValueAtTime(.001,t+.19);
    o.connect(gain).connect(audio.destination);
    o.start();o.stop(t+.2);
  }catch{}
}
function clamp(p,r){
  p.x=T.MathUtils.clamp(p.x,r-half,half-r);
  p.z=T.MathUtils.clamp(p.z,r-half,half-r);
}
function queue(){
  if(preview)scene.remove(preview);
  preview=models[current].clone();
  preview.scale.setScalar(radii[current]);
  scene.add(preview);
  clamp(aim,radii[current]);
  $('next').src=icons[next];
  $('next').alt=$('name').textContent=names[next];
  $('drop').textContent=names[current]+' 떨어뜨리기';
}
const disc=new T.CircleGeometry(1,32), shade=tint(0x713e63,.17);
function add(level,pos,velocity=new V()){
  const obj=models[level].clone(), r=radii[level];
  obj.scale.setScalar(r);
  obj.quaternion.copy(camera.quaternion);
  obj.position.copy(pos);
  scene.add(obj);
  const shadow=mesh(disc,shade,0,.012,0,r,1,r);
  shadow.rotation.x=-Math.PI/2;
  balls.push({level,r,obj,p:obj.position,v:velocity,shadow,timer:0});
}
function drop(){
  if(over||cooldown>0)return;
  add(current,new V(aim.x,spawn,aim.z));
  sound(245);
  cooldown=.5;
  current=next;next=random();queue();
}
$('drop').onclick=drop;
const gem=new T.OctahedronGeometry(), sparkMat=[solid(0xffbf24),solid(0xffffff)];
const sparks=[];
function merge(a,b){
  a.dead=b.dead=true;
  scene.remove(a.obj,b.obj,a.shadow,b.shadow);
  const pos=a.p.clone().lerp(b.p,.5), level=a.level+1;
  if(level<models.length)add(level,pos,a.v.clone().lerp(b.v,.5).multiplyScalar(.32));
  score+=level*(level+1)/2;
  $('score').textContent=score;
  if(score>best){
    best=score;
    $('best').textContent=best;
    localStorage.setItem('animalMerge3D',best);
  }
  sound(440+level*65);
  for(let i=0;i<15;i++){
    const obj=mesh(gem,sparkMat[i%2],...pos.toArray(),.1,.1,.1);
    sparks.push({obj,v:new V().randomDirection().multiplyScalar(4+a.r*2),life:.52});
  }
}
const delta=new V(),axis=new V();
function bounds(b){
  const {p,v,r}=b;
  for(const k of ['x','z']){
    if(Math.abs(p[k])>half-r && v[k]*p[k]>0)v[k]*=-.6;
  }
  clamp(p,r);
  if(p.y<=r){
    p.y=r;
    const impact=-v.y;
    // A hard, nearly vertical landing sends the animal rolling off-center.
    if(impact>11 && Math.hypot(v.x,v.z)<.5){
      const direction=Math.random()*Math.PI*2;
      const roll=impact*.075;
      v.x+=Math.cos(direction)*roll;
      v.z+=Math.sin(direction)*roll;
    }
    v.y=impact>1.15?impact*.5:Math.max(0,v.y);
    if(v.y===0)b.support=true;
  }
}
// Solve contacts at a fixed timestep. Mass is proportional to sphere volume.
function step(dt){
  cooldown=Math.max(0,cooldown-dt);
  for(const b of balls){
    b.support=false;
    b.v.y-=24*dt;
    b.p.addScaledVector(b.v,dt);
    bounds(b);
  }
  for(let pass=0;pass<5;pass++){
    const n=balls.length;
    for(let i=0;i<n;i++){
      const a=balls[i];
      if(a.dead)continue;
      for(let j=i+1;j<n;j++){
        const b=balls[j];
        if(b.dead)continue;
        delta.subVectors(b.p,a.p);
        const d2=delta.lengthSq(), sum=a.r+b.r;
        if(d2>sum*sum)continue;
        if(a.level===b.level){merge(a,b);break}
        const d=Math.sqrt(d2);
        if(d)delta.divideScalar(d);else delta.set(1,0,0);
        if(Math.abs(delta.y)>.2)(delta.y>0?b:a).support=true;
        const weight=b.r**3/(a.r**3+b.r**3);
        const depth=(sum-d)*.92;
        a.p.addScaledVector(delta,-weight*depth);
        b.p.addScaledVector(delta,(1-weight)*depth);
        const speed=a.v.dot(delta)-b.v.dot(delta);
        if(speed>0){
          const impulse=speed*(speed>1.15?1.42:1);
          a.v.addScaledVector(delta,-weight*impulse);
          b.v.addScaledVector(delta,(1-weight)*impulse);
        }
      }
    }
    for(const b of balls)if(!b.dead)bounds(b);
  }
  balls=balls.filter(b=>!b.dead);
  let warning=false;
  for(const b of balls){
    const {p,v,obj,r}=b;
    axis.set(v.z,0,-v.x);
    const speed=axis.length();
    if(speed>.008)obj.rotateOnWorldAxis(axis.normalize(),speed*dt/r);
    if(b.support){
      // Apply rolling resistance once per step, outside the contact iterations.
      const drag=Math.exp(-1.8*dt);
      v.x*=drag;v.z*=drag;
      if(speed<.12)obj.quaternion.slerp(camera.quaternion,.028);
    }
    b.shadow.position.set(p.x,.012,p.z);
    b.shadow.scale.setScalar(r*Math.max(.35,1-(p.y-r)*.1));
    b.timer=b.support&&p.y+r>limit&&v.lengthSq()<1?b.timer+dt:0;
    if(b.timer>0)warning=true;
    if(b.timer>=1&&!over){
      over=true;
      $('result').textContent=score+'점 · 최고 '+best+'점';
      document.querySelector('dialog').showModal();
      sound(110);
    }
  }
  $('warning').hidden=!warning;
  danger.opacity=warning?1:.56;
}

let press;
function aimAt(x,y){
  const rect=board.getBoundingClientRect();
  const right=(x-rect.left-rect.width/2)*2*zoom/rect.height;
  const front=(y-rect.top-rect.height/2)*2*zoom/rect.height;
  // Side view maps the full board height to depth for easier touch control.
  const depth=view===0?(front-target.y*Math.cos(pitch))/Math.sin(pitch):view===1?front*.88:front;
  aim.set(right*Math.cos(angle)+depth*Math.sin(angle),0,depth*Math.cos(angle)-right*Math.sin(angle));
  clamp(aim,radii[current]);
}
board.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  board.setPointerCapture(e.pointerId);
  press={x:e.clientX,y:e.clientY};
  aimAt(press.x,press.y);
};
board.onpointermove=e=>{
  if(!press||!e.isPrimary)return;
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)press.drag=true;
  aimAt(e.clientX,e.clientY);
};
board.onpointerup=e=>{
  if(!press||!e.isPrimary)return;
  if(!press.drag)drop();
  press=null;
};
board.onpointercancel=()=>press=null;
window.onkeydown=e=>{
  if(over)return;
  if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat)drop();
    return;
  }
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return;
  e.preventDefault();
  aim.add(new V(dir[0],0,dir[1]).applyAxisAngle(new V(0,1,0),angle).multiplyScalar(.24));
  clamp(aim,radii[current]);
};
$('again').onclick=()=>location.reload();
document.querySelector('dialog').oncancel=e=>e.preventDefault();
let last=performance.now(), accumulator=0;
function tick(now){
  const dt=Math.min(.08,(now-last)/1000);
  last=now;
  accumulator+=dt;
  while(accumulator>=1/120&&!over){step(1/120);accumulator-=1/120}
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i];
    s.life-=dt;
    if(s.life<=0){scene.remove(s.obj);sparks.splice(i,1);continue}
    s.obj.position.addScaledVector(s.v,dt);
    s.v.y-=10*dt;
    s.obj.scale.setScalar(.25*s.life);
  }
  preview.position.set(aim.x,spawn,aim.z);
  preview.quaternion.copy(camera.quaternion);
  preview.visible=line.visible=ring.visible=!over&&cooldown<=0;
  $('drop').disabled=!preview.visible;
  // Leave the landing area visible when looking straight down at a stack.
  if(view===2 && balls.some(b=>Math.hypot(b.p.x-aim.x,b.p.z-aim.z)<b.r+radii[current])){
    preview.visible=false;
    line.visible=false;
  }
  ring.position.set(aim.x,view===2?spawn+1:.04,aim.z);
  ring.scale.setScalar(radii[current]+.12);
  line.position.copy(aim);
  line.scale.y=spawn-radii[current];
  renderer.render(scene,camera);
  if(!over)requestAnimationFrame(tick);
}
frameCamera();
queue();
requestAnimationFrame(tick);
