import * as THREE from 'three';
// Original procedural architectural detailing. All geometry is local and editable.
export function environmentTexture(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
 const gradient=g.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#659ccc');gradient.addColorStop(.38,'#b9d4e4');gradient.addColorStop(.50,'#f2dfc7');gradient.addColorStop(.53,'#c5c0a9');gradient.addColorStop(1,'#7e8d89');g.fillStyle=gradient;g.fillRect(0,0,1024,512);
 const sun=g.createRadialGradient(730,150,1,730,150,125);sun.addColorStop(0,'#ffffff');sun.addColorStop(.08,'#fff6dc');sun.addColorStop(.35,'#fff5d54d');sun.addColorStop(1,'#fff5d500');g.fillStyle=sun;g.fillRect(0,0,1024,512);
 let n=19;const rand=()=>{n=(n*16807)%2147483647;return n/2147483647;};for(let i=0;i<44;i++){const x=rand()*1024,y=238+rand()*12,w=12+rand()*25,h=10+rand()*30;g.fillStyle='#758e9a';g.globalAlpha=.23;g.fillRect(x,y-h,w,h);g.globalAlpha=1;}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.mapping=THREE.EquirectangularReflectionMapping;return tex;
}
function canvasTexture(draw,w=512,h=512){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function labelTexture(text,bg='#203b35',fg='#f7e9ce'){return canvasTexture((g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#bdac8c';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);g.font='600 '+Math.round(h*.36)+'px Arial';g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2);},512,128);}
export function enhanceExterior(c){
 const {ext,box,mat,groupAt,sphere,cyl,concrete,bronze,black,white,wood,stone,leafMats,glowWindow,config,tree}=c;
 const asphalt=mat(0x303b3e,.98), rubber=mat(0x15201e,.93), chrome=mat(0xb7c9c9,.22,.85), glass=mat(0x7394a8,.18,.45), warm=mat(0xe5cc9b,.6,0,{emissive:0xe6b064,emissiveIntensity:.22}), tile=mat(0x74897e,.85);
 // Segmented drive, road markings, curbs and vehicular approach.
 box(ext,asphalt,0,.09,24.0,63,.16,3.4,false);
 for(let i=-28;i<=28;i+=5)box(ext,white,i,.182,24,.95,.025,.075,false);
 for(const x of [-29,29])box(ext,concrete,x,.20,21.7,.25,.28,5.2,false);
 // Original stylized but modeled cars: body, glass cabin, bumpers, headlamps and four wheels.
 function car(x,z,color,angle=0){
  const g=groupAt(ext,x,.13,z,angle),m=mat(color,.28,.52);
  box(g,m,0,.48,0,1.65,.58,3.8);box(g,m,0,.81,-.24,1.5,.32,2.1);box(g,glass,0,1.03,-.18,1.34,.36,1.63);box(g,m,0,1.21,-.18,1.38,.10,1.46);box(g,black,0,.40,1.86,1.42,.18,.10);
  for(let s of [-1,1]){box(g,glowWindow,s*.57,.64,-1.92,.38,.18,.08,false);box(g,mat(0xa52d27,.38,0,{emissive:0x4a1005}),s*.57,.65,1.92,.38,.17,.08,false);for(let t of [-1,1]){let w=cyl(g,rubber,s*.86,.30,t*1.21,.32,.20);w.rotation.z=Math.PI/2;let rim=cyl(g,chrome,s*.975,.30,t*1.21,.18,.045,false);rim.rotation.z=Math.PI/2;}}
  c.collision(c.outdoorColliders,x,z,1.85,3.95);
 }
 car(-17.5,19.3,0x9ea6a2);car(-11.5,19.3,0x293a47);car(-8.5,19.3,0x6c302a);
 // Entry: stairs, ramp, planter islands, logo fascia and glass doorway surround.
 for(let i=0;i<4;i++)box(ext,stone,0,.16+i*.23,12.5-i*.46,7.6,.32,1.0);
 let signMat=mat(0xffffff,.7,0,{map:labelTexture(config.name.toUpperCase().slice(0,28))});
 box(ext,signMat,0,2.63,12.98,6.0,.46,.045,false);
 for(let s of [-1,1]){
  box(ext,bronze,s*4.3,1.75,10.85,.10,1.4,3.1);box(ext,bronze,s*4.3,2.48,10.85,.1,.10,3.1);
  box(ext,stone,s*5.6,.38,12.7,1.5,.72,1.45);for(let j=0;j<4;j++)sphere(ext,leafMats[j%3],s*5.6+(j%2-.5)*.45,.89,12.7+(j-1.5)*.25,.40,.49,.35,false);
 }
 // Terracotta terraces, sun umbrellas, cabana, linear water details.
 const pool=mat(0x25a3b6,.18,.22,{transparent:true,opacity:.42});
 for(let i=0;i<9;i++)box(ext,pool,17,.39,-12.6+i*1.65,6.30,.012,.06,false);
 for(let z of [-10,-4,2]){
  cyl(ext,bronze,24,1.35,z,.045,2.7,false);const shade=new THREE.Mesh(new THREE.ConeGeometry(1.60,.30,16),mat(0xeee3cb,.88));shade.position.set(24,2.66,z);shade.castShadow=true;ext.add(shade);cyl(ext,stone,24,.13,z,.35,.26);
 }
 for(let i=0;i<6;i++){let z=-12+i*2.45;box(ext,stone,12.6,.35,z,.72,.55,1.0);sphere(ext,leafMats[i%3],12.6,.80,z,.42,.45,.52,false);}
 for(let x of [-23,-20]){box(ext,tile,x,.15,9,2.7,.26,5);for(let z of [7.3,10.8]){box(ext,wood,x,.46,z,2.3,.10,.48);box(ext,bronze,x-.83,.26,z,.08,.38,.36);box(ext,bronze,x+.83,.26,z,.08,.38,.36);}}
 // Detailed vertical facade fins, edge lights and crown.
 for(let i=0;i<config.floors;i++){
  const y=2.75+i*3.15;
  if(i%2===0)for(let x of [-5.95,5.95]){box(ext,bronze,x,y+1.60,6.22,.13,2.83,.27,false);box(ext,warm,x,y+2.96,6.33,.06,.045,.08,false);}
  if(i%4===0)for(let z of [-4.6,4.6])box(ext,bronze,7.68,y+1.57,z,.36,2.94,.11,false);
 }
 const roofY=2.75+config.floors*3.15;
 for(let x of [-5.4,5.4])for(let z of [-3.4,3.4])box(ext,bronze,x,roofY+.70,z,.21,1.35,.21);
 box(ext,stone,0,roofY+1.43,0,11.1,.25,7.8);for(let i=-4;i<=4;i++)box(ext,bronze,i*1.1,roofY+1.57,0,.09,.12,7.7,false);
}
export function enhanceApartment(c){
 const {apt,box,sphere,cyl,mat,groupAt,walnut,bronze,wood,stone,white,black,cream,fabric,greentextile,glass,leafMats,collision,walls,actions}=c;
 const mark=(id,name,mesh,x,z,on,off,apply,state=false)=>{const a={id,name,mesh,x,z,on,off,apply,state};actions.push(a);return a;};
 const linen=mat(0xcbbda6,.91), brass=mat(0xc8a46f,.33,.65), darkStone=mat(0x2f4440,.53,.05), softBlack=mat(0x2b302e,.42), porcelain=mat(0xf4f0e7,.29,.05), steel=mat(0xb7c4c2,.23,.72);
 const warmLight=mat(0xffe4b4,.35,0,{emissive:0xffca77,emissiveIntensity:.6});
 // Living room: layered wall panelling, bookshelves, picture frames, media console, pillows and drapes.
 for(let i=0;i<15;i++)box(apt,walnut,-.090,1.42,-5.30+i*.29,.085,2.62,.13,false);
 const screenMat=mat(0x111b20,.28,.2);
 const screen=box(apt,screenMat,-.229,1.32,-2.42,.020,1.01,1.88,false);
 const display=canvasTexture((g,w,h)=>{let a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#315965');a.addColorStop(1,'#0c242d');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#d6bc88';g.font='bold 48px Georgia';g.textAlign='center';g.fillText('VISTA',w/2,h*.5);g.font='18px Arial';g.fillStyle='#dce5d8';g.fillText('PROPERTY EXPERIENCE',w/2,h*.69);},512,256);
 const screenOn=mat(0xffffff,.38,0,{map:display,emissive:0x7799a2,emissiveIntensity:.22});mark('tv','Smart TV',screen,-.3,-2.42,'Turn TV off','Turn TV on',s=>screen.material=s?screenOn:screenMat);
 const shelf=groupAt(apt,-.46,0,-.65);box(shelf,walnut,0,.9,0,.50,1.8,.85);for(let y of [.06,.60,1.16,1.77])box(shelf,wood,-.26,y,0,.16,.055,.85);
 for(let y of [.21,.77,1.33])for(let j=0;j<4;j++){const mm=mat([0x9a5c42,0x536b63,0xd1b98f,0x6a5c52][j]);box(shelf,mm,-.30,y+.15,-.28+j*.17,.13,.29,.13,false);}
 // Soft upholstery details and decorative tabletop pieces.
 for(let i=0;i<2;i++)sphere(apt,linen,-6.12,.82,-3.62+i*1.75,.22,.25,.36);
 cyl(apt,porcelain,-4.38,.45,-2.70,.13,.24,false);sphere(apt,leafMats[2],-4.38,.61,-2.70,.17,.08,.16,false);
 box(apt,cream,-4.62,.402,-2.79,.32,.025,.22,false);box(apt,darkStone,-4.62,.428,-2.79,.29,.025,.19,false);
 // Curtain pleats can be drawn with the room control.
 const drapes=groupAt(apt,-6.7,0,-5.29);for(let i=0;i<13;i++){const v=box(drapes,linen,.10+i*.104,1.42,Math.sin(i*Math.PI/2)*.055,.12,2.65,.16,false);v.castShadow=false;}
 box(apt,brass,-5.65,2.74,-5.31,2.3,.045,.07,false);
 mark('curtains','Living room curtains',drapes,-5.8,-5.25,'Open curtains','Close curtains',s=>{drapes.scale.x=s?1.78:.42;},false);
 // Floor lamp and lamp toggle.
 const lamp=groupAt(apt,-5.95,0,-4.77);cyl(lamp,black,0,.045,0,.24,.08);cyl(lamp,brass,0,.89,0,.024,1.74);cyl(lamp,linen,0,1.69,0,.25,.35);const bulb=cyl(lamp,warmLight,0,1.51,0,.17,.05,false);const pl=new THREE.PointLight(0xffd8a8,4,4,2);pl.position.set(0,1.48,0);lamp.add(pl);mark('lamp','Floor lamp',lamp,-5.95,-4.77,'Turn lamp off','Turn lamp on',s=>{pl.intensity=s?4:0;bulb.material=s?warmLight:linen;},true);
 // Kitchen: fronts, knobs, appliances and operating doors/drawers.
 for(let x of [.45,1.25,2.05,2.85]){box(apt,wood,x,.49,-4.782,.72,.68,.025,false);box(apt,stone,x,.12,-4.775,.71,.075,.02,false);box(apt,brass,x,.76,-4.749,.35,.036,.048,false);box(apt,cream,x,2.12,-4.967,.71,.68,.028,false);}
 const fridgeDoor=groupAt(apt,2.47,0,-3.63);box(fridgeDoor,steel,.37,1.12,0,.73,1.70,.045);box(fridgeDoor,steel,.37,.18,0,.73,.32,.045);box(fridgeDoor,softBlack,.66,1.36,.04,.04,.52,.08);mark('fridge','Refrigerator',fridgeDoor,2.82,-3.65,'Close refrigerator','Open refrigerator',s=>fridgeDoor.rotation.y=s?-Math.PI*.62:0);
 const drawer=groupAt(apt,1.65,.54,-2.30);box(drawer,wood,0,0,0,.95,.33,.06);box(drawer,brass,0,.07,.048,.36,.035,.08);box(drawer,walnut,0,-.06,.20,.88,.15,.36);mark('drawer','Island drawer',drawer,1.65,-2.28,'Close drawer','Open drawer',s=>drawer.position.z=-2.30+(s?.47:0));
 const oven=groupAt(apt,2.05,.49,-4.72);box(oven,steel,0,0,0,.72,.65,.07);const ovenFront=groupAt(oven,0,-.30,.055);box(ovenFront,softBlack,0,.30,0,.62,.55,.06);box(ovenFront,brass,0,.52,.06,.46,.045,.08);mark('oven','Oven',ovenFront,2.05,-4.71,'Close oven','Open oven',s=>ovenFront.rotation.x=s?-Math.PI*.45:0);
 const faucetWater=box(apt,mat(0x6ccbea,.18,0,{transparent:true,opacity:.58}),.72,.86,-5.01,.025,.29,.026,false);faucetWater.visible=false;mark('sink','Kitchen faucet',faucetWater,.72,-5.03,'Turn faucet off','Turn faucet on',s=>faucetWater.visible=s);
 for(let i=0;i<3;i++){cyl(apt,steel,2.25+i*.23,1.01,-5.05,.08,.05,false);cyl(apt,black,2.25+i*.23,1.045,-5.05,.055,.02,false);}
 for(let i=0;i<3;i++)cyl(apt,porcelain,1.0+i*.15,1.015,-2.86,.10,.06,false);cyl(apt,brass,1.64,1.04,-2.75,.16,.18,false);
 // Master room: headboard panel, bedside lamps, wardrobe operation.
 for(let i=0;i<8;i++)box(apt,linen,-5.65+i*.31,1.30,5.39,.29,1.8,.075,false);
 const closet=groupAt(apt,-1.87,0,3.0,Math.PI/2);box(closet,wood,.60,1.15,0,1.18,2.22,.065);box(closet,brass,1.0,1.10,.065,.04,.32,.06);mark('wardrobe','Master wardrobe',closet,-1.88,3.8,'Close wardrobe','Open wardrobe',s=>closet.rotation.y=Math.PI/2+(s?Math.PI*.45:0));
 for(let x of [-5.92,-2.97]){const g=groupAt(apt,x,0,4.73);cyl(g,brass,0,.66,0,.03,.27);cyl(g,linen,0,.87,0,.19,.27);box(g,warmLight,0,.71,0,.18,.045,.18,false);}
 // Bathroom stone feature wall, shower and towel rail.
 for(let i=0;i<4;i++)box(apt,stone,-1.01,.48+i*.60,4.78,.055,.58,1.28,false);
 box(apt,steel,1.62,1.02,3.50,.05,.06,.36,false);cyl(apt,steel,1.61,1.75,3.29,.027,1.30,false);cyl(apt,steel,1.61,2.40,3.55,.19,.065,false);
 const shower=groupAt(apt,1.60,0,3.56);for(let j=0;j<7;j++){let x=Math.cos(j*2.399)*.11,z=Math.sin(j*2.399)*.11;box(shower,mat(0x94daec,.28,0,{transparent:true,opacity:.58}),x,1.32,z,.014,1.98,.014,false);}shower.visible=false;mark('shower','Rain shower',shower,1.60,3.55,'Stop shower','Start shower',s=>shower.visible=s);
 box(apt,steel,-.96,1.2,3.17,.06,.05,1.03,false);box(apt,linen,-.89,1.04,3.17,.14,.37,.60,false);
 const vanity=groupAt(apt,-.53,0,4.10);box(vanity,wood,0,.50,0,.81,.49,.045);box(vanity,brass,0,.66,-.04,.40,.04,.07);mark('vanity','Vanity drawer',vanity,-.55,4.18,'Close vanity','Open vanity',s=>vanity.position.z=4.10-(s?.42:0));
 // Entry runner, artwork, console, recessed downlights. Low profile meshes preserve clear routes.
 box(apt,linen,4.55,.018,3.66,1.16,.035,2.3,false);box(apt,bronze,6.07,.76,3.76,.025,.055,.35,false);
 for(let x=-5.9;x<=6.1;x+=2.4){box(apt,warmLight,x,2.815,1.32,.16,.045,.16,false);}
 // Optional locally controlled finish materials are applied to these shared originals by app.js.
 actions.forEach(a=>a.apply(a.state));
}
export function buildCommon(c){
 const {apt,box,mat,groupAt,cyl,white,concrete,bronze,black,stone,walnut,glass,wall,wallX,wallZ,makeDoor,actions,collision,walls}=c;
 const corridor=groupAt(apt,0,0,0);
 const marble=mat(0xd3d0c4,.34,.07), liftMetal=mat(0x9faaa9,.28,.68), dark=mat(0x223935,.55), emergency=mat(0x2f7a59,.52,0,{emissive:0x1a482f,emissiveIntensity:.30});
 const commonParts=[];
 function add(o){commonParts.push(o);return o;}
 add(box(corridor,concrete,0,-.23,7.00,14.3,.42,3.0));add(box(corridor,marble,0,-.015,7,14,.045,3.0,false));
 // Corridors and real doorway into the apartment.
 wallZ(-7,5.5,8.5);wallZ(7,5.5,8.5);wallX(8.5,-3.4,4.2);wallX(8.5,6.3,7);
 // Lift is connected to the hall via a sliding door, with interior cabin.
 const liftDoor=makeDoor(4.2,8.5,2.10,0,'elevator doors',true);liftDoor.panel.material=liftMetal;
 box(corridor,stone,5.25,-.018,9.85,2.17,.05,2.7,false);wallZ(4.13,8.5,11.1);wallZ(6.38,8.5,11.1);wallX(11.1,4.13,6.38);
 box(corridor,liftMetal,5.25,1.45,11.02,2.12,2.8,.045,false);box(corridor,liftMetal,4.21,1.45,9.85,.035,2.8,2.56,false);box(corridor,liftMetal,6.30,1.45,9.85,.035,2.8,2.56,false);box(corridor,liftMetal,5.25,.83,10.80,1.96,.045,.10,false);
 const callPanel=box(corridor,black,6.51,1.37,8.41,.18,.42,.055,false);box(corridor,emergency,6.51,1.37,8.37,.07,.07,.03,false);
 const liftInside=box(corridor,black,6.26,1.42,9.05,.055,.57,.23,false);for(let i=0;i<5;i++)box(corridor,emergency,6.224,1.23+i*.08,9.05,.03,.040,.11,false);
 const signMat=mat(0xffffff,.61,0,{map:labelTexture('ELEVATOR')});box(corridor,signMat,5.25,2.57,8.40,1.60,.29,.03,false);
 actions.push({id:'liftCall',name:'Elevator call panel',mesh:callPanel,x:6.05,z:7.95,on:'Open lift controls',off:'Open lift controls',state:false,apply:()=>{},special:'lift'},{id:'liftPanel',name:'Elevator cabin controls',mesh:liftInside,x:5.75,z:9.10,on:'Choose floor',off:'Choose floor',state:false,apply:()=>{},special:'lift'});
 // Two single-direction demonstration flights; step elevation is followed in the player controller.
 box(corridor,concrete,-5.2,-.22,8.45,3.58,.34,.52);
 const stepN=15,stepD=.29,first=8.65;
 for(let j=0;j<stepN;j++){
  const z=first+(j+.5)*stepD,up=(j+1)*.21,down=-(j+1)*.21;
  box(corridor,stone,-6.08,up-.11,z,1.55,.22,stepD+.015);box(corridor,stone,-4.32,down-.11,z,1.55,.22,stepD+.015);box(corridor,black,-6.08,up+.013,z-.125,1.54,.027,.04,false);box(corridor,black,-4.32,down+.013,z-.125,1.54,.027,.04,false);
  if(j%3===0){for(let x of [-6.89,-5.27])box(corridor,bronze,x,up+.51,z,.055,1.03,.055,false);for(let x of [-5.12,-3.49])box(corridor,bronze,x,down+.51,z,.055,1.03,.055,false);}
 }
 for(let x of [-6.89,-5.27]){const rail=box(corridor,bronze,x,2.65,10.81,.064,.064,5.38,false);rail.rotation.x=Math.atan2(3.15,4.35);}
 for(let x of [-5.12,-3.49]){const rail=box(corridor,bronze,x,-.55,10.81,.064,.064,5.38,false);rail.rotation.x=-Math.atan2(3.15,4.35);}
 box(corridor,concrete,-6.08,3.05,13.30,1.55,.20,.65);box(corridor,concrete,-4.32,-3.25,13.30,1.55,.20,.65);
 box(corridor,mat(0xffffff,.6,0,{map:labelTexture('STAIRS  ↑  ↓')}),-5.12,2.55,8.43,2.4,.31,.04,false);
 // Common corridor wall detail, bench, greenery and accent panels.
 for(let i=0;i<10;i++)box(corridor,walnut,-2.85+i*.31,1.44,8.38,.15,2.65,.09,false);
 box(corridor,walnut,-.9,.40,8.02,2.7,.34,.53);box(corridor,stone,-.9,.64,8.02,2.72,.14,.58);collision(walls,-.9,8.02,2.75,.60);
 const commonCeiling=box(corridor,white,0,2.93,7.0,14,.13,3.0,false);const cabinCeiling=box(corridor,white,5.25,2.93,9.86,2.23,.13,2.71,false);
 for(let x of [-6,-3,0,3,6])box(corridor,emergency,x,2.83,7,.20,.03,.20,false);
 return {corridor,liftDoor,commonCeiling,cabinCeiling};
}
