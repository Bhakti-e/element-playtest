import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const $=id=>document.getElementById(id);
const forms={
 Fe:{name:'Iron',fact:'Solid metal · conducts electricity',ability:'Iron is a solid metal. You can cross on foot.',color:0xc1cbd0},
 Ne:{name:'Neon',fact:'Gas · can flow through small openings',ability:'Use a moving air current at the street vent.',color:0xffa364},
 C:{name:'Carbon',fact:'Graphite form · solid and soft',ability:'Graphite can leave marks. You can cross on foot.',color:0xa7a9df}
};
const phone=matchMedia('(pointer:coarse)').matches || Math.min(innerWidth,innerHeight)<540;
const renderer=new T.WebGLRenderer({antialias:!phone,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1.25:1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
$('world').append(renderer.domElement);const scene=new T.Scene();scene.background=new T.Color(0xc7e9fa);scene.fog=new T.FogExp2(0xc7e9fa,.014);
const camera=new T.PerspectiveCamera(64,1,.035,85);camera.rotation.order='YXZ';
scene.add(new T.HemisphereLight(0xf1fcff,0xe6b5bb,2.65));
const fill=new T.DirectionalLight(0xcfe6ff,.72);fill.position.set(5,5,-7);scene.add(fill);
const sun=new T.DirectionalLight(0xffe3ba,2.15);sun.position.set(-8,12,1);sun.target.position.set(0,0,-12);sun.castShadow=true;sun.shadow.intensity=.34;sun.shadow.radius=3;sun.shadow.mapSize.set(phone?512:1024,phone?512:1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:24,bottom:-24,near:1,far:55});sun.shadow.normalBias=.038;scene.add(sun,sun.target);
const palette={plaster:0x9acbd0,trim:0x5b779b,wood:0xdaab87,tile:0xf0e7c9,rust:0xe69181,gold:0xffcd82,teal:0x63bba9,floor:0x8eabc2,green:0x74ad77};
const material=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.64});
const mats=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,material(v)]));
const solid=[];
const geoCache=new Map();
function box(x,y,z,w,h,d,m,block=false){
 const id=[w,h,d].join(',');
 if(!geoCache.has(id)){
   const radius=Math.min(.105,w*.20,h*.20,d*.20);
   geoCache.set(id,(h>.048&&w>.08&&d>.08)?new RoundedBoxGeometry(w,h,d,2,radius):new T.BoxGeometry(w,h,d));
 }
 const mesh=new T.Mesh(geoCache.get(id),typeof m==='string'?mats[m]:m);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 if(block)solid.push([x-w/2,x+w/2,z-d/2,z+d/2]);
 return mesh;
}
function lamp(x,z,c){const l=new T.PointLight(c,17,9,1.65);l.position.set(x,2.7,z);scene.add(l);box(x,3.02,z,.25,.09,.85,new T.MeshBasicMaterial({color:c}));}
function label(str,x,y,z,bg='#163936',fg='#ebfff6',w=2.6){
 const c=document.createElement('canvas');c.width=640;c.height=144;const q=c.getContext('2d');
 q.fillStyle=bg;q.fillRect(0,0,640,144);q.strokeStyle='#87e0b3';q.lineWidth=5;q.strokeRect(10,10,620,124);
 q.fillStyle=fg;q.font='bold 48px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(str,320,70,580);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(w,w*.225),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));o.position.set(x,y,z);scene.add(o);return o;
}
function sphere(x,y,z,r,m){const o=new T.Mesh(new T.SphereGeometry(r,15,10),m);o.castShadow=true;o.position.set(x,y,z);scene.add(o);return o;}
// School: open classroom door, then a separate hallway with its own furnishings.
const stucco=material(0xf1d7ad), pavement=material(0xb6b0a6), tarmac=material(0x526477);
const white=material(0xf7e9ce),grass=material(0x8cbf7f), pink=material(0xe5949f), amber=material(0xf3b04b);
box(0,-.15,-3,10,.28,12,'floor');
box(0,-.15,-10.5,9,.28,9,'plaster');
box(0,-.15,-19,16,.28,10,grass);
box(0,-.15,-37,26,.28,32,pavement);
box(0,-.13,-34.4,24,.19,5.6,tarmac);
box(0,.055,-30.9,24,.13,1,pavement);box(0,.055,-37.4,24,.13,1,pavement);
box(0,.025,-18.8,3.5,.05,9,pavement);
for(let i=-4;i<=4;i++)box(i*.44,.004,-34.4,.22,.035,5.25,white);
for(const z of [0,-3,-6])for(let x=-4;x<=4;x+=2)box(x,-.018,z,1.96,.04,2.96,(x+z)%4===0?'tile':'plaster');
for(const x of [-4.9,4.9]){
 box(x,1.7,-2.5,.26,3.4,10,stucco,true);box(x,.20,-2.5,.4,.29,10,'trim');
}
box(0,1.68,2.5,10,3.4,.24,stucco,true);
box(0,3.40,-2.5,10,.23,10,white);
box(0,3.45,-11,9,.18,8.9,white);
for(const x of [-3.2,3.2])box(x,1.7,-7.3,3.7,3.4,.30,stucco,true);
box(0,2.87,-7.3,2.75,1.07,.30,'trim');
label('CLASSROOM  /  8B',0,2.67,-7.12,undefined,undefined,2.45);
box(0,1.84,2.28,4.8,1.40,.10,'trim');label('SCIENCE  •  ROOM 8B',0,1.92,2.21,undefined,undefined,3.75).rotation.y=Math.PI;
box(0,.82,1.3,2.3,.19,.78,'wood',true);
for(const x of [-2.9,2.9])for(const z of [-1.3,-3.7,-5.9]){
 box(x,.94,z,1.7,.14,1.16,'wood',true);
 for(const x2 of [-.68,.68])for(const z2 of [-.44,.44])box(x+x2,.43,z+z2,.10,.88,.10,'trim');
 box(x,.52,z+.89,.75,.12,.68,'teal',true);box(x,1.01,z+1.18,.75,.55,.11,'teal');
 box(x-.34,1.04,z,.40,.075,.34,pink);box(x+.35,1.04,z,.37,.075,.31,amber);
}
for(const z of [0,-3.4,-5.8,-9.5,-13.3])lamp(0,z,0xfcf3dc);
for(const x of [-4.32,4.32]){
 box(x,1.68,-11.1,.22,3.38,7.9,stucco,true);
 for(let i=0;i<6;i++){
  const z=-8.4-i*.77;box(x*.86,.91,z,.56,1.78,.67,i%3===0?'teal':'trim',true);box(x*.79,1.04,z,.06,.39,.07,white);
 }
}
label('SCHOOL EXIT  ↓',0,2.59,-14.85,undefined,undefined,2.6);
for(const x of [-3.4,3.4])box(x,1.42,-15,3.9,2.85,.20,stucco,true);
box(0,2.72,-15,2.7,.55,.35,'wood');
function tree(x,z,s=1){
 box(x,.72*s,z,.22*s,1.44*s,.22*s,'wood',true);
 sphere(x,1.73*s,z,.71*s,mats.green);sphere(x+.41*s,1.58*s,z+.09,.51*s,mats.green);sphere(x-.29*s,1.56*s,z-.12,.49*s,grass);
}
for(const z of [-16.8,-20.5,-23.2])for(const x of [-5.2,5.2]){
 tree(x,z,1.15);box(x*.69,.30,z,1.65,.13,.49,'wood',true);box(x*.69,.62,z+.22,1.65,.36,.09,'wood');
 for(let j=0;j<3;j++){sphere(x*.91+j*.38,.16,z+1.05,.23,grass);sphere(x*.91+j*.38,.32,z+1.05,.082,j%2?pink:amber);}
}
new GLTFLoader().load('School-Arch.glb',a=>{
 const o=a.scene;o.position.set(0,0,-22.25);o.scale.setScalar(.79);scene.add(o);
},undefined,()=>{label('SCHOOL GARDEN',0,1.7,-21.9,undefined,undefined,2.45);});
label('W  79  ST   /   CROSSING',0,3.15,-28.7,undefined,undefined,3.9);
// City skyline and street-level details stay readable from shoe height.
for(const side of [-1,1])for(let i=0;i<5;i++){
 const x=side*(i%2===0?10.1:11.1),z=-26.5-i*5.65,h=5+(i*3%7),w=3.6;
 const facade=material([0xd6977d,0xc47d69,0xe1b088,0xb8a3b4,0xd7bca3][(i+(side>0?2:0))%5]);
 box(x,h/2,z,w,h,4.6,facade,true);box(x,h+.08,z,w+.22,.20,4.75,white);
 for(let j=0;j<Math.min(6,Math.floor(h/1.04));j++)for(let col=-1;col<=1;col++){
  box(x-side*(w/2+.018),.92+j*1.01,z+col*1.14,.055,.52,.65,'trim');
  box(x-side*(w/2+.062),.92+j*1.01,z+col*1.14,.045,.39,.52,j%2?amber:'teal');
 }
 box(x-side*2.06,.18,z,1.0,.34,1.34,'trim',true);
 if(i%2===0)for(let j=0;j<4;j++)box(x-side*1.96,1.55+j*1.14,z-.82,.52,.08,1.01,'trim');
}
for(let i=0;i<10;i++){
 const x=-20+i*4.4,h=7+((i*7)%11);
 box(x,h/2,-54-i%3*3.2,3.25,h,2.5,material(i%2?0x91aebc:0xb4bac8));
 if(i%3===0)box(x,h+.65,-54-i%3*3.2,.13,1.42,.13,'trim');
}
for(const x of [-6.8,6.8])for(const z of [-26.5,-40.5,-46.6]){tree(x,z,.87);box(x*.75,1.12,z,.13,2.24,.13,'trim');sphere(x*.75,2.26,z,.19,amber);}
function taxi(x,z){
 box(x,.39,z,1.75,.57,3.14,amber,true);box(x,.80,z-.12,1.31,.35,1.58,'trim');box(x,1.02,z,.51,.15,.40,white);
 for(const a of [-.89,.89])for(const b of [-.83,.83])sphere(x+a,.25,z+b,.214,mats.trim);
}
taxi(5.4,-34.3);taxi(-6.1,-35.4);
for(let i=0;i<3;i++)box(0,.019,-26-i*1.32,.20,.026,.36,'gold');
box(-3.48,.16,-30.18,1.24,.28,1.12,'trim');
for(let i=0;i<6;i++)box(-3.91+i*.17,.311,-30.17,.063,.018,.82,'teal');
label('AIR VENT',-3.48,1.03,-30.23,undefined,undefined,1.55);
label('PARK RESEARCH KIOSK',.90,2.47,-43.99,undefined,undefined,3.56);
box(-1.57,.50,-41.67,.10,1.0,.10,'trim',true);
label('PROF. SEN  /  TALK',-1.57,1.00,-41.57,'#163936','#efffd8',2.26);
label('PROFESSOR SEN',.60,1.65,-43.62,'#163936','#efffd8',1.24);
box(.90,2.47,-45.47,4.54,.22,2.65,'wood');box(.9,.42,-45.4,4.16,.80,2.25,'wood');
for(const x of [-1.07,2.87])for(const z of [-44.37,-46.43])box(x,1.31,z,.16,2.49,.16,'trim');
const professor=new T.Group();professor.position.set(.60,.02,-44);scene.add(professor);
for(const [y,r,col] of [[.39,.36,0xf2e9ff],[.98,.25,0xbc8b71],[1.14,.205,0xe2cddf]]){const o=new T.Mesh(new T.SphereGeometry(r,18,14),material(col));o.position.y=y;professor.add(o);}
const locals=[
 {x:-1.68,z:-3.2,sym:'Fe',reply:"Fe: Class is over, but Professor Sen went outside. The classroom door goes to the locker hall."},
 {x:1.72,z:-12.42,sym:'Ne',reply:"Ne: The garden leads to the city. If you see an air vent near the crossing, a gas shift can catch the airflow."},
 {x:-2.68,z:-20.05,sym:'C',reply:"Graphite: Follow the crossing to the park kiosk. The tall people don’t see how tiny you are. Watch their feet or take the vent."}
];
const critterMixers=[];
for(const n of locals){
 new GLTFLoader().load('mascots/'+n.sym+'.glb',asset=>{
  const local=asset.scene;local.position.set(n.x,0,n.z);local.name=n.sym+' resident';local.scale.setScalar(.56);local.rotation.y=.43;scene.add(local);
  if(asset.animations.length){const mix=new T.AnimationMixer(local);mix.clipAction(asset.animations[0]).play();critterMixers.push(mix);}
 },undefined,()=>sphere(n.x,.42,n.z,.23,material(forms[n.sym].color)));
 label(n.sym+' · TALK',n.x,1.29,n.z+.12,undefined,undefined,.90);
}
const walkers=[];
for(let i=0;i<3;i++){
 const g=new T.Group(),m=material([0x7d5267,0x537d88,0x5773a7][i]),skin=material([0xcf967d,0xaa735d,0xe6b395][i]);
 function part(w,h,d,mat,x,y,z){const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.18),mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;}
 part(.78,1.13,.51,m,0,1.9,0);part(.49,.57,.49,skin,0,2.75,0);part(.51,.29,.51,m,0,3.02,0);
 const feet=[];
 for(const side of [-1,1]){
  part(.28,1.03,.31,m,side*.22,.74,0);feet.push(part(.34,.23,.68,mats.trim,side*.22,.13,-.12));
 }
 g.position.z=-32.4-i*1.55;g.scale.setScalar(1.58);scene.add(g);
 walkers.push({g,feet,z:g.position.z,phase:i*3.7,frequency:.49+i*.06});
}
let route='school', hitUntil=0, bumps=0, ventUsed=false, travelled=false;
function currentArea(z){return z>-7.1?0:z>-15?1:z>-24?2:z>-37.7?3:4;}
const areaNames=['01 · CLASSROOM','02 · LOCKER HALL','03 · SCHOOL GARDEN','04 · W 79TH STREET','05 · PARK KIOSK'];
const objectives=['Leave the classroom through the open doorway.','Follow the locker hall to the school exit.','Explore the garden and find the street crossing.','Cross the street. Watch the giant footsteps or use the air vent.','Walk up to Professor Sen at the kiosk, then tap Interact.'];
function updateCrossing(now){
 const t=now/1000;
 for(const w of walkers){
  const phase=t*w.frequency+w.phase;
  w.g.position.x=Math.sin(phase)*4.35;
  w.g.rotation.y=Math.cos(phase)>0?Math.PI/2:-Math.PI/2;
  for(const [i,f] of w.feet.entries()){f.position.z=Math.sin(t*7+i*Math.PI)*.27;f.position.y=.13+.13*Math.max(0,Math.sin(t*7+i*Math.PI));}
  if(live&&!finished&&!$('cards').open&&!$('rotate').open&&now>hitUntil&&Math.abs(pos.z-w.z)<.45&&Math.abs(pos.x-w.g.position.x)<.51){
   bumps++;hitUntil=now+1450;pos.z=-30.0;pos.x=Math.min(4.4,Math.max(-4.4,pos.x));keys.clear();
   show('A footstep knocked you back to the curb. Wait for a gap or use the vent.');
  }
 }
}
let used=new Set(), expires=0, starting='Fe', seconds=-1;
const SHIFT_MS=28000;
let pos=new T.Vector3(0,0,0),yaw=0,pitch=0,keys=new Set(),form='Fe',stage=0,live=false,finished=false,last=performance.now(),notice=0;
const initialGoal=objectives[0];
const cardNames=Object.keys(forms);
function show(msg){$('msg').textContent=msg;notice=performance.now()+5200;}
function ui(){
 $('profile').innerHTML='<b>'+form+'</b>'+forms[form].name+'<small>'+forms[form].fact+'</small><small id="timer"></small>';
 seconds=-1;updateTime();
 for(const b of $('forms').children){
   const spent=used.has(b.dataset.form);b.disabled=spent;
   b.querySelector('em').textContent=spent?'USED':'';
 }
 $('area').textContent=areaNames[stage];
 for(const o of $('forms').children)o.setAttribute('aria-pressed',String(o.dataset.form===form));
}
function updateTime(){
 const t=expires?Math.max(0,Math.ceil((expires-performance.now())/1000)):0;
 if(t!==seconds){$('timer').textContent=expires?'SHIFT · '+t+'s':'NATURAL FORM';seconds=t;}
}
function reset(){
 pos.set(0,0,0);yaw=pitch=0;stage=0;finished=false;starting=cardNames[Math.floor(Math.random()*cardNames.length)];form=starting;
 used.clear();expires=0;keys.clear();bumps=0;ventUsed=false;route='school';hitUntil=0;travelled=false;
 $('goal').textContent=initialGoal;ui();show('You woke as '+forms[form].name+'. Step out into the locker hall.');
}
function fail(msg){
 finished=true;keys.clear();if($('cards').open)$('cards').close();
 $('intro').textContent=msg+' Restart the run to get all three shifts back.';$('begin').textContent='Restart run';$('start').showModal();
}
function interact(){
 if(!live||$('cards').open||finished)return;
 if(Math.hypot(pos.x-.60,pos.z+44)<2.2){
  if(!travelled){show('Meet Professor Sen by following the street and garden path.');return;}
  finished=true;keys.clear();$('start-kicker').textContent='ADVENTURE COMPLETE';$('start-title').textContent='You’re human again!';$('start-title').classList.add('win-title');$('intro').textContent='Professor Sen got you back to human form. You reached her '+(ventUsed?'by catching the vent’s airflow.':'by finding a gap between footsteps.')+(bumps?' A few big footsteps did not stop you.':' Great timing.');$('begin').textContent='Play again';$('start').showModal();return;
 }
 if(Math.hypot(pos.x+3.48,pos.z+30.18)<1.6){
  if(form!=='Ne'){show('Air rushes out of this vent. A gas form could go with the airflow.');return;}
  ventUsed=true;travelled=true;route='vent';pos.x=-3.4;pos.z=-38.1;show('The airflow carries you safely over the crossing.');return;
 }
 const n=locals.find(n=>Math.hypot(pos.x-n.x,pos.z-n.z)<2.15);
 if(n){show(n.reply);return;}
 show(stage===3?'Look for a gap between the giant feet or find the air vent.':'Walk up to a character with a TALK sign.');
}
function watch(){
 if(!live||finished)return;
 keys.clear();
 if($('cards').open)$('cards').close();else $('cards').showModal();
}
for(const [sym,data] of Object.entries(forms)){
 const o=document.createElement('button');o.className='form';o.dataset.form=sym;o.type='button';
 o.innerHTML=sym+' · '+data.name+'<em></em><small>'+data.fact+'. '+data.ability+'</small>';
 o.onclick=()=>{if(used.has(sym))return;used.add(sym);form=sym;expires=performance.now()+SHIFT_MS;$('cards').close();ui();show('Shifted to '+data.name+'. This shift is available once per run.');};$('forms').append(o);
}
$('begin').onclick=()=>{$('start').close();$('start-kicker').textContent='A CHEMISTRY ADVENTURE';$('start-title').innerHTML='Element<span>.</span>';$('start-title').classList.remove('win-title');live=true;reset();};
$('restart').onclick=()=>fail('You chose to restart.');$('close').onclick=()=>$('cards').close();$('watch').onclick=watch;$('interact').onclick=interact;
const map={i:'ArrowUp',j:'ArrowLeft',k:'ArrowDown',l:'ArrowRight'};
function key(e){return map[e.key.toLowerCase()]||e.key;}
addEventListener('keydown',e=>{if(!live||finished)return;const k=key(e);
 if(k.toLowerCase()==='r'&&!e.repeat){fail('You chose to restart.');return;}
 if(['w','f','e'].includes(k.toLowerCase())&&!e.repeat){if(k.toLowerCase()==='f')interact();else watch();e.preventDefault();return;}
 if(k.startsWith('Arrow')&&!$('cards').open){keys.add(k);e.preventDefault();}
});addEventListener('keyup',e=>keys.delete(key(e)));addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();drag=null;}});
for(const btn of document.querySelectorAll('[data-key]')){
 const k=btn.dataset.key;
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);keys.add(k);};
 for(const t of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(t,()=>keys.delete(k));
}
let drag=null;
const canvas=renderer.domElement;
canvas.onpointerdown=e=>{drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(!drag||drag[0]!==e.pointerId)return;yaw-=(e.clientX-drag[1])*.006;pitch=Math.max(-.55,Math.min(.55,pitch-(e.clientY-drag[2])*.006));drag=[e.pointerId,e.clientX,e.clientY];};
for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,()=>{drag=null;});
function allowed(x,z){
 const width=z>-7.40?4.69:z>-15.12?4.08:z>-24?7.77:8.12;
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>width||z>2.15||z< -49)return false;
 return !solid.some(([a,b,c,d])=>x>a-.14&&x<b+.14&&z>c-.14&&z<d+.14);
}
function size(){
 const v=window.visualViewport;
 const w=Math.floor(v?.width||innerWidth),h=Math.floor(v?.height||innerHeight);
 if(w<2||h<2)return;
 renderer.setSize(w,h);camera.aspect=w/h;
 camera.fov=camera.aspect<.78?Math.min(85,64+(.78-camera.aspect)*52):64;
 camera.updateProjectionMatrix();
}
addEventListener('resize',size);window.visualViewport?.addEventListener('resize',size);size();
function frame(now){
 const dt=Math.min(.09,(now-last)/1000);last=now;
 if(live&&!finished&&!$('cards').open&&!$('rotate').open){
 const f=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')),s=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 if(f||s){const speed=3.4*dt/Math.hypot(f,s);const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));
 for(let i=0;i<n;i++){
   if(allowed(pos.x+dx/n,pos.z))pos.x+=dx/n;
   if(allowed(pos.x,pos.z+dz/n))pos.z+=dz/n;
 }
 if(!Number.isFinite(pos.x)||!Number.isFinite(pos.z))fail('You returned safely to the lab boundary.');}
 }
 if(live&&!finished&&!$('rotate').open&&expires&&now>=expires){
  expires=0;form=starting;
  if($('cards').open)$('cards').close();
  ui();show('Shift expired. You returned to '+forms[form].name+'.');
 }
 if(live&&!finished&&!$('rotate').open)updateTime();
 if(notice&&now>notice){$('msg').textContent='';notice=0;}
 const next=currentArea(pos.z);
 if(stage!==next){stage=next;ui();$('goal').textContent=objectives[stage];}
 if(pos.z<-37.7&&!travelled){travelled=true;route='crosswalk';}
 updateCrossing(now);

 camera.position.set(pos.x,form==='Ne'?.80:.64,pos.z);camera.rotation.set(pitch,yaw,0,'YXZ');
 for(const mixer of critterMixers)mixer.update(dt*.55);
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
let pausedAt=0;
const portrait=matchMedia('(orientation: portrait)');
const coarse=matchMedia('(any-pointer: coarse)');
function rotatePrompt(){
 const r=$('rotate');
 const needed=(coarse.matches||navigator.maxTouchPoints>0)&&portrait.matches;
 document.body.classList.toggle('rotation-required',needed);
 if(needed&&!r.open){
  pausedAt=performance.now();keys.clear();drag=null;r.showModal();
 }else if(!needed&&r.open){
  if(expires&&pausedAt)expires+=performance.now()-pausedAt;
  pausedAt=0;r.close();
 }
}
$('rotate').addEventListener('cancel',e=>e.preventDefault());
const orientationFallback='This browser did not switch the screen. Turn on Auto-rotate, then turn your phone sideways. If you opened it inside a chat app, open the link in your phone browser.';
$('sideways').addEventListener('click',async()=>{
 const btn=$('sideways'),help=$('rotate-help');
 btn.disabled=true;
 try{
  const root=document.documentElement;
  if(!document.fullscreenElement&&root.requestFullscreen)await root.requestFullscreen();
  if(screen.orientation?.lock)await screen.orientation.lock('landscape');
  else if(portrait.matches)throw Error('orientation unavailable');
  rotatePrompt();help.textContent=portrait.matches?'If the screen stays upright, turn the phone sideways with Auto-rotate on.':'';
 }catch{
  help.textContent=orientationFallback;
 }finally{btn.disabled=false;}
});
document.addEventListener('fullscreenchange',rotatePrompt);
portrait.addEventListener('change',rotatePrompt);
coarse.addEventListener('change',rotatePrompt);
addEventListener('resize',rotatePrompt);
ui();$('start').showModal();rotatePrompt();requestAnimationFrame(frame);
