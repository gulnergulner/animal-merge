// The fruit designs and practice prompts are original illustrations of the themes.
const virtues=[
  ['사랑','딸기','오늘 한 사람에게 고마운 마음을 전해 보세요.'],
  ['희락','귤','오늘 기뻤던 일 한 가지를 나눠 보세요.'],
  ['화평','블루베리','다툰 친구에게 먼저 다정하게 말을 건네 보세요.'],
  ['오래 참음','레몬','친구가 말을 마칠 때까지 기다려 주세요.'],
  ['자비','청사과','혼자 있는 친구에게 함께 놀자고 해 보세요.'],
  ['양선','복숭아','아무도 보지 않을 때 작은 선행을 해 보세요.'],
  ['충성','자두','작은 약속 하나를 오늘 꼭 지켜 보세요.'],
  ['온유','배','화가 날 때에도 부드럽게 이야기해 보세요.'],
  ['절제','수박','더 하고 싶은 일도 약속한 시간에 멈춰 보세요.'],
  ['믿음','별사과','걱정되는 일을 하나님께 기도로 맡겨 보세요.'],
  ['소망','황금 사과','힘든 친구에게 내일을 응원하는 말을 전해 보세요.']
];

function fruitModels(T){
  const colors=[0xff3454,0xff8418,0x6476eb,0xffde26,0x90d832,0xff9fae,
    0xa04dc8,0xcce653,0x45c77b,0x40d9fa,0xffb50f];
  const sphere=new T.SphereGeometry(1,32,24), materials=new Map();
  return colors.map((color,i)=>{
    const root=new T.Group();
    function part(c,x,y,z,w,h=w,d=w,tilt=0,parent=root,geometry=sphere){
      if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.43}));
      const obj=new T.Mesh(geometry,materials.get(c));
      obj.position.set(x,y,z);
      obj.scale.set(w,h,d);
      obj.rotation.z=tilt;
      parent.add(obj);
      return obj;
    }
    const body=sphere.clone(), vertices=body.attributes.position;
    for(let k=0;k<vertices.count;k++){
      const y=vertices.getY(k),x=vertices.getX(k),z=vertices.getZ(k);
      const taper=i===0?1+.22*y:i===7?1-.26*y:1;
      const dimple=[4,5,9,10].includes(i)?.13*Math.pow(Math.max(0,y),12):0;
      vertices.setXYZ(k,x*taper,y-dimple,z*taper);
    }
    body.computeVertexNormals();
    part(color,0,0,0,1,i===1?.91:1,1,0,root,body);
    if(i===0||i===1||i===2){
      for(let k=0;k<5;k++){
        const a=k*Math.PI*2/5;
        const leaf=part(i===2?0x30367c:0x32994c,Math.sin(a)*.23,i===1?.89:.98,Math.cos(a)*.23,.14,.08,i===0?.37:.23);
        leaf.rotation.set(0,a,0);
      }
    }else if(i!==8&&i!==3){
      part(0x84512e,0,.98,0,.06,.21,.06,-.24);
      part(0x3ebc56,.24,1.1,0,.27,.12,.12,.45);
    }
    if(i===0)for(let k=0;k<18;k++){
      const a=k*2.4,y=k/11-.8,r=Math.sqrt(1-y*y)*(1+.22*y);
      if(Math.cos(a)<.62||Math.abs(y)>.45)
        part(0xffe690,r*Math.sin(a),y,r*Math.cos(a),.041,.071,.041);
    }
    if(i===3)for(const s of [-1,1])part(color,0,s*.95,0,.16,.16,.16);
    if(i===8)for(let k=0;k<5;k++){
      const a=(k+.5)*Math.PI/5;
      const stripe=part(0x158057,0,0,0,.09,1.006,1.008);
      stripe.rotation.y=a;
    }
    const ink=0x322039;
    for(const s of [-1,1]){
      const eye=new T.Group();
      eye.name='eye';
      eye.position.set(s*.34,.115,.951);
      root.add(eye);
      part(ink,0,0,0,.126,.155,.097,0,eye);
      part(0xffffff,-.035,.05,.09,.046,.046,.046,0,eye);
      part(0xfff8df,.041,-.048,.085,.021,.021,.021,0,eye);
      part(0xff748b,s*.54,-.115,.846,.134,.068,.052).rotation.y=s*.58;
      if(i===9||i===10){
        const star=part(0xfff8bc,s*.53,.56,.655,.048,.18,.052);
        star.rotation.x=-.55;
        part(0xfff8bc,s*.53,.56,.66,.134,.044,.06);
      }
    }
    part(ink,0,-.105,1.005,1,1,1,Math.PI,root,new T.TorusGeometry(.111,.025,8,24,Math.PI));
    if(i===10)part(0xffdb48,0,1.22,0,1,1,1,0,root,new T.TorusGeometry(.55,.043,8,40)).rotation.x=1.29;
    return root;
  });
}
