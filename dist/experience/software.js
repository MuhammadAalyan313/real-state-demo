import * as THREE from 'three';
// Low-detail CPU projection fallback: real scene geometry, camera, picking and movement
// remain shared. Rendering deliberately omits GPU texture and shadow processing.
export class SoftwareRenderer {
 constructor(){
  this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false});this.capabilities={getMaxAnisotropy:()=>1};this.shadowMap={enabled:false};this.mode='software';this.cache=new WeakMap();this.materialCache=new WeakMap();this.textureCache=new WeakMap();this.width=1;this.height=1;this.last=0;this.lastSignature='';
 }
 setPixelRatio(){}
 setSize(w,h){this.width=w;this.height=h;const cap=this.quality==='high'?1050:this.quality==='low'?550:850;this.domElement.width=Math.min(w,cap,Math.round(w*(cap*.76)/h));this.domElement.height=Math.round(h*this.domElement.width/w);this.lastSignature='';this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';}
 getFaces(geometry){
  if(this.cache.has(geometry))return this.cache.get(geometry);
  const p=geometry.attributes.position, n=geometry.attributes.normal, uv=geometry.attributes.uv, idx=geometry.index, faces=[];
  if(geometry.type==='BoxGeometry'){
   for(let side=0;side<6;side++){let start=side*4;let a=idx.getX(side*6), b=idx.getX(side*6+1), c=idx.getX(side*6+2),d=idx.getX(side*6+4);if(d===a||d===b||d===c)d=idx.getX(side*6+5);faces.push({pts:[a,b,d,c].map(i=>[p.getX(i),p.getY(i),p.getZ(i),uv.getX(i),uv.getY(i)]),n:[n.getX(start),n.getY(start),n.getZ(start)]});}
  } else{
   const total=idx?idx.count:p.count;for(let i=0;i<total;i+=3){let a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;let pa=new THREE.Vector3(p.getX(a),p.getY(a),p.getZ(a)),pb=new THREE.Vector3(p.getX(b),p.getY(b),p.getZ(b)),pc=new THREE.Vector3(p.getX(c),p.getY(c),p.getZ(c));const normal=pb.clone().sub(pa).cross(pc.clone().sub(pa)).normalize();
    if(normal.lengthSq()>.1)faces.push({pts:[pa.toArray(),pb.toArray(),pc.toArray()],n:normal.toArray()});
   }
  }
  this.cache.set(geometry,faces);return faces;
 }
 colorFor(m){
  // A texture's averaged base tint keeps the material palette meaningful without WebGL.
  let tint=this.materialCache.get(m);
  if(!tint){tint=[1,1,1];if(m.map?.image?.getContext){const data=m.map.image.getContext('2d').getImageData(0,0,m.map.image.width,m.map.image.height).data;let r=0,g=0,b=0,n=0;for(let i=0;i<data.length;i+=1024){r+=data[i];g+=data[i+1];b+=data[i+2];n++;}tint=[r/n/255,g/n/255,b/n/255];}this.materialCache.set(m,tint);}
  const c=(m.color||new THREE.Color(0xffffff)).clone().convertLinearToSRGB();return [c.r*tint[0],c.g*tint[1],c.b*tint[2]];
 }
 render(scene,camera){
  const now=performance.now();if(now-this.last<42)return;const sig=[...camera.position.toArray(),...camera.quaternion.toArray(),scene.userData.revision||0,this.domElement.width,this.domElement.height].map(v=>Number(v).toFixed(4)).join('|');if(sig===this.lastSignature)return;this.lastSignature=sig;this.last=now;
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const ctx=this.ctx,W=this.domElement.width,H=this.domElement.height,sky=scene.background?.isColor?scene.background:new THREE.Color(0xb5cbd0);
  const h=sky.clone().lerp(new THREE.Color(0xe8e6d5),.34),gradient=ctx.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,'#'+sky.getHexString());gradient.addColorStop(1,'#'+h.getHexString());ctx.globalAlpha=1;ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
  const view=camera.matrixWorldInverse,aspect=camera.aspect,f=1/Math.tan(camera.fov*Math.PI/360),faces=[],viewWorld=new THREE.Matrix4();
  const light=new THREE.Vector3(-.45,.85,.36).normalize(),darkness=sky.getHSL({}).l;
  const shadeBase=.40+darkness*.30+(scene.userData.indoorLights?.07:0);
  scene.traverseVisible(o=>{
   if(!o.isMesh)return;const m=o.material;if(!m||m.opacity<.05)return;
   const base=this.colorFor(m),data=this.getFaces(o.geometry),e=o.matrixWorld.elements,ve=viewWorld.multiplyMatrices(view,o.matrixWorld).elements;
   const center=ve[14];if(center>Math.max(o.scale.x,o.scale.y,o.scale.z)*1.9)return;
   const normMat=new THREE.Matrix3().getNormalMatrix(o.matrixWorld).elements;
   for(const face of data){
    const n=face.n,normal=new THREE.Vector3(normMat[0]*n[0]+normMat[3]*n[1]+normMat[6]*n[2],normMat[1]*n[0]+normMat[4]*n[1]+normMat[7]*n[2],normMat[2]*n[0]+normMat[5]*n[1]+normMat[8]*n[2]).normalize();
    const pts=face.pts.map(p=>[ve[0]*p[0]+ve[4]*p[1]+ve[8]*p[2]+ve[12],ve[1]*p[0]+ve[5]*p[1]+ve[9]*p[2]+ve[13],ve[2]*p[0]+ve[6]*p[1]+ve[10]*p[2]+ve[14],p[3]||0,p[4]||0]);
    // Back-face culling in world coordinates.
    const q=face.pts[0], wx=e[0]*q[0]+e[4]*q[1]+e[8]*q[2]+e[12],wy=e[1]*q[0]+e[5]*q[1]+e[9]*q[2]+e[13],wz=e[2]*q[0]+e[6]*q[1]+e[10]*q[2]+e[14];
    if(normal.x*(camera.position.x-wx)+normal.y*(camera.position.y-wy)+normal.z*(camera.position.z-wz)<=0)continue;
    // Clip to the near plane, including walls beside the camera.
    const clip=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],aa=a[2]<-.08,bb=b[2]<-.08;
     if(aa)clip.push(a);if(aa!==bb){const t=(-.08-a[2])/(b[2]-a[2]);clip.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,-.08,a[3]+(b[3]-a[3])*t,a[4]+(b[4]-a[4])*t]);}}
    if(clip.length<3)continue;
    let depth=0;const poly=clip.map(p=>{depth-=p[2];return [W/2+p[0]*f/(-p[2])/aspect*W/2,H/2-p[1]*f/(-p[2])*H/2,1/(-p[2]),p[3]/(-p[2]),p[4]/(-p[2])];});depth/=clip.length;
    if(poly.every(p=>p[0]<0)||poly.every(p=>p[0]>W)||poly.every(p=>p[1]<0)||poly.every(p=>p[1]>H))continue;
    const lightDot=Math.max(0,normal.dot(light));let intensity=shadeBase+lightDot*(.52+darkness*.12);
    if(m.emissiveIntensity>.5)intensity+=m.emissiveIntensity*.13;
    const fog=Math.min(.62,Math.max(0,(depth-65)/230));const sr=sky.clone().convertLinearToSRGB();
    let rgb=base.map((v,i)=>Math.round(Math.max(0,Math.min(1,v*intensity*(1-fog)+[sr.r,sr.g,sr.b][i]*fog))*255));
    let tex=null;
    if(m.map?.image?.getContext&&o.geometry.type==='BoxGeometry'&&depth<75){
      if(!this.textureCache.has(m.map)){const img=m.map.image;this.textureCache.set(m.map,{data:img.getContext('2d').getImageData(0,0,img.width,img.height).data,w:img.width,h:img.height,rx:m.map.repeat.x,ry:m.map.repeat.y});}
      tex=this.textureCache.get(m.map);
    }
    const tintColor=m.color?.clone().convertLinearToSRGB()||new THREE.Color(0xffffff);faces.push({poly,depth,rgb,tex,intensity,tint:[tintColor.r,tintColor.g,tintColor.b],opacity:m.transparent?Math.min(1,m.opacity):1});
   }
  });
  // Perspective-correct depth-buffer rasterization. The same model and camera
  // work even in browsers without WebGL. Lower render resolution controls CPU load.
  const image=ctx.getImageData(0,0,W,H),pixels=image.data,depths=new Float32Array(W*H);
  function triangle(v0,v1,v2,face){
    const [x0,y0,z0,u0,t0]=v0,[x1,y1,z1,u1,t1]=v1,[x2,y2,z2,u2,t2]=v2;
    const denom=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(denom)<.0001)return;
    const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxX=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2)));
    const minY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxY=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));
    if(minX>maxX||minY>maxY)return;
    const aStep=(y1-y2)/denom,bStep=(y2-y0)/denom,ay=(x2-x1)/denom,by=(x0-x2)/denom;
    const [r,g,b]=face.rgb,alpha=face.opacity,texture=face.tex;
    for(let y=minY;y<=maxY;y++){
      let a=((y1-y2)*(minX+.5-x2)+(x2-x1)*(y+.5-y2))/denom;
      let bb=((y2-y0)*(minX+.5-x2)+(x0-x2)*(y+.5-y2))/denom;
      let off=y*W+minX;
      for(let x=minX;x<=maxX;x++,off++,a+=aStep,bb+=bStep){
       const c=1-a-bb;
       if(a<-.0001||bb<-.0001||c<-.0001)continue;
       const iz=a*z0+bb*z1+c*z2;if(iz<=depths[off]+.0000001)continue;
       let rr=r,gg=g,bl=b;
       if(texture){
         let u=(a*u0+bb*u1+c*u2)/iz*texture.rx,v=(a*t0+bb*t1+c*t2)/iz*texture.ry;
         u-=Math.floor(u);v-=Math.floor(v);let ti=((Math.floor((1-v)*texture.h)%texture.h)*texture.w+Math.floor(u*texture.w))*4;
         rr=texture.data[ti]*face.intensity*face.tint[0];gg=texture.data[ti+1]*face.intensity*face.tint[1];bl=texture.data[ti+2]*face.intensity*face.tint[2];
       }
       const k=off*4;
       if(alpha>=.99){depths[off]=iz;pixels[k]=rr;pixels[k+1]=gg;pixels[k+2]=bl;}
       else{pixels[k]=pixels[k]*(1-alpha)+rr*alpha;pixels[k+1]=pixels[k+1]*(1-alpha)+gg*alpha;pixels[k+2]=pixels[k+2]*(1-alpha)+bl*alpha;}
      }
    }
  }
  const opaque=faces.filter(a=>a.opacity>=.99), translucent=faces.filter(a=>a.opacity<.99).sort((a,b)=>b.depth-a.depth);
  for(const face of opaque.concat(translucent)){for(let i=1;i<face.poly.length-1;i++)triangle(face.poly[0],face.poly[i],face.poly[i+1],face);}
  ctx.putImageData(image,0,0);
  ctx.globalAlpha=1;
 }
}
