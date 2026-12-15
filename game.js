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
const names=fruitMode?virtues.map(v=>v[0]):['햄스터','고양이','강아지','토끼','판다','여우','사자','호랑이','쿨 늑대','드래곤','황금 유니콘 왕'];
const radii=[.46,.58,.71,.84,.98,1.13,1.31,1.52,1.76,2.04,2.4];
const models=fruitMode?fruitModels(T):animalModels(T);
const ROCK=models.length;
const stone=new T.Group();
stone.add(new T.Mesh(new T.DodecahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x73728c,flatShading:true})));
const crack=new T.Mesh(new T.TorusGeometry(.99,.046,5,16),new T.MeshBasicMaterial({color:0xffce55}));
crack.rotation.y=1.32;
crack.rotation.z=.6;
crack.visible=false;
stone.add(crack);
names.push('돌멩이');
radii.push(.79);
// Render the guide from the actual pieces before building the playfield.
renderer.setSize(128,128,false);
camera.position.z=6;
const icons=[...models,stone].map((model,i)=>{
  model.scale.setScalar(fruitMode?.7:.74);
  model.position.y=-.08;
  scene.add(model);
  renderer.render(scene,camera);
  const img=new Image();
  img.src=board.toDataURL();
  img.alt=img.title=names[i];
  if(i!==ROCK && fruitMode){
    const entry=document.createElement('button');
    if(fruitOrder[i]>=9)entry.className='bonus';
    if(fruitOrder[i]===0)entry.className='love';
    img.alt='';
    entry.append(img,names[i]);
    entry.onclick=()=>{
      $('origin').textContent=fruitSource(i);
      $('fruitIcon').src=img.src;
      $('virtueName').textContent=names[i]+' · '+virtues[i][1];
      $('practice').textContent=virtues[i][2];
      $('reflection').showModal();
    };
    $('guide').append(entry);
  }else if(i!==ROCK){
    if(i)$('guide').append(Object.assign(document.createElement('span'),{textContent:'›'}));
    $('guide').append(img);
  }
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
const half=3.6, limit=6, spawn=7.25;
let floorY=0,combo=0,comboTime=0;
const platform=new T.Group(),walls=new T.Group();
scene.add(platform,walls);
platform.scale.set(.9,1,.9);
walls.scale.copy(platform.scale);
const trim=solid(fruitMode?0x147052:0x6c5acd), base=solid(fruitMode?0x58bd84:0x9787ff), glass=tint(fruitMode?0xb2eeb9:0x8bd9ff,.095);
const edge=tint(0xffffff,.85), post=tint(0xffffff,.24), danger=tint(0xff576b,.56);
const plinth=mesh(box,trim,0,-.34,0,8.38,.44,8.38);
walls.add(plinth);
platform.add(mesh(box,base,0,-.15,0,8.46,.24,8.46));
const tiles=fruitMode?[solid(0xfff4c3),solid(0xf0dea2)]:[solid(0xffefd2),solid(0xffe4ba)];
for(let i=0;i<8;i++)for(let j=0;j<8;j++)
  platform.add(mesh(box,tiles[(i+j)%2],i-3.5,-.05,j-3.5,1,.1,1));
for(const s of [-1,1]){
  for(const t of [-1,1]){
    walls.add(mesh(cylinder,post,s*4.06,3,t*4.06,.055,6,.055));
    walls.add(mesh(cylinder,base,s*4.06,6,t*4.06,.13,.16,.13));
  }
  for(const swap of [true,false]){
    function rail(material,y,w,h){
      const p=s*4.06;
      (material===base?platform:walls).add(mesh(box,material,swap?p:0,y,swap?0:p,swap?w:8.12,h,swap?8.12:w));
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
  new T.LineDashedMaterial({color:0x6438cb,dashSize:.024,gapSize:.018,transparent:true}));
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
  const span=3.91*(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)));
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
  updateHelp();
  frameCamera();
});
$('rotate').onclick=()=>{turns++;frameCamera()};
function random(points){
  const chance=points>=500?.08:points>=300?.05:0;
  return Math.random()<chance?ROCK:Math.floor(Math.random()*5);
}
const aim=new V(0,0,0);
let balls=[], current=0, next=random(0), preview, score=0, cooldown=0, over=false;
const album=createAlbum(T,names.slice(0,ROCK),icons,()=>{
  if(current!==ROCK)album.dress(preview);
  for(const b of balls)if(b.level!==ROCK)album.dress(b.obj);
  if(over)renderer.render(scene,camera);
});
let swaps=1, drops=0, nextQuest=2, starBall=null, tries=0, wins=0, rewardTime=0;
const swapLimit=3;
function updateHelp(){
  $('help').classList.toggle('quest',!!starBall||rewardTime>0);
  if(rewardTime>0){
    $('help').textContent='⭐ 미션 성공! 교환권 +1 · 이번 판 '+wins+'회 성공';
    return;
  }
  if(starBall){
    const remaining=tries?'낙하 '+tries+'회 남음':'다음 낙하 전까지';
    $('help').textContent='⭐ '+names[starBall.level]+' 합치면 교환권 +1 · '+remaining;
    return;
  }
  $('help').textContent=view===1?'화면 위쪽은 상자 뒤로, 아래쪽은 앞으로 · 드래그로 조준하고 탭으로 낙하':
    score>=300?'돌멩이 근처에서 두 번 합치면 깨져요 · 1.25초 안에 연속 합치면 최대 5배':
    '드래그로 위치 조절 · 탭하면 낙하 · 1.25초 안에 연속 합치면 최대 5배';
}
const bestKey=fruitMode?'fruitMerge3D':'animalMerge3D';
let best=Number(localStorage.getItem(bestKey)||0);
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
const closedEye=new T.Mesh(new T.TorusGeometry(.117,.034,8,18,Math.PI),
  new T.MeshBasicMaterial({color:0x302038}));
closedEye.scale.y=.82;
const heart=effectSprite(128,128,c=>{
  c.beginPath();
  c.moveTo(64,113);
  c.bezierCurveTo(-38,48,38,-14,64,35);
  c.bezierCurveTo(90,-14,166,48,64,113);
  c.lineWidth=12;c.lineJoin='round';c.strokeStyle='white';c.stroke();
  c.fillStyle='#ff3678';c.fill();
  c.beginPath();c.ellipse(38,36,10,6,-.65,0,2*Math.PI);
  c.fillStyle='#ffd5ed';c.fill();
},4);
const snooze=effectSprite(128,128,c=>{
  c.font='900 72px system-ui';c.lineWidth=10;c.lineJoin='round';
  c.strokeStyle='white';c.fillStyle='#6751bc';
  c.strokeText('z',9,109);c.fillText('z',9,109);
  c.strokeText('Z',58,70);c.fillText('Z',58,70);
},4);
snooze.material.depthTest=true;
function makeAnimal(level){
  const obj=(level===ROCK?stone:models[level]).clone();
  if(level!==ROCK)album.dress(obj);
  obj.userData.eyes=obj.children.filter(child=>child.name==='eye');
  for(const eye of obj.userData.eyes){
    const arc=closedEye.clone();
    arc.visible=false;
    eye.add(arc);
  }
  obj.userData.blinkIn=1+Math.random()*4;
  obj.userData.napDelay=6+obj.userData.blinkIn;
  obj.userData.tilt=(Math.random()-.5)*.28;
  return obj;
}
const gaze=new T.Quaternion(), pose=new T.Euler(), localView=new V();
function eyeContact(obj,dt,attention,happy=false,asleep=false){
  const face=obj.userData;
  // In an orthographic view, all faces share the same forward direction.
  // A small inward turn makes animals at the edges look toward the player.
  const screen=localView.copy(obj.position).project(camera);
  const yaw=-screen.x*.16, pitch=screen.y*.16;
  const nod=asleep&&!reducedMotion.matches?.12+.09*Math.sin(face.rest*3):0;
  pose.set(pitch+nod,yaw,reducedMotion.matches?0:face.tilt);
  gaze.setFromEuler(pose).premultiply(camera.quaternion);
  obj.quaternion.slerp(gaze,1-Math.exp(-9*attention*dt));

  face.blinkIn-=dt;
  if(face.blinkIn<0)face.blinkIn=2.4+Math.random()*4;
  const blink=reducedMotion.matches?0:Math.max(0,1-Math.abs(face.blinkIn-.09)/.09);
  for(const eye of face.eyes){
    const [pupil,shine,glint,arc]=eye.children;
    arc.visible=happy||asleep;
    pupil.visible=!arc.visible;
    shine.visible=glint.visible=pupil.visible&&blink<.65;
    eye.scale.y=arc.visible?1:1-.91*blink;
    eye.position.x=Math.sign(eye.position.x)*.34+yaw*.13;
    eye.position.y=.115-pitch*.13;
    if(arc.visible){
      arc.rotation.z=asleep?Math.PI:0;
      arc.position.set(0,asleep?.03:-.055,.063);
    }
  }
}
// The highest contact point along the drop path wins, even on a stack.
function landingTarget(at=aim,level=current){
  if(over||cooldown>0)return;
  let top=-Infinity, targetBall;
  for(const b of balls){
    const reach=(b.r+radii[level])**2-(at.x-b.p.x)**2-(at.z-b.p.z)**2;
    if(reach<=0)continue;
    const y=b.p.y+Math.sqrt(reach);
    if(y>top){top=y;targetBall=b}
  }
  return targetBall;
}
function react(b,dt,targetBall){
  const {obj,r,v,support}=b, face=obj.userData;
  const attention=support?1-T.MathUtils.smoothstep(v.length(),.12,.8):0;
  if(b.level===ROCK){eyeContact(obj,dt,attention);return}
  const match=b===targetBall&&b.level===current;
  face.joy=Math.max(0,(face.joy||0)-dt);
  face.rest=attention>.95&&b!==targetBall&&!face.joy?(face.rest||0)+dt:0;
  // Stagger short naps so a crowded board stays readable.
  const asleep=face.rest>=face.napDelay&&(face.rest-face.napDelay)%14<3.5;
  eyeContact(obj,dt,attention,match||face.joy>0,asleep);
  if(!match&&!asleep){
    if(face.icon)face.icon.visible=false;
    return;
  }
  if(!face.icon){
    face.icon=heart.clone();
    obj.add(face.icon);
  }
  const icon=face.icon;
  icon.visible=true;
  icon.material=match?heart.material:snooze.material;
  const wave=reducedMotion.matches?0:Math.sin((match?face.blinkIn:face.rest)*(match?6:3));
  const size=Math.max(.74,.58/r)*(match?1+.08*wave:.9);
  icon.scale.setScalar(size);
  icon.center.set(.5-1.02/size,.5-(1+.09*wave)/size);
}
function queue(){
  if(preview)scene.remove(preview);
  preview=makeAnimal(current);
  preview.quaternion.copy(camera.quaternion);
  preview.scale.setScalar(radii[current]);
  scene.add(preview);
  clamp(aim,radii[current]);
  $('next').src=icons[next];
  $('next').alt=$('name').textContent=names[next];
  $('drop').textContent=names[current]+' 떨어뜨리기';
  updateSwap();
}
function updateSwap(){
  $('swap').disabled=swaps===0||current===next||over;
  $('swap').textContent='↔ 교환 '+swaps;
  $('swap').setAttribute('aria-label',names[current]+'와 '+names[next]+' 교환, 교환권 '+swaps+'장');
}
function swapPieces(){
  if(over||paused()||!swaps||current===next)return;
  [current,next]=[next,current];
  swaps--;
  queue();
  sound(365);
}
$('swap').onclick=swapPieces;
const disc=new T.CircleGeometry(1,32), shade=tint(0x713e63,.17);
function add(level,pos,velocity=new V()){
  const obj=makeAnimal(level), r=radii[level];
  obj.scale.setScalar(r);
  obj.quaternion.copy(camera.quaternion);
  obj.position.copy(pos);
  scene.add(obj);
  const shadow=mesh(disc,shade,0,.012,0,r,1,r);
  shadow.rotation.x=-Math.PI/2;
  balls.push({level,r,obj,p:obj.position,v:velocity,shadow,timer:0});
  return obj;
}
function paused(){return ranking.open||album.open||$('reflection').open}

const chargeGoal=4, magnetDuration=2.5;
let energy=0, magnetTime=0, pairs=[], pairsDirty=true;
const links=[], linkMaterial=new T.LineDashedMaterial({
  color:0xff2973,dashSize:.16,gapSize:.09,transparent:true,opacity:.88,depthTest:false
});
// Keep each pair together until a merge or drop changes the board.
function pairUp(){
  const candidates=[];
  for(let i=0;i<balls.length;i++){
    const a=balls[i];
    if(a.level===ROCK)continue;
    for(let j=i+1;j<balls.length;j++){
      const b=balls[j];
      if(a.level===b.level)candidates.push({a,b,d:a.p.distanceToSquared(b.p)});
    }
  }
  const taken=new Set();
  pairs=candidates.sort((x,y)=>x.d-y.d).filter(({a,b})=>{
    if(taken.has(a)||taken.has(b))return false;
    taken.add(a);taken.add(b);
    return true;
  });
  pairsDirty=false;
}
function activateMagnet(){
  if(over||paused()||magnetTime>0||energy<chargeGoal)return;
  if(pairsDirty)pairUp();
  if(!pairs.length)return;
  energy=0;
  magnetTime=magnetDuration;
  sound(680);
  updatePower();
}
$('magnet').onclick=activateMagnet;
const pull=new V();
function attract(dt){
  if(pairsDirty)pairUp();
  for(const {a,b} of pairs){
    pull.subVectors(b.p,a.p).normalize();
    // Limit closing speed so pieces still roll and collide with obstacles.
    const closing=a.v.dot(pull)-b.v.dot(pull);
    const impulse=Math.min(14*dt,Math.max(0,(8-closing)/2));
    a.v.addScaledVector(pull,impulse);
    b.v.addScaledVector(pull,-impulse);
  }
}
function showLinks(count){
  while(links.length<count){
    const geometry=new T.BufferGeometry().setFromPoints([new V(),new V()]);
    geometry.setAttribute('lineDistance',new T.Float32BufferAttribute([0,0],1));
    const link=new T.Line(geometry,linkMaterial);
    link.frustumCulled=false;
    link.renderOrder=5;
    scene.add(link);
    links.push(link);
  }
  links.forEach((link,i)=>{
    link.visible=i<count;
    if(!link.visible)return;
    const {a,b}=pairs[i], {position,lineDistance}=link.geometry.attributes;
    position.setXYZ(0,a.p.x,a.p.y,a.p.z);
    position.setXYZ(1,b.p.x,b.p.y,b.p.z);
    lineDistance.setX(1,a.p.distanceTo(b.p));
    position.needsUpdate=lineDistance.needsUpdate=true;
  });
}
function setLabel(id,value){
  if($(id).textContent!==value)$(id).textContent=value;
}
function updatePower(){
  const active=magnetTime>0, full=energy===chargeGoal;
  if((active||full)&&pairsDirty)pairUp();
  const ready=full&&pairs.length>0&&!active&&!over;
  const button=$('magnet');
  if(button.disabled===ready)button.disabled=!ready;
  button.classList.toggle('active',active);
  setLabel('charge',active?'🧲 '+(Math.ceil(magnetTime*10)/10).toFixed(1)+'초':
    ready?'🧲 자석 쓰기 (M)':'🧲 자석 '+energy+'/'+chargeGoal);
  setLabel('powerHint',active?'같은 짝을 끌어당기는 중!':ready?pairs.length+'쌍을 2.5초간 끌어당겨요':
    full?'같은 짝이 생기면 쓸 수 있어요':'합칠 때마다 자석이 충전돼요');
  $('energy').style.transform='scaleX('+(active?magnetTime/magnetDuration:energy/chargeGoal)+')';
  showLinks((ready||active)&&!over?pairs.length:0);
  $('comboHud').hidden=comboTime<=0;
  if(comboTime>0){
    setLabel('multiplier','다음 ×'+nextCombo());
    $('comboBar').style.transform='scaleX('+comboTime/comboWindow+')';
  }
}
function drop(){
  if(over||cooldown>0||paused())return;
  drops++;
  // Let the last attempt finish rolling until the player releases another piece.
  if(starBall){
    if(tries>0)tries--;
    else endQuest(false);
    if(starBall)updateHelp();
  }
  ranking.drop(current);
  if(current!==ROCK)album.record(current);
  add(current,new V(aim.x,spawn,aim.z));
  pairsDirty=true;
  sound(245);
  cooldown=.5;
  current=next;next=random(score);queue();
}
$('drop').onclick=drop;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const bursts=[];
const hoop=new T.TorusGeometry(1,.028,6,64);
const starShape=new T.Shape();
starShape.moveTo(0,1);
for(let i=1;i<=8;i++){
  const r=i%2?.29:1, a=i*Math.PI/4;
  starShape.lineTo(Math.sin(a)*r,Math.cos(a)*r);
}
const starGeometry=new T.ShapeGeometry(starShape);
const marker=effectSprite(128,128,c=>{
  c.beginPath();
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5,r=i%2?28:55;
    c.lineTo(64+Math.sin(angle)*r,67-Math.cos(angle)*r);
  }
  c.closePath();
  c.lineJoin='round';c.strokeStyle='white';c.lineWidth=16;c.stroke();
  c.strokeStyle='#ab530c';c.lineWidth=7;c.stroke();
  c.fillStyle='#ffdc39';c.fill();
  c.fillStyle='#743509';
  for(const x of [53,75]){
    c.beginPath();c.ellipse(x,65,4,7,0,0,Math.PI*2);c.fill();
  }
},8);
marker.visible=false;
scene.add(marker);
function endQuest(success){
  starBall=null;
  marker.visible=false;
  nextQuest=drops+2;
  if(success){
    swaps++;
    wins++;
    rewardTime=2;
    updateSwap();
    sound(880);
  }
  updateHelp();
}
function updateQuest(dt){
  if(rewardTime>0){
    rewardTime=Math.max(0,rewardTime-dt);
    if(!rewardTime)updateHelp();
  }
  if(!starBall&&drops>=nextQuest&&swaps<swapLimit&&!rewardTime&&cooldown<=0){
    // Prefer a high, reachable piece that matches one of the two shown.
    for(const b of balls){
      if(b.level===ROCK||!b.support||(b.level!==current&&b.level!==next))continue;
      if(starBall&&b.p.y+b.r<=starBall.p.y+starBall.r)continue;
      if(landingTarget(b.p,b.level)===b)starBall=b;
    }
    if(starBall){
      tries=3;
      marker.visible=true;
      updateHelp();
    }
  }
  if(starBall){
    const {p,r}=starBall;
    const size=Math.max(.82,r*.92);
    marker.position.copy(p);
    marker.scale.setScalar(size);
    marker.center.set(.5+.74*r/size,.5-.78*r/size);
  }
}
const starMaterial=tint(0xffffff,1);
starMaterial.depthTest=false;
const palette=[0xffae00,0xff459e,0x8554ff,0x13cde2,0xfff351,0xffffff];
function effectSprite(width,height,draw,order){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,depthTest:false}));
  sprite.renderOrder=order;
  return sprite;
}
const glowTemplate=effectSprite(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.35,'#fff9b5');g.addColorStop(1,'#ffbb3400');
  c.fillStyle=g;c.fillRect(0,0,128,128);
},5);
function popBurst(){
  const e=bursts.shift();
  scene.remove(e.group);
  e.stars.dispose();
  e.glow.material.dispose();
  e.label.material.map.dispose();
  e.label.material.dispose();
  for(const rim of e.rings)rim.material.dispose();
}
function celebrate(pos,level,points){
  if(bursts.length>=6)popBurst();
  // Move earlier scores up when a chain continues in the same spot.
  for(const previous of bursts){
    if(previous.group.position.distanceTo(pos)<1.5)previous.lift+=.72;
  }
  const final=level===models.length, group=new T.Group();
  group.position.copy(pos);
  scene.add(group);
  const glow=glowTemplate.clone();
  glow.material=glowTemplate.material.clone();
  const label=effectSprite(512,128,c=>{
    const text=(final?'BONUS  ':combo>1?'×'+combo+'  ':'')+'+'+points;
    c.font='1000 86px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=19;c.strokeStyle='white';c.strokeText(text,256,62,480);
    c.lineWidth=11;c.strokeStyle='#57249c';c.strokeText(text,256,62,480);
    c.fillStyle='#fff58a';c.fillText(text,256,62,480);
  },9);
  const rings=[0xffffff,final?0xffb216:0xff70bf].map(color=>{
    const rim=new T.Mesh(hoop,tint(color,1));
    rim.material.depthTest=false;
    rim.renderOrder=6;
    return rim;
  });
  const count=final?72:24+2*level;
  const stars=new T.InstancedMesh(starGeometry,starMaterial,count);
  stars.frustumCulled=false;
  stars.renderOrder=7;
  const paths=Array.from({length:count},(_,i)=>{
    const angle=2*Math.PI*(i+Math.random()*.6)/count;
    stars.setColorAt(i,new T.Color(palette[i%palette.length]));
    return {angle,distance:.55+.55*Math.random(),spin:Math.random()*6-3};
  });
  group.add(glow,label,stars,...rings);
  bursts.push({group,glow,label,rings,stars,paths,size:1.65+level*.21,age:0,lift:0});
}
const sparkTransform=new T.Object3D();
function animateBursts(dt){
  for(const e of bursts){
    const t=Math.min(1,e.age+=dt), {size,glow,label,stars}=e;
    e.group.quaternion.copy(camera.quaternion);
    const still=reducedMotion.matches;
    glow.scale.setScalar(size*(1.1+2*t));
    glow.material.opacity=still?0:Math.max(0,1-t*4);
    label.position.y=size*.52+e.lift+(still?0:1.15*(1-(1-t)**3));
    label.scale.set(3.2,.8,1);
    label.material.opacity=Math.min(1,(1-t)*4);
    e.rings.forEach((rim,i)=>{
      const p=T.MathUtils.clamp((t-i*.09)*1.9,0,1);
      rim.visible=!still&&p>0&&p<1;
      rim.scale.setScalar(size*(.16+.74*(1-(1-p)**3)));
      rim.material.opacity=1-p;
    });
    stars.visible=!still;
    if(still)continue;
    e.paths.forEach(({angle,distance,spin},i)=>{
      const p=Math.min(1,t*(1+i%4*.16));
      const radius=size*distance*(1-(1-p)**4);
      const s=(.13+.14*distance)*(1-p);
      sparkTransform.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius+.7*p-1.6*p*p,0);
      sparkTransform.rotation.z=angle-Math.PI/2+spin*p;
      sparkTransform.scale.set(s,s*(1+3*Math.max(0,1-5*p)),s);
      sparkTransform.updateMatrix();
      stars.setMatrixAt(i,sparkTransform.matrix);
    });
    stars.instanceMatrix.needsUpdate=true;
  }
  while(bursts.length&&bursts[0].age>=1)popBurst();
}
const comboWindow=1.25;
function nextCombo(){return comboTime>0?(combo>=3?5:combo+1):1}
function merge(a,b){
  if(a===starBall||b===starBall)endQuest(true);
  a.dead=b.dead=true;
  scene.remove(a.obj,b.obj,a.shadow,b.shadow);
  const pos=a.p.clone().lerp(b.p,.5), level=a.level+1;
  if(level<models.length){
    const obj=add(level,pos,a.v.clone().lerp(b.v,.5).multiplyScalar(.32));
    obj.userData.joy=1.35;
    if(!reducedMotion.matches)obj.userData.pop=.4;
  }
  combo=nextCombo();
  comboTime=comboWindow;
  pairsDirty=true;
  if(magnetTime<=0)energy=Math.min(chargeGoal,energy+1);
  const points=level*(level+1)/2*combo;
  ranking.merge(level,combo);
  let broken=0;
  for(const rock of balls){
    if(rock.dead||rock.level!==ROCK||rock.p.distanceTo(pos)>a.r+rock.r+1.25)continue;
    const seam=rock.obj.children[1];
    if(!seam.visible)seam.visible=true;
    else{
      rock.dead=true;
      broken++;
      scene.remove(rock.obj,rock.shadow);
    }
  }
  album.record(level,combo,broken);
  score+=points;
  if(score>=300&&score-points<300)updateHelp();
  $('score').textContent=score;
  $('difficulty').textContent=score>=300?'돌멩이 '+(score>=500?8:5)+'%':score>=100?'바닥 상승':'';
  if(score>best){
    best=score;
    $('best').textContent=best;
    localStorage.setItem(bestKey,best);
  }
  sound(440+level*65);
  celebrate(pos,level,points);
}
const delta=new V(),axis=new V();
function bounds(b){
  const {p,v,r}=b;
  for(const k of ['x','z']){
    if(Math.abs(p[k])>half-r && v[k]*p[k]>0)v[k]*=-.6;
  }
  clamp(p,r);
  if(p.y<=r+floorY){
    p.y=r+floorY;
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
  comboTime=Math.max(0,comboTime-dt);
  const goal=score<100?0:Math.min(1.1,.1+(score-100)/800);
  if(floorY<goal){
    floorY=Math.min(goal,floorY+dt*.22);
    platform.position.y=floorY;
    plinth.scale.y=.44+floorY;
    plinth.position.y=-.34+floorY/2;
  }
  cooldown=Math.max(0,cooldown-dt);
  if(magnetTime>0)attract(dt);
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
        if(a.level===b.level&&a.level!==ROCK){merge(a,b);break}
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
  magnetTime=Math.max(0,magnetTime-dt);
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
    }
    b.shadow.position.set(p.x,floorY+.012,p.z);
    b.shadow.scale.setScalar(r*Math.max(.35,1-(p.y-r-floorY)*.1));
    b.timer=b.support&&p.y+r>limit&&v.lengthSq()<1?b.timer+dt:0;
    if(b.timer>0)warning=true;
    if(b.timer>=1&&!over){
      over=true;
      $('result').textContent=score+'점 · 최고 '+best+'점';
      $('end').showModal();
      album.finish();
      $('summary').textContent+=' · 별 미션 '+wins+'회';
      updateSwap();
      ranking.finish(score);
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
  const depth=view===0?(front-(target.y-floorY)*Math.cos(pitch))/Math.sin(pitch):view===1?front*.88:front;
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
  if(over||paused())return;
  if(e.code==='KeyS'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)swapPieces();
  if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)activateMagnet();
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
$('end').oncancel=e=>e.preventDefault();
let last=performance.now(), accumulator=0;
function tick(now){
  const dt=Math.min(.08,(now-last)/1000);
  last=now;
  if(paused()){requestAnimationFrame(tick);return}
  accumulator+=dt;
  while(accumulator>=1/120&&!over){step(1/120);accumulator-=1/120}
  updatePower();
  if(!over)updateQuest(dt);
  animateBursts(dt);
  const targetBall=landingTarget();
  for(const b of balls){
    const {obj,r}=b;
    react(b,dt,targetBall);
    if(!obj.userData.pop)continue;
    obj.userData.pop=Math.max(0,obj.userData.pop-dt);
    const p=1-obj.userData.pop/.4;
    obj.scale.setScalar(r*(1-.48*Math.cos(3*Math.PI*p)*(1-p)**2));
  }
  preview.position.set(aim.x,spawn,aim.z);
  eyeContact(preview,dt,1,current!==ROCK&&targetBall?.level===current);
  preview.visible=line.visible=ring.visible=!over&&cooldown<=0;
  $('drop').disabled=!preview.visible;
  // Leave the landing area visible when looking straight down at a stack.
  if(view===2&&targetBall){
    preview.visible=false;
    line.visible=false;
  }
  ring.position.set(aim.x,view===2?spawn+1:floorY+.04,aim.z);
  ring.scale.setScalar(radii[current]+.12);
  line.position.copy(aim);
  line.position.y=floorY;
  line.scale.y=spawn-radii[current]-floorY;
  renderer.render(scene,camera);
  if(!over)requestAnimationFrame(tick);
}
frameCamera();
queue();
updatePower();
requestAnimationFrame(tick);
