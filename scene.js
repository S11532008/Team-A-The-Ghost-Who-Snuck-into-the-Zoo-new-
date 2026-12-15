const T=THREE,box=document.getElementById('scene'),scene=new T.Scene();
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
scene.background=cv(2,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#5ab8f5'],[.55,'#bfe8ff'],[1,'#fff4cf']].forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)});
const cam=new T.PerspectiveCamera(40,1,.1,100),rd=new T.WebGLRenderer({antialias:true});rd.shadowMap.enabled=true;box.append(rd.domElement);
scene.add(new T.HemisphereLight('#f0f6ff','#9fd070',.85));const sun=new T.DirectionalLight('#fff0cf',.85);sun.position.set(-5,9,6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.mapSize.set(1024,1024);scene.add(sun);
function mesh(g,c,x=0,y=0,z=0,p=scene){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Sph=r=>new T.SphereGeometry(r,24,16),C=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n);
const grass=cv(512,512,(x,w,h)=>{x.fillStyle='#8fd068';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=i%2?'#a6e07c':'#7cc058';x.beginPath();x.arc(Math.random()*w,Math.random()*h,2+Math.random()*7,0,7);x.fill()}
 x.strokeStyle='#f1d9a5';x.lineWidth=70;x.beginPath();x.arc(w/2,h/2,w*.3,0,7);x.stroke();x.strokeStyle='#e5c88c';x.lineWidth=6;x.setLineDash([14,14]);x.beginPath();x.arc(w/2,h/2,w*.3,0,7);x.stroke()});
const ground=new T.Mesh(new T.CircleGeometry(9,64),new T.MeshStandardMaterial({map:grass}));ground.rotation.x=-1.5708;ground.receiveShadow=true;scene.add(ground);
const deco=new T.Group();scene.add(deco),D=(...a)=>mesh(...a,deco);
function tree(x,z,s=1){D(C(.12*s,.18*s,1*s),'#9c7a5a',x,.5*s,z);[['#58b368',1.1],['#6cc77a',.8],['#82d98e',.5]].forEach(([c,r],i)=>D(Sph(r*s),c,x,(1+i*.5)*s,z))}
function lamp(x,z){D(C(.05,.07,2.2),'#22356b',x,1.1,z);const b=D(Sph(.22),'#ffb347',x,2.3,z);b.material.emissive=new T.Color('#ff9d2b')}
for(let i=0;i<36;i++){const a=i/36*6.283,x=Math.cos(a)*7.3,z=Math.sin(a)*7.3;if(z>6.2&&Math.abs(x)<1.6)continue;D(B(.14,1.1,.14),'#22356b',x,.55,z);
 D(B(.9,.08,.08),'#2f4a9a',Math.cos(a+.087)*7.3,.8,Math.sin(a+.087)*7.3).rotation.y=-a-1.5708+.0;if(i%6==3)lamp(x*1.04,z*1.04)}
[[-8,-4,1.4],[-6,-7,1.2],[-2,-9,1.5],[3,-9,1.3],[7,-6,1.4],[9,-2,1.2],[-9,2,1.3],[9,3,1.4],[-7,6,1.1],[7,7,1.2],[0,-11,1.8]].forEach(([x,z,s])=>tree(x,z,s));
[[-4,-12,2],[5,-13,2.6],[11,-8,1.8]].forEach(([x,z,s])=>{[0,1.1,2.1].forEach((o,i)=>D(Sph(s*(1-i*.15)),'#fff',x+o*s,s*3+i*.1,z))});
const flags=['#ef5350','#ffca28','#42a5f5','#66bb6a','#ab47bc','#ff7043'];for(let i=0;i<22;i++){const a=3.14+i/21*3.14,x=Math.cos(a)*8,z=Math.sin(a)*8-1;D(C(0,.22,.4,3),flags[i%6],x,3.6-Math.sin(i/21*3.14)*.7,z).rotation.set(3.14,0,0)}
const wood=(t,x,y,z,w=3.2)=>{const s=cv(256,64,(c,W,H)=>{c.fillStyle='#d99a5b';c.fillRect(0,0,W,H);c.strokeStyle='#8a5a2b';c.lineWidth=4;c.strokeRect(2,2,W-4,H-4);c.fillStyle='#4a2a10';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText(t,W/2,44)});
 const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:s}));m.position.set(x,y,z);deco.add(m)};
wood('🦁 歡迎來到動物園 🐘',0,3.2,-9);
const giraffe=new T.Group();[[-.3,-.2],[.3,-.2],[-.3,.2],[.3,.2]].forEach(([x,z])=>mesh(C(.07,.07,1),'#f2c14e',x,.5,z,giraffe));mesh(B(.9,.5,.5),'#f2c14e',0,1.1,0,giraffe);mesh(C(.12,.15,1.2),'#f2c14e',.45,1.8,0,giraffe);mesh(B(.4,.25,.25),'#f2c14e',.6,2.4,0,giraffe);[0,.1].forEach(d=>mesh(Sph(.07),'#8a5a2b',.5+d,2.6,.08,giraffe));giraffe.position.set(-5.5,0,-8);giraffe.rotation.y=.5;deco.add(giraffe);
const ele=new T.Group();mesh(Sph(.9),'#9aa7b8',0,1,0,ele);mesh(Sph(.55),'#9aa7b8',.9,1.3,0,ele);mesh(C(.12,.08,.9),'#9aa7b8',1.3,.9,0,ele);[-.7,.7].forEach(z=>mesh(Sph(.4),'#b6c0cf',.8,1.4,z,ele));ele.position.set(5.5,0,-8);ele.rotation.y=-.6;deco.add(ele);
const lion=new T.Group();mesh(Sph(.6),'#e0902f',0,.7,0,lion);mesh(new T.TorusGeometry(.5,.2,10,20),'#a8601c',.5,.9,0,lion).rotation.y=1.57;mesh(Sph(.35),'#f2b35a',.55,.9,0,lion);lion.position.set(8.4,0,-1);lion.rotation.y=-1.2;deco.add(lion);
const ghost=new T.Group();deco.add(ghost);[mesh(Sph(.5),'#fff',0,.45,0,ghost),mesh(C(.5,.6,.8),'#fff',0,0,0,ghost)].forEach(m=>{m.material.transparent=true;m.material.opacity=.45});[-.17,.17].forEach(x=>mesh(Sph(.07),'#333',x,.5,.46,ghost));
const NAMES='忍者 公主 小熊 海盜 魔法師 眼鏡弟 兔兔 護士 機器人 精靈 太空人 貓咪帽 雙馬尾 騎士 廚師'.split(' ');
const CLOTH='#37474f #f4a6c4 #a1887f #fff #5c6bc0 #1e88e5 #5ec8f2 #fff #78909c #2e7d32 #ff9800 #ffb74d #ce93d8 #607d8b #fafafa'.split(' ');
const HAIR='#263238 #ffd54f #a1887f #d32f2f #eee #37474f #fff #6d4c41 #b0bec5 #66bb6a #eee #8d6e63 #f08cb0 #b0bec5 #3e2723'.split(' ');
function person(a){const g=new T.Group(),h=HAIR[a],sk='#ffd9bf',cl=CLOTH[a];
 const m=(geo,c,x,y,z,o=1)=>{const k=mesh(geo,c,x,y,z,g);if(o){const l=new T.Mesh(geo,new T.MeshBasicMaterial({color:'#2b2140',side:T.BackSide}));l.scale.setScalar(1.08);k.add(l)}return k};
 [-.1,.1].forEach(x=>{m(C(.06,.07,.25),'#455a8a',x,.15,0);m(B(.13,.07,.2),'#3b2a2a',x,.04,.04)});
 m(C(.2,.25,.42),cl,0,.45,0);if(a==3)[.38,.5].forEach(y=>m(C(.205,.205,.07),'#d32f2f',0,y,0,0));
 g.userData.arms=[-1,1].map(d=>{const p=new T.Group();p.position.set(d*.24,.58,0);g.add(p);mesh(C(.05,.05,.28),cl,0,-.14,0,p);mesh(Sph(.07),sk,0,-.3,0,p);p.rotation.z=d*.3;return p});
 const H=1.0;if(a==8)m(B(.78,.62,.62),'#aebdc4',0,H,0);else m(Sph(.4),sk,0,H,0);
 if(a==8){m(B(.6,.36,.05),'#223',0,H,.32,0);[-.13,.13].forEach(x=>m(Sph(.07),'#4dd0e1',x,H+.02,.36,0));m(C(.02,.02,.25),'#78909c',0,H+.42,0);m(Sph(.07),'#e53935',0,H+.56,0)}
 else{[-.14,.14].forEach(x=>{m(Sph(.085),'#fff',x,H+.04,.34,0);m(Sph(.055),'#2a1a1a',x,H+.04,.4,0);m(Sph(.02),'#fff',x+.02,H+.07,.44,0);m(Sph(.06),'#ff9e9e',x*1.9,H-.1,.31,0).scale.z=.4});
  const mo=m(new T.TorusGeometry(.06,.014,6,12,3.14),'#b5524a',0,H-.1,.38,0);mo.rotation.z=3.14;
  const cap=m(new T.SphereGeometry(.42,24,12,0,6.3,0,1.3),h,0,H+.02,-.04,0);cap.rotation.x=-.2}
 const ears=(c,x,y,f)=>[-1,1].forEach(d=>f(d*x,y,c));
 if(a==0){m(B(.84,.1,.8),'#546e7a',0,H+.18,0);m(B(.62,.22,.1),'#37474f',0,H-.12,.36,0)}
 if(a==1){m(C(.2,.14,.16,6),'#ffc107',0,H+.5,0);m(B(.8,.7,.2),h,0,H-.2,-.3)}
 if(a==2)ears(h,.34,H+.34,(x,y,c)=>m(Sph(.13),c,x,y,0));
 if(a==3){m(B(.15,.12,.03),'#111',.14,H+.05,.42,0);m(Sph(.1),h,.4,H+.3,0)}
 if(a==4){m(C(.55,.55,.05),'#5e35b1',0,H+.3,0);m(C(0,.32,.65),'#7e57c2',0,H+.65,0);m(C(.2,0,.3),'#fff',0,H-.3,.3)}
 if(a==5)[-.14,.14].forEach(x=>m(new T.TorusGeometry(.1,.015,8,20),'#222',x,H+.04,.4,0));
 if(a==6)ears(h,.14,H+.75,(x,y,c)=>m(C(.07,.09,.5),c,x,y,0));
 if(a==7){m(C(.3,.3,.18),'#fff',0,H+.32,0);m(B(.16,.05,.03),'#e53935',0,H+.34,.3,0);m(B(.05,.16,.03),'#e53935',0,H+.34,.3,0)}
 if(a==9){ears(sk,.45,H,(x,y,c)=>m(C(0,.1,.35,4),c,x,y,0).rotation.z=-Math.sign(x)*1.57);m(Sph(.08),'#a5d6a7',.2,H+.45,0)}
 if(a==10){const v=new T.Mesh(Sph(.56),new T.MeshStandardMaterial({color:'#dfe6ee',transparent:true,opacity:.4}));v.position.y=H;g.add(v)}
 if(a==11)ears(h,.27,H+.4,(x,y,c)=>m(C(0,.14,.28,4),c,x,y,0));
 if(a==12){ears(h,.45,H-.2,(x,y,c)=>m(Sph(.15),c,x,y,0));m(Sph(.08),'#ffd54f',.3,H+.4,0)}
 if(a==13){m(Sph(.1),'#e53935',0,H+.5,0)}
 if(a==14)[-.18,0,.18].forEach((x,i)=>m(Sph(.18),'#fff',x,H+.52+(i==1)*.08,0));
 g.userData.base=0;return g}
function label(text,bg='#fff'){const c=document.createElement('canvas');c.width=384;c.height=80;const x=c.getContext('2d');x.fillStyle=bg;x.strokeStyle='#1d2f5e';x.lineWidth=6;x.beginPath();x.roundRect?x.roundRect(4,4,376,72,30):x.rect(4,4,376,72);x.fill();x.stroke();x.fillStyle='#1d2f5e';x.font='bold 36px sans-serif';x.textAlign='center';x.fillText(text,192,53);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(2,.42,1);return s}
const rig=new T.Group();scene.add(rig);
mesh(C(1.7,1.8,.35,40),'#b9773a',0,.17,0,rig);mesh(C(1.55,1.55,.1,40),'#fff3d6',0,.38,0,rig);mesh(new T.TorusGeometry(1.55,.07,8,40),'#e53935',0,.42,0,rig).rotation.x=1.5708;
let board=new T.Group(),tweens=[],topView=false,autoCam=true,focus=null,intro=false,rigT=0;rig.add(board);cam.position.set(0,16,18);
const seat=(i,n,r=3.4)=>{const a=1.5708+i*6.283/n;return new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r)};
function drawBoard(s){rig.remove(board);board=new T.Group();rig.add(board);const n=s.players.length,mine=s.phase=='turn'||s.phase=='done';board.userData.p=[];
 if(s.turn>=0){let t=s.turn*6.283/n;t+=Math.round((rig.rotation.y-t)/6.283)*6.283;rigT=t}
 s.players.forEach((p,i)=>{const v=seat(i,n),g=person(p.avatar);g.position.copy(v);g.lookAt(0,0,0);g.rotation.y+=0;board.add(g);board.userData.p.push([g,i==s.turn]);
  const on=i==s.turn&&s.phase!='over',next=i==s.target;
  mesh(C(.65,.65,.08),s.loser==i?'#e53935':on?'#ffd600':next?'#ff7a1a':'#e8d3a8',v.x,.04,v.z,board);
  if(on){const c=new T.Mesh(C(.15,.95,3.2,24,1,true),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.22,depthWrite:false}));c.position.set(v.x,1.7,v.z);board.add(c)}
  const l=label((s.loser==i?'👻輸家 ':on?'輪到 ':next?'抽他 ':'')+p.name+(s.phase=='setup'?'':s.out.includes(i)?' 安全':' '+p.count+'張'),s.loser==i?'#ff8a80':on?'#ffe066':next?'#ffb36b':'#fff');
  l.scale.set(2.4,.5,1);l.position.set(v.x,2.1,v.z);board.add(l);
  const f=seat(i,n,2.35),m=Math.min(p.count,12);for(let k=0;k<m;k++){const c=mesh(B(.3,.03,.44),k%2?'#ff9d45':'#ffb870',f.x+(k-m/2)*.1,.5+k*.012,f.z,board);c.rotation.y=-.3+k*.05}});
 if(mine){const g=person(s.players[s.turn].avatar);g.scale.setScalar(1.7);g.position.y=.45;g.rotation.y=0;board.add(g);board.userData.actor=g}
 for(let k=0;k<6;k++){const a=k*1.047+.5,c=mesh(C(0,.38,.8,3),s.dir>0?'#1565c0':'#e53935',Math.cos(a)*2.1,.5,Math.sin(a)*2.1,board);c.rotation.set(1.5708,-a+(s.dir<0?3.1416:0),0,'YXZ')}}
const wait=(ms,fn)=>new Promise(res=>tweens.push({t0:performance.now(),ms,fn,res}));
function skip(){tweens.splice(0).forEach(t=>{t.fn(1);t.res()})}
async function play(s){const n=s.players.length;for(const e of s.events){let cards,from,to;
 if(e.type=='draw'){from=[seat(e.from,n,2.35)];to=[seat(e.to,n,2.35)];cards=[mesh(B(.6,.05,.85),'#ff9d45',0,0,0,rig)]}
 else if(e.type=='pair'){from=[seat(e.by,n,2.35),seat(e.by,n,2.35)];to=[new T.Vector3(-.3,.6,0),new T.Vector3(.3,.6,0)];cards=[0,1].map(()=>{const c=mesh(B(.6,.05,.85),'#fff',0,0,0,rig),l=label(e.animal);l.position.y=.4;c.add(l);return c})}
 else{from=[new T.Vector3()];to=[new T.Vector3(0,1.2,0)];const c=mesh(B(1,.08,1.4),'#b39ddb',0,0,0,rig),l=label('👻 鬼牌：'+s.players[e.loser].name,'#ff8a80');l.position.y=.8;c.add(l);cards=[c]}
 await wait(900,t=>{const k=t*t*(3-2*t);cards.forEach((c,i)=>{c.position.lerpVectors(from[i],to[i],k);c.position.y+=.6+Math.sin(k*3.14)*.8;if(e.type=='end')c.rotation.z=(1-k)*3.14})});
 cards.forEach(c=>rig.remove(c))}}
const far0=()=>Math.max(1,1.4/cam.aspect);
const deg=new T.Vector3();
const lowSet=v=>{deco.visible=!v;sun.castShadow=!v};const setLow=lowSet;
function frame(now){requestAnimationFrame(frame);const w=box.clientWidth,h=box.clientHeight;
 if(rd.domElement.width!=w||rd.domElement.height!=h){rd.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 const far=far0();rig.rotation.y+=(rigT-rig.rotation.y)*.07;
 cam.position.lerp(new T.Vector3(0,(topView?14:6.5)*far,(topView?.1:9)*far),now<3000&&!intro?.02:.07);cam.lookAt(0,topView?0:.8,0);
 ghost.position.set(-4.8+Math.sin(now/2000)*.5,1.2+Math.sin(now/500)*.2,-5);
 (board.userData.p||[]).forEach(([g,on],i)=>{g.position.y=on?Math.abs(Math.sin(now/260))*.12:Math.sin(now/500+i)*.02;g.userData.arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.3+Math.sin(now/300+i)*.12))});
 const u=board.userData.actor;if(u){u.position.y=.45+Math.sin(now/350)*.06;u.userData.arms[1].rotation.z=2.3+Math.sin(now/200)*.3}
 tweens=tweens.filter(t=>{const k=Math.min(1,(now-t.t0)/t.ms);t.fn(Math.max(0,k));if(k<1)return true;t.res()});rd.render(scene,cam)}
requestAnimationFrame(frame);
