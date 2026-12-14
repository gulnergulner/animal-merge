const {createHmac, randomUUID} = require('node:crypto');
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sign = value => createHmac('sha256', process.env.SCORE_SECRET || url).update(value).digest('hex');
let sql, ready;

async function setup() {
  await sql.unsafe('create schema if not exists animal_private');
  await sql.unsafe('create table if not exists animal_private.scores (run uuid primary key, player text not null, mode text not null, nickname text not null, points integer not null, played timestamptz not null default now())');
  await sql.unsafe('create index if not exists score_window on animal_private.scores(mode, played)');
}

// Check the piece inventory and rebuild the score instead of trusting a posted total.
function verify(events,mode,elapsed) {
  const twoD=mode==='2d'||mode==='fruit2d';
  if(!Array.isArray(events)||events.length>30000)return;
  const counts=Array(11).fill(0);
  let score=0,drops=0,combo=0;
  for(const event of events){
    if(!Number.isInteger(event))return;
    if(event<=0){
      drops++;
      if(event===-11&&!twoD&&score>=300)continue;
      if(event < -4)return;
      counts[-event]++;
      continue;
    }
    const level=event%100, multiplier=Math.floor(event/100);
    if(level<1||level>11||counts[level-1]<2)return;
    if(multiplier!==1 && (twoD||multiplier!==[1,2,3,5,5,5][combo]))return;
    combo=multiplier;
    counts[level-1]-=2;
    if(level<11)counts[level]++;
    score+=level*(level+1)/2*combo;
  }
  if(elapsed>=0&&elapsed<=86400000&&drops<=5+elapsed/475)return score;
}

module.exports=async function scores(req,res){
  res.setHeader('Cache-Control','no-store');
  const reply=(status,body={})=>res.status(status).json(body);
  if(req.method!=='POST')return reply(405);
  if(!url)return reply(503);
  const {mode,action,id,range,nickname,ticket,events}=req.body||{};
  if(!['2d','3d','fruit','fruit2d'].includes(mode)||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return reply(400);
  const player=sign('player:'+id);
  const signature=(run,start)=>sign([player,mode,run,start].join('|'));
  if(action==='start'){
    const run=randomUUID(),start=Date.now();
    return reply(200,{run,start,signature:signature(run,start)});
  }
  if(!['day','week','all'].includes(range)||!['read','submit'].includes(action))return reply(400);
  let points;
  if(action==='submit'){
    if(typeof nickname!=='string'||!/^[가-힣a-zA-Z0-9_]{1,12}$/.test(nickname)||
       !Number.isSafeInteger(ticket?.start)||typeof ticket.run!=='string'||ticket.run.length!==36||
       ticket.signature!==signature(ticket.run,ticket.start))return reply(400);
    points=verify(events,mode,Date.now()-ticket.start);
    if(!points)return reply(422);
  }
  try{
    const {default:postgres}=await import('postgres');
    sql??=postgres(url,{prepare:false,max:2,idle_timeout:10,connect_timeout:5,onnotice:()=>{}});
    ready??=setup().catch(err=>{ready=null;throw err});
    await ready;
    if(points)await sql`insert into animal_private.scores(run,player,mode,nickname,points) values (${ticket.run},${player},${mode},${nickname},${points}) on conflict(run) do nothing`;
    const rows=await sql`with best as (
      select distinct on (player) player,nickname,points,played from animal_private.scores
      where mode=${mode} and played >= ${range==="all" ? sql`'-infinity'::timestamptz` : sql`date_trunc(${range},now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'`}
      order by player,points desc,played
    ), ranked as (
      select nickname,points,player=${player} as mine,row_number() over(order by points desc,played,player)::int as rank from best
    ) select * from ranked where rank<=50 or mine order by rank`;
    return reply(200,{rows});
  }catch(err){
    console.error('score database',err.code);
    return reply(503);
  }
};
