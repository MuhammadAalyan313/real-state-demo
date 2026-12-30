import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SoftwareRenderer } from './software.js';
import {environmentTexture,enhanceExterior,enhanceApartment,buildCommon} from './details.js';
const $ = id=>document.getElementById(id);
const host=$('canvasHost'), viewport=$('viewport');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), pad=n=>String(n).padStart(2,'0');
let config={name:'Aurelia Residences',floors:14,units:4,style:'bronze',basePrice:25000000,overrides:{}};
try {const saved=JSON.parse(localStorage.getItem('vista-project')||'null');if(saved&&saved.floors>=3&&saved.floors<=30&&saved.units>=1&&saved.units<=8)config={...config,...saved};}catch{}
const unitsFor=f=>clamp(Number(config.overrides?.[f]||config.units)||config.units,1,8);
let floor=Math.min(8,config.floors), unit=1, mode='tower', intro=true, day=.28, roomIndex=0, tourTimer=null, lightsOn=true;
let actions=[],common=null,crouched=false,moveSpeed=1,showLabels=true,showMap=true,cutaway=true,measuring=false,measurePoints=[],measureLine=null,liftDest=floor,liftMoving=false,finish='sand',autoOrbit=false;
let savedFavorites=[];try{savedFavorites=JSON.parse(localStorage.getItem('vista-favorites-v2')||'[]');}catch{}const favorites=new Set(Array.isArray(savedFavorites)?savedFavorites:[]);const compareSet=new Set();
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(45,1,.08,450);
let renderer;
try {
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
 host.append(renderer.domElement);
}catch(e){renderer=new SoftwareRenderer();host.append(renderer.domElement);document.querySelector('.live-tag').title='Software 3D mode · WebGL unavailable';}
if(renderer.mode!=='software'){scene.environment=environmentTexture();scene.environmentIntensity=.88;}
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.055;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.16;controls.enablePan=true;controls.screenSpacePanning=true;
const ambient=new THREE.HemisphereLight(0xe6efff,0x766b5c,1.55);scene.add(ambient);
const sun=new THREE.DirectionalLight(0xffdfb1,3.55);sun.position.set(-35,70,42);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=50;sun.shadow.camera.bottom=-50;sun.shadow.camera.near=1;sun.shadow.camera.far=190;sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight(0xb8cde4,.95);fill.position.set(45,25,-35);scene.add(fill);
let ext=new THREE.Group(), apt=new THREE.Group(), skycity=new THREE.Group(), floorPick=[], selectedBands=[], walls=[], doors=[], indoorLights=[], roomFurniture=[], outdoorColliders=[], ceiling, lastTick=performance.now();
scene.add(ext,apt,skycity);
const rnd=(()=>{let s=12345;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;}})();
const tex=(kind,a,b,scaleX=1,scaleY=1)=>{
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,512,512);
 if(kind==='wood'){
   for(let y=0;y<512;y+=64){x.fillStyle=b;x.globalAlpha=.22+rnd()*.4;x.fillRect(0,y,512,62);x.globalAlpha=1;x.fillStyle='#39291755';x.fillRect(0,y,512,1);
    for(let j=0;j<65;j++){let yy=y+rnd()*64; x.strokeStyle=rnd()>.5?'#59391e24':'#fff2d724';x.lineWidth=.5+rnd()*1.3;x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(100,yy+rnd()*9-4,340,yy+rnd()*9-4,512,yy);x.stroke();}
    let offset=(Math.floor(y/64)%2)*100;for(let i=offset;i<512;i+=210){x.strokeStyle='#32201155';x.beginPath();x.moveTo(i,y);x.lineTo(i,y+64);x.stroke();}
   }
 }else if(kind==='stone'){
   for(let i=0;i<14000;i++){x.fillStyle=rnd()>.5?'#ffffff16':'#4e4f4320';let s=1+rnd()*3;x.fillRect(rnd()*512,rnd()*512,s,s);}
   for(let i=0;i<22;i++){x.strokeStyle='#736c5814';x.lineWidth=.5+rnd()*2;let y=rnd()*512;x.beginPath();x.moveTo(-10,y);x.bezierCurveTo(160,y-90,280,y+100,522,y-25);x.stroke();}
 }else if(kind==='tile'){
   for(let z=0;z<512;z+=128)for(let xx=0;xx<512;xx+=128){x.fillStyle=b;x.globalAlpha=rnd()*.18;x.fillRect(xx,z,127,127);}
   x.globalAlpha=1;x.strokeStyle='#77766c40';x.lineWidth=2;for(let j=0;j<512;j+=128){x.beginPath();x.moveTo(0,j);x.lineTo(512,j);x.moveTo(j,0);x.lineTo(j,512);x.stroke();}
 }else {for(let i=0;i<18000;i++){x.fillStyle=rnd()>.5?'#ffffff12':'#11111116';x.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1+rnd()*2);}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(scaleX,scaleY);t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return t;
};
const mat=(c,rough=.65,metal=0,opts={})=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,...opts});
const stone=mat(0xffffff,.77,0,{map:tex('stone','#c9c1ac','#a7a08f',3,3)}), white=mat(0xede9df,.84), plaster=mat(0xe8e1d3,.9), bronze=mat(0x957049,.38,.65), dark=mat(0x253c3a,.48,.3), black=mat(0x282c29,.55,.2), windowMat=mat(0x537685,.28,.25), glowWindow=mat(0xd0b385,.42,.15,{emissive:0xa55f23,emissiveIntensity:.08}), glass=mat(0x9dc0c8,.18,.1,{transparent:true,opacity:.2,depthWrite:false}), railglass=mat(0xb2d0d9,.18,.08,{transparent:true,opacity:.30,depthWrite:false}), concrete=mat(0xffffff,.88,0,{map:tex('stone','#dedbd0','#bbb7ae',4,4)}), wood=mat(0xffffff,.67,0,{map:tex('wood','#b89671','#b18455',3,3)}), walnut=mat(0xffffff,.69,0,{map:tex('wood','#7e624b','#573c24',2,2)}), timber=mat(0xb39b7b,.78), floorWood=mat(0xffffff,.72,0,{map:tex('wood','#c3a680','#ba9465',7,7)}), tile=mat(0xffffff,.77,0,{map:tex('tile','#dcd9ce','#aaa494',4,4)}), fabric=mat(0xffffff,.96,0,{map:tex('grain','#dad2c1','#b8ad94',2,2)}), greentextile=mat(0x435f4d,.95), warmtextile=mat(0xb88c54,.89), cream=mat(0xf0e7d8,.9), lawn=mat(0xffffff,1,0,{map:tex('grain','#6f8e55','#526842',16,16)}), pathMat=mat(0xffffff,.89,0,{map:tex('tile','#bdbab0','#9d998f',10,10)}), waterMat=mat(0x40aab4,.23,.27,{transparent:true,opacity:.9}), leafMats=[mat(0x365b37,.92),mat(0x52774c,.9),mat(0x76945a,.9)], bark=mat(0x6e5540,.9);
// PBR surface detail and procedural environment reflections in GPU mode.
for(const mm of [wood,walnut,floorWood,stone,concrete,tile,fabric]){mm.bumpMap=mm.map;mm.bumpScale=mm===fabric?.008:mm===floorWood?.012:.017;mm.envMapIntensity=.35;}
windowMat.envMapIntensity=1.1;glowWindow.envMapIntensity=.7;glass.envMapIntensity=1.0;
const rounded=new THREE.BoxGeometry(1,1,1,3,3,3);rounded.type='RoundedGeometry';{const pp=rounded.attributes.position;for(let i=0;i<pp.count;i++){let v=new THREE.Vector3(pp.getX(i),pp.getY(i),pp.getZ(i));let inner=new THREE.Vector3(clamp(v.x,-.38,.38),clamp(v.y,-.38,.38),clamp(v.z,-.38,.38));let normal=v.clone().sub(inner).normalize();v=inner.addScaledVector(normal,.12);pp.setXYZ(i,v.x,v.y,v.z);}rounded.computeVertexNormals();}
const geoBox=new THREE.BoxGeometry(1,1,1), geoSphere=new THREE.SphereGeometry(1,16,10), geoCylinder=new THREE.CylinderGeometry(1,1,1,16), geoLeaf=new THREE.IcosahedronGeometry(1,1);
function mesh(g,m,x,y,z,sx,sy,sz,parent,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
const box=(p,m,x,y,z,w,h,d,sh=true)=>mesh(geoBox,m,x,y,z,w,h,d,p,sh);
const sphere=(p,m,x,y,z,w,h,d,sh=true)=>mesh(geoSphere,m,x,y,z,w,h,d,p,sh);
const cyl=(p,m,x,y,z,r,h,sh=true)=>mesh(geoCylinder,m,x,y,z,r,h,r,p,sh);
function groupAt(p,x,y,z,angle=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g;}
function collision(list,x,z,w,d){list.push({x,z,w,d});}
function detailContext(){return {ext,apt,box,sphere,cyl,mat,groupAt,concrete,bronze,black,white,wood,stone,walnut,cream,fabric,greentextile,glass,leafMats,glowWindow,config,tree,collision,walls,outdoorColliders,actions,wall,wallX,wallZ,makeDoor};}
function tree(p,x,z,scale=1){const g=groupAt(p,x,0,z);cyl(g,bark,0,1.35*scale,0,.12*scale,2.7*scale);for(let i=0;i<6;i++){let a=i*2.4;mesh(geoLeaf,leafMats[i%3],Math.cos(a)*.65*scale,(2.65+i*.14)*scale,Math.sin(a)*.55*scale,1.0*scale,.9*scale,.99*scale,g,true);}return g;}
function potted(p,x,z,s=1){const g=groupAt(p,x,0,z);cyl(g,cream,0,.25*s,0,.22*s,.5*s);for(let i=0;i<7;i++){let a=i*2.4;const m=mesh(geoLeaf,leafMats[i%3],Math.cos(a)*.20*s,(.68+i*.06)*s,Math.sin(a)*.20*s,.13*s,.46*s,.16*s,g,false);m.rotation.z=Math.sin(a)*.5;m.rotation.x=Math.cos(a)*.5;}return g;}
function disposeGroup(g){g.clear();}
function buildCity(){
 skycity.clear();const citymat=[mat(0x9cafa9,.9),mat(0xb3bbb5,.9),mat(0x7d999b,.9)];
 for(let i=0;i<44;i++){let a=i/44*Math.PI*2,dist=90+rnd()*45,h=7+rnd()*28,x=Math.cos(a)*dist,z=Math.sin(a)*dist;
 box(skycity,citymat[i%3],x,h/2-1,z,5+rnd()*6,h,5+rnd()*6,false);
 if(i%4===0)box(skycity,concrete,x,h-1,z,2.5,2,2.8,false);}
 box(skycity,mat(0x91a28a,.98),0,-1.3,0,350,.6,350,false);
}
buildCity();
function buildExterior(){
 ext.clear();floorPick=[];selectedBands=[];outdoorColliders=[];
 const style=config.style==='silver';const frame=style?mat(0xb7c4c5,.3,.6):bronze, extStone=style?mat(0xcdd8d4,.7):stone;
 box(ext,lawn,0,-.20,0,63,.35,51,false);box(ext,pathMat,0,-.005,22,62,.13,6,false);
 box(ext,concrete,0,.12,0,29,.30,29);
 box(ext,extStone,0,1.2,0,19,2.2,17);box(ext,dark,0,1.15,8.55,13,1.75,.14,false);
 for(let x=-8;x<=8;x+=2)box(ext,frame,x,1.24,8.68,.13,2.0,.22);
 box(ext,extStone,0,2.45,0,21,.45,18.5);box(ext,frame,0,2.67,8.35,16,.09,.1);
 box(ext,concrete,0,1.12,10.35,10,.17,4.8);box(ext,extStone,0,3.05,10.6,10,.22,5.0);
 for(let x of [-4.7,4.7])box(ext,frame,x,1.55,12.6,.22,2.9,.22);
 box(ext,dark,0,1.45,8.71,3.2,2.7,.10,false);box(ext,glowWindow,0,1.4,8.82,2.8,2.5,.05,false);
 box(ext,frame,0,1.4,8.88,.08,2.5,.10,false);
 collision(outdoorColliders,0,0,21,19);
 const h=3.15, base=2.75;
 for(let i=0;i<config.floors;i++){
   const y=base+i*h, top=i===config.floors-1, w=14.2-(i>=config.floors-2?1.2:0), d=11.1-(i>=config.floors-2?.4:0), balcony=i%3===0?.92:.6;
   const g=groupAt(ext,0,y,0);
   box(g,extStone,0,.12,0,w+2*balcony,.24,d+2*balcony);
   box(g,dark,0,1.58,0,w-.12,2.85,d-.12,false);
   box(g,frame,0,3.03,0,w+2*balcony,.11,d+2*balcony);
   const n=6, nside=5;
   for(let j=0;j<n;j++){
     const x=-w/2+(j+.5)*w/n, col=(i+j)%7===0?glowWindow:windowMat;
     for(let s of [-1,1]){
       box(g,col,x,1.61,s*(d/2+.024),w/n-.10,2.62,.055,false);
       box(g,frame,x-w/n/2+.03,1.57,s*(d/2+.075),.10,2.9,.15,false);
       if(j%2===0)box(g,dark,x,1.65,s*(d/2+.067),.036,2.62,.06,false);
       box(g,frame,x,2.38,s*(d/2+.08),w/n-.12,.036,.07,false);
     }
   }
   for(let j=0;j<nside;j++){
     const z=-d/2+(j+.5)*d/nside;
     for(let s of [-1,1]){
       box(g,(i+j+2)%6===0?glowWindow:windowMat,s*(w/2+.027),1.60,z,.055,2.62,d/nside-.10,false);
       box(g,frame,s*(w/2+.075),1.57,z-d/nside/2+.03,.15,2.9,.10,false);
     }
   }
   for(let s of [-1,1]){
     box(g,railglass,0,.78,s*(d/2+balcony-.055),w+2*balcony,.99,.035,false);
     box(g,frame,0,1.29,s*(d/2+balcony-.055),w+2*balcony,.045,.07,false);
     box(g,railglass,s*(w/2+balcony-.055),.78,0,.035,.99,d+2*balcony,false);
     box(g,frame,s*(w/2+balcony-.055),1.29,0,.07,.045,d+2*balcony,false);
   }
   for(let x of [-w/2,w/2])for(let z of [-d/2,d/2])box(g,extStone,x,1.6,z,.26,2.87,.26,false);
   if(i%3===0){for(let x of [-w/2+.75,w/2-.75]){box(g,stone,x,.51,d/2+.35,1.1,.52,.58,false);sphere(g,leafMats[1],x,.85,d/2+.35,.49,.33,.32,false);}}
   if(top){box(g,extStone,0,3.21,0,w+1.6,.32,d+1.6);box(g,extStone,0,3.89,0,6.2,1.2,4.4);box(g,frame,0,4.55,0,6.7,.22,4.9);}
   const pick=box(g,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,1.56,0,w+2*balcony,3.13,d+2*balcony,false);pick.userData.floor=i+1;floorPick.push(pick);
   const band=new THREE.Group();g.add(band);
   const highlight=new THREE.MeshBasicMaterial({color:0xffd48c,transparent:true,opacity:.86});
   for(let s of [-1,1]){box(band,highlight,0,.26,s*(d/2+balcony+.035),w+2*balcony+.05,.10,.10,false);box(band,highlight,s*(w/2+balcony+.035),.26,0,.10,.10,d+2*balcony+.05,false);}
   band.visible=false;selectedBands.push(band);
 }
 // Terraced pool, garden, pergola and parking court.
 box(ext,concrete,17,.17,-6,9.2,.35,19);
 box(ext,mat(0x467881,.65),17,.29,-6,6.8,.10,15.2,false);
 box(ext,waterMat,17,.35,-6,6.55,.035,14.9,false);
 for(let s of [-1,1])box(ext,white,17+s*3.42,.41,-6,.17,.20,15.4,false);
 for(let s of [-1,1])box(ext,white,17,.41,-6+s*7.66,7,.20,.17,false);
 for(let j=0;j<4;j++){const g=groupAt(ext,21.7,.35,-11+j*2.5,Math.PI/2);box(g,wood,0,.12,0,.86,.24,1.8);box(g,cream,0,.32,0,.8,.22,1.62);const back=box(g,cream,0,.67,-.62,.8,.16,.65);back.rotation.x=.7;}
 for(let x of [-20,-13,11,25])for(let z of [-21,16]){if(!(x===11&&z===16))tree(ext,x,z,1.0+rnd()*.35);}
 for(let z of [-14,-6,3,11]){tree(ext,-19,z,.95+rnd()*.25);if(z>0)tree(ext,25,z,.9);}
 for(let j=0;j<9;j++){const x=-26+j*2.5;box(ext,stone,x,.38,16.3,1.6,.6,.9);sphere(ext,leafMats[2],x,.81,16.3,.8,.55,.45,false);}
 for(let x of [-16,-12,12,16]){box(ext,pathMat,x,.10,14,3,.2,8);box(ext,bronze,x,1.6,18,.11,3,.11);box(ext,glowWindow,x,3.18,18,.42,.18,.42,false);}
 const perg=groupAt(ext,-14,0,-9);box(perg,pathMat,0,.12,0,7,.22,7);
 for(let x of [-3,3])for(let z of [-3,3])box(perg,wood,x,1.7,z,.22,3.3,.22);
 for(let x=-3;x<=3;x+=.6)box(perg,wood,x,3.35,0,.17,.18,6.4);
 for(let x of [-2,2]){box(perg,wood,x,.4,0,.55,.14,4);box(perg,wood,x,.9,0,.13,.65,4);}
 const driveway=groupAt(ext,-13,0,20);for(let i=0;i<4;i++){box(driveway,concrete,i*3-4.5,.02,0,2.7,.05,5.2,false);box(driveway,white,i*3-5.9,.07,0,.08,.03,5.3,false);}
 enhanceExterior(detailContext());
 updateHighlight();
}
function updateHighlight(){scene.userData.revision=(scene.userData.revision||0)+1;selectedBands.forEach((b,i)=>b.visible=i===floor-1);}
const rooms=[
 {name:'Living room',area:'29 m²',x:-3.8,z:-2.6,cx:-2.65,cz:-.90,look:[-5.35,-3.2]},
 {name:'Kitchen',area:'17 m²',x:1.6,z:-2.4,cx:1.4,cz:-.7,look:[1.8,-4.7]},
 {name:'Bedroom 2',area:'18 m²',x:5.1,z:-2.5,cx:5.5,cz:-.2,look:[5,-3.5]},
 {name:'Master bedroom',area:'22 m²',x:-4.1,z:3.7,cx:-3.8,cz:2.6,look:[-4,5.1]},
 {name:'Bathroom',area:'10 m²',x:.5,z:3.8,cx:.7,cz:2.6,look:[.6,5]},
 {name:'Entrance',area:'15 m²',x:4.5,z:3.7,cx:4.7,cz:2.95,look:[4.7,.5]},
 {name:'Balcony',area:'15 m²',x:-3.6,z:-6.35,cx:-3.5,cz:-6.35,look:[-3.5,-20]},
 {name:'Common lobby',area:'Shared',x:1,z:7,cx:2.2,cz:6.75,look:[5.25,8.5]},
 {name:'Elevator',area:'Shared',x:5.25,z:9.8,cx:5.25,cz:9.75,look:[5.25,7]},
 {name:'Stairwell',area:'Shared',x:-5.15,z:8.0,cx:-5.25,cz:7.75,look:[-5.25,12]}
];
let roomModels=[];
const W=14,D=11,H=2.85;
function wall(x,z,w,d,height=H){const wallMesh=box(apt,plaster,x,height/2,z,w,height,d);wallMesh.userData.cutawayHeight=height;collision(walls,x,z,w,d);box(apt,walnut,x,.065,z,w+.015,.13,d+.02,false);}
function wallX(z,x1,x2){wall((x1+x2)/2,z,x2-x1,.13);}
function wallZ(x,z1,z2){wall(x,(z1+z2)/2,.13,z2-z1);}
function makeDoor(x,z,width,angle=0,label='door',slide=false){
 const g=groupAt(apt,x,0,z,angle);
 const leaf=new THREE.Group();g.add(leaf);
 const panel=box(leaf,walnut,width/2,1.04,0,width-.035,2.08,.065);
 box(leaf,bronze,width-.14,1.03,.06,.16,.035,.045,false);box(leaf,bronze,width-.14,1.03,-.06,.16,.035,.045,false);
 box(g,walnut,-.035,1.1,0,.09,2.2,.17);box(g,walnut,width+.035,1.1,0,.09,2.2,.17);box(g,walnut,width/2,2.15,0,width+.16,.13,.17);
 box(g,plaster,width/2,2.55,0,width+.03,.60,.13);
 if(slide){panel.material=glass;panel.castShadow=false;}
 const d={g,leaf,panel,x,z,width,angle,label,open:false,progress:0,slide};doors.push(d);return d;
}
function dividerX(z,start,end,opening,width,label,angle=0){wallX(z,start,opening);wallX(z,opening+width,end);makeDoor(opening,z,width,angle,label);}
function windowX(z,x1,x2,full=false){const len=x2-x1,x=(x1+x2)/2,height=full?2.55:1.8,bot=full?.08:.8;
 box(apt,plaster,x,bot/2,z,len,bot,.16);box(apt,plaster,x,(2.85+bot+height)/2,z,len,2.85-bot-height,.16);
 box(apt,glass,x,bot+height/2,z,len,height,.035,false);
 for(let i=0;i<=Math.ceil(len/1.45);i++){let xx=x1+len*i/Math.ceil(len/1.45);box(apt,black,xx,bot+height/2,z,.065,height,.12,false);}
 box(apt,black,x,bot,z,len,.06,.12,false);box(apt,black,x,bot+height,z,len,.06,.12,false);collision(walls,x,z,len,.10);
}
function windowZ(x,z1,z2){let len=z2-z1,z=(z1+z2)/2;box(apt,plaster,x,.39,z,.16,.78,len);box(apt,plaster,x,2.67,z,.16,.36,len);box(apt,glass,x,1.65,z,.035,1.77,len,false);for(let i=0;i<=Math.ceil(len/1.4);i++)box(apt,black,x,1.65,z1+len*i/Math.ceil(len/1.4),.12,1.77,.065,false);collision(walls,x,z,.1,len);}
function rug(p,x,z,w,d,m=fabric){box(p,m,x,.028,z,w,.045,d,false);}
function sofa(p,x,z,len=2.75,a=0,m=fabric){
 const g=groupAt(p,x,.02,z,a);box(g,walnut,0,.16,0,len,.2,.85);
 box(g,m,0,.34,0,len,.3,.91);box(g,m,0,.67,.33,len,.58,.25);
 for(let j=0;j<3;j++)mesh(rounded,m,-len/2+(j+.5)*len/3,.53,-.07,len/3-.055,.18,.66,g);
 for(let s of [-1,1])mesh(rounded,m,s*(len/2-.12),.54,0,.23,.4,.91,g);
 for(let j=0;j<3;j++){const c=mesh(rounded,j%2===0?greentextile:warmtextile,-len/2+(j+.5)*len/3,.76,.26,.43,.4,.15,g);c.rotation.x=-.15;}
 if(p===apt)collision(walls,x,z,Math.abs(Math.cos(a))*len+Math.abs(Math.sin(a))*.91,Math.abs(Math.sin(a))*len+Math.abs(Math.cos(a))*.91);return g;
}
function coffee(p,x,z,w=1.35,d=.75){box(p,walnut,x,.32,z,w,.12,d);for(let a of [-1,1])for(let b of [-1,1])box(p,black,x+a*(w/2-.13),.16,z+b*(d/2-.12),.05,.28,.05);box(p,cream,x+.12,.405,z-.08,.26,.035,.18,false);cyl(p,bronze,x-.35,.43,z+.10,.09,.12,false);if(p===apt)collision(walls,x,z,w,d);}
function bed(p,x,z,w=2.1,a=0){
 const g=groupAt(p,x,0,z,a);
 box(g,walnut,0,.25,0,w,.4,2.38);box(g,cream,0,.55,0,w-.12,.26,2.16);box(g,greentextile,0,.73,-.27,w-.1,.105,1.52);box(g,fabric,0,.84,-.83,w-.15,.07,.52);box(g,timber,0,.84,1.14,w+.12,1.10,.13);
 for(let s of [-1,1]){mesh(rounded,cream,s*w*.23,.78,.74,w*.43,.18,.47,g);box(g,walnut,s*(w/2+.38),.30,.79,.55,.56,.55);cyl(g,bronze,s*(w/2+.38),.65,.79,.035,.24);cyl(g,cream,s*(w/2+.38),.80,.79,.17,.23);}
 collision(walls,x,z,Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*2.38,Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*2.38);
}
function chair(p,x,z,a=0){const g=groupAt(p,x,0,z,a);box(g,walnut,0,.44,0,.47,.10,.48);box(g,fabric,0,.52,0,.45,.10,.45);box(g,walnut,0,.72,.21,.47,.43,.065);for(let s of [-1,1])for(let t of [-1,1])box(g,walnut,s*.18,.22,t*.18,.045,.44,.045);return g;}
function pendant(x,z,y=2.51){cyl(apt,black,x,y+.12,z,.018,.22,false);cyl(apt,bronze,x,y-.07,z,.29,.15,false);cyl(apt,glowWindow,x,y-.16,z,.24,.035,false);}
function art(p,x,y,z,w,h,a=0){const g=groupAt(p,x,y,z,a);box(g,walnut,0,0,0,w,h,.05,false);box(g,cream,0,0,.031,w-.07,h-.07,.02,false);box(g,warmtextile,-w*.12,0,.045,w*.27,h*.54,.019,false);sphere(g,greentextile,w*.16,h*.10,.05,w*.15,h*.18,.017,false);}
function buildApartment(){
 apt.clear();walls=[];doors=[];indoorLights=[];roomModels=[];actions=[];lightsOn=true;
 box(apt,concrete,0,-.24,-.55,14.6,.42,12.6);
 box(apt,floorWood,0,-.017,0,W,.035,D,false);box(apt,tile,1.65,.007,-2.5,3.3,.04,5.8,false);box(apt,tile,.5,.014,3.8,3.2,.04,3.4,false);box(apt,stone,-3.5,.015,-6.35,7,.045,1.75,false);
 // North exterior, balcony access and glazing.
 wallX(-5.5,-7,-6.4);windowX(-5.5,-6.4,-4.3,true);makeDoor(-4.3,-5.5,1.3,0,'balcony door',true);windowX(-5.5,-3,0,true);windowX(-5.5,0,3.3);windowX(-5.5,3.3,7);
 // South, east and west walls.
 windowX(5.5,-7,-1.1);wallX(5.5,-1.1,2.1);wallX(5.5,2.1,3.8);makeDoor(3.8,5.5,1.2,0,'entry door');wallX(5.5,5,7);
 windowZ(-7,-5.5,.5);wallZ(-7,.5,2.1);windowZ(-7,2.1,5.5);windowZ(7,-5.5,.5);wallZ(7,.5,5.5);
 // Internal partitions and connected hall.
 dividerX(.5,-7,0,-2.3,1.2,'living room door');dividerX(.5,0,3.3,.9,1.05,'kitchen door');dividerX(.5,3.3,7,4.65,1.08,'bedroom door');
 wallZ(0,-5.5,.5);wallZ(3.3,-5.5,.5);
 dividerX(2.1,-7,-1.1,-3.9,1.10,'master bedroom door');dividerX(2.1,-1.1,2.1,.1,.95,'bathroom door');
 wallZ(-1.1,2.1,5.5);wallZ(2.1,2.1,5.5);wallX(2.1,2.1,3.2);wallX(2.1,5.9,7);
 // balcony rail and outdoor furniture
 for(let x of [-7,0]){box(apt,railglass,x,.62,-6.35,.05,1.2,1.75,false);box(apt,bronze,x,1.24,-6.35,.09,.06,1.75,false);collision(walls,x,-6.35,.05,1.75);}
 box(apt,railglass,-3.5,.62,-7.23,7,1.2,.05,false);box(apt,bronze,-3.5,1.24,-7.23,7,.06,.09,false);collision(walls,-3.5,-7.23,7,.05);potted(apt,-6.6,-6.8,.75);chair(apt,-5.8,-6.4,Math.PI/2);chair(apt,-1.5,-6.4,-Math.PI/2);cyl(apt,wood,-2.6,.52,-6.35,.38,.10);
 // Living room.
 rug(apt,-3.9,-2.5,4.5,3.2);sofa(apt,-6.18,-2.65,3.55,-Math.PI/2);coffee(apt,-4.38,-2.7,1.45,.8);sofa(apt,-4.65,-.10,1.65,0,greentextile);
 box(apt,walnut,-.47,.42,-2.42,.60,.62,2.7);box(apt,black,-.14,1.32,-2.42,.10,1.1,1.95);box(apt,mat(0x182f3a,.34,.15),-.205,1.32,-2.42,.015,1.02,1.87,false);potted(apt,-.6,-4.4,.85);potted(apt,-6.5,-.2,.72);
 art(apt,-6.88,1.66,-2.2,1.1,.8,Math.PI/2);pendant(-4,-2.7);
 // Kitchen.
 for(let x of [.45,1.25,2.05,2.85]){box(apt,walnut,x,.45,-5.12,.76,.86,.63);box(apt,bronze,x,.71,-4.77,.28,.04,.04,false);box(apt,walnut,x,2.12,-5.19,.77,.75,.42);}
 box(apt,stone,1.65,.91,-5.12,3.24,.10,.67);box(apt,black,2.45,.974,-5.12,.51,.02,.48,false);cyl(apt,bronze,.72,1.1,-5.1,.027,.31,false);
 box(apt,stone,.65,.97,-5.12,.5,.025,.35,false);box(apt,dark,.65,.994,-5.12,.37,.025,.24,false);
 box(apt,walnut,1.65,.44,-2.8,2.15,.85,.85);box(apt,stone,1.65,.91,-2.8,2.24,.10,.97);collision(walls,1.65,-2.8,2.25,.98);collision(walls,1.65,-5.1,3.2,.7);
 for(let x of [1,2.2]){cyl(apt,bronze,x,.39,-1.98,.20,.78);cyl(apt,fabric,x,.82,-1.98,.26,.11);pendant(x,-2.8);}
 box(apt,mat(0xb9c1bd,.3,.65),2.84,1.02,-4,.73,2.02,.68);box(apt,black,2.84,1.35,-3.64,.59,.055,.05,false);
 // Bedrooms.
 rug(apt,5.1,-2.6,3.2,3.8);bed(apt,5.15,-3.25,1.65,Math.PI);box(apt,walnut,6.65,.42,-.7,.55,.8,1.15);potted(apt,6.55,-4.7,.68);art(apt,5.08,1.72,-5.39,1.15,.65);pendant(5.2,-2.8);
 rug(apt,-4.2,3.9,5.0,3.1);bed(apt,-4.45,4.04,2.25);box(apt,walnut,-1.50,1.15,4.1,.67,2.3,2.42);collision(walls,-1.5,4.1,.67,2.42);for(let z of [3.3,4.1,4.9])box(apt,bronze,-1.86,1.2,z,.05,.23,.06);art(apt,-4.4,1.88,5.38,1.75,.65,Math.PI);pendant(-4.2,3.7);
 // Bathroom.
 box(apt,white,-.55,.42,4.8,.85,.75,1.15);box(apt,stone,-.55,.84,4.8,.92,.12,1.21);box(apt,black,-.55,.91,4.8,.49,.04,.30,false);cyl(apt,bronze,-.55,1.0,5.16,.025,.20);box(apt,mat(0x9eb5b9,.18,.8),-.98,1.69,4.8,.045,.81,1.1,false);
 box(apt,white,1.46,.27,4.64,.47,.53,.67);sphere(apt,white,1.46,.50,4.54,.32,.12,.43);box(apt,white,1.46,.7,5.07,.48,.44,.23);box(apt,glass,1.16,1.18,3.72,.05,2.3,1.25,false);box(apt,black,1.16,1.18,3.09,.07,2.3,.06,false);
 // Entrance and hall.
 box(apt,walnut,6.6,.93,4.0,.58,1.83,2.6);collision(walls,6.6,4,.58,2.6);box(apt,cream,3.2,.33,4.87,1.25,.60,.46);potted(apt,2.65,5.01,.7);art(apt,4.6,1.65,5.40,1.1,.75,Math.PI);
 box(apt,walnut,-6.4,.43,1.45,.7,.8,.42);potted(apt,-6.42,1.42,.46);
 // Ceiling is visible only in first-person. Indoor points illuminate the scene.
 ceiling=box(apt,white,0,2.93,0,W,.13,D,false);ceiling.visible=false;
 for(let r of rooms.slice(0,6)){const l=new THREE.PointLight(0xffdeb0,4.0,6,2);l.position.set(r.x,2.53,r.z);apt.add(l);indoorLights.push(l);}
 enhanceApartment(detailContext());common=buildCommon(detailContext());
 for(let d of doors){d.open=false;d.progress=0;}
}
buildExterior();buildApartment();
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2(), keys={};const player=new THREE.Vector3(4.5,1.66,4.4);
let yaw=0,pitch=0, dragging=false, startPointer={x:0,y:0}, prevPointer={x:0,y:0}, joy={x:0,y:0}, tween=null, nearestDoor=null, lastToast, isWalking=false;

const statusFor=(f,u)=> (f*3+u*7)%11===0?'Sold':(f+u*3)%8===0?'Reserved':'Available';
const currency=v=>'PKR '+(v/1e6).toFixed(2).replace(/0$/,'').replace(/\.$/,'')+'M';
const priceFor=(f,u)=>(Number(config.basePrice)||25000000)+(f-1)*425000+(u-1)*750000;
const unitPrice=()=>priceFor(floor,unit);
const keyFor=(f,u)=>config.name+'|'+pad(f)+pad(u);
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(lastToast);lastToast=setTimeout(()=>$('toast').classList.remove('show'),2200);}
function currentUnit(){return pad(floor)+pad(unit);}
function renderData(){
 $('headerName').textContent=config.name;document.querySelector('#intro .eyebrow').textContent=config.name.toUpperCase();document.title='VISTA | '+config.name;
 $('statFloors').textContent=config.floors;$('statUnits').textContent=Array.from({length:config.floors},(_,i)=>unitsFor(i+1)).reduce((a,b)=>a+b,0);
 let count=0;for(let f=1;f<=config.floors;f++)for(let u=1;u<=unitsFor(f);u++)if(statusFor(f,u)==='Available')count++;
 $('statAvailable').textContent=count;
 $('floorList').innerHTML='';
 for(let f=config.floors;f>=1;f--){let b=document.createElement('button');b.className='level'+(f===floor?' selected':'');b.textContent=pad(f);b.setAttribute('aria-label','Level '+f);b.onclick=()=>selectFloor(f,true);$('floorList').append(b);}
 $('unitHeading').textContent='Residences · Level '+pad(floor);$('unitCount').textContent=unitsFor(floor)+' '+(unitsFor(floor)===1?'home':'homes');
 $('units').innerHTML='';
 for(let u=1;u<=unitsFor(floor);u++){
   const b=document.createElement('button'),s=statusFor(floor,u);if($('availableOnly').checked&&s!=='Available')continue;b.className='unit'+(unit===u?' selected':'');b.innerHTML='<strong>Home '+pad(floor)+pad(u)+'</strong><small>2 bed · 1,620 ft²</small><span class="status '+s.toLowerCase()+'">'+s+'</span>';b.onclick=()=>{unit=u;renderData();updateHighlight();};$('units').append(b);
 }
 $('selectedSummary').textContent='LEVEL '+pad(floor)+' · HOME '+pad(unit);$('floatN').textContent=pad(floor);$('floatName').textContent='Level '+pad(floor);$('floatStat').textContent=unitsFor(floor)+' residences';$('favoriteBtn').textContent=favorites.has(keyFor(floor,unit))?'♥ Residence saved':'♡ Save residence';
 $('unitRef').textContent='Residence '+currentUnit();let st=statusFor(floor,unit);$('unitStatus').textContent=st;$('unitStatus').parentElement.style.color=st==='Available'?'#417858':st==='Sold'?'#a05c4e':'#a67a30';
 $('price').textContent=currency(unitPrice());$('bookingUnit').textContent=config.name+' · Residence '+currentUnit()+' · Level '+floor;
 $('roomList').innerHTML='';rooms.forEach((r,i)=>{const b=document.createElement('button');b.className='room';b.innerHTML='<span class="num">'+(i+1)+'</span><strong>'+r.name+'</strong><small>'+r.area+'</small><span>›</span>';b.onclick=()=>enterRoom(i);$('roomList').append(b);});
 $('roomLabels').innerHTML='';rooms.forEach((r,i)=>{const b=document.createElement('button');b.className='room-label';b.innerHTML='<b>'+(i+1)+'</b>'+r.name;b.onclick=()=>enterRoom(i);$('roomLabels').append(b);});
 updateHighlight();updatePayment();renderActions();
}
function selectFloor(f,focus=false){floor=clamp(f,1,config.floors);unit=1;intro=false;renderData();updateUI();if(mode==='tower'&&focus){const target=controls.target.clone();target.y=2.75+(floor-.5)*3.15;const pos=camera.position.clone();pos.y+=clamp(target.y-controls.target.y,-9,9)*.65;animateCamera(pos,target,700);}}
function animateCamera(pos,target,duration=900){tween={start:performance.now(),duration,from:camera.position.clone(),to:pos.clone(),fromT:controls.target.clone(),toT:target.clone()};}
function orbitTo(pos,target,instant=false){controls.enabled=true;controls.enablePan=true;controls.minDistance=4;controls.maxDistance=160;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.1;controls.autoRotate=false;
 if(instant){tween=null;camera.position.copy(pos);controls.target.copy(target);controls.update();}else animateCamera(pos,target);}
function exteriorCamera(instant=false){
 const h=config.floors*3.15+3.5,aspect=camera.aspect;
 let d=Math.max(h*.98,51);if(aspect<.85)d*=1.10;
 orbitTo(new THREE.Vector3(d*.76,h*.61,d*.98),new THREE.Vector3(0,h*.47,0),instant);
 controls.minDistance=h*.36;controls.maxDistance=h*3.1;
}
function planCamera(instant=false){const d=camera.aspect<.85?34:25;orbitTo(new THREE.Vector3(14,25,d),new THREE.Vector3(0,-.1,2.8),instant);controls.minDistance=10;controls.maxDistance=43;controls.maxPolarAngle=Math.PI*.43;}
function setLook(tx,tz){yaw=Math.atan2(-(tx-player.x),-(tz-player.z));pitch=0;}
function lookAtPlayer(){camera.position.copy(player);camera.rotation.set(pitch,yaw,0,'YXZ');}
function movePlayer(x,z){player.set(x,1.65,z);lookAtPlayer();}
function enterRoom(i=0){roomIndex=clamp(i,0,rooms.length-1);stopGuide(false);setMode('walk',roomIndex);}
function setMode(next,room=0,initial=false){if(document.pointerLockElement)document.exitPointerLock();
 if(liftMoving)return;mode=next;tween=null;autoOrbit=false;controls.autoRotate=false;clearMeasurement();intro=next==='tower'&&initial;
 ext.visible=next==='tower'||next==='grounds';apt.visible=next==='plan'||next==='walk';ceiling.visible=next==='walk';common.commonCeiling.visible=next==='walk';common.cabinCeiling.visible=next==='walk';applyCutaway();
 isWalking=next==='walk'||next==='grounds';skycity.visible=next!=='plan';skycity.position.y=apt.visible?-(floor*3.15+3):0;
 controls.enabled=!isWalking;
 if(next==='tower'){camera.fov=45;camera.updateProjectionMatrix();exteriorCamera(true);}
 else if(next==='plan'){camera.fov=47;camera.updateProjectionMatrix();planCamera(true);}
 else if(next==='walk'){
   camera.fov=77;camera.updateProjectionMatrix();const r=rooms[room];player.set(r.cx,eyeHeight()+surfaceY(r.cx,r.cz),r.cz);setLook(r.look[0],r.look[1]);lookAtPlayer();roomIndex=room;
 }else{
   camera.fov=69;camera.updateProjectionMatrix();player.set(0,1.65,18);setLook(0,0);lookAtPlayer();
 }
 updateUI();updateLighting();
}
function updateUI(){
 const tw=mode==='tower', pl=mode==='plan', wa=mode==='walk', gr=mode==='grounds';
 $('towerPanel').hidden=!tw;$('unitPanel').hidden=!(pl||wa);$('groundsPanel').hidden=!gr;$('sideBack').hidden=tw;
 $('panelTitle').innerHTML=tw?'Find your<br>perspective.':pl?'Your home,<br>revealed.':wa?'Feel at<br>home.':'Beyond<br>your home.';
 $('viewLabel').textContent=(tw?'EXTERIOR':pl?'DOLLHOUSE':wa?'FIRST PERSON':'GROUNDS')+(renderer.mode==='software'?' · CPU':'');
 $('viewHint').textContent=tw?'Drag to orbit · Scroll to zoom · Click a floor':pl?'Drag to orbit · Click room labels to enter':'WASD / joystick to move · Drag to look · E to interact';
 $('intro').hidden=!(tw&&intro&&window.innerWidth>500);
 $('floatN').textContent=pad(floor);$('floorFloat').hidden=!tw||intro||!showLabels;
 $('roomLabels').hidden=!pl||!showLabels;$('walkOverlay').hidden=!isWalking;$('minimap').hidden=!wa||!showMap;$('lightsBtn').hidden=!wa;
 $('zoomIn').hidden=isWalking;$('zoomOut').hidden=isWalking;$('cameraPresets').hidden=isWalking;$('crouchBtn').hidden=!isWalking;$('pointerBtn').hidden=!isWalking;$('fovSlider').value=Math.round(camera.fov);$('fovOut').textContent=Math.round(camera.fov)+'°';
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
 $('primaryAction').innerHTML=tw?'Open selected residence <span>›</span>':pl?'Walk inside <span>›</span>':wa?'Book this residence <span>›</span>':'Enter building lobby <span>›</span>';
}
function updateLighting(){
 scene.userData.revision=(scene.userData.revision||0)+1;scene.userData.indoorLights=(mode==='walk'||mode==='plan')&&lightsOn;
 const night=day>0.61?(day-.61)/.39:0,sunset=Math.max(0,1-Math.abs(day-.60)/.2), sky=new THREE.Color(0xaac8d5).lerp(new THREE.Color(0xe5b68c),sunset*.63).lerp(new THREE.Color(0x16283e),night);
 scene.background=sky;scene.fog=new THREE.Fog(sky,65,245);
 const aptMode=mode==='walk'||mode==='plan';
 ambient.intensity=aptMode?1.95-night*.84:2.05-night*1.72;
 sun.intensity=(aptMode?2.0:3.25)*(1-night*.95);sun.color.set(0xffebcb).lerp(new THREE.Color(0xffab66),sunset*.5);sun.position.set(-35+day*74,52-day*24,45);sun.target.position.set(0,aptMode?0:config.floors*1.2,0);
 fill.intensity=aptMode?.8:.65-night*.3;
 const extent=aptMode?15:Math.max(35,config.floors*2.4);sun.shadow.camera.left=-extent;sun.shadow.camera.right=extent;sun.shadow.camera.top=extent;sun.shadow.camera.bottom=-extent;sun.shadow.camera.updateProjectionMatrix();
 windowMat.color.set(0x547985).lerp(new THREE.Color(0x20384e),night);glowWindow.emissiveIntensity=.06+night*1.65;
 indoorLights.forEach(l=>l.intensity=lightsOn?3.5+night*12:0);
 const min=6*60+day*17*60,h=Math.floor(min/60),m=Math.floor(min%60);$('timeText').textContent=(h%12||12)+':'+pad(m)+(h>=12?' PM':' AM');
}
function updatePayment(){const pct=Number($('downSlider').value);const v=unitPrice(),term=Number($('termSelect').value)||36;$('downLabel').textContent=pct+'%';$('payBreakdown').innerHTML='Indicative price: <strong>'+currency(v)+'</strong><br>Down payment: <strong>'+currency(v*pct/100)+'</strong><br>'+term+' monthly installments: <strong>PKR '+Math.round(v*(1-pct/100)/term).toLocaleString()+'</strong>';}
function collides(x,z){
 const radius=.22;
 if(mode==='grounds'){
   if(Math.abs(x)>30||Math.abs(z)>24)return true;
   return outdoorColliders.some(b=>Math.abs(x-b.x)<b.w/2+radius&&Math.abs(z-b.z)<b.d/2+radius);
 }
 if(x<-6.8||x>6.8||z>13.55||z< -7.0||z< -5.35&&x>-.12)return true;
 if(z>8.55){const onStair=x<-3.49;const inLift=x>4.35&&x<6.15&&z<10.85;if(!onStair&&!inLift)return true;if(onStair&&z>8.83&&x> -5.27&&x< -5.12)return true;}
 if(walls.some(b=>Math.abs(x-b.x)<b.w/2+radius&&Math.abs(z-b.z)<b.d/2+radius))return true;
 return doors.some(d=>{
   // Exact movable door leaf segment; the open leaf rotates about the hinge.
   let a=d.angle-d.progress*Math.PI*.50, ex=d.x+Math.cos(a)*d.width,ez=d.z-Math.sin(a)*d.width;
   if(d.slide)return d.progress<.8&&Math.abs(x-d.x-d.width/2)<d.width/2+radius&&Math.abs(z-d.z)<radius+.035;
   let dx=ex-d.x,dz=ez-d.z,t=clamp(((x-d.x)*dx+(z-d.z)*dz)/(dx*dx+dz*dz),0,1);
   return Math.hypot(x-d.x-t*dx,z-d.z-t*dz)<radius+.035;
 });
}
function toggleDoor(d){if(!d){toast(mode==='grounds'?'Explore the landscaped grounds.':'Move closer to an interactive object.');return;}d.open=!d.open;toast((d.open?'Opened ':'Closed ')+d.label);}
function eyeHeight(){return crouched?1.15:1.65;}
function surfaceY(x,z){if(mode==='walk'&&x< -3.48&&z>8.65){let progress=clamp((z-8.65)/.29,0,15),step=Math.ceil(progress)*.21;return x < -5.2?step:-step;}return 0;}
function nearestObject(){if(mode!=='walk')return null;let best=null,score=2.35;for(const a of actions){let dx=a.x-player.x,dz=a.z-player.z,d=Math.hypot(dx,dz),f=(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/Math.max(.01,d);let s=d+(1-f)*.55;if(d<2.5&&f>-.1&&s<score){score=s;best=a;}}return best;}
function doAction(a){if(!a)return;if(a.special==='lift'){openLift();return;}a.state=!a.state;a.apply(a.state);scene.userData.revision=(scene.userData.revision||0)+1;renderActions();toast(a.name+' · '+(a.state?'active / open':'inactive / closed'));}
function enterBuilding(){floor=1;unit=1;renderData();setMode('walk',7);toast('Entered building · Level 01 lobby');}
function interact(){if(liftMoving)return;if(mode==='grounds'&&Math.hypot(player.x,player.z-12.5)<5){enterBuilding();return;}const obj=nearestObject(),d=nearestDoor;if(obj&&(!d||Math.hypot(obj.x-player.x,obj.z-player.z)<Math.hypot(d.x+d.width/2-player.x,d.z-player.z))){doAction(obj);}else toggleDoor(d);}
function renderActions(){const container=$('objectList');if(!container)return;container.innerHTML='';for(const a of actions){const b=document.createElement('button');b.className='object-button'+(a.state?' active':'');b.innerHTML='<strong>'+a.name+'</strong><small>'+(a.state?a.on:a.off)+'</small>';b.onclick=()=>doAction(a);container.append(b);}}
function applyCutaway(){apt.children.forEach(o=>{if(o.userData.cutawayHeight){let h=o.userData.cutawayHeight,hh=mode==='plan'&&cutaway?Math.min(1.2,h):h;o.position.y=hh/2;o.scale.y=hh;}});scene.userData.revision=(scene.userData.revision||0)+1;}
function moveLevelByStairs(delta){if(floor+delta<1||floor+delta>config.floors){player.z=12.8;toast(delta>0?'You are on the highest residential floor.':'You are on the lowest residential floor.');return;}floor+=delta;unit=Math.min(unit,unitsFor(floor));renderData();skycity.position.y=-(floor*3.15+3);player.set(-5.25,eyeHeight(),7.70);setLook(0,7);lookAtPlayer();updateLighting();toast('Arrived on level '+pad(floor)+' via stairs');}
function openLift(){if(liftMoving)return;liftDest=floor;$('liftCurrent').textContent=pad(floor);$('liftDest').textContent=pad(liftDest);$('liftLevels').innerHTML='';for(let f=config.floors;f>=1;f--){let b=document.createElement('button');b.className='level'+(f===liftDest?' selected':'');b.textContent=pad(f);b.setAttribute('aria-label','Elevator level '+f);b.onclick=()=>{liftDest=f;$('liftDest').textContent=pad(f);[...$('liftLevels').children].forEach(el=>el.classList.toggle('selected',el===b));};$('liftLevels').append(b);}$('liftDialog').showModal();}
function travelLift(){if(liftMoving)return;let dest=liftDest;$('liftDialog').close();stopGuide();setMode('walk',8);common.liftDoor.open=false;liftMoving=true;$('travelStatus').hidden=false;$('liftProgress').value=0;const start=performance.now(),from=floor,duration=clamp(1000+Math.abs(dest-from)*170,1100,3600);const timer=setInterval(()=>{let p=clamp((performance.now()-start)/duration,0,1);$('liftProgress').value=p*100;$('travelText').textContent='Elevator · Level '+pad(Math.round(from+(dest-from)*p));if(p>=1){clearInterval(timer);floor=dest;unit=Math.min(unit,unitsFor(floor));liftMoving=false;renderData();skycity.position.y=-(floor*3.15+3);common.liftDoor.open=true;scene.userData.revision++;$('travelStatus').hidden=true;updateLighting();toast('Elevator arrived at level '+pad(floor));}},50);}

function findNearDoor(){if(mode!=='walk')return null;let best=null,dist=2.5;for(let d of doors){const x=d.x+d.width/2,z=d.z,dx=x-player.x,dz=z-player.z,v=Math.hypot(dx,dz),facing=(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/Math.max(.01,v);if(v<2.5&&facing>-.14){const score=v+(1-facing)*.55;if(score<dist){best=d;dist=score;}}}return best;}
function stopGuide(announce=false){if(tourTimer){clearInterval(tourTimer);tourTimer=null;$('guideBtn').innerHTML='<span class="modeicon">▷</span><span>Guided tour</span>';if(announce)toast('Guided tour stopped');}}
function guide(){if(tourTimer){stopGuide(true);return;}let i=0;setMode('walk',0);$('guideBtn').innerHTML='<span class="modeicon">Ⅱ</span><span>Stop tour</span>';toast('Guided tour · room by room');tourTimer=setInterval(()=>{i++;if(i>=rooms.length){stopGuide();setMode('tower');toast('Tour complete');return;}setMode('walk',i);},5000);}
function projectPoint(v){const p=v.clone().project(camera);return {x:(p.x*.5+.5)*viewport.clientWidth,y:(-.5*p.y+.5)*viewport.clientHeight,visible:p.z>=-1&&p.z<=1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};}
function labelPositions(){
 if(mode==='tower'&&!intro){const p=projectPoint(new THREE.Vector3(8,2.75+(floor-.45)*3.15,5));const el=$('floorFloat');el.style.left=clamp(p.x+12,10,Math.max(10,viewport.clientWidth-el.offsetWidth-12))+'px';el.style.top=clamp(p.y-24,65,viewport.clientHeight-110)+'px';}
 if(mode==='plan'){[...$('roomLabels').children].forEach((b,i)=>{const r=rooms[i],p=projectPoint(new THREE.Vector3(r.x,.9,r.z));b.style.left=p.x+'px';b.style.top=p.y+'px';b.style.visibility=p.visible?'visible':'hidden';});}
}
function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();
function drawMinimap(){
 const c=$('mapCanvas'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#304c41';g.fillRect(5,5,140,110);
 const map=(x,z)=>[(x+7)*9.5+8,(z+7.3)*5.1+5];
 g.strokeStyle='#b5c9b8';g.lineWidth=1.2;
 for(const b of walls){if(b.w<.18||b.d<.18){let [x,y]=map(b.x-b.w/2,b.z-b.d/2);g.strokeRect(x,y,Math.max(1,b.w*9.5),Math.max(1,b.d*5.1));}}
 for(let d of doors){let [x,y]=map(d.x,d.z);g.fillStyle=d.open?'#7abb8e':'#d9aa72';g.fillRect(x,y,d.width*9.5,2);}
 let [x,y]=map(player.x,player.z);g.fillStyle='#ffdc81';g.beginPath();g.arc(x,y,3.5,0,Math.PI*2);g.fill();g.strokeStyle='#fff5c3';g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(yaw)*11,y-Math.cos(yaw)*11);g.stroke();
}
function frame(t){
 requestAnimationFrame(frame);const dt=Math.min((t-lastTick)/1000,.05);lastTick=t;
 if(tween&&!isWalking){const f=clamp((t-tween.start)/tween.duration,0,1),e=1-Math.pow(1-f,3);camera.position.lerpVectors(tween.from,tween.to,e);controls.target.lerpVectors(tween.fromT,tween.toT,e);if(f===1)tween=null;}
 if(!isWalking){controls.update();}
 else{
   const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
   const strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
   const speed=(mode==='grounds'?4.3:2.8)*(keys.shift?1.75:1)*moveSpeed*(crouched?.65:1);
   if(!liftMoving&&Math.abs(forward)+Math.abs(strafe)>.025){
     const len=Math.max(1,Math.hypot(forward,strafe)),dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*speed*dt/len,dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*strafe)*speed*dt/len;
     if(!collides(player.x+dx,player.z))player.x+=dx;
     if(!collides(player.x,player.z+dz))player.z+=dz;
   }
   if(mode==='walk'&&player.z>13.15&&player.x<-3.49)moveLevelByStairs(player.x<-5.2?1:-1);
   const targetY=eyeHeight()+surfaceY(player.x,player.z);player.y+=(targetY-player.y)*Math.min(1,dt*10);
   if(keys.q)yaw+=dt*1.5;if(keys.r)yaw-=dt*1.5;
   lookAtPlayer();
   nearestDoor=findNearDoor();const obj=nearestObject();const useObj=obj&&(!nearestDoor||Math.hypot(obj.x-player.x,obj.z-player.z)<Math.hypot(nearestDoor.x+nearestDoor.width/2-player.x,nearestDoor.z-player.z));$('interactPrompt').hidden=!(nearestDoor||obj||mode==='grounds'&&Math.hypot(player.x,player.z-12.5)<5)||liftMoving;if(mode==='grounds'&&Math.hypot(player.x,player.z-12.5)<5)$('interactBtn').textContent='E · Enter building';
   if(useObj)$('interactBtn').textContent='E · '+(obj.state?obj.on:obj.off);
   else if(nearestDoor)$('interactBtn').textContent='E · '+(nearestDoor.open?'Close ':'Open ')+nearestDoor.label;
   if(mode==='walk'&&showMap)drawMinimap();
 }
 for(let d of doors){const target=d.open?1:0;if(Math.abs(target-d.progress)>.001){d.progress+=(target-d.progress)*Math.min(1,dt*8);scene.userData.revision=(scene.userData.revision||0)+1;}else d.progress=target;if(d.slide)d.leaf.position.x=d.width*d.progress;else d.leaf.rotation.y=-d.progress*Math.PI*.5;}
 labelPositions();renderer.render(scene,camera);
}
function pointerCoords(e){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);}
renderer.domElement.addEventListener('pointerdown',e=>{startPointer={x:e.clientX,y:e.clientY};prevPointer={x:e.clientX,y:e.clientY};dragging=true;tween=null;if(mode==='tower'&&intro){intro=false;updateUI();}if(isWalking)renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{
 if(document.pointerLockElement===renderer.domElement&&isWalking){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0025,-1.25,1.25);return;}
 if(dragging&&isWalking){yaw-=(e.clientX-prevPointer.x)*.0045;pitch=clamp(pitch-(e.clientY-prevPointer.y)*.0045,-1.25,1.25);prevPointer={x:e.clientX,y:e.clientY};return;}
 if(!dragging&&mode==='tower'){pointerCoords(e);let hit=raycaster.intersectObjects(floorPick,false)[0];renderer.domElement.style.cursor=hit?'pointer':'grab';}
});
renderer.domElement.addEventListener('pointerup',e=>{
 let tapped=Math.hypot(e.clientX-startPointer.x,e.clientY-startPointer.y)<8;dragging=false;
 if(tapped){pointerCoords(e);if(measuring){measureAtPointer();return;}if(mode==='tower'){const hit=raycaster.intersectObjects(floorPick,false)[0];if(hit)selectFloor(hit.object.userData.floor,false);}
 if(mode==='walk'){const actionHit=raycaster.intersectObjects(actions.map(a=>a.mesh),true)[0];if(actionHit){let o=actionHit.object;while(o&&!actions.some(a=>a.mesh===o))o=o.parent;let a=actions.find(a=>a.mesh===o);if(a&&Math.hypot(player.x-a.x,player.z-a.z)<3){doAction(a);return;}}const hit=raycaster.intersectObjects(doors.map(d=>d.panel),false)[0];if(hit){let d=doors.find(d=>d.panel===hit.object);if(Math.hypot(player.x-d.x,player.z-d.z)<2.7)toggleDoor(d);else toast('Move closer to interact with this door');}}}
});
renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','q','r'].includes(k)&&isWalking){e.preventDefault();keys[k]=true;}if(e.repeat)return;if(k==='e'&&isWalking){e.preventDefault();interact();}else if(k==='c'&&isWalking)toggleCrouch();else if(k==='l'&&mode==='walk')toggleLights();else if(k==='m'&&!isWalking)toggleMeasure();else if(k==='f')$('fullBtn').click();else if(k==='h')$('helpDialog').showModal();else if(k==='v')$('sceneBtn').click();else if(k==='1')setMode('tower');else if(k==='2')setMode('plan');else if(k==='3')setMode('walk',0);else if(k==='4')setMode('grounds');else if(k==='g')guide();else if(k==='i')openInventory();else if(k==='t'&&mode==='walk')openLift();else if(k==='p')captureView();else if(k==='escape'){clearMeasurement();stopGuide();}});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{for(let k in keys)keys[k]=false;joy={x:0,y:0};});
const stick=$('stick'),joystick=$('joystick');function moveJoy(e){const r=joystick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,lim=r.width*.32,len=Math.max(1,Math.hypot(dx,dy)/lim);joy={x:dx/len/lim,y:dy/len/lim};stick.style.transform='translate('+dx/len+'px,'+dy/len+'px)';}
joystick.addEventListener('pointerdown',e=>{joystick.setPointerCapture(e.pointerId);moveJoy(e);});joystick.addEventListener('pointermove',e=>{if(joystick.hasPointerCapture(e.pointerId))moveJoy(e);});['pointerup','pointercancel','lostpointercapture'].forEach(event=>joystick.addEventListener(event,()=>{joy={x:0,y:0};stick.style.transform='';}));
$('timeSlider').oninput=e=>{day=Number(e.target.value)/100;updateLighting();};
$('resetView').onclick=()=>{stopGuide();setMode(mode,mode==='walk'?roomIndex:0);toast('Camera reset');};
function zoom(factor){if(isWalking)return;tween=null;camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();}
$('zoomIn').onclick=()=>zoom(.82);$('zoomOut').onclick=()=>zoom(1.22);
$('fullBtn').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await viewport.requestFullscreen();}catch{toast('Fullscreen not supported in this browser');}};
$('interactBtn').onclick=$('touchInteract').onclick=interact;
function toggleLights(){lightsOn=!lightsOn;updateLighting();toast(lightsOn?'Interior lights on':'Interior lights off');} $('lightsBtn').onclick=toggleLights;
function toggleCrouch(){crouched=!crouched;$('crouchBtn').textContent=crouched?'Stand':'Crouch';toast(crouched?'Crouch mode':'Standing mode');}$('crouchBtn').onclick=toggleCrouch;
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{stopGuide();setMode(b.dataset.mode,b.dataset.mode==='walk'?0:0);});
$('introStart').onclick=()=>{intro=false;selectFloor(floor,true);toast('Choose a floor or residence');};
$('home').onclick=e=>{e.preventDefault();stopGuide();setMode('tower',0,true);};
$('sideBack').onclick=()=>{stopGuide();setMode('tower');};
$('guideBtn').onclick=guide;
$('primaryAction').onclick=()=>{stopGuide();if(mode==='tower')setMode('plan');else if(mode==='plan')setMode('walk',0);else if(mode==='walk')openBooking();else enterBuilding();};
$('amenitiesList').innerHTML='';[{name:'Arrival court',x:0,z:18,look:[0,0]},{name:'Pool terrace',x:23.5,z:1.5,look:[17,-5]},{name:'Garden pergola',x:-14,z:-2,look:[-14,-10]},{name:'Parking court',x:-13,z:23,look:[-13,17]}].forEach((a,i)=>{const b=document.createElement('button');b.className='room';b.innerHTML='<span class="num">'+(i+1)+'</span><strong>'+a.name+'</strong><span>›</span>';b.onclick=()=>{player.set(a.x,1.65,a.z);setLook(...a.look);lookAtPlayer();};$('amenitiesList').append(b);});
function openBooking(){$('bookingSuccess').hidden=true;$('bookingForm').hidden=false;$('bookingUnit').textContent=config.name+' · Residence '+currentUnit()+' · Level '+floor;$('bookingDialog').showModal();}
$('bookBtn').onclick=openBooking;
$('bookingForm').onsubmit=e=>{e.preventDefault();const form=Object.fromEntries(new FormData(e.target));form.unit=currentUnit();form.project=config.name;try{const saved=JSON.parse(localStorage.getItem('vista-inquiries')||'[]');saved.push(form);localStorage.setItem('vista-inquiries',JSON.stringify(saved));$('bookingForm').hidden=true;$('bookingSuccess').hidden=false;e.target.reset();}catch{toast('Local storage is unavailable. Inquiry was not saved.');}};
$('paymentBtn').onclick=()=>{updatePayment();$('paymentDialog').showModal();};$('downSlider').oninput=$('termSelect').onchange=updatePayment;
function fillConfig(v){$('configName').value=v.name;$('configFloors').value=v.floors;$('configUnits').value=v.units;$('configStyle').value=v.style;$('configOverrides').value=Object.entries(v.overrides||{}).map(([f,u])=>f+':'+u).join('\n');$('configPrice').value=v.basePrice||25000000;}
$('configureBtn').onclick=()=>{fillConfig(config);$('configureDialog').showModal();};
$('presetA').onclick=()=>{fillConfig({name:'Aurelia Residences',floors:14,units:4,style:'bronze'});$('presetA').classList.add('active');$('presetB').classList.remove('active');};
$('presetB').onclick=()=>{fillConfig({name:'Haven Tower',floors:20,units:2,style:'silver'});$('presetB').classList.add('active');$('presetA').classList.remove('active');};
$('applyConfig').onclick=()=>{
 let n=$('configName').value.trim(),f=Number($('configFloors').value),u=Number($('configUnits').value);if(!n||!Number.isInteger(f)||f<3||f>30||!Number.isInteger(u)||u<1||u>8){toast('Enter a name, 3–30 floors and 1–8 units per floor');return;}
 let overrides={};for(let line of $('configOverrides').value.split(/\n/).map(l=>l.trim()).filter(Boolean)){let m=line.match(/^(\d+)\s*:\s*(\d+)$/);if(!m||Number(m[1])<1||Number(m[1])>f||Number(m[2])<1||Number(m[2])>8){toast('Invalid floor override: '+line+'. Use floor:units (1–8).');return;}overrides[Number(m[1])]=Number(m[2]);}
 let basePrice=Number($('configPrice').value);if(!Number.isFinite(basePrice)||basePrice<100000){toast('Enter a valid starting price');return;}
 stopGuide();compareSet.clear();config={name:n.slice(0,70),floors:f,units:u,style:$('configStyle').value,overrides,basePrice};try{localStorage.setItem('vista-project',JSON.stringify(config));}catch{}
 floor=Math.min(8,f);unit=1;buildExterior();renderData();$('configureDialog').close();setMode('tower');toast('Project regenerated: '+f+' floors · configurable units');
};
// Additional V2 controls.
$('lobbyBtn').onclick=()=>enterRoom(7);$('stairsBtn').onclick=()=>enterRoom(9);
$('liftBtn').onclick=openLift;$('liftGo').onclick=travelLift;
$('liftDoorBtn').onclick=()=>{if(mode!=='walk')setMode('walk',7);toggleDoor(common.liftDoor);$('liftDialog').close();};
$('liftEnterBtn').onclick=()=>{$('liftDialog').close();setMode('walk',8);common.liftDoor.open=true;};
$('pointerBtn').onclick=()=>{try{if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();else renderer.domElement.requestPointerLock();}catch{toast('Mouse lock is unavailable; drag to look instead.');}};
document.addEventListener('pointerlockchange',()=>{$('pointerBtn').textContent=document.pointerLockElement?'Unlock mouse':'Mouse lock';});
$('availableOnly').onchange=renderData;
$('sceneBtn').onclick=()=>{$('scenePanel').hidden=!$('scenePanel').hidden;};$('sceneClose').onclick=()=>$('scenePanel').hidden=true;
document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=Number(b.dataset.day);$('timeSlider').value=day*100;document.querySelectorAll('[data-day]').forEach(v=>v.classList.toggle('active',v===b));updateLighting();});
$('fovSlider').oninput=e=>{camera.fov=Number(e.target.value);camera.updateProjectionMatrix();$('fovOut').textContent=camera.fov+'°';scene.userData.revision++;};
$('speedSlider').oninput=e=>{moveSpeed=Number(e.target.value)/100;$('speedOut').textContent=moveSpeed.toFixed(1)+'×';};
$('qualitySelect').onchange=e=>{let v=e.target.value;if(renderer.mode==='software'){renderer.quality=v;resize();toast('CPU renderer quality updated');}else{renderer.setPixelRatio(v==='high'?Math.min(devicePixelRatio,2):v==='low'?1:Math.min(devicePixelRatio,1.6));sun.shadow.mapSize.set(v==='high'?4096:v==='low'?1024:2048,v==='high'?4096:v==='low'?1024:2048);sun.shadow.map?.dispose();sun.shadow.map=null;resize();toast('GPU quality updated');}};
$('shadowToggle').onchange=e=>{if(renderer.mode==='software'){toast('GPU shadows are unavailable in CPU mode');return;}renderer.shadowMap.enabled=e.target.checked;sun.castShadow=e.target.checked;};
$('labelsToggle').onchange=e=>{showLabels=e.target.checked;updateUI();};$('minimapToggle').onchange=e=>{showMap=e.target.checked;updateUI();};$('cutawayToggle').onchange=e=>{cutaway=e.target.checked;applyCutaway();};
function cameraPreset(p){if(isWalking)return;intro=false;updateUI();autoOrbit=false;controls.autoRotate=false;const isTower=mode==='tower',h=config.floors*3.15+3.5,t=isTower?new THREE.Vector3(0,h*.48,0):new THREE.Vector3(0,0,2.8),d=isTower?Math.max(54,h*1.48):27;if(p==='iso'){isTower?exteriorCamera():planCamera();return;}if(p==='front')orbitTo(t.clone().add(new THREE.Vector3(0,isTower?h*.12:10,d)),t);if(p==='side')orbitTo(t.clone().add(new THREE.Vector3(d,isTower?h*.12:10,0)),t);if(p==='top'){controls.minPolarAngle=.02;animateCamera(t.clone().add(new THREE.Vector3(.01,d*1.36,.08)),t,750);}document.querySelectorAll('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera===p));}
document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>cameraPreset(b.dataset.camera));
$('orbitBtn').onclick=()=>{if(isWalking)return;autoOrbit=!autoOrbit;controls.autoRotate=autoOrbit;controls.autoRotateSpeed=.55;$('orbitBtn').classList.toggle('active',autoOrbit);};
function clearMeasurement(){measuring=false;measurePoints=[];if(measureLine){scene.remove(measureLine);measureLine=null;}$('measureInfo').hidden=true;$('measureBtn').classList.remove('active');scene.userData.revision=(scene.userData.revision||0)+1;}
function toggleMeasure(){if(isWalking)return;if(measuring){clearMeasurement();return;}measuring=true;measurePoints=[];$('measureInfo').hidden=false;$('measureInfo').firstChild.textContent='Click two visible surfaces · ';$('measureBtn').classList.add('active');toast('Measurement mode active');}
function measureAtPointer(){const root=mode==='tower'?ext:apt;let meshList=[];root.traverseVisible(o=>{if(o.isMesh&&o.material?.opacity>.05)meshList.push(o);});let hit=raycaster.intersectObjects(meshList,false)[0];if(!hit)return;if(measurePoints.length===2){if(measureLine)scene.remove(measureLine);measurePoints=[];}measurePoints.push(hit.point.clone());if(measurePoints.length===2){const distance=measurePoints[0].distanceTo(measurePoints[1]);let delta=measurePoints[1].clone().sub(measurePoints[0]),mid=measurePoints[0].clone().add(measurePoints[1]).multiplyScalar(.5);measureLine=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,delta.length(),8),new THREE.MeshBasicMaterial({color:0xe1c07b}));measureLine.position.copy(mid);measureLine.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());scene.add(measureLine);$('measureInfo').firstChild.textContent=distance.toFixed(2)+' m · '+(distance*3.28084).toFixed(2)+' ft · ';scene.userData.revision++;}else $('measureInfo').firstChild.textContent='First point set. Click second point · ';}
$('measureBtn').onclick=toggleMeasure;$('clearMeasure').onclick=clearMeasurement;
function download(data,name,type){let blob=data instanceof Blob?data:new Blob([data],{type});let url=URL.createObjectURL(blob);let a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function captureView(){renderer.render(scene,camera);renderer.domElement.toBlob(b=>{if(b){download(b,'vista-'+currentUnit()+'-'+mode+'.png','image/png');toast('Scene screenshot downloaded');}else toast('Could not capture scene');},'image/png');}
$('captureBtn').onclick=captureView;
document.querySelectorAll('[data-finish]').forEach(b=>b.onclick=()=>{finish=b.dataset.finish;let colors={sand:[0xe8e1d3,0xffffff,0xffffff],walnut:[0xd9c4ac,0x907256,0xd9b58b],mist:[0xd5e1de,0xc0ccd3,0xb8ccce]}[finish];plaster.color.set(colors[0]);fabric.color.set(colors[1]);floorWood.color.set(colors[2]);document.querySelectorAll('[data-finish]').forEach(v=>v.classList.toggle('active',v===b));scene.userData.revision++;toast('Interior finish: '+b.textContent.trim());});
const commands=[['Walk / move','W A S D / ↑ ↓ ← →'],['Sprint','Shift + move'],['Turn with keyboard','Q / R'],['Look around','Mouse drag'],['Mobile movement','Joystick'],['Interact nearby','E'],['Crouch / stand','C'],['Lights on / off','L'],['Tower','1'],['Floor plan','2'],['Walk inside','3'],['Grounds','4'],['Measurement','M'],['Fullscreen','F'],['Help','H'],['Scene settings','V'],['Guided tour','G'],['Inventory','I'],['Elevator','T'],['Screenshot','P']];
$('commandList').innerHTML=commands.map(([name,key])=>'<div class="command"><span>'+name+'</span><kbd>'+key+'</kbd></div>').join('');$('helpBtn').onclick=()=>$('helpDialog').showModal();
function toggleFavorite(f,u){const k=keyFor(f,u);favorites.has(k)?favorites.delete(k):favorites.add(k);try{localStorage.setItem('vista-favorites-v2',JSON.stringify([...favorites]));}catch{}renderData();if($('inventoryDialog').open)renderInventory();}
$('favoriteBtn').onclick=()=>toggleFavorite(floor,unit);
function inventoryRows(){let rows=[];for(let f=config.floors;f>=1;f--)for(let u=1;u<=unitsFor(f);u++)rows.push({f,u,ref:pad(f)+pad(u),status:statusFor(f,u),price:priceFor(f,u),key:keyFor(f,u)});return rows;}
function filteredInventory(){let q=$('inventorySearch').value.toLowerCase().trim(),status=$('inventoryStatus').value,sort=$('inventorySort').value;let rows=inventoryRows().filter(r=>(!q||('home '+r.ref+' level '+r.f).includes(q))&&(status==='all'||status==='saved'&&favorites.has(r.key)||status===r.status));if(sort==='price-low')rows.sort((a,b)=>a.price-b.price);if(sort==='price-high')rows.sort((a,b)=>b.price-a.price);return rows;}
function renderInventory(){let rows=filteredInventory();$('inventoryCount').textContent=rows.length+' residences · '+compareSet.size+' selected to compare';let tbody=$('inventoryBody');tbody.replaceChildren();for(const r of rows){const tr=document.createElement('tr');tr.innerHTML='<td><strong>Home '+r.ref+'</strong><br>Level '+r.f+'</td><td><span class="status '+r.status.toLowerCase()+'">'+r.status+'</span></td><td>'+currency(r.price)+'</td>';let td=document.createElement('td'),b=document.createElement('button');b.textContent=favorites.has(r.key)?'♥':'♡';b.className=favorites.has(r.key)?'saved':'';b.setAttribute('aria-label','Save home '+r.ref);b.onclick=()=>toggleFavorite(r.f,r.u);td.append(b);tr.append(td);td=document.createElement('td');let input=document.createElement('input');input.type='checkbox';input.checked=compareSet.has(r.key);input.setAttribute('aria-label','Compare home '+r.ref);input.onchange=()=>{if(input.checked&&compareSet.size>=3){input.checked=false;toast('Compare up to three residences.');return;}input.checked?compareSet.add(r.key):compareSet.delete(r.key);$('inventoryCount').textContent=rows.length+' residences · '+compareSet.size+' selected to compare';};td.append(input);tr.append(td);td=document.createElement('td');b=document.createElement('button');b.textContent='Explore';b.onclick=()=>{floor=r.f;unit=r.u;$('inventoryDialog').close();renderData();setMode('plan');};td.append(b);tr.append(td);tbody.append(tr);}if(!rows.length){let tr=document.createElement('tr');tr.innerHTML='<td colspan="6">No residences match your filters.</td>';tbody.append(tr);}}
function openInventory(saved=false){$('inventoryStatus').value=saved===true?'saved':'all';$('comparison').hidden=true;renderInventory();$('inventoryDialog').showModal();}
$('inventoryBtn').onclick=()=>openInventory();$('savedBtn').onclick=()=>openInventory(true);$('inventorySearch').oninput=$('inventoryStatus').onchange=$('inventorySort').onchange=renderInventory;
$('compareBtn').onclick=()=>{let rows=inventoryRows().filter(r=>compareSet.has(r.key));if(rows.length<2){toast('Select two or three residences first');return;}$('comparison').hidden=false;$('comparison').innerHTML='<h3>Side-by-side comparison</h3><div class="comparison-grid">'+rows.map(r=>'<div><strong>Home '+r.ref+'</strong>Level '+r.f+' · '+r.status+'<strong>'+currency(r.price)+'</strong>2 beds · 1,620 sq ft<br>Shared concept layout</div>').join('')+'</div>';$('comparison').scrollIntoView({block:'nearest'});};
$('exportInventory').onclick=()=>{let rows=filteredInventory();download('Residence,Floor,Unit,Status,Indicative price PKR\n'+rows.map(r=>[r.ref,r.f,r.u,r.status,r.price].join(',')).join('\n'),'vista-inventory.csv','text/csv');};
$('exportConfig').onclick=()=>download(JSON.stringify(config,null,2),'vista-project.json','application/json');
$('importConfig').onclick=()=>$('configFile').click();$('configFile').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!data.name||!Number.isInteger(data.floors)||!Number.isInteger(data.units)||data.floors<3||data.floors>30||data.units<1||data.units>8)throw Error('invalid');fillConfig({...data,style:data.style==='silver'?'silver':'bronze'});toast('Project configuration loaded; review and regenerate.');}catch{toast('Invalid project JSON file');}e.target.value='';};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close();}));renderData();setMode('tower',0,true);$('loading').hidden=true;requestAnimationFrame(frame);
