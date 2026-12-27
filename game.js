const canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
let W,H,dpr,x=0,speed=0,playing=false,frame=0,shake=0,cash=12580;
const keys={};
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const skyline=[];for(let i=0;i<38;i++)skyline.push({x:i*42-20,w:24+((i*17)%34),h:70+((i*31)%190),c:i%4});
const buildings=[];for(let lane=-2;lane<=2;lane++)for(let z=80;z<2600;z+=155){buildings.push({lane,z,h:45+((lane*19+z*3)%55|0),side:lane<0?-1:1})}
const roadMarks=[];for(let z=0;z<3000;z+=80)roadMarks.push(z);
function project(z,offset){let q=1-Math.max(0,2600-z)/2600,depth=Math.max(.02,1-z/2600);let horizon=H*.38;let y=horizon+(1-depth)*H*.62;let cx=W/2+x*depth*.55;let roadW=W*(.14+.9*(1-depth));return{x:cx+offset*roadW*.28,y,scale:1-depth,roadW}}
function road(){let horizon=H*.38;ctx.fillStyle='#07101e';ctx.fillRect(0,0,W,H);let sun=ctx.createLinearGradient(0,0,0,horizon+100);sun.addColorStop(0,'#18264b');sun.addColorStop(.55,'#c85d74');sun.addColorStop(1,'#fdad70');ctx.fillStyle=sun;ctx.fillRect(0,0,W,horizon+130);
 // moon/sun glow
ctx.fillStyle='rgba(255,220,175,.8)';ctx.beginPath();ctx.arc(W*.72,horizon*.68,Math.min(W,H)*.035,0,7);ctx.fill();
 // skyline
skyline.forEach(b=>{let sx=(b.x-(x*1.2)%42);ctx.fillStyle=['#0d1730','#101936','#15182f','#09162a'][b.c];ctx.fillRect(sx,horizon-b.h,b.w,b.h);ctx.fillStyle='rgba(255,190,91,.55)';for(let yy=horizon-b.h+12;yy<horizon-8;yy+=14)for(let xx=sx+5;xx<sx+b.w-4;xx+=9)if((xx+yy+b.h)%4<2)ctx.fillRect(xx,yy,3,5)});
 // road trapezoid
ctx.beginPath();ctx.moveTo(W*.38,horizon);ctx.lineTo(W*.62,horizon);ctx.lineTo(W*1.13,H);ctx.lineTo(W*-.13,H);ctx.closePath();ctx.fillStyle='#252d38';ctx.fill();
 // wet road sheen
ctx.fillStyle='rgba(77,109,139,.18)';ctx.beginPath();ctx.moveTo(W*.48,horizon);ctx.lineTo(W*.52,horizon);ctx.lineTo(W*.75,H);ctx.lineTo(W*.25,H);ctx.fill();
 // lane lines
roadMarks.forEach(z=>{let zz=(z-frame*speed*.13)%3000;if(zz<25||zz>2600)return;let a=project(zz,0);for(let lane=-1.5;lane<=1.5;lane+=1){let p=project(zz,lane);let w=Math.max(1,p.roadW*.008);ctx.fillStyle='rgba(230,238,240,.75)';ctx.fillRect(p.x-w/2,p.y,w,Math.max(2,22*(1-p.scale)))}});
 // roadside neon and buildings
buildings.sort((a,b)=>(b.z-frame*speed*.13)-(a.z-frame*speed*.13));for(const b of buildings){let z=(b.z-frame*speed*.13)%2600;if(z<30)z+=2600;if(z>2600)continue;let p=project(z,b.side*2.15);let bw=p.roadW*.14*(.4+p.scale*.8),bh=b.h*p.scale*1.8;let bx=p.x-bw/2;if(b.side>0)bx-=bw*.25;if(b.side<0)bx-=bw*.75;ctx.fillStyle=b.side<0?'#15313a':'#241e3a';ctx.fillRect(bx,p.y-bh,bw,bh);ctx.fillStyle=b.side<0?'#39dbe8':'#ff4f97';ctx.fillRect(bx,p.y-bh,bw*.06,Math.max(4,bh));ctx.fillStyle='rgba(255,225,140,.7)';for(let yy=p.y-bh+8;yy<p.y-5;yy+=12)for(let xx=bx+5;xx<bx+bw-4;xx+=10)ctx.fillRect(xx,yy,4,5)}
 // distant goal marker
let goalZ=(720-(frame*speed*.13)%2600+2600)%2600;if(goalZ>30&&goalZ<1500){let g=project(goalZ,0);ctx.fillStyle='#ffcf38';ctx.fillRect(g.x-18,g.y-55*g.scale,36*g.scale,8*g.scale);ctx.fillStyle='#fff';ctx.font=`${Math.max(8,12*g.scale)}px Arial`;ctx.textAlign='center';ctx.fillText('霓虹港口',g.x,g.y-62*g.scale)}
 // speedlines
if(speed>8){ctx.strokeStyle='rgba(160,220,255,.12)';ctx.lineWidth=1;for(let i=0;i<18;i++){let sx=(i*137+frame*7)%W,sy=(i*83+frame*3)%H;if(sy>H*.35){ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(W/2+(sx-W/2)*1.15,H);ctx.stroke()}}}
}
function car(){let cy=H*.82,cx=W/2+x*H*.18;ctx.save();ctx.translate(cx,cy);let s=Math.min(W,H)/430;ctx.scale(s,s);ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,18,74,15,0,0,7);ctx.fill();ctx.fillStyle='#cf1837';ctx.beginPath();ctx.moveTo(-58,8);ctx.lineTo(-43,-32);ctx.lineTo(-26,-52);ctx.lineTo(26,-52);ctx.lineTo(43,-32);ctx.lineTo(58,8);ctx.lineTo(48,25);ctx.lineTo(-48,25);ctx.closePath();ctx.fill();ctx.fillStyle='#111827';ctx.beginPath();ctx.moveTo(-31,-34);ctx.lineTo(-21,-48);ctx.lineTo(21,-48);ctx.lineTo(31,-34);ctx.closePath();ctx.fill();ctx.fillStyle='#2f4d60';ctx.fillRect(-18,-43,36,9);ctx.fillStyle='#111';ctx.fillRect(-64,10,22,19);ctx.fillRect(42,10,22,19);ctx.fillStyle='#ffecb3';ctx.fillRect(-44,-2,14,7);ctx.fillRect(30,-2,14,7);ctx.fillStyle='#ee294e';ctx.fillRect(-43,14,86,5);ctx.restore()}
function update(){if(playing){let left=keys.ArrowLeft||keys.a||keys.left, right=keys.ArrowRight||keys.d||keys.right;if(left)x-=.018;if(right)x+=.018;x=Math.max(-1.55,Math.min(1.55,x));let target=keys.ArrowUp||keys.w||keys.boost?14:keys.ArrowDown||keys.s||keys.brake?3:8;target*=keys.boost?1.35:1;speed+=(target-speed)*.035;if(Math.abs(x)>1.42)speed*=.985;frame++;if(frame%240===0){cash+=35;document.getElementById('cash').textContent=cash.toLocaleString('en-US')}}document.getElementById('km').textContent=Math.round(speed*12)}
function loop(){update();ctx.save();if(shake){ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}road();car();ctx.restore();requestAnimationFrame(loop)}loop();
addEventListener('keydown',e=>{keys[e.key]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventEvent;});addEventListener('keyup',e=>{keys[e.key]=false});
document.querySelectorAll('.btn').forEach(b=>{const k=b.dataset.key;function on(e){e.preventDefault();keys[k]=true;b.classList.add('on')}function off(e){e.preventDefault();keys[k]=false;b.classList.remove('on')}b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
document.getElementById('start').onclick=()=>{playing=true;document.getElementById('menu').classList.add('hidden')};
