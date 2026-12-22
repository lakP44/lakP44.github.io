// 창가 책상 그림. 창밖 우주는 ORBITAL, 펼친 책은 북리뷰, 시계는 Life Planner로 이어진다.
(()=>{
const root=document.documentElement,main=document.getElementById('sites'),TAU=Math.PI*2;
const site=Object.fromEntries([...main.children].map(a=>[a.id,{href:a.getAttribute('href'),name:a.querySelector('strong').textContent,say:a.querySelector('span').textContent}]));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='desk';svg.setAttribute('role','group');svg.setAttribute('aria-label','웹사이트 세 곳');

// 시각(시)에 따른 색. 사이 시각은 두 색을 섞는다.  [시, 하늘 위, 하늘 아래, 벽, 책상, 별]
const KEYS=[[0,'#10163a','#33427c','#2b3848','#5f4133',1],[5,'#10163a','#33427c','#2b3848','#5f4133',1],[6.5,'#7f9ad0','#f3bfa2','#a9a7ad','#805640',.25],[8.5,'#6fb1de','#d3ebf2','#c9d6cf','#9a6642',0],[16.3,'#6fb1de','#d3ebf2','#c9d6cf','#9a6642',0],[18.3,'#62559b','#f4a878','#cfae9c','#8d5b40',.25],[20,'#141b45','#3d4c8a','#2f3d4d','#64443a',1],[24,'#10163a','#33427c','#2b3848','#5f4133',1]];
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');};
// 배경(들)과 명암비가 충분한 글자색. 해 뜰 때와 질 때처럼 어중간한 밝기에서는 검정이나 흰색을 쓴다
const lum=c=>rgb(c).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const ink=(back,dark)=>{const worst=c=>Math.min(...back.map(b=>ratio(b,c)));return worst(dark)>=4.6?dark:worst('#000000')>=worst('#ffffff')?'#000000':'#ffffff';};
const fixed=new URLSearchParams(location.search).get('h');
const hour=()=>{if(fixed!==null&&!isNaN(fixed))return ((+fixed%24)+24)%24;const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;};
let lampByHand=null;
function light(){
 const h=hour(),i=Math.max(0,KEYS.findIndex((k,n)=>n&&h<=k[0])-1),a=KEYS[i],b=KEYS[i+1],t=(h-a[0])/(b[0]-a[0]),c=n=>mix(a[n],b[n],t),wall=c(3),sky=c(1),set=(k,v)=>root.style.setProperty(k,v);
 set('--sky1',sky);set('--sky2',c(2));set('--wall',wall);set('--desk',c(4));set('--star',a[5]+(b[5]-a[5])*t);set('--ink',ink([wall],'#1c2825'));set('--sky-ink',ink([sky],'#0b2338'));
 document.querySelector('meta[name=theme-color]').content=wall;
 const on=lampByHand??(h>=17.3||h<6.8);svg.classList.toggle('lit',on);svg.querySelector('.lamp')?.setAttribute('aria-pressed',on);
 svg.querySelector('.hand').setAttribute('transform',`rotate(${h/24*360})`);
}

const at=(r,h)=>{const a=h/24*TAU-TAU/4;return `${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}`;};
const slots=[[0,7,'#5b6ea8'],[7,9,'#f0b653'],[9,12,'#3f73c9'],[12,13,'#f0b653'],[13,17,'#86ade6'],[17,19,'#e2705f'],[19,22,'#9a82c9'],[22,24,'#7fb8a0']];
const slice=([a,b,c])=>`<path fill="${c}" d="M${at(83,a+.07)}A83 83 0 ${b-a>12?1:0} 1 ${at(83,b-.07)}L${at(41,b-.14)}A41 41 0 ${b-a>12?1:0} 0 ${at(41,a+.14)}Z"/>`;
const saturnRing=up=>`<path d="M-96 0A96 17 0 0 ${up?1:0} 96 0" fill="none" stroke="#fbe6bf" stroke-width="7" stroke-linecap="round" transform="rotate(-16)"/>`;

function draw(){
 const vw=innerWidth,vh=innerHeight,asp=vw/vh,tall=asp<.86;
 const W=tall?Math.max(720,1180*asp):Math.max(1330,860*asp),H=W/asp,k=vw/W; // k: 그림 1칸이 화면에서 몇 px인지
 const say=Math.max(tall?25:17,13.5/k),name=Math.max(tall?33:25,17/k),line=say*1.42,cx=W/2;
 const text=(x,y,s,anchor,split)=>{const L=split?s.say.split('|').map(v=>v.trim()):[s.say.replace('|','')];return `<text class="name" x="${x}" y="${y+name*.8}" font-size="${name}" text-anchor="${anchor}">${esc(s.name)}</text>`+L.map((l,i)=>`<text class="say" x="${x}" y="${y+name*.95+line*(i+.95)}" font-size="${say}" text-anchor="${anchor}">${esc(l)}</text>`).join('');};
 const deskH=26+name+line*(tall?2:1)+Math.max(tall?70:34,18/k),top=H-deskH;
 const ww=tall?Math.min(W-130,640):Math.max(Math.min(W*.5,860),2*(60+say*11.8)),wy=Math.max(tall?120:62,72/k),wh=tall?top-wy-330:top-wy-150,wx=cx-ww/2;
 const bx=tall?cx-ww*.27:cx-390,px=tall?cx+ww*.31:cx+Math.max(405,ww*.5+20),lx=bx-205;
 const hw=ww/2,bar=30+name+line*2+32,stars=[[.09,.44],[.17,.68],[.29,.5],[.38,.12],[.45,.34],[.56,.1],[.63,.6],[.7,.13],[.88,.56],[.94,.12],[.8,.78],[.34,.82]].filter(([x,y])=>y*wh>bar||x*ww>50+say*15).map(([x,y],i)=>`<circle cx="${x*ww}" cy="${y*wh}" r="${[2.6,1.7,2][i%3]}"/>`).join('');
 const rx=ww*(tall?.36:.4),ry=tall?bar+(wh-bar)*.52:Math.max(wh*.56,26+name+line*2+96),sx=ww*.75,sy=tall?bar+(wh-bar)*.3:wh*.36;
 const curtain=(x,dir)=>`<g transform="translate(${x} ${wy-34}) scale(${dir} 1)"><path d="M0 0H74C80 ${wh*.4} 66 ${wh*.7} 56 ${wh+58}H4C-4 ${wh*.6} 2 ${wh*.3} 0 0z" fill="#f6efe2"/><path d="M22 4C24 ${wh*.4} 20 ${wh*.7} 17 ${wh+56}M46 4C50 ${wh*.4} 42 ${wh*.7} 36 ${wh+56}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="7"/></g>`;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=`<defs>
<linearGradient id="sky" x2="0" y2="1"><stop offset="${tall?.3:.2}" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
<clipPath id="pane"><rect width="${ww}" height="${wh}" rx="3"/></clipPath>
<radialGradient id="halo"><stop stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x2="0" y2="1"><stop stop-color="#ffe9b5" stop-opacity=".62"/><stop offset="1" stop-color="#ffe9b5" stop-opacity=".1"/></linearGradient></defs>
<rect width="${W}" height="${H}" style="fill:var(--wall)"/>

<a class="sky" href="${site.orbital.href}"><g transform="translate(${wx} ${wy})">
 <rect x="-17" y="-17" width="${ww+34}" height="${wh+34}" rx="5" fill="#fbf7ee"/>
 <g clip-path="url(#pane)"><rect width="${ww}" height="${wh}" fill="url(#sky)"/><g fill="#fff" style="opacity:var(--star)">${stars}</g>
  <g transform="translate(${sx} ${sy})">${saturnRing(true)}<circle r="55" fill="#f0a35c"/><path d="M-52-18a55 55 0 0 1 86-25q-47 4-86 25z" fill="#f8c585"/>${saturnRing(false)}</g>
  <g class="lift"><g class="float"><path d="M${rx-ww*.15} ${wh+40}Q${rx-ww*.12} ${ry+wh*.22} ${rx-18} ${ry+20}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
   <g transform="translate(${rx} ${ry}) rotate(42) scale(1.12)"><path d="M-9 28h18l-9 29z" fill="#ffd45e"/><path d="M15-2l20 34-22-6zM-15-2l-20 34 22-6z" fill="#d9552b"/><path d="M0-64C23-38 22 2 13 28h-26C-22 2-23-38 0-64z" fill="#fffaf0"/><path d="M0-64c9 10 14 19 17 30h-34c3-11 8-20 17-30z" fill="#ec6a3c"/><circle cy="-10" r="9" fill="#1f8f86"/><circle cx="-2.5" cy="-12.500" r="3" fill="#a5e6dd"/></g></g></g>
  ${text(tall?34:36,tall?30:26,site.orbital,'start',true)}</g>
 <path d="${tall?`M0 ${bar}H${ww}`:`M${hw} 0V${wh}`}" stroke="#fbf7ee" stroke-width="13"/>
 <rect class="ring" x="8" y="8" width="${ww-16}" height="${wh-16}" rx="4"/></g></a>
<rect x="${wx-46}" y="${wy+wh+15}" width="${ww+92}" height="21" rx="4" fill="#fbf7ee"/><rect x="${wx-38}" y="${wy+wh+36}" width="${ww+76}" height="6" fill="#000" opacity=".09"/>
${tall?'':`<g pointer-events="none"><rect x="${wx-96}" y="${wy-40}" width="${ww+192}" height="8" rx="4" fill="#6d4a35"/>${curtain(wx-82,1)+curtain(wx+ww+82,-1)}</g>`}

<rect y="${top}" width="${W}" height="${deskH+2}" style="fill:var(--desk)"/><rect y="${top}" width="${W}" height="13" fill="#fff" opacity=".15"/>

<circle class="glow" cx="${lx+120}" cy="${top-170}" r="${tall?0:430}" fill="url(#halo)"/>
<a href="${site.review.href}"><g transform="translate(${bx} ${top})"><rect x="-165" y="-215" width="330" height="${215+deskH}" fill="transparent"/><ellipse cy="4" rx="150" ry="8" opacity=".2"/>
 <g class="lift"><rect x="-132" y="-35" width="256" height="35" rx="4" fill="#2f6f9f"/><path d="M-104-35v35M92-35v35" stroke="#f3ead8" stroke-width="7"/><rect x="-114" y="-66" width="230" height="31" rx="4" fill="#e8b04a"/><path d="M-90-66v31" stroke="#a9472f" stroke-width="7"/>
  <g transform="translate(0 -70)"><path d="M-134-12C-92-26-36-22 0-1 36-22 92-26 134-12v9C92-16 36-12 0 8-36-12-92-16-134-3z" fill="#9c3f58"/><path d="M0-4C-34-26-92-28-126-15V-138c34-12 92-10 126 11z" fill="#fffaf0"/><path d="M0-4C34-26 92-28 126-15V-138C92-150 34-148 0-127z" fill="#f5ebd9"/><path d="M0-127V-4" stroke="#d9c9b2" stroke-width="3"/>
   <g fill="none" stroke="#c9b7a2" stroke-width="5" stroke-linecap="round"><path d="M-104-108q42-6 82 7M-104-87q42-6 82 7M-104-66q42-6 82 7M-104-45q26-4 48-1M24-63q40-13 80-7M24-42q26-9 50-7"/></g><path d="M22-95q42-13 84-7" fill="none" stroke="#ffd94f" stroke-width="16"/></g></g>
 ${text(0,30,site.review,'middle',tall)}<rect class="ring" x="-172" y="-226" width="344" height="${222+deskH}" rx="10"/></g></a>

${tall?'':`<g transform="translate(${lx} ${top})">
 <g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기"><rect x="-60" y="-300" width="132" height="310" fill="transparent"/>
  <ellipse cy="4" rx="66" ry="7" opacity=".18"/><path d="M-50 2q0-13 13-13h74q13 0 13 13z" fill="#24433c"/><path d="M0-10L-30-150 48-250" fill="none" stroke="#24433c" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-30" cy="-150" r="9" fill="#2f5d52"/>
  <g transform="translate(48 -254) rotate(-34)"><path class="glow" d="M-44 46H44L118 292H-118z" fill="url(#beam)"/><circle cy="44" r="19" fill="#fbf2dc"/><circle class="glow" cy="44" r="19" fill="#ffe08a"/><path d="M-15-16q15-9 30 0L46 46H-46z" fill="#2f5d52"/><path d="M-15-16q15-9 30 0l5 10q-20-9-40 0z" fill="#24433c"/></g>
  <rect class="ring" x="-66" y="-306" width="192" height="320" rx="10"/></g></g>`}

${tall?'':`<g transform="translate(${bx+222} ${top})"><ellipse cy="3" rx="46" ry="6" opacity=".18"/><g class="steam" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M-10-72q-10-14 0-26t0-24"/><path d="M12-72q-10-14 0-26t0-24"/></g><path d="M33-46q27 0 22 18t-26 13" fill="none" stroke="#f7f2e8" stroke-width="8"/><path d="M-33-60h66v47q0 13-13 13h-40q-13 0-13-13z" fill="#f7f2e8"/><path d="M-33-60h14V0h-1q-13 0-13-13z" fill="#000" opacity=".05"/></g>`}

<a href="${site.planner.href}"><g transform="translate(${px} ${top})"><rect x="-150" y="-240" width="300" height="${240+deskH}" fill="transparent"/><ellipse cy="4" rx="92" ry="8" opacity=".2"/>
 <g class="lift"><path d="M-50 0l16-38h68l16 38z" fill="#1b2743"/><g transform="translate(0 -126)"><circle r="107" fill="#24314f"/><circle r="95" fill="#fdfbf5"/>${slots.map(slice).join('')}
  <path d="M0-94V-87M94 0H87M0 94V87M-94 0H-87" stroke="#24314f" stroke-width="4"/><g class="hand"><path d="M-4.500 12L-4-68H-10L0-86 10-68H4L4.500 12z" fill="#24314f"/></g><circle r="9" fill="#24314f"/></g></g>
 ${text(0,30,site.planner,'middle',tall)}<rect class="ring" x="-156" y="-250" width="312" height="${246+deskH}" rx="10"/></g></a>`;
 const lamp=svg.querySelector('.lamp');if(lamp){const flip=()=>{lampByHand=!svg.classList.contains('lit');light();};lamp.onclick=flip;lamp.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}};}
 light();
}
document.body.append(svg);root.classList.add('drawn');draw();addEventListener('resize',draw);setInterval(light,20000);addEventListener('visibilitychange',()=>document.hidden||light());
})();
