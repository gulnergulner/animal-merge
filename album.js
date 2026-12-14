function createAlbum(T, names, icons, refresh) {
  const get=id=>document.getElementById(id);
  const dialog=get('album');
  const key=fruitMode?'fruitAlbum3D':'animalAlbum3D';
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  if(!Array.isArray(data?.counts)||data.counts.length!==names.length||!Array.isArray(data.unlocked)){
    data={counts:names.map(()=>0), unlocked:[], wearing:null};
  }
  if(fruitMode && !data.order){
    data.counts=fruitOrder.map(id=>data.counts[id]);
    data.order=fruitOrder;
    save();
  }
  const run={merges:0,combo:0,rocks:0,found:0};
  const missions=[
    {id:'merges',title:'🌱 새싹',goal:3,task:'합치기 3회'},
    {id:'combo',title:'🎀 리본',goal:3,task:'콤보 3배'},
    {id:'rocks',title:'👑 왕관',goal:1,task:'돌멩이 1개 깨기'}
  ];
  const hats=makeHats(T);
  function dress(obj){
    const previous=obj.getObjectByName('hat');
    if(previous)obj.remove(previous);
    if(data.unlocked.includes(data.wearing)&&hats[data.wearing]){
      const hat=hats[data.wearing].clone();
      hat.name='hat';
      obj.add(hat);
    }
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data))}
    catch{get('albumTitle').textContent='도감 · 저장 공간 부족'}
  }
  let timer;
  function record(level,multiplier=0,rocks=0){
    if(multiplier){
      run.merges++;
      run.combo=Math.max(run.combo,multiplier);
      run.rocks+=rocks;
    }
    const news=[];
    if(level<names.length && ++data.counts[level]===1){
      run.found++;
      news.push(names[level]+' 발견!');
      if(data.counts.every(Boolean))news.push('도감 완성!');
    }
    for(const m of missions){
      if(run[m.id]<m.goal||data.unlocked.includes(m.id))continue;
      data.unlocked.push(m.id);
      news.push(m.title+' 획득!');
    }
    save();
    if(!news.length)return;
    get('book').classList.add('fresh');
    const notice=get('notice');
    notice.textContent=news.join(' · ');
    notice.hidden=false;
    clearTimeout(timer);
    timer=setTimeout(()=>notice.hidden=true,2200);
  }
  function select(id){
    data.wearing=id;
    save();
    refresh();
    dialog.close();
  }
  function open(){
    get('book').classList.remove('fresh');
    const grid=get('collection');
    grid.replaceChildren();
    names.forEach((name,i)=>{
      const card=document.createElement('figure'), img=new Image();
      const caption=document.createElement('figcaption'), count=document.createElement('small');
      const seen=data.counts[i];
      img.src=icons[i];img.alt='';
      if(!seen)card.className='locked';
      caption.textContent=seen?name:'???';
      count.textContent=seen?seen.toLocaleString()+'회':(i+1)+'단계';
      card.append(img,caption,count);
      grid.append(card);
    });
    const total=document.createElement('figure');
    total.className='total';
    total.textContent='★ '+data.counts.filter(Boolean).length+' / '+names.length;
    grid.append(total);
    const list=get('missions');
    list.replaceChildren();
    for(const m of missions){
      const button=document.createElement('button'), status=document.createElement('span');
      button.disabled=!data.unlocked.includes(m.id);
      const active=data.wearing===m.id;
      button.setAttribute('aria-pressed',active);
      status.textContent=button.disabled?m.task+' · '+Math.min(run[m.id],m.goal)+'/'+m.goal:
        active?'✓ 착용 중':'착용하기';
      button.append(m.title,status);
      button.onclick=()=>select(m.id);
      list.append(button);
    }
    get('plain').disabled=!data.wearing;
    dialog.showModal();
  }
  get('book').onclick=get('review').onclick=open;
  get('plain').onclick=()=>select(null);
  get('closeAlbum').onclick=()=>dialog.close();
  function finish(){
    get('summary').textContent='새 발견 '+run.found+'종 · 합치기 '+run.merges+'회'+
      (run.combo>1?' · 최고 콤보 '+run.combo+'배':'');
  }
  return {record,dress,finish,get open(){return dialog.open}};
}

function makeHats(T){
  const merges=new T.Group(), combo=new T.Group(), rocks=new T.Group();
  const round=new T.SphereGeometry(1,16,10);
  function piece(parent,color,x,y,z,w,h,d,angle=0,shape=round){
    const obj=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.42}));
    obj.scale.set(w,h,d);
    obj.position.set(x,y,z);
    obj.rotation.z=angle;
    parent.add(obj);
  }
  piece(merges,0x41a744,0,1,.22,.04,.22,.04);
  for(const s of [-1,1]){
    piece(merges,s===1?0x69df51:0xa5ed38,s*.16,1.19,.22,.23,.105,.1,s*.49);
    piece(combo,0xff235d,s*.19,0,0,.21,.17,.1,s*.25);
    piece(combo,0xff94cc,s*.18,.04,.085,.12,.05,.03,s*.25);
  }
  piece(combo,0xffcb3c,0,0,.1,.115,.12,.1);
  combo.position.set(.49,.69,.57);
  combo.rotation.z=-.48;
  piece(rocks,0xffab0b,0,.94,.28,.36,.2,.36,0,new T.CylinderGeometry(1,.86,1,16));
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=.28*Math.sin(a),z=.28+.28*Math.cos(a);
    piece(rocks,0xffc122,x,1.12,z,.155,.27,.155,0,new T.ConeGeometry(1,1,8));
    piece(rocks,0xffec65,x,1.255,z,.052,.052,.052);
  }
  piece(rocks,0xe8286b,0,.965,.63,.08,.1,.05);
  return {merges,combo,rocks};
}
