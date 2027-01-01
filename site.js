const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0];
const pic=n=>{const i=new Image();i.src=`img/${n}.webp`;return i};
// Runs a drawing loop only while its element is on screen.
function loop(el,fn){let id=0,last=0;const go=t=>{const dt=Math.min(.033,(t-last)/1000||.016);last=t;fn(dt,t/1000);id=requestAnimationFrame(go)};
new IntersectionObserver(e=>{const on=e.at(-1).isIntersecting;if(on&&!id){last=performance.now();id=requestAnimationFrame(go)}else if(!on&&id){cancelAnimationFrame(id);id=0}}).observe(el)}
// Keeps a canvas sharp at any size and returns its CSS size.
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return[g,r.width,r.height]}
// A pocket race: 24 squares, four pegs, one die.
const LAST=23,SAFE=[6,12,18],NAME=['Rusty','Fern','Sunny','Skip'],ID=['rusty','fern','sunny','skip'];
const BUMP=[['Oh, come ON!','Unbelievable.','Rigged!'],['Scenic route.','Oh well.'],['Again! Again!','Wheeee!'],['I meant to do that.','Back to port.']],WIN=['Knew it.','Oh, did I win?','BEST DAY EVER!','Naturally.'];
const cells=$('.cells'),pegs=$('.pegs'),die=$('.die'),track=$('.track'),say=t=>$('.status').textContent=t;let pos,over;
cells.innerHTML=[...Array(LAST+1)].map((_,i)=>`<i class="${i==LAST?'end':SAFE.includes(i)?'safe':''}">${i==LAST?'End':SAFE.includes(i)?'★':i==0?'Start':''}</i>`).join('');
pegs.innerHTML=ID.map(n=>`<img src="img/${n}.webp" alt="">`).join('');
const cols=()=>getComputedStyle(cells).gridTemplateColumns.split(' ').length;
// The track snakes: every other row runs backwards.
function order(){const c=cols(),n=LAST+1;[...cells.children].forEach((e,i)=>{const r=i/c|0,k=i%c;e.style.gridRow=r+1;e.style.gridColumn=(r%2?c-k:k+1)})}
function put(p,hop){const i=pos[p],e=cells.children[i],s=e.offsetWidth,mates=pos.map((q,k)=>q==i?k:-1).filter(k=>k>=0),m=mates.indexOf(p),n=mates.length,im=pegs.children[p],hh=s*(n>2?.72:n>1?.85:1.05),w=hh*(im.naturalWidth/im.naturalHeight||.6),x=e.offsetLeft+s/2-w/2+(n>1?(m-(n-1)/2)*s*(n>2?.2:.34):0),y=e.offsetTop+s*.86-hh-(hop?s*.35:0);const g=im;g.style.setProperty('--w',w+'px');g.style.transform=`translate(${x}px,${y}px)`;g.style.zIndex=10+(i/cols()|0)*4+p}
const all=()=>pos.forEach((_,p)=>put(p));
const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},face=n=>$$('b',die).forEach((b,i)=>b.style.opacity=PIP[n].includes(i)?1:0);
let turnDeg=0;async function roll(){let n;for(let i=0;i<(calm?1:7);i++){n=1+Math.random()*6|0;face(n);if(!calm){turnDeg+=90;die.style.rotate=turnDeg+'deg';await wait(70)}}return n}
async function go(p){const n=await roll();say(`${NAME[p]} rolled a ${n}.`);await wait(250);
for(let i=0;i<n&&pos[p]<LAST;i++){pos[p]++;if(!calm){put(p,true);await wait(95)}all();await wait(calm?0:95)}
if(pos[p]==LAST){over=true;say(`${NAME[p]} wins! “${WIN[p]}” Tap the die for a rematch.`);return}
const hit=pos.findIndex((q,k)=>k!=p&&q==pos[p]&&!SAFE.includes(q));if(hit>=0){await wait(200);pos[hit]=0;all();say(`${NAME[p]} sends ${NAME[hit]} back. “${pick(BUMP[hit])}”`);await wait(1500)}}
function reset(){pos=[0,0,0,0];over=false;order();all()}
die.onclick=async()=>{if(die.disabled)return;die.disabled=true;if(over)reset();for(let p=0;p<4&&!over;p++){await go(p);await wait(450)}if(!over)say('Your turn. Tap the die.');die.disabled=false;die.focus({preventScroll:true})};
face(6);reset();addEventListener('resize',()=>{order();all()});addEventListener('load',all);
