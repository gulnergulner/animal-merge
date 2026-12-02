// 몸통 크기는 모든 모드에서 공유한다. 뿔·갈기·이마 문장은 단계별 장식이다.
const dragons = (() => {
  const stages = [
    ['새싹룡','#ade19d','#528c59'], ['물방울룡','#86dcdf','#487caa'],
    ['불씨룡','#ffae82','#c45246'], ['모래룡','#ebca89','#a77850'],
    ['서리룡','#c1eafa','#628fc4'], ['숲지기룡','#75bd92','#31684b'],
    ['번개룡','#ffda71','#7758a3'], ['화산룡','#966e86','#ff875d'],
    ['달그림자룡','#8380b5','#e0d0ff'], ['별바다룡','#79a6cf','#59428b'],
    ['황금 천공룡','#ffdc93','#cb873e']
  ];
  function draw(c,l,r,t,blink) {
    const [,skin,accent]=stages[l]; c.save(); c.scale(r,r);
    c.strokeStyle='#4c3951'; c.lineWidth=.043; c.lineJoin='round'; c.lineCap='round';
    for(const s of [-1,1]) {
      c.save(); c.scale(s,1);
      // 볼 양옆의 지느러미는 높은 단계에서 날개 모양 갈기로 자란다.
      poly(c,[[.58,-.18],[1.04,-.44],[.96,-.06],[1.06,.10],[.72,.36]],accent);
      if(l<3) ell(c,.49,-.71,.125,.27,'#fff1cb',.44);
      else {
        poly(c,[[.26,-.62],[.48,-.91],[.68,-1.04],[.60,-.78],[.70,-.84],[.58,-.55]],l===4?'#f1fdff':'#ffe4ad');
        if(l>=7) poly(c,[[.73,-.44],[.92,-.80],[.91,-.56],[1.01,-.64],[.88,-.34]],accent);
      }
      c.restore();
    }
    ell(c,0,.03,.89,.81,skin); ell(c,0,.39,.58,.37,'#fff0cd');
    for(const s of [-1,1]) {
      if(blink){c.beginPath();c.moveTo(s*.36-.11,-.08);c.lineTo(s*.36+.11,-.08);c.stroke();}
      else {ell(c,s*.36,-.10,.17,.19,'#fff4b7',s*.16);ell(c,s*.36,-.10,.052,.14,'#3b3146',0,false);circ(c,s*.36-.035,-.17,.034,'#fff');}
      circ(c,s*.15,.29,.034,'#765763');
      if(l>=5) poly(c,[[s*.23,.52],[s*.18,.65],[s*.12,.54]],'#fffdf4');
    }
    c.beginPath();c.moveTo(-.29,.48);c.quadraticCurveTo(0,.62,.29,.47);c.stroke();
    c.save();c.translate(0,-.49);
    switch(l){
      case 0: case 5:
        for(const s of [-1,1]) ell(c,s*.11,0,.09,.17,accent,s*.8,false);
        if(l===5) ell(c,0,-.12,.08,.20,'#c6e98a',0,false);break;
      case 1: case 4: poly(c,[[0,-.23],[.15,.02],[0,.19],[-.15,.02]],l===4?'#f2fdff':accent);break;
      case 2: case 7: poly(c,[[-.17,.08],[-.11,-.11],[-.03,-.02],[.07,-.24],[.18,.06],[0,.18]],accent);break;
      case 3: for(const s of [-1,0,1]) circ(c,s*.15,Math.abs(s)*.08,.067,accent);break;
      case 6: poly(c,[[.04,-.22],[-.17,.04],[-.01,.04],[-.08,.23],[.19,-.08],[.04,-.08]],accent);break;
      case 8: circ(c,0,0,.18,accent);circ(c,.08,-.06,.15,skin);break;
      case 9: star(c,0,0,.20,'#fff6c2');break;
      case 10: poly(c,[[-.28,-.09],[-.12,0],[0,-.22],[.12,0],[.28,-.09],[.20,.15],[-.20,.15]],'#ffca48');circ(c,0,.06,.054,'#eb697d');break;
    }
    c.restore();
    if(l>=9) for(let i=0;i<3;i++){const a=t*.65+i*2.094;star(c,.98*Math.cos(a),.94*Math.sin(a),.075,'#fff6bb',4);}
    c.restore();
  }
  return {name:l=>stages[l][0],draw};
})();
