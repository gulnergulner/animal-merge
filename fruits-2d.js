function drawFruit(c,level,r,t,blink){
  const id=fruitOrder[level], ink='#372342';
  const color='#'+fruitColors[id].toString(16).padStart(6,'0');
  c.save();
  c.scale(r,r);
  c.lineWidth=.045;
  c.lineCap='round';
  c.strokeStyle='#50284280';
  if(id===0){
    c.shadowColor='#ff5382';
    c.shadowBlur=r*.26;
  }
  const paint=c.createRadialGradient(-.4,-.55,.04,0,0,1.12);
  paint.addColorStop(0,'#fff8dd');
  paint.addColorStop(.48,color);
  paint.addColorStop(1,color);
  c.beginPath();
  for(let k=0;k<=64;k++){
    const a=k*Math.PI/32, y=Math.sin(a);
    const taper=id===0?1-.23*y:id===7?1+.26*y:1;
    const dimple=[4,5,9,10].includes(id)?.15*Math.pow(Math.max(0,-y),12):0;
    c.lineTo(Math.cos(a)*taper,y*(id===1?.92:1)+dimple);
  }
  c.closePath();
  c.fillStyle=paint;c.fill();c.stroke();
  c.shadowBlur=0;
  c.save();c.clip();
  if(id===8){
    c.lineWidth=.09;c.strokeStyle='#087549';
    for(const x of [-.8,-.38,0,.38,.8]){
      c.beginPath();c.moveTo(x*.5,-1);
      c.bezierCurveTo(x*1.18,-.65,x*1.18,.65,x*.5,1);
      c.stroke();
    }
  }
  if(id===0){
    for(const y of [-.7,-.43,.45,.69]){
      for(let x=-.84;x<.9;x+=.34)ell(c,x,y,.035,.069,'#ffe98c',x*.4,false);
    }
  }
  const shade=c.createLinearGradient(0,-.3,0,1);
  shade.addColorStop(0,'#5a143000');shade.addColorStop(1,'#5a14304a');
  c.fillStyle=shade;c.fillRect(-1.2,-1.2,2.4,2.4);
  c.restore();
  if(id<=2){
    for(const a of [-.62,0,.62])
      ell(c,a*.38,-.91,.11,id===0?.32:.21,id===2?'#38397d':'#258c49',a*1.6,false);
  }else if(id!==8&&id!==3){
    ell(c,.02,-.97,.061,.21,'#854327',.24,false);
    ell(c,.24,-1.07,.28,.118,'#37ac52',-.4,false);
  }
  if(id===10){
    c.strokeStyle='#fff483';c.lineWidth=.06;
    c.beginPath();c.ellipse(0,-1.16,.53,.12,-.12,0,2*Math.PI);c.stroke();
  }
  for(const s of [-1,1]){
    const x=s*.33;
    ell(c,s*.56,.12,.143,.08,'#ff779b',0,false);
    if(blink){
      c.strokeStyle=ink;c.lineWidth=.055;
      c.beginPath();c.moveTo(x-.085,-.08);c.lineTo(x+.085,-.08);c.stroke();
    }else{
      ell(c,x,-.09,.117,.157,ink,0,false);
      circ(c,x-.033,-.148,.044,'white');
      circ(c,x+.042,-.042,.021,'#ffefeb');
    }
    if(id===0||id>=9)star(c,s*.54,-.53,.13+.03*Math.sin(t*4+s),'#fff7ac',4);
  }
  c.strokeStyle=ink;c.lineWidth=.049;
  c.beginPath();c.arc(0,.11,.112,0,Math.PI);c.stroke();
  if(id===0){
    c.fillStyle='#fff5ec';
    c.beginPath();c.moveTo(0,-.39);
    c.bezierCurveTo(-.35,-.64,-.11,-.75,0,-.61);
    c.bezierCurveTo(.11,-.75,.35,-.64,0,-.39);c.fill();
  }
  c.restore();
}
