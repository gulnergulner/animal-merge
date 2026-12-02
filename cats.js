// 단계마다 대표적인 털색 한 가지를 골라 귀, 얼굴 무늬, 눈으로 구분한다.
const cats = (() => {
  const breeds = [
    ['러시안 블루','#879aaf','#586e89','#8dd695','plain'],
    ['아메리칸 쇼트헤어','#d6d2c9','#68615f','#eabb65','tabby'],
    ['샴','#f3dfba','#665052','#83cfff','mask'],
    ['스코티시 폴드','#f5c394','#c29170','#bf8f38','fold'],
    ['봄베이','#464451','#2e2935','#ffbf51','plain'],
    ['스핑크스','#e8b9ad','#bb827c','#93d3a3','wrinkles'],
    ['벵갈','#e3a855','#81502f','#b6c965','spots'],
    ['랙돌','#faf2e8','#99827b','#74bdf3','blaze'],
    ['페르시안','#faf4dd','#cfb998','#dfa157','ruff'],
    ['노르웨이 숲 고양이','#ab7758','#725346','#aac879','bib'],
    ['메인쿤','#cf8d53','#805135','#e5bd5e','tufts']
  ];
  function draw(c,l,r,blink) {
    const [,fur,mark,iris,pattern]=breeds[l], folded=pattern==='fold';
    c.save(); c.scale(r,r); c.lineWidth=.04; c.strokeStyle='#443940'; c.lineJoin='round'; c.lineCap='round';
    for(const s of [-1,1]) {
      c.save(); c.scale(s,1);
      const tip=pattern==='wrinkles'?1.12:.98;
      if(folded) ell(c,.64,-.42,.29,.23,fur,.35);
      else {
        poly(c,[[.22,-.57],[.79,-tip],[.87,-.21]],pattern==='mask'?mark:fur);
        poly(c,[[.49,-.56],[.74,-tip+.16],[.76,-.39]],'#d69c9e',false);
        if(pattern==='tufts') poly(c,[[.67,-.91],[.84,-1.17],[.78,-.89]],mark,false);
      }
      c.restore();
    }
    ell(c,0,.05,.94,.81,fur);
    if(['ruff','bib','tufts'].includes(pattern)) {
      for(const s of [-1,1]) poly(c,[[s*.65,.10],[s*.99,.32],[s*.83,.35],[s*.95,.52],[s*.70,.49],[s*.75,.65],[s*.48,.57]],fur,false);
    }
    if(pattern==='mask'||pattern==='blaze') {
      ell(c,0,.09,.65,.53,mark,0,false);
      if(pattern==='blaze') poly(c,[[0,-.30],[-.37,.56],[.37,.56]],fur,false);
    }
    if(pattern==='tabby'||pattern==='tufts') {
      for(const s of [-1,1]) {
        poly(c,[[s*.07,-.73],[s*.20,-.38],[s*.30,-.70]],mark,false);
        poly(c,[[s*.85,.16],[s*.55,.24],[s*.86,.29]],mark,false);
      }
    }
    if(pattern==='spots') for(const s of [-1,1]) for(const [x,y] of [[.31,-.46],[.59,-.32],[.72,.23]]) {
      ell(c,s*x,y,.094,.072,mark,s*.4,false); circ(c,s*x+.02,y,.034,fur);
    }
    if(pattern==='wrinkles') for(const y of [-.45,-.33]) {
      c.beginPath(); c.moveTo(-.32,y); c.quadraticCurveTo(0,y+.12,.32,y); c.strokeStyle=mark; c.stroke();
    }
    if(pattern==='bib') poly(c,[[-.63,.29],[0,.42],[.63,.29],[.35,.68],[0,.86],[-.35,.68]],'#fff8ed',false);
    c.strokeStyle='#41353b';
    for(const s of [-1,1]) {
      if(blink){c.beginPath(); c.moveTo(s*.38-.13,.01); c.lineTo(s*.38+.13,.01); c.stroke();}
      else {ell(c,s*.38,.02,.15,.17,iris); ell(c,s*.38,.02,.058,.13,'#312930',0,false); circ(c,s*.38-.04,-.045,.035,'white');}
      for(const y of [.26,.36]) {c.beginPath();c.moveTo(s*.48,y);c.lineTo(s*.93,y+(y-.31)*1.7);c.stroke();}
    }
    const nose=pattern==='ruff'?.14:.23;
    poly(c,[[-.09,nose],[.09,nose],[0,nose+.085]],'#dd9495');
    c.beginPath(); c.moveTo(-.16,nose+.14); c.quadraticCurveTo(-.07,nose+.22,0,nose+.085); c.quadraticCurveTo(.07,nose+.22,.16,nose+.14); c.stroke();
    c.restore();
  }
  return {name:l=>breeds[l][0],draw};
})();
