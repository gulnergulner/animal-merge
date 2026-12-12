// All clones share geometry and materials.
function animalModels(T) {
  const sphere = new T.SphereGeometry(1,28,20);
  const cone = new T.ConeGeometry(1,2,20);
  const colors=[0xffb85e,0xaca2ef,0xd48a58,0xffacd0,0xfffafa,0xff672d,0xffc034,0xff9531,0x77b5ed,0x46dba2,0xffdf74];
  const ink=0x342138,cream=0xfff4db,pink=0xff7996,gold=0xffaa18;
  const mats=new Map();
  return colors.map((color,i)=>{
    const group=new T.Group();
    function part(c,x,y,z,w,h=w,d=w,tilt=0,shape=sphere){
      if(!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.54}));
      const m=new T.Mesh(shape,mats.get(c));
      m.position.set(x,y,z);
      m.scale.set(w,h,d);
      m.rotation.z=tilt;
      group.add(m);
      return m;
    }
    part(color,0,0,0,1);
    if(i===6) for(let k=0;k<13;k++){
      const a=k*Math.PI*2/13;
      part(0xc45122,.87*Math.sin(a),.87*Math.cos(a),-.05,.27);
    }
    for(const s of [-1,1]){
      if([0,4,6,7].includes(i)){
        part(i===4?ink:color,s*.62,.72,.08,.29,.29,.19);
        part(i===7?ink:pink,s*.62,.75,.224,.17,.17,.07);
      }else if(i===2){
        part(0x763b33,s*.85,.4,.21,.26,.54,.26,s*.36);
      }else if(i===3){
        part(color,s*.34,.99,0,.216,.56,.18,-s*.18);
        part(pink,s*.36,1.1,.117,.12,.36,.08,-s*.18);
      }else{
        part(i===5?ink:color,s*.61,.8,0,.345,.45,.28,-s*.31,cone);
        part(i===8?cream:pink,s*.61,.84,.115,.19,.29,.16,-s*.31,cone);
      }
      if(i===4) part(0x644e69,s*.39,.13,.845,.27,.32,.096,s*.48);
      if(i===5||i===8) part(cream,s*.42,-.27,.74,.46,.235,.14,s*.46);
      if(i===7||i===1) part(i===1?0x7364c8:ink,s*.21,.65,.72,.058,.19,.046,s*.21).rotation.x=-.68;
      if(i===9){
        part(gold,s*.34,.88,.25,.16,.43,.16,-s*.28,cone);
        part(0x1a9e84,s*.91,.14,-.1,.28,.42,.12,-s*.78);
      }
      if(i===10) part(0xff86bd,s*.26,.82,.48,.25,.25,.17);
      const eye=new T.Group();
      eye.name='eye';
      eye.position.set(s*.34,.115,.944);
      group.add(eye);
      eye.add(
        part(0x24162f,0,0,0,.126,.154,.087),
        part(0xffffff,-.037,.054,.077,.044),
        part(0xffebff,.042,-.049,.079,.021)
      );
      part(pink,s*.545,-.102,.83,.111,.06,.042).rotation.y=s*.58;
      part(cream,s*.118,-.168,.954,.185,.147,.082);
    }
    part(i===3?pink:ink,0,-.083,1.035,.087,.063,.052);
    if(i===10) part(gold,0,1,.38,.18,.55,.18,0,cone);
    return group;
  });
}
