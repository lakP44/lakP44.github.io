// 책상의 움직임: 로켓 발사, 책장 넘기기, 시계 한 바퀴.
// 가만히 두면 하나씩 차례로 움직이고, 커서를 올리면 그 물건이 바로 움직인다.
// 기기에서 움직임 줄이기(Windows의 애니메이션 효과 끄기 등)를 쓰면 커서를 올릴 때만 움직인다.
// 미리보기: ?move=hover 커서를 올릴 때만, ?move=auto 기기 설정과 상관없이 자동으로.
const deskMotion=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),want=new URLSearchParams(location.search).get('move');
calm.addEventListener('change',()=>dispatchEvent(new Event('resize')));
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t),soft=t=>t<.5?4*t**3:1-(2-2*t)**3/2,out=t=>1-(1-t)**3,wait=ms=>new Promise(r=>setTimeout(r,ms)),f=v=>v.toFixed(2);
let run=0,over=null,busy={},acts={},base=0,spin=0,hand=null,slices=[],slots=[],spread=0;

// 동작 하나를 끝까지 재생한다. 이미 움직이는 중이면 그 동작이 끝나기를 기다린다.
function play(name){
 if(busy[name])return busy[name];
 const me=run,[sec,frame]=acts[name]();
 return busy[name]=new Promise(done=>{let t0=null;const step=now=>{
  if(me!==run)return done();
  if(t0===null)t0=now;
  const s=Math.min(sec,(now-t0)/1000);frame(s);
  if(s<sec)requestAnimationFrame(step);else{delete busy[name];done();}
 };requestAnimationFrame(step);});
}

// ── 로켓: 자리에서 웅크렸다가 → 행성으로 날아가며 작아지고 → 다음 로켓이 아래에서 올라온다
function rocket(svg,g){
 const ship=svg.querySelector('.rocket'),thrust=svg.querySelector('.thrust'),smoke=svg.querySelector('.trail'),planet=svg.querySelector('.planet');
 const A=42*Math.PI/180,dx=Math.sin(A),dy=-Math.cos(A),low=(g.wh-g.ry)*.55,far=Math.hypot(g.sx-g.rx,g.sy-g.ry),room=clamp(g.room/110);
 const c0=[g.rx-dx*low,g.ry-dy*low],from=[c0[0]-g.ww*.03,g.wh+80],c1=[g.rx+dx*far*(.12+.24*room),g.ry+dy*far*(.12+.24*room)],c2=[g.sx-far*.42,g.sy+far*(.16-.26*room)];
 const where=t=>{if(t<=1){const u=1-t;return [0,1].map(i=>u*u*from[i]+2*u*t*c0[i]+t*t*[g.rx,g.ry][i]);}const v=t-1,u=1-v;return [0,1].map(i=>u**3*[g.rx,g.ry][i]+3*u*u*v*c1[i]+3*u*v*v*c2[i]+v**3*[g.sx,g.sy][i]);};
 const heading=t=>{const [a,b]=[where(Math.max(0,t-.01)),where(Math.min(2,t+.01))];return Math.atan2(b[0]-a[0],a[1]-b[1]);},size=t=>t<=1?1:.05+.95*(2-t)**.75;
 const put=(t,back=0,shake=0,fire=1)=>{const [x,y]=where(t),a=heading(t);ship.setAttribute('transform',`translate(${f(x-Math.sin(a)*back+shake)} ${f(y+Math.cos(a)*back)}) rotate(${f(a*180/Math.PI)}) scale(${f(1.12*size(t))})`);ship.setAttribute('opacity',t<1.94?1:f((2-t)/.06));thrust.setAttribute('transform',`translate(0 28) scale(1 ${f(fire)}) translate(0 -28)`);};
 const trail=(t0,t1)=>{if(t1-t0<.004)return smoke.setAttribute('d','');const L=[],R=[],n=44;for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,[x,y]=where(t),a=heading(t),w=5*size(t)*(t0>0?Math.min(1,i/n*3):1),nx=Math.cos(a)*w,ny=Math.sin(a)*w;L.push(f(x-nx)+' '+f(y-ny));R.unshift(f(x+nx)+' '+f(y+ny));}smoke.setAttribute('d','M'+L.concat(R).join('L')+'Z');};
 const rest=()=>{put(1);trail(0,1);planet.setAttribute('transform','scale(1)');};
 rest();
 acts.orbital=()=>[7,s=>{
  if(s<.7){const u=s/.7;put(1,11*Math.sin(u*Math.PI/2),Math.sin(s*75)*1.6*u,1+u*.9);trail(0,1);}
  else if(s<3.7){const u=(s-.7)/3,k=ease(u);put(1+k,11*(1-clamp(u*5)),0,1.9-.6*u);trail(2*ease(clamp((s-1)/3)),1+k);}
  else if(s<4.6){const u=clamp((s-3.7)/.7);ship.setAttribute('opacity',0);trail(2*ease(clamp((s-1)/3)),2);planet.setAttribute('transform',`scale(${f(1+.06*Math.sin(u*Math.PI))})`);}
  else{const u=clamp((s-4.6)/2.4),k=out(u);planet.setAttribute('transform','scale(1)');put(k,0,0,1.7-.7*u);trail(0,k);}
  if(s>=7)rest();
 }];
}

// ── 책: 펼친 면 세 벌을 한 장씩 넘긴다
const LEFT='M0-4C-34-26-92-28-126-15V-138c34-12 92-10 126 11z',RIGHT='M0-4C34-26 92-28 126-15V-138C92-150 34-148 0-127z';
const text=(d,color='#c9b7a2',w=5)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`,mark=(d,color)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="16"/>`;
const star=(x,y)=>`<path fill="#f0a93c" d="M${Array.from({length:10},(_,i)=>{const r=i%2?3.7:8.6,a=i*Math.PI/5;return f(x+Math.sin(a)*r)+' '+f(y-Math.cos(a)*r);}).join('L')}Z"/>`;
const PAGES=[
 [text('M-104-108q42-6 82 7M-104-87q42-6 82 7M-104-66q42-6 82 7M-104-45q26-4 48-1'), mark('M22-95q42-13 84-7','#ffd94f')+text('M24-63q40-13 80-7M24-42q26-9 50-7')],
 ['<path d="M-106-116q43-6 85 7v50q-42-13-85-7z" fill="#8cc3d6"/><path d="M-106-66v-14q14-18 30-3 18-24 55 11v13q-42-13-85-7z" fill="#3f8f7c"/><circle cx="-43" cy="-98" r="7" fill="#ffd94f"/>'+text('M-104-47q42-6 82 7M-104-28q20-3 40-1'), [0,1,2,3,4].map(i=>star(32+i*17,-96-[0,3.5,6,7,7][i])).join('')+text('M24-68q40-13 80-7M24-48q40-13 80-7M24-28q22-8 42-7')],
 [mark('M-106-84q42-6 84 7','#f6b3a0')+text('M-104-108q42-6 82 7M-104-60q42-6 82 7M-104-39q26-4 48-1'), text('M24-106q40-13 80-7M24-86q26-9 50-7')+'<path d="M24-64q40-13 80-7v40q-40-6-80 7z" fill="#e8b04a"/><path d="M64-37c-22-15-14-27-6-26q5 1 6 6 1-5 6-6c8-1 16 11-6 26z" fill="#fffaf0"/>'],
];
const leaf=(side,i)=>`<path d="${side?RIGHT:LEFT}" fill="${side?'#f5ebd9':'#fffaf0'}"/>`+PAGES[i%3][side];
function book(svg){
 const L=svg.querySelector('.page-l'),R=svg.querySelector('.page-r'),turn=svg.querySelector('.turn');
 L.innerHTML=leaf(0,spread);R.innerHTML=leaf(1,spread);turn.innerHTML='';
 acts.review=()=>{
  const next=(spread+1)%3;R.innerHTML=leaf(1,next);
  turn.innerHTML=[leaf(1,spread),leaf(0,next)].map((x,i)=>`<g>${x}<path class="shade" d="${i?LEFT:RIGHT}"/></g>`).join('');
  const [front,back]=turn.children;
  return [1.5,s=>{
   const a=soft(s/1.5)*Math.PI,c=Math.cos(a),up=Math.sin(a)*.34;
   front.setAttribute('transform',`matrix(${f(Math.max(c,.01))} ${f(-up)} 0 1 0 0)`);back.setAttribute('transform',`matrix(${f(Math.max(-c,.01))} ${f(up)} 0 1 0 0)`);
   front.setAttribute('visibility',c>=0?'visible':'hidden');back.setAttribute('visibility',c<0?'visible':'hidden');
   for(const e of turn.querySelectorAll('.shade'))e.setAttribute('opacity',f(Math.sin(a)*.16));
   if(s>=1.5){spread=next;L.innerHTML=leaf(0,next);turn.innerHTML='';}
  }];
 };
}

// ── 시계: 바늘이 하루를 한 바퀴 돌고 지금 시각으로 돌아온다. 바늘이 가리키는 시간대가 살짝 커진다
function point(){const a=(base+spin)%360,h=a/15;hand?.setAttribute('transform',`rotate(${f(a)})`);slices.forEach((e,i)=>e.classList.toggle('on',h>=slots[i][0]&&h<slots[i][1]));}
function clock(svg){
 hand=svg.querySelector('.hand');slices=[...svg.querySelectorAll('.slot')];spin=0;point();
 acts.planner=()=>[5,s=>{spin=s>=5?0:360*soft(s/5);point();}];
}

return {
 hour(h){base=h/24*360;point();},
 start(svg,g){
  const me=++run,still=calm.matches&&want!=='auto';busy={};document.documentElement.classList.toggle('still',still);slots=g.slots;rocket(svg,g);book(svg);clock(svg);
  for(const a of svg.querySelectorAll('a')){
   const name=a.dataset.site,go=async()=>{if(over===name)return;over=name;while(me===run&&over===name){await play(name);await wait(600);}},stop=()=>{if(over===name)over=null;};
   a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')go();});a.addEventListener('pointerleave',stop);
   a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))go();});a.addEventListener('blur',stop);
  }
  if(!still&&want!=='hover')(async()=>{
   const quiet=()=>me===run&&!over&&!document.hidden;
   await wait(1800);
   while(me===run){
    if(quiet())await play('orbital');await wait(1800);
    if(quiet()){await play('review');await wait(700);}
    if(quiet())await play('review');await wait(1800);
    if(quiet())await play('planner');await wait(5000);
   }
  })();
 },
};
})();
