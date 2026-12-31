import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9bbbd0); scene.fog=new THREE.Fog(0x9bbbd0,90,330);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,600);
const hemi=new THREE.HemisphereLight(0xd8eaff,0x5a4b36,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1b4,3.2);sun.position.set(-45,75,35);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;sun.shadow.bias=-.00025;scene.add(sun);
const mat=(color,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const groundMat=mat(0x68794c),roadMat=mat(0x25282b),sideMat=mat(0xb6ad9d),lineMat=mat(0xf4e9c9);
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const ground=box(scene,0,-.45,-70,220,.8,360,groundMat);
box(scene,0,-.02,-70,13,.12,360,roadMat);
box(scene,-8,.04,-70,2,.25,360,sideMat);box(scene,8,.04,-70,2,.25,360,sideMat);
for(let z=-245;z<110;z+=12)box(scene,0,.055,z,.17,.025,5.2,lineMat);
for(let side of [-1,1])for(let i=0;i<18;i++){
 const z=-235+i*19+(side===1?8:0),w=6+(i%3),h=5+(i%4)*1.5;
 const colors=[0xd4c2a2,0xe0d8c8,0xb9c1c2,0xc99d7e,0xd5c8b4];
 const b=box(scene,side*(13+w/2),h/2,z,w,h,11,mat(colors[i%colors.length]));
 // facade windows
 for(let floor=0;floor<Math.max(1,Math.floor(h/2.3));floor++)for(let col=0;col<2;col++){
  const win=box(scene,side*(13+w/2)+(col-.5)*2.4,1.4+floor*2.1,z+((side<0)?5.56:-5.56),1.05,1.1,.07,mat(0x30495a,.28,.15));
 }
 box(scene,side*(13+w/2),h+.12,z,w+.15,.22,11.15,mat(0xb8a995));
}
// low distant hills
for(let i=0;i<13;i++){const geo=new THREE.SphereGeometry(18+i%4*5,24,16);const m=new THREE.Mesh(geo,mat(0x66754d));m.scale.set(1.6,.42,.8);m.position.set(-120+i*20,-4,-270);scene.add(m)}
// street trees: trunk + foliage
for(let side of [-1,1])for(let i=0;i<14;i++){let z=-220+i*25;let x=side*10.2;box(scene,x,.9,z,.32,1.8,.32,mat(0x60452e));const crown=new THREE.Mesh(new THREE.SphereGeometry(1.4,14,10),mat(0x3c673e));crown.position.set(x,2.6,z);crown.castShadow=true;scene.add(crown)}
// car
const car=new THREE.Group();scene.add(car);car.position.set(0,.1,25);
const red=mat(0xa81712,.32,.25),glass=mat(0x243d4c,.22,.25),rubber=mat(0x111214),rim=mat(0x9da5aa,.25,.7);
box(car,0,.72,0,2.05,.72,4.35,red);box(car,0,1.35,-.25,1.68,.72,2.15,glass);
box(car,0,1.04,1.82,1.75,.22,.6,red);
for(const x of [-1,1])for(const z of [-1.45,1.45]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,24),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(x, .42,z);wheel.castShadow=true;car.add(wheel);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.25,20),rim);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);car.add(hub);
}
for(const x of [-.67,.67]){box(car,x,.76,-2.2,.42,.22,.06,mat(0xffedb0,.25));box(car,x,.76,2.2,.42,.22,.06,mat(0x9d1010,.3))}
const chase=new THREE.Vector3(0,5.2,10.5);camera.position.copy(car.position).add(chase);camera.lookAt(car.position);
let speed=0,steer=0;const keys={gas:false,brake:false,left:false,right:false};
const speedEl=document.querySelector('#speed');
document.querySelectorAll('button[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;b.classList.add('on');b.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{keys[k]=false;b.classList.remove('on')})});
addEventListener('keydown',e=>{const k={ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'}[e.key];if(k)keys[k]=true});
addEventListener('keyup',e=>{const k={ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'}[e.key];if(k)keys[k]=false});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);
 if(keys.gas)speed=Math.min(34,speed+17*dt);else if(keys.brake)speed=Math.max(0,speed-25*dt);else speed=Math.max(0,speed-3.5*dt);
 const turn=(keys.right?1:0)-(keys.left?1:0);if(speed>.3)car.rotation.y-=turn*1.45*dt*Math.min(speed/9,1);
 const forward=new THREE.Vector3(0,0,-1).applyQuaternion(car.quaternion);car.position.addScaledVector(forward,speed*dt);
 car.position.x=THREE.MathUtils.clamp(car.position.x,-4.8,4.8);
 const desired=car.position.clone().add(chase.clone().applyQuaternion(car.quaternion));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(car.position.clone().add(new THREE.Vector3(0,1.2,0)));
 speedEl.textContent=Math.round(speed*3.6)+' كم/س';
 renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
