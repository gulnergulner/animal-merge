const ranking=(()=>{
  const twoD=document.currentScript.dataset.game==='2d';
  const mode=fruitMode?(twoD?'fruit2d':'fruit'):document.currentScript.dataset.game;
  const key='animal-ranks-'+mode;
  const id=localStorage.animalPlayer ||= crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(18)),v=>v.toString(16).padStart(2,'0')).join('');
  const dialog=document.createElement('dialog');
  dialog.id='rankPanel';
  dialog.innerHTML=`
    <style>
    #rankPanel{width:min(390px,94vw);padding:20px;color:#36285e;text-align:center;background:#faf8ff;border:2px solid white;border-radius:24px;font:600 14px system-ui;box-shadow:0 20px 80px #28106845}
    #rankPanel::backdrop{background:#21144488}
    #rankPanel h2{margin:0 0 14px;font-size:21px}
    #rankPanel button,#rankPanel input{border:0;background:#eae4ff;padding:10px 13px;border-radius:15px;color:#4c338e;cursor:pointer;font:inherit}
    #rankPanel input{width:55%;background:white;border:1px solid #cdc0ff;cursor:text}
    #rankPanel button[aria-pressed=true],#rankPanel button[type=submit]{background:#6740d5;color:white}
    #rankPanel section{max-height:36dvh;overflow:auto;margin:12px 0;text-align:left}
    #rankPanel article{display:grid;grid-template-columns:46px 1fr auto;align-items:center;padding:10px;background:white;margin:4px 0;border-radius:12px}
    #rankPanel article.mine{background:#fff0bc}
    #rankPanel p{color:#625387;font:600 13px system-ui;margin:10px 0}
    #rankPanel form{margin:14px 0}
    </style>
    <h2>🏆 ${fruitMode?'성령의 열매 ':''}${twoD?'2D':'3D'} 명예의 전당</h2>
    <div><button data-period="day">오늘</button> <button data-period="week">이번 주</button> <button data-period="all">전체</button></div>
    <p id="rankStatus" role="status"></p><section></section>
    <form hidden><p></p><input required maxlength="12" pattern="[가-힣a-zA-Z0-9_]{1,12}" title="한글, 영문, 숫자, 밑줄 1~12자" placeholder="닉네임" aria-label="닉네임"> <button type="submit">순위 등록</button></form>
    <button id="rankClose">닫기</button>`;
  document.body.append(dialog);
  const get=s=>dialog.querySelector(s);
  const status=get('#rankStatus'),list=get('section'),form=get('form'),input=get('input');
  const tabs=dialog.querySelectorAll('[data-period]');
  input.value=localStorage.animalNickname||'';
  let range='all',events=[],ticket,result,version=0;
  async function api(action,data={}){
    if(location.protocol==='file:')throw Error();
    const response=await fetch('/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,id,mode,range,...data}),signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error(String(response.status));
    return response.json();
  }
  function saved(){return JSON.parse(localStorage.getItem(key)||'[]')}
  function localRows(){
    const now=new Date(Date.now()+9*3600000);
    now.setUTCHours(0,0,0,0);
    if(range==='week')now.setUTCDate(now.getUTCDate()-(now.getUTCDay()+6)%7);
    return saved().filter(r=>range==='all'||r.time>=now.getTime()-9*3600000)
      .sort((a,b)=>b.points-a.points).slice(0,50).map((r,i)=>({...r,rank:i+1,mine:r.time===result?.time}));
  }
  function render(rows,online){
    list.replaceChildren();
    const mine=rows.find(r=>r.mine);
    status.textContent=(online?'온라인 순위':'오프라인 · 이 기기 기록')+(mine?' · 내 기록 '+mine.rank+'위':'');
    if(!rows.length)list.textContent='아직 등록된 기록이 없어요.';
    for(const r of rows){
      const item=document.createElement('article');
      if(r.mine)item.className='mine';
      for(const value of [['','🥇','🥈','🥉'][r.rank]||r.rank+'위',r.nickname,r.points.toLocaleString()+'점']){
        const span=document.createElement('span');
        span.textContent=value;
        item.append(span);
      }
      list.append(item);
    }
    form.hidden=!online||!result?.points||result.sent||!ticket;
    if(!form.hidden)get('form p').textContent=result.points+'점 · 닉네임과 점수가 공개됩니다.';
  }
  async function show(period){
    const request=++version;
    range=period;
    if(!dialog.open)dialog.showModal();
    tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.period===range));
    form.hidden=true;
    status.textContent='순위 불러오는 중…';
    list.replaceChildren();
    try{
      const {rows}=await api('read');
      if(version===request)render(rows,true);
    }catch{if(version===request)render(localRows(),false)}
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const run=result, name=input.value, request=++version;
    get('button[type=submit]').disabled=true;
    try{
      const token=await ticket;
      if(!token)throw Error('session');
      const {rows}=await api('submit',{ticket:token,nickname:name,events:run.events});
      run.sent=true;
      localStorage.animalNickname=name;
      if(request===version)render(rows,true);
    }catch(err){
      if(request===version)status.textContent=['session','400','422'].includes(err.message)?
        '기록을 검증할 수 없어 이 기기에만 저장했어요.':'등록하지 못했어요. 다시 시도해 주세요.';
    }finally{get('button[type=submit]').disabled=false}
  };
  for(const t of tabs)t.onclick=()=>show(t.dataset.period);
  get('#rankClose').onclick=()=>dialog.close();
  document.getElementById('ranks').onclick=()=>show('all');
  const register=document.getElementById('register');
  if(register)register.onclick=()=>show('all');
  return {
    get open(){return dialog.open},
    reset(){events=[];ticket=null;result=null;version++},
    drop(level){
      ticket??=api('start').catch(()=>null);
      events.push(-level);
    },
    merge(level,multiplier){events.push(multiplier*100+level)},
    finish(points){
      const record={time:Date.now(),points,nickname:localStorage.animalNickname||'나'};
      result={...record,events};
      if(points)localStorage.setItem(key,JSON.stringify([record,...saved()].slice(0,500)));
      if(twoD&&points)show('all');
      if(register)register.textContent=points?'🏆 순위 등록':'🏆 순위 보기';
    }
  };
})();
