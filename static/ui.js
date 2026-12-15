const $=id=>document.getElementById(id),hud=$('hud'),mask=$('mask');
const ICON=Object.fromEntries('豬🐷 貓咪🐱 狗🐶 長頸鹿🦒 貓熊🐼 馬🐴 企鵝🐧 雞🐔 老鼠🐭 鹿🦌 熊🐻 牛🐮 兔子🐰 鬼牌👻'.split(' ').map(x=>{const a=[...x],e=a.pop();return[a.join(''),e]}));
const FUNCS='交換牌 查看牌 透視牌 身分調查牌 隨機牌 反轉牌'.split(' ');
let S=null,busy=false,lastDir=1;
const DESC={交換牌:'交換全部手牌',查看牌:'挑一張來看',透視牌:'看全部手牌',身分調查牌:'查有沒有鬼',隨機牌:'任選一種效果',反轉牌:'反轉抽牌順序'};
const el=(tag,text,click,cls)=>{const e=document.createElement(tag);e.textContent=text;if(click)e.onclick=click;if(cls)e.className=cls;return e};
const row=(...k)=>{const r=el('div','',null,'row');r.append(...k);return r};
function face(name,click){const b=el('button',name,click,'card'+(DESC[name]?' func':name=='鬼牌'?' ghost':''));b.prepend(el('b',ICON[name]||'✨'));if(DESC[name])b.append(el('small',DESC[name]));return b}
function overlay(...k){mask.className='swap';mask.hidden=false;mask.replaceChildren(...k)}
const AV='🥷 👸 🐻 🏴‍☠️ 🧙 🤓 🐰 🧑‍⚕️ 🤖 🧝 🧑‍🚀 🐱 👧 💂 🧑‍🍳'.split(' ');
function order(){const o=$('order');o.className=S&&S.dir<0?'rev':'';o.replaceChildren();if(!S){o.textContent='🦁 混進動物園的鬼 v5 🐘';return}
 const n=S.players.length,k=[];for(let j=0;j<n;j++){const i=(S.turn+S.dir*j+n*n)%n;if(!S.out.includes(i))k.push(i)}
 o.append(el('span',S.dir<0?'⟲ 反向 ':'⟳ 順向 ','','dirtag'));k.forEach((i,j)=>{o.append(el('span',AV[S.players[i].avatar]+S.players[i].name,'','chip'+(j==0?' now':'')));if(j<k.length-1)o.append(el('span','➜','','arr'))})}
async function api(url,body){if(busy)return;busy=true;hud.inert=mask.inert=true;
 try{const r=await fetch(url,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json();
  if(d.error)alert(d.error);
  if(d.state!==undefined){S=d.state;if(S){mask.hidden=true;hud.replaceChildren();drawBoard(S);if(!d.error&&body)await play(S)}render()}}
 catch(e){alert('連線失敗，請確認伺服器仍在執行')}finally{busy=false;hud.inert=mask.inert=false}}
const act=a=>api('/api/action',{...a,version:S.version});
function setup(){hud.replaceChildren();order();mask.hidden=false;mask.className='splash';
 const list=el('div','',null,'plist'),count=el('select','');for(let i=2;i<=8;i++)count.add(new Option(i+' 人',i));
 const preview=()=>drawBoard({phase:'setup',turn:-1,target:null,loser:null,out:[],dir:1,players:[...list.children].map(r=>({name:r.children[0].value,avatar:+r.children[1].value,count:0}))});
 count.onchange=()=>{list.replaceChildren();for(let i=0;i<count.value;i++){const r=el('div',''),n=el('input',''),a=el('select','');n.value='玩家'+(i+1);n.maxLength=8;NAMES.forEach((x,k)=>a.add(new Option(AV[k]+' '+x,k)));a.value=i;r.append(n,a);list.append(r);a.onchange=n.oninput=preview}preview()};
 count.onchange();const p=el('div','',null,'panel');
 p.append(el('div','🦁🐘🐧🦒','','zoo'),el('h1','混進動物園的鬼'),el('p','成對的動物牌丟掉，別當最後抓著鬼牌的人！'),el('label','玩家人數 '),count,list,
  el('button','🎪 開始遊戲',()=>api('/api/new',{players:[...list.children].map(r=>({name:r.children[0].value,avatar:+r.children[1].value}))}),'go'),
  el('small','每回合：先用功能牌（可不用）→ 從箭頭方向的下一位抽一張 → 出完牌就安全'));mask.replaceChildren(p)}
function pick(title,items,done,back){overlay(el('div',title),row(...items.map(([n,v])=>el('button',n,()=>{mask.hidden=true;done(v)},back?'card back':''))),el('button','取消',()=>mask.hidden=true))}
async function useCard(card){const a={type:'function',card};
 const run=async effect=>{await act(a);if(!S||S.phase=='over')return;
  if(effect=='反轉牌')overlay(el('div','⟲','','huge'),el('div','抽牌順序反轉了！'+$('order').textContent),el('button','知道了',render));
  else if(S.secret)overlay(el('div',S.secret),row(...S.peek.map(n=>face(n))),el('button','看完了，蓋起來',render))};
 const go=effect=>{if(effect=='反轉牌')return run(effect);
  pick('選擇對象',S.players.map((p,i)=>[p.name,i]).filter(([,i])=>i!=S.turn&&!S.out.includes(i)),t=>{a.target=t;
   if(effect!='查看牌')return run(effect);
   pick('親手挑一張牌來看',[...Array(S.players[t].count)].map((_,i)=>['？'+(i+1),i]),i=>{a.index=i;run(effect)},true)})};
 if(card!='隨機牌')return go(card);
 pick('隨機牌：選擇效果',FUNCS.filter(f=>f!='隨機牌').map(f=>[f,f]),e=>{a.effect=e;go(e)})}
function render(){if(!S)return setup();mask.hidden=true;hud.replaceChildren();order();const me=S.players[S.turn];
 if(S.phase=='over'){const name=S.players[S.loser].name;
  hud.append(el('h2',`👻 輸家：${name}`),el('p','安全離場順序：'+S.out.map(i=>S.players[i].name).join(' ➜ ')),el('button','再玩一局',setup));
  overlay(el('div','👻','','huge'),el('div',`${name} 拿著鬼牌，輸了！`),el('button','看最後盤面',()=>mask.hidden=true),el('button','再玩一局',()=>{mask.hidden=true;setup()}));mask.className='lose'}
 else if(S.phase=='handoff')overlay(el('div',AV[me.avatar],'','portrait'),el('div',`換 ${me.name} 上場！`,'','swaptxt'),el('div','請把裝置交給他，其他人別偷看','','sub'),el('button',`我是 ${me.name}，看手牌`,()=>{mask.classList.add('open');setTimeout(()=>act({type:'ready'}),450)},'go'),el('small',S.log.slice(-3).join('｜')),el('button','重新開局',()=>{mask.hidden=true;setup()}));
 else{const turn=S.phase=='turn';
  hud.append(el('h2',AV[me.avatar]+` ${me.name} 的回合`+(turn?`：抽 ${S.players[S.target].name} 一張牌`:'')));
  if(S.secret)hud.append(el('h3',S.secret));
  if(turn)hud.append(row(...[...Array(S.players[S.target].count)].map((_,i)=>el('button','？'+(i+1),()=>act({type:'draw',index:i}),'card back'))));
  else hud.append(el('button','結束回合 ➜',()=>act({type:'end'})));
  hud.append(el('h3','你的手牌'+(turn&&!S.funcUsed?'（點紫色功能牌可使用）':'')),row(...S.hand.map(c=>face(c.name,c.kind=='function'&&turn&&!S.funcUsed?()=>useCard(c.name):null))))}}
$('top').onclick=()=>topView=!topView;$('skip').onclick=skip;$('reset').onclick=()=>{if(!busy)setup()};
$('auto').onclick=e=>{autoCam=!autoCam;e.target.textContent='自動運鏡：'+(autoCam?'開':'關')};
$('low').onclick=e=>{const v=e.target.textContent.endsWith('關');setLow(v);e.target.textContent='低效能：'+(v?'開':'關')};
api('/api/state');
