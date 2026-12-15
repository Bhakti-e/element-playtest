import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id);
const forms={
 Fe:{name:'Iron',fact:'Solid metal Â· conducts electricity',ability:'Close a circuit with your conductive form.',color:0xc1cbd0},
 Ne:{name:'Neon',fact:'Gas Â· can flow through small openings',ability:'Slip through the narrow air duct.',color:0xffa364},
 C:{name:'Carbon',fact:'Graphite form Â· solid and soft',ability:'Leave a visible mark to guide the scientist.',color:0xa7a9df}
};
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;
$('world').append(renderer.domElement);const scene=new T.Scene();scene.background=new T.Color(0xa2b8ac);scene.fog=new T.FogExp2(0xa2b8ac,.022);
const camera=new T.PerspectiveCamera(64,1,.035,85);camera.rotation.order='YXZ';
scene.add(new T.HemisphereLight(0xd8f6e7,0x4d3340,2.1));
const sun=new T.DirectionalLight(0xffe0ac,3.2);sun.position.set(-8,12,1);sun.target.position.set(0,0,-12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:24,bottom:-24,near:1,far:55});sun.shadow.normalBias=.038;scene.add(sun,sun.target);
const palette={plaster:0x66857e,trim:0x243b3d,wood:0xaa784e,tile:0xbfc5aa,rust:0xb66c40,gold:0xf6c367,teal:0x72d1b5,floor:0x526764,green:0x365b42};
const material=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.64});
const mats=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,material(v)]));
const solid=[];
function box(x,y,z,w,h,d,m,block=false){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='string'?mats[m]:m);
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
box(0,-.12,-12,14,.24,37,'floor');
for(let z=2;z>=-25;z-=2)for(let x=-4;x<=4;x+=2) box(x,-.018,z,1.96,.04,1.96,(x+z)%4===0?'tile':'plaster');
for(const x of [-4.9,4.9]){box(x,1.6,-10,.34,3.2,25,'plaster',true);box(x,.18,-10,.4,.31,25,'trim'); for(let z=1;z>-22;z-=4){box(x,1.6,z,.46,3.2,.2,'trim');}}
box(0,1.6,2.5,10,3.2,.35,'plaster',true);
for(const z of [-1,-10,-18])lamp(0,z,0xb3ffe1);
label('CHEMISTRY LAB  /  01',0,2.53,2.3,undefined,undefined,3).rotation.y=Math.PI;
for(const x of [-3.5,3.5])for(const z of [-2,-5,-11,-16]){
 box(x,.55,z,1.45,1.10,1.8,'wood',true);box(x,1.13,z,1.59,.12,1.96,'trim');
 for(let j=0;j<3;j++){const m=material([0xe3a684,0x9fead4,0xeddb90][j]);sphere(x-.38+j*.37,1.38,z,.124,m);box(x-.38+j*.37,1.49,z,.09,.17,.09,'tile');}
}
for(let z=-2;z>=-23;z-=1.35)box(0,.015,z,.095,.025,.64,'teal');
const gates=[
 {z:-7,need:'Fe',sign:'01  /  CIRCUIT',hint:'The contacts need a solid conductor. Try iron.',done:'Circuit closed. Take the passage to the air duct.',objective:'Enter the air duct as a gas.'},
 {z:-14,need:'Ne',sign:'02  /  AIR DUCT',hint:'That grille is narrow. Which form can flow with air?',done:'You slipped through the duct. The courtyard is just ahead.',objective:'Use graphite to mark the sign for the scientist.'},
 {z:-21,need:'C',sign:'03  /  FIELD SIGN',hint:'You need a solid that can leave a visible mark. Try graphite.',done:'Professor Sen sees the mark. Walk up and talk to her.',objective:'Reach Professor Sen.'}
];
for(const [i,g] of gates.entries()){
 for(const x of [-3.1,3.1]) box(x,1.45,g.z,3.6,2.9,.22,'plaster',true);
 box(0,2.78,g.z,2.55,.39,.28,'trim');
 g.mesh=box(0,1.28,g.z,2.54,2.55,.2,i===1?'teal':'trim');
 for(let j=-2;j<=2;j++)box(j*.51,1.27,g.z+.13,.06,2.26,.04,'gold').userData.gate=g;
 label(g.sign,0,2.68,g.z+.20,undefined,undefined,2.4);
}
box(0,.19,-25.8,5,.38,3,'wood');
for(const x of [-3.7,3.7])for(const z of [-24,-27]){box(x,.47,z,.31,.93,.31,'wood');sphere(x,1.45,z,.79,mats.green);sphere(x+.29,1.72,z+.1,.49,mats.green);}
label('PROFESSOR SEN',0,2.2,-26.2,undefined,undefined,2.5);
const professor=new T.Group();professor.position.set(.8,.40,-26);scene.add(professor);
for(const [y,r,col] of [[.25,.32,0xe4f2d9],[.84,.23,0x8e5b4e],[1.00,.192,0xddd7c8]]){const o=new T.Mesh(new T.SphereGeometry(r,18,14),material(col));o.position.y=y;professor.add(o);}
let iron,mixer;
new GLTFLoader().load('Fe.glb',data=>{iron=data.scene;iron.scale.setScalar(.54);iron.position.set(-1.8,0,-3.2);iron.rotation.y=.7;scene.add(iron);if(data.animations.length){mixer=new T.AnimationMixer(iron);mixer.clipAction(data.animations[0]).play();}},undefined,()=>{const buddy=sphere(-1.8,.52,-3.2,.38,mats.teal);buddy.name='Fallback iron guide';});
const locals=[
 {x:-1.8,z:-3.2,reply:"Fe: To open the lab door, bridge the contacts with something that conducts electricity. I'm staying here with the lab equipment."},
 {x:1.53,z:-11.2,reply:"Ne: I'm a gas. I move with the air, but the route ahead is too narrow for a solid. Try the duct."},
 {x:-1.53,z:-18.4,reply:"C: I'm graphite, the form of carbon in pencil cores. If you need a visible mark, I can show you how."}
];
for(const [i,n] of locals.entries()){
 if(i===0) continue;
 const m=material(i===1?0xffa364:0x9799cf);
 sphere(n.x,.49,n.z,.25,m);
 sphere(n.x-.12,.20,n.z,.094,m);sphere(n.x+.12,.20,n.z,.094,m);
 label(i===1?'Ne · TALK':'C · TALK',n.x,1.05,n.z+.03,undefined,undefined,.86);
}
label('Fe · TALK',-1.8,1.28,-3.1,undefined,undefined,.88);
let used=new Set(), expires=0, starting='Fe', seconds=-1;
const SHIFT_MS=28000;
let pos=new T.Vector3(0,0,0),yaw=0,pitch=0,keys=new Set(),form='Fe',stage=0,live=false,finished=false,last=performance.now(),notice=0;
const initialGoal='Open the lab exit. Look for the circuit.';
const cardNames=Object.keys(forms);
function show(msg){$('msg').textContent=msg;notice=performance.now()+5200;}
function ui(){
 $('profile').innerHTML='<b>'+form+'</b>'+forms[form].name+'<small>'+forms[form].fact+'</small><small id="timer"></small>';
 seconds=-1;updateTime();
 for(const b of $('forms').children){
   const spent=used.has(b.dataset.form);b.disabled=spent;
   b.querySelector('em').textContent=spent?'USED':'';
 }
 $('area').textContent=['01 Â· THE LAB','02 Â· AIR DUCT','03 Â· COURTYARD','04 Â· PROFESSOR SEN'][stage];
 for(const o of $('forms').children)o.setAttribute('aria-pressed',String(o.dataset.form===form));
}
function updateTime(){
 const t=expires?Math.max(0,Math.ceil((expires-performance.now())/1000)):0;
 if(t!==seconds){$('timer').textContent=expires?'SHIFT · '+t+'s':'NATURAL FORM';seconds=t;}
}
function reset(){
 pos.set(0,0,0);yaw=pitch=0;stage=0;finished=false;starting=cardNames[Math.floor(Math.random()*cardNames.length)];form=starting;
 used.clear();expires=0;keys.clear();$('goal').textContent=initialGoal;ui();show('You woke as '+forms[form].name+'. Talk to the locals before spending a shift.');
}
function fail(msg){
 finished=true;keys.clear();if($('cards').open)$('cards').close();
 $('intro').textContent=msg+' Restart the run to get all three shifts back.';$('begin').textContent='Restart run';$('start').showModal();
}
function near(g){return Math.abs(pos.x)<1.75&&Math.abs(pos.z-g.z)<1.65;}
function interact(){
 if(!live||$('cards').open||finished)return;
 const g=gates[stage];
 if(g&&near(g)){
  if(form!==g.need){if(used.has(g.need))fail('This gate needs '+forms[g.need].name+', a shift you already spent.');else show(g.hint);return;}
  stage++;$('goal').textContent=g.objective;ui();show(g.done);return;
 }
 if(stage===3&&pos.distanceTo(new T.Vector3(0,0,-26))<2.5){
  finished=true;keys.clear();$('intro').textContent='Professor Sen found you. You used a conducting metal, a gas, and graphite from the same watch. Youâ€™re human again.';$('begin').textContent='Play again';$('start').showModal();return;
 }
 const n=locals.find(n=>Math.hypot(pos.x-n.x,pos.z-n.z)<2.3);
 if(n){show(n.reply);return;}
 show('Walk up to the next marker, then interact.');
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
$('begin').onclick=()=>{$('start').close();live=true;reset();};
$('restart').onclick=()=>fail('You chose to restart.');$('close').onclick=()=>$('cards').close();$('watch').onclick=watch;$('interact').onclick=interact;
const map={i:'ArrowUp',j:'ArrowLeft',k:'ArrowDown',l:'ArrowRight'};
function key(e){return map[e.key.toLowerCase()]||e.key;}
addEventListener('keydown',e=>{if(!live||finished)return;const k=key(e);
 if(k.toLowerCase()==='r'&&!e.repeat){fail('You chose to restart.');return;}
 if(['w','f','e'].includes(k.toLowerCase())&&!e.repeat){if(k.toLowerCase()==='f')interact();else watch();e.preventDefault();return;}
 if(k.startsWith('Arrow')&&!$('cards').open){keys.add(k);e.preventDefault();}
});addEventListener('keyup',e=>keys.delete(key(e)));addEventListener('blur',()=>keys.clear());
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
 if(x< -4.55||x>4.55||z>2.15||z< -28.3)return false;
 if(solid.some(([a,b,c,d])=>x>a-.16&&x<b+.16&&z>c-.16&&z<d+.16))return false;
 return !gates.some((g,i)=>i>=stage&&Math.abs(z-g.z)<.38);
}
function size(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',size);size();
function frame(now){
 const dt=Math.min(.09,(now-last)/1000);last=now;
 if(live&&!finished&&!$('cards').open){
 const f=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')),s=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 if(f||s){const speed=3.4*dt/Math.hypot(f,s);const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed;
 if(allowed(pos.x+dx,pos.z))pos.x+=dx;if(allowed(pos.x,pos.z+dz))pos.z+=dz;}
 }
 if(live&&!finished&&expires&&now>=expires){
  expires=0;form=starting;
  if($('cards').open)$('cards').close();
  ui();show('Shift expired. You returned to '+forms[form].name+'.');
 }
 if(live&&!finished)updateTime();
 if(notice&&now>notice){$('msg').textContent='';notice=0;}
 for(const [i,g] of gates.entries())g.mesh.position.y=T.MathUtils.lerp(g.mesh.position.y,i<stage?4.2:1.28,dt*5);
 for(const o of scene.children)if(o.userData.gate)o.position.y=o.userData.gate.mesh.position.y-.01;
 camera.position.set(pos.x,form==='Ne'?.80:.64,pos.z);camera.rotation.set(pitch,yaw,0,'YXZ');
 if(mixer)mixer.update(dt*.8);
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
ui();$('start').showModal();requestAnimationFrame(frame);
