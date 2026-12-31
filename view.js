import * as T from './three.js'
import {RoundedBoxGeometry} from './box.js'
const root=document.getElementById('scene'),renderer=new T.WebGLRenderer({alpha:true,antialias:true}),world=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,300)
root.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const ground=new T.Group(),vehicle=new T.Group(),sun=new T.DirectionalLight(0xffefcc,2.1)
world.add(ground,vehicle,sun,new T.HemisphereLight(0xc7e1ff,0xffdfa8,1.45))
sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<850?1024:2048,innerWidth<850?1024:2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.1,far:92});sun.shadow.normalBias=.021;sun.shadow.bias=-.00014
const ink=0x12253b,glass=0x142c3b,white=0xfafcff,teal=0x006e74,gold=0xffaa0b
function mesh(g,geo,color,x,y,z,shadow=true){
let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.6}));m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m}
function box(g,c,x,y,z,w,h,d,r=0){return mesh(g,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function wheel(x,z){for(let [rad,width,c,off] of [[.54,.34,0x131c28,0],[.35,.36,0x99aabb,.01],[.23,.38,ink,.02],[.14,.4,0xc7d6de,.03]])mesh(vehicle,new T.CylinderGeometry(rad,rad,width,32),c,x,.56,z+Math.sign(z)*off).rotation.x=Math.PI/2}

const horizon=new T.Group()
world.add(horizon)
const dir=new T.Vector3()
const skyMaterial=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{sunVec:{value:dir},day:{value:1},warm:{value:0}},
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;uniform vec3 sunVec;uniform float day,warm;
 float hash(vec2 uv){vec3 p=fract(uv.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 v){vec2 f=fract(v);f=f*f*(3.-2.*f);vec2 p=floor(v);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(ray);float dist=length(d-sunVec);float y=max(d.y,0.);
 vec3 sky=mix(mix(vec3(1.,.77,.54),vec3(1.,.37,.095),warm),mix(vec3(.088,.415,.82),vec3(.137,.23,.51),warm),smoothstep(0.,.64,pow(y,.73)));
 vec2 uv=d.xz/(.065+y)*vec2(2.,4.3);
 float n=.51*noise(uv)+.26*noise(uv*2.1)+.145*noise(uv*4.2)+.083*noise(uv*8.1);
 sky=mix(sky,mix(vec3(1.,.93,.83),vec3(1.,.58,.32),warm),.63*smoothstep(.50,.82,n)*smoothstep(.025,.18,y));
 sky=mix(vec3(.009,.023,.065),sky,day);
 sky+=day*(vec3(1.,.54,.16)*(.33*exp(-dist*3.)+1.16*exp(-dist*16.))+vec3(1.,.96,.64)*(1.-smoothstep(.032,.037,dist))*3.);
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`
})
const dome=new T.Mesh(new T.SphereGeometry(195,40,24),skyMaterial)
dome.renderOrder=-10;world.add(dome)
world.fog=new T.FogExp2(0xffdda5,.014)
let seed=34921
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const vec=(...v)=>new T.Vector3(...v)
const hills=[]
for(let layer=0;layer<3;layer++){
 let geom=new T.PlaneGeometry(1,1,250,1),p=geom.attributes.position
 for(let j=0;j<p.count;j++){
 let a=p.getX(j)*Math.PI*2,r=59+layer*24
 let h=(2.7+layer*3.1+Math.sin(7*a+layer)*1.55+Math.cos(13*a+layer)*.7+rand()*.95)
 p.setXYZ(j,r*Math.sin(a),p.getY(j)>0?h:-3,r*Math.cos(a))
 }
 let m=new T.Mesh(geom,new T.MeshBasicMaterial({color:[0x527873,0x647e88,0x8097a1][layer],side:T.DoubleSide,fog:false}))
 hills.push(m);horizon.add(m)
}
const forest=new T.Group();horizon.add(forest)
let trees=[]
for(let i=0;i<135;i++){
 let x=rand()*108-54,z=(i%2?1:-1)*(18+rand()*30)
 if(Math.abs(x)<19&&Math.abs(z)<32)continue
 trees.push([x,z,3+rand()*6])
}
trees.push([-16,-10,7],[12,-14,7],[-19,7,6],[16,10,7],[-10,17,6],[9,18,7],[-24,-8,5])
let clusters=[],branches=[],foliage=[]
const axis=vec(0,1,0),obj=new T.Object3D()
function branch(from,to,r){
 obj.position.copy(from).lerp(to,.5);obj.scale.set(r,from.distanceTo(to),r)
 obj.quaternion.setFromUnitVectors(axis,to.clone().sub(from).normalize());obj.updateMatrix();branches.push(obj.matrix.clone())
}
for(let [x,z,h] of trees){
 if(z>0&&Math.abs(x)<z*1.4)h*=.43
 let trunk=vec(x,h*.55,z)
 branch(vec(x,-.25,z),trunk,h*.039)
 for(let i=0;i<10;i++){
 let a=i*2.4,r=(.32-.024*i)*h
 let pt=vec(x+Math.sin(a)*r,h*(.53+.043*i+rand()*.08),z+Math.cos(a)*r)
 branch(vec(x,h*(.27+i*.03),z),pt,h*.014)
 let scale=h*(.14+rand()*.09)
 obj.position.copy(pt);obj.rotation.set(0,a,.3*rand());obj.scale.set(scale,scale*.84,scale*1.07);obj.updateMatrix()
 clusters.push([obj.matrix.clone(),new T.Color().setHSL(.19+rand()*.08,.38+rand()*.3,.164+.013*i+rand()*.055)])
 }
}
function batch(geom,list,material,grp=forest){
 let mesh=new T.InstancedMesh(geom,material,list.length)
 list.forEach((item,i)=>{mesh.setMatrixAt(i,item.isMatrix4?item:item[0]);if(!item.isMatrix4)mesh.setColorAt(i,item[1])})
 grp.add(mesh);mesh.castShadow=mesh.receiveShadow=true;return mesh
}
batch(new T.CylinderGeometry(.45,1,1,7),branches,new T.MeshStandardMaterial({color:0x553925}))
let crown=new T.IcosahedronGeometry(1,1),cp=crown.attributes.position
for(let j=0;j<cp.count;j++){let v=vec().fromBufferAttribute(cp,j);v.multiplyScalar(.94+.155*Math.sin(v.x*32+v.y*15+v.z*8));cp.setXYZ(j,v.x,v.y,v.z)}
crown.computeVertexNormals()
let leaves=batch(crown,clusters,new T.MeshLambertMaterial())
// Small leaf sprays break up the canopy outline.
let points=[]
for(let j=0;j<58;j++){
 let a=rand()*6.28,t=rand()*2-1,r=Math.sqrt(1-t*t),x=Math.cos(a)*r,z=Math.sin(a)*r
 points.push(x-.18,t-.084,z,x+.16,t-.08,z+.1,x*1.22,t+.18,z*1.22)
}
let leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));leafGeo.computeVertexNormals()
let tips=batch(leafGeo,clusters,new T.MeshLambertMaterial({side:T.DoubleSide,color:0xc6ed8f}))
tips.castShadow=false
const verge=[]
for(let i=0;i<4900;i++){
 let x=rand()*80-40,z=(i%2?1:-1)*(4.4+rand()*12),h=.12+rand()*.5
 obj.position.set(x,h*.45-.08,z);obj.rotation.set(.18,rand()*6,.15);obj.scale.set(.12,h,.1);obj.updateMatrix()
 verge.push([obj.matrix.clone(),new T.Color().setHSL(.15+rand()*.11,.49,.25+rand()*.2)])
}
let blades=[]
for(let i=0;i<11;i++){
 let x=(rand()-.5)*2.3,z=(rand()-.5)*2.3
 blades.push(x-.07,-.56,z,x+.07,-.56,z,x+rand()*.9,rand()*.76-.13,z+.12)
}
let tuft=new T.BufferGeometry()
tuft.setAttribute('position',new T.Float32BufferAttribute(blades,3));tuft.computeVertexNormals()
batch(tuft,verge,new T.MeshLambertMaterial({side:T.DoubleSide})).castShadow=false
const capture=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const probe=new T.CubeCamera(.1,240,capture)
probe.position.set(0,2.4,0)
const env=capture.texture
function reflect(mat){
 let glassMat=new T.MeshPhongMaterial({color:0x122c43,envMap:env,combine:T.MixOperation,reflectivity:.33,specular:0xeeeedd,shininess:88})
 vehicle.children.at(-1).material=glassMat;mat.dispose()
}
let lightKey='',wind=0
function illuminate(a,alt){
 const angle=T.MathUtils.degToRad(alt),day=T.MathUtils.smoothstep(alt,-6,1),warm=1-T.MathUtils.smoothstep(alt,2,26)
 dir.set(Math.cos(a)*Math.cos(angle),Math.sin(angle),Math.sin(a)*Math.cos(angle))
 skyMaterial.uniforms.day.value=day;skyMaterial.uniforms.warm.value=warm
 sun.position.copy(dir).multiplyScalar(38)
 sun.color.set(0xfff0ce).lerp(new T.Color(0xff9a42),warm)
 sun.intensity=alt>0?3.6+warm*1.35:0
 const hemi=world.children.find(m=>m.isHemisphereLight)
 hemi.intensity=day*.84+.19;hemi.color.set(0xc8e1ff);hemi.groundColor.set(0xa1907c)
 world.fog.color.set(0x142443).lerp(new T.Color(0xffe4c1).lerp(new T.Color(0xffa366),warm),day)
 hills.forEach((m,i)=>m.material.color.set([0x274552,0x465670,0x626f92][i]).lerp(world.fog.color,.36+.22*i).multiplyScalar(.16+.84*day))
 const key=[Math.round(a*16),Math.round(alt/3)].join()
 if(key!==lightKey&&!document.getElementById("daybar").classList.contains("sliding")){
  lightKey=key;vehicle.visible=false;renderer.shadowMap.enabled=false
  probe.update(renderer,world);renderer.shadowMap.enabled=true;vehicle.visible=true
 }
}
function texture(kind){
let c=document.createElement('canvas');c.width=c.height=512
let ctx=c.getContext('2d'),d=ctx.createImageData(512,512)
for(let i=0;i<d.data.length;i+=4){
let v=Math.random()*48+Math.random()*18+45
if(kind==='grass')v+=Math.random()*73
d.data.set(kind==='grass'?[v*.82,v,v*.4,255]:[v,v+1,v+4,255],i)
}
ctx.putImageData(d,0,0)
for(let i=0;i<6000;i++){
ctx.fillStyle=Math.random()>.5?'#ffffff18':'#12090022'
ctx.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*9,Math.random()*3)
}
let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(18,kind==='grass'?25:1);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t
}
let asphalt=texture('road'),grass=texture('grass')
let shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=256
let ctx=shadowCanvas.getContext('2d'),fade=ctx.createRadialGradient(128,128,38,128,128,128)
fade.addColorStop(0,'#000e');fade.addColorStop(.68,'#0009');fade.addColorStop(1,'#0000');ctx.fillStyle=fade;ctx.fillRect(0,0,256,256)
let contact=new T.CanvasTexture(shadowCanvas)
function shadow(x,z,w,h){
let plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}))
plane.position.set(x,.012,z);plane.rotation.x=-Math.PI/2;ground.add(plane)}
let isTrain=false,inside=false,panes=[]
function build(train){
isTrain=train
panes=[]
lightKey=""
for(let g of [vehicle,ground]){g.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});g.clear()}
let blue=train?0x1a63c8:teal
let B=(...v)=>box(vehicle,...v),G=(...v)=>box(ground,...v)

let landscape=G(white,0,-.15,0,160,.18,160)
landscape.material.map=grass
let road=G(train?0xa89e8e:white,0,-.083,0,140,.166,train?4.8:8.7)
road.material.map=asphalt
shadow(0,0,13,4.6)
landscape.material.roughness=1
for(let s of [-1,1]){
 if(train){
 G(0x9c9c99,0,.055,s,140,.11,.1)
 if(s===1)for(let i=-112;i<65;i++)G(0x654b38,i*.62,.025,0,.22,.045,2.85)
 }else{
 G(0xf8f3df,0,.005,s*4,140,.009,.105)
 for(let i=-12;i<12;i++)G(0xfbf8e7,i*5,.005,s*2.06,2.25,.008,.11)
 }
 for(let x of [-3,3])shadow(x,1.17*s,1.85,1.16)
 if(s<0){
 for(let i=-18;i<=18;i++){
 G(0x778185,i*3,.38,s*5.1,.12,.82,.13)
 G(0xf9a51b,i*3,.7,s*5.01,.17,.09,.07)
 }
 for(let y of [.51,.71])G(0xb6bcc0,0,y,s*5.1,140,.125,.12)
 }
}
if(train){vande(B);coaches(B);return}
for(let s of [-1,1]){
 for(let x of [-3,3]){
 let rim=mesh(vehicle,new T.TorusGeometry(.354,.027,8,40),0xcad3db,x,.56,s*1.403);rim.material.metalness=.34
 mesh(vehicle,new T.TorusGeometry(.569,.039,8,40,Math.PI),0x113a45,x,.56,s*1.32)
 }
 B(0x112d39,0,1.59,s*1.33,8.96,.038,.028)
 B(0xe9eeed,0,.59,s*1.32,8.95,.04,.026)
 for(let i=0;i<8;i++)B(0x8796a6,-3.96+i*1.107,3.055,s*1.336,1.04,.022,.025)
 for(let i=0;i<2;i++)B(0xe9f8ff,4.816,1.01+i*.082,.87*s,.028,.043,.45,.012).material.emissive.setHex(0xfff2d0)
}

B(ink,0,.68,0,8.8,.58,2.15,.2)
B(white,0,1.94,0,9.5,2.94,2.6,.34)
B(blue,0,.91,0,9.55,.86,2.64,.22)
B(ink,0,2.38,0,9.54,1.7,2.63,.26)
B(white,0,3.29,0,9.42,.3,2.56,.15)
B(0xc7d7df,-.6,3.49,0,3.6,.23,1.6,.1)
for(let i=-2;i<=2;i++)B(0x93afbf,i*.26-1.2,3.61,0,.1,.02,1.14)
for(let s of [-1,1]){
for(let i=0;i<8;i++){
let x=-3.96+i*1.107
panes.push([B(glass,x,2.36,s*1.31,1.027,1.36,.054,.025),s])
let pane=panes.at(-1)[0].material
reflect(pane,i)
B(0x142c41,x,2.795,s*1.35,1.04,.035,.02)
}
B(gold,0,1.42,s*1.302,9.02,.105,.024)
for(let x of [-3,3]){wheel(x,s*1.2);if(train)wheel(x-Math.sign(x)*1.2,s*1.2)}
for(let x of train?[-3.45,3.45]:[-1.2,0,1.2]){
if(train){B(blue,x,1.84,s*1.36,1.14,2.55,.09,.04);for(let j of [-1,1])B(glass,x+j*.24,2.36,s*1.42,.39,1.05,.045,.02);B(ink,x,1.84,s*1.42,.03,2.55,.02)}
else B(0x00736e,x,.96,s*1.321,.025,.69,.014)
}
if(!train){
for(let x of [-3,3]){
for(let j=0;j<10;j++){
let ang=j*.62832
mesh(vehicle,new T.CylinderGeometry(.026,.026,.05,10),0xd9e1e6,x+Math.cos(ang)*.19,.56+Math.sin(ang)*.19,s*1.41).rotation.x=Math.PI/2
}}
for(let j=0;j<9;j++)B(0x12323a,-4.04,.74+j*.061,s*1.326,.76,.024,.024)
for(let x of [-4.35,-2.25,2.25,4.35])B(gold,x,.695,s*1.333,.135,.05,.028).material.emissive.setHex(0xff9e08)
for(let x of [-1.81,-.61,.61,1.81])B(0xd7dfdd,x,1.12,s*1.33,.21,.035,.018)
B(ink,4.43,3.01,s*1.49,.13,.1,.59,.04);B(ink,4.52,2.81,s*1.77,.21,.56,.22,.1)}
B(white,4.77,1.04,s*.88,.08,.25,.49,.04).material.emissive.setHex(0xfff4ca)
B(gold,4.785,.85,s*.94,.06,.08,.31)
B(0x18334b,4.81,1.91,s*.47,.027,.043,.84).rotation.x=s*.25
}
B(glass,4.765,2.26,0,.06,1.17,2.23,.03)
let windshield=vehicle.children.at(-1).material
reflect(windshield,8)
B(ink,4.768,3.016,0,.08,.29,1.47,.04)
B(ink,4.81,2.24,0,.015,1.14,.025)
B(ink,4.77,1.56,0,.07,.085,2.22)
B(0x677484,4.78,.57,0,.08,.055,2.04)
for(let side of [-1,1]){
 B(ink,4.77,1.04,side*.88,.075,.34,.59,.035)
 B(0x8190a3,4.8,.72,side*.86,.065,.04,.48)
}
for(let i=-3;i<=3;i++)B(gold,4.815,3.02,i*.12,.02,.09,.08).material.emissive.setHex(0xff9e00)
for(let i=0;i<4;i++)B(0x8b999e,4.82,.88+i*.054,0,.03,.018,.93)
B(ink,4.79,.93,0,.05,.28,.96)
B(gold,4.83,.86,0,.04,.16,.51)
if(train){B(blue,4.64,1.15,0,.87,1.1,2.53,.35);B(white,5.04,1.33,0,.1,.16,1.75,.05);for(let x of [-3,3])B(0x7a8c99,x,3.53,0,1.05,.33,1.62,.08)}
}
let yaw=.52,target=yaw,drag,spin=false,stamp=0
for(let id of ['bus','train'])document.getElementById(id).onclick=()=>{stamp=null;build(id==='train');target=isTrain?1.04:.52;yaw=target;update();document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.id===id))}
build(false)
function size(){stamp=null;let w=root.clientWidth,h=root.clientHeight
camera.aspect=w/h;camera.fov=2*Math.atan(Math.max(.34,(w<850?.51:.57)/camera.aspect))*180/Math.PI
camera.updateProjectionMatrix()
renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.25),2,3840/Math.max(w,h)))
renderer.setSize(w,h)}
size();window.addEventListener('resize',size)
let start
root.onpointerup=e=>{
 if(inside||!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)return
 let r=root.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
 if(ray.intersectObjects(vehicle.children).length)document.getElementById('enter').click()
else if(ray.intersectObject(leaves).length){wind=performance.now()+1600;stamp=null}
else if(ray.ray.direction.dot(dir)>.985){
 const hours=document.getElementById('hours')
 hours.value=+hours.value+30>+hours.max?+hours.min+20:+hours.value+30
 hours.dispatchEvent(new Event('input'))
}
}
root.onpointerdown=e=>{if(inside)return;start={x:e.clientX,y:e.clientY};drag=e.clientX;root.setPointerCapture(e.pointerId);spin=false}
root.onpointermove=e=>{if(!inside&&drag!=null){target+=(drag-e.clientX)*.012;drag=e.clientX}}
root.onlostpointercapture=()=>drag=null
document.getElementById('rotate').onclick=()=>{target+=Math.PI*2}
function draw(ms){
requestAnimationFrame(draw)
if(inside)return drawInside()
let {a,alt}=window.light
if(Math.abs(yaw-target)<.001&&stamp===a+alt&&wind===0)return
if(wind){let t=Math.max(0,(wind-ms)/1600);tips.position.x=leaves.position.x=.34*t*Math.sin(14*t);if(!t)wind=0}
stamp=a+alt;yaw+=(target-yaw)*(Math.abs(target-yaw)>3.16?.048:.135)

let center=1.94,dist=isTrain?17.25:12.15
let cx=isTrain?-1.8:0
let height=isTrain?4.4:3.55

if(isTrain&&Math.sin(yaw)<0)height+=4.5*(1-T.MathUtils.smoothstep(Math.abs(Math.cos(yaw)),.03,.36))
camera.position.set(cx+dist*Math.sin(yaw),height,dist*Math.cos(yaw));camera.lookAt(cx,center,0)
dome.position.copy(camera.position)
illuminate(a,alt)
for(let [pane,s] of panes){
let lit=Math.max(0,Math.sin(a)*s)*Math.cos(alt*Math.PI/180)
pane.material.emissive.setHex(0xffa529)
pane.material.emissiveIntensity=alt>0?lit*.085:0
}
renderer.render(world,camera)
}
requestAnimationFrame(draw)

function coaches(B){
 for(let k=1;k<=6;k++){
 let x=-5.17-.39-(k-.5)*10.54
 B(white,x,1.97,0,10.15,2.99,2.68,.24)
 B(ink,x,.47,0,9.62,.42,2.32,.05)
 B(0x9aa8b5,x,3.46,0,4.8,.12,1.72,.05)
 B(0x263039,x+5.27,1.9,0,.53,2.54,2.31,.09)
 for(let i=-1;i<=1;i++)B(0x41495a,x+5.27+i*.13,1.9,0,.049,2.61,2.37)
 for(let s of [-1,1]){
 B(0x123fa6,x,2.21,s*1.335,9.96,1.25,.06)
 B(0x123fa6,x,.79,s*1.335,9.96,.36,.06)
 for(let i=-4;i<=4;i++){
 let window=B(ink,x+i*.92,2.21,s*1.37,.81,.86,.05,.023)
 reflect(window.material);panes.push([window,s])
 }
 for(let e of [-1,1]){
 B(white,x+e*4.56,1.9,s*1.37,.76,2.3,.05)
 B(ink,x+e*4.56,2.22,s*1.41,.46,.79,.04)
 for(let d of [-.48,.48])mesh(vehicle,new T.CylinderGeometry(.39,.39,.32,16),ink,x+e*3.63+d,.44,s*1.1).rotation.x=Math.PI/2
 }
 }
 shadow(x,0,13,4.28)
 }
}
function vande(B){
 const blue=0x123fa6
 B(white,-1,1.99,0,8.35,2.95,2.68,.31)
 B(ink,-1,.58,0,8.03,.4,2.42,.09)
 B(0xc4cbd6,-1.6,3.45,0,4,.19,1.65,.09)
 for(let s of [-1,1]){
  for(let x of [-4,-3,1.6,2.6])mesh(vehicle,new T.CylinderGeometry(.4,.4,.3,32),0x292f39,x,.44,s).rotation.x=Math.PI/2
  B(blue,-.98,2.21,s*1.326,8.18,1.25,.068,.034)
  B(blue,-.99,.79,s*1.326,8.24,.36,.06,.03)
  for(let i=0;i<7;i++){
   let w=B(ink,-3.63+i*.91,2.21,s*1.365,.81,.86,.05,.025)
   reflect(w.material,i);panes.push([w,s])
  }
  for(let x of [-4.61,2.68]){
   B(0xf2f5fa,x,1.91,s*1.38,.77,2.26,.06,.03)
   B(ink,x,2.21,s*1.416,.46,.76,.04,.02)
  }
  for(let j=0;j<3;j++)B([0xff8321,white,0x138446][j],1,1.38-j*.068,s*1.36,1.25,.07,.03)
 }
 // Sculpted aerodynamic cab with a swept windshield.
 const rings=[[2.96,1.345,.55,3.46],[3.36,1.34,.55,3.43],[3.75,1.31,.55,3.29],[4.29,1.25,.56,2.91],[4.83,1.17,.59,2.33],[5.18,1.09,.65,1.92],[5.37,.96,.77,1.55],[5.41,.87,.89,1.32]]
 function cross([x,w,l,h],j){
 let v=j*Math.PI/48,f=n=>Math.sign(n)*Math.abs(n)**.54
 return [x,(h+l)*.5+(h-l)*.5*f(Math.cos(v)),w*f(Math.sin(v))]
 }
 for(let i=0;i<rings.length-1;i++){
 let geo=new T.BufferGeometry(),points=[],ids=[]
 for(let j=0;j<=96;j++){
 points.push(...cross(rings[i],j),...cross(rings[i+1],j))
 let k=j*2
 if(j<96)ids.push(k,k+2,k+1,k+1,k+2,k+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(ids);geo.computeVertexNormals()
 let m=mesh(vehicle,geo,i>=2&&i<=4?ink:white,0,0,0)
 m.material.side=T.DoubleSide
 if(i>=1&&i<=5){
 let colors=[]
 for(let j=0;j<=96;j++){let q=Math.min(j,96-j)
 let c=new T.Color((i>=2&&i<=4&&q<13)?0x112337:(q>14&&q<23&&i<5)?blue:q>32&&q<39?blue:white)
 colors.push(c.r,c.g,c.b,c.r,c.g,c.b)}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.material.color.set(white);m.material.vertexColors=true;m.material.roughness=.19
 if(i>=2&&i<=4){
 m.material.dispose()
 m.material=new T.MeshPhongMaterial({envMap:env,vertexColors:true,combine:T.MixOperation,reflectivity:.24,side:T.DoubleSide,shininess:120})
 }
 }
 }
 B(white,5.34,1.1,0,.16,.5,1.8,.08)
 for(let s of [-1,1]){
 let bar=B(ink,5.34,1.46,s*.6,.14,.16,.47,.055);bar.rotation.x=s*.15
 for(let i=0;i<3;i++)B(white,5.416,1.46+i*.015,s*(.51+.119*i),.03,.068,.081,.012).material.emissive.setHex(0xfffee4)
 }
 B(ink,5.42,1,0,.08,.25,.71,.04)
 B(blue,5.39,.85,0,.1,.105,1.56,.05)
 B(blue,5.405,1.41,0,.055,.19,.19,.026).rotation.x=.785
}
const id=n=>document.getElementById(n)
let room,eye,beam,wide,look=0,aim=0,old='',touch,dirty=true
function createRoom(){
 if(room){
  room.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
  beam.shadow.dispose()
 }
 room=new T.Scene()
 eye=new T.PerspectiveCamera(75,1,.035,80)
 const rail=isTrain,w=wide=rail?1.59:1.32
 const B=(...args)=>box(room,...args),metal=0x9caab3
 const sphere=new T.SphereGeometry(1,16,12)
 function oval(color,x,y,z,a,b,c,group=room){
  let o=mesh(group,sphere,color,x,y,z);o.scale.set(a,b,c);return o
 }
 function bar(c,from,to,r,group=room){
  const A=vec(...from),D=vec(...to),m=mesh(group,new T.CylinderGeometry(r,r,A.distanceTo(D),12),c,0,0,0)
  m.position.copy(A).lerp(D,.5);m.quaternion.setFromUnitVectors(axis,D.sub(A).normalize());return m
 }
 function sign(txt,x,y,z,width,height,color='#ffd17a'){
  let canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
  let ctx=canvas.getContext('2d');ctx.fillStyle='#071521';ctx.fillRect(0,0,512,96);ctx.fillStyle=color;ctx.font='bold 56px system-ui';ctx.textAlign='center';ctx.fillText(txt,256,68,478)
  let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  let p=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}));p.position.set(x,y,z);if(z>0)p.rotation.y=Math.PI;room.add(p)
 }
 beam=new T.DirectionalLight(0xffd18a,3.5);beam.castShadow=true
 beam.shadow.mapSize.set(1024,1024);Object.assign(beam.shadow.camera,{right:6,left:-6,top:6,bottom:-6,near:.1,far:55});beam.shadow.normalBias=.005;beam.shadow.bias=-.00012
 room.add(beam,new T.HemisphereLight(rail?0xf9fcff:0xc8d6e8,rail?0x93908c:0x867562,rail?1.58:.92))
 function passenger(x,z,k){
  const p=new T.Group();room.add(p);p.position.set(x,0,z)
  const shirt=[0xa5303d,0xb26821,0x105964,0x2977ae,0x81416d,0xe2c192,0x436153][k%7]
  const skin=[0xb67246,0x8e5032,0xc98b61,0x935032][k%4],hair=k%6===0?0x544c45:0x1d1718
  const ell=(...v)=>oval(...v,p),leg=0x253245
  const height=1.285+.022*(k%4)
  ell(shirt,0,.868,-.128,.186,.375,.127).rotation.x=.07
  ell(shirt,0,1.057,-.12,.21,.118,.13);ell(shirt,0,1.134,-.13,.108,.046,.103)
  bar(skin,[0,1.09,-.118],[0,height-.06,-.15],.062,p)
  const head=new T.Group();p.add(head);head.position.set(0,height,-.147)
  head.rotation.y=[-.34,.06,.52,-.11,.03][k%5];head.rotation.x=-(k%3)*.055
  const H=(...v)=>oval(...v,head)
  H(skin,0,0,0,.102,.135,.11);H(skin,0,-.043,-.037,.088,.099,.086)
  H(hair,0,.058,.022,.111,.102,.11)
  H(hair,0,.011,.062,.099,.108,.074)
  H(skin,0,-.031,-.119,.017,.023,.022)
  H(0x743629,0,-.073,-.119,.026,.005,.005)
  if(k%3===1){
   H(hair,0,.055,.135,.076,.077,.07)
   H(hair,0,.126,.039,.081,.059,.082)
  }else if(k%3===2){
   for(let j=-2;j<=2;j++)H(hair,j*.035,.117,-.026,.046,.047,.079)
  }
  for(let s of [-1,1]){
   H(skin,.1*s,-.017,.005,.018,.033,.019)
   H(0x2b1c16,.041*s,.002,-.103,.014,.007,.006)
   H(hair,.04*s,.022,-.102,.024,.005,.007)
   if(k%3===1)H(0xe9bd58,.108*s,-.054,.008,.008,.014,.009)
   let a=[s*.174,1.038,-.113],b=[s*.189,.756,-.189],c=[s*.071,.681,-.389]
   ell(shirt,...a,.064,.074,.069);bar(shirt,a,b,.059,p);ell(shirt,...b,.059,.064,.059)
   bar(skin,b,c,.039,p);ell(skin,...c,.048,.036,.068)
   bar(leg,[s*.09,.591,-.081],[s*.104,.51,-.472],.083,p)
   bar(leg,[s*.104,.51,-.47],[s*.113,.115,-.54],.065,p)
   ell(0x282427,s*.113,.078,-.591,.068,.063,.13)
  }
 }
// Sample light passing through each window in thin layers along the aisle.
const shafts=new T.ShaderMaterial({
 uniforms:{lightDir:{value:beam.position},halfWidth:{value:w},strength:{value:0}},
 depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 pt;void main(){vec4 p=modelMatrix*vec4(position,1.);pt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 pt;uniform vec3 lightDir;uniform float halfWidth,strength;
 void main(){
 vec3 d=normalize(lightDir);float side=abs(d.x);
 float path=(halfWidth-sign(d.x)*pt.x)/max(.01,side);
 vec3 hit=pt+d*path;
 float mask=smoothstep(.79,.85,hit.y)*(1.-smoothstep(1.77,1.87,hit.y));
 mask*=1.-smoothstep(5.32,5.46,abs(hit.z));
 float edge=abs(fract(hit.z/1.1+.5)-.5);
 mask*=smoothstep(.082,.138,edge);
 gl_FragColor=vec4(1.,.68,.31,mask*exp(-path*.79)*side*strength);
 }`
})
const sheets=new T.BufferGeometry(),coords=[]
for(let i=0;i<108;i++){
 let z=-5.38+i*.1
 coords.push(-w,0,z,w,0,z,w,1.9,z,-w,0,z,w,1.9,z,-w,1.9,z)
}
sheets.setAttribute('position',new T.Float32BufferAttribute(coords,3))
room.add(new T.Mesh(sheets,shafts))
room.userData.shafts=shafts
 B(rail?0x8b9aa5:0x242931,0,-.05,0,w*2,.1,11.4)
 B(rail?0x425b7b:0x151a1e,rail?-.235:0,.008,0,.64,.012,11.38)
 B(rail?0xe8ebee:0x414550,0,2.42,0,w*2,.1,11.4)
 for(let end of [-1,1]){
  let z=end*5.62
  if(rail){
   B(0xe5e5da,0,1.17,z,w*2,2.42,.14)
   B(0x234883,-.2,1.02,z-end*.09,1.08,2.06,.091,.044)
   B(0x102739,-.2,1.22,z-end*.149,.705,1.04,.03,.014)
   B(0x667e91,-.2,1.22,z-end*.166,.605,.936,.03,.013)
   B(0x11283d,-.2,2.18,z-end*.12,1.13,.22,.08,.025)
   for(let s of [-1,1])bar(metal,[s*.645-.2,.68,z-end*.19],[s*.645-.2,1.84,z-end*.19],.029)
   B(0x142c48,.94,1.53,z-end*.1,.69,.401,.06,.028)
   sign('VANDE BHARAT',-.2,2.18,z-end*.167,1.04,.17,'#ffcf76')
   sign('INDIAN RAILWAYS',.94,1.55,z-end*.132,.63,.132,'#7be8ff')
  }else{
   B(0x293542,0,.4,z,w*2,.86,.14)
   B(0x253043,0,2.18,z,w*2,.49,.14)
   B(ink,0,1.4,z,.055,1.24,.09)
   for(let s of [-1,1])B(ink,s*1.25,1.4,z,.13,1.22,.11)
   if(end<0){
    sign('SUNSIDE',0,2.12,z+.08,1.05,.19)
    B(0x101c27,0,.842,z+.14,2.48,.18,.31,.062)
    B(ink,.758,.76,-4.78,.52,1.18,.15,.06);passenger(.758,-4.92,2)
    let wheel=mesh(room,new T.TorusGeometry(.21,.024,8,32),ink,.758,1.01,-5.36);wheel.rotation.x=-.61
    B(0x738686,0,1.861,-5.39,.5,.14,.068,.03)
    B(0x16202b,0,1.861,-5.428,.53,.17,.04)
   }
  }
 }
 for(let s of [-1,1]){
  const wall=rail?0xe5e7e6:0x2a3541
  B(wall,s*w,.385,0,.11,.77,11.4)
  B(wall,s*w,2.14,0,.11,.51,11.4)
  B(ink,s*(w-.047),.77,0,.06,.05,11.38)
  B(rail?0xc7cfd3:0xe39d34,s*.305-(rail?.235:0),.02,0,.017,.012,11.3)
  for(let i=0;i<11;i++){
   let z=-5.5+i*1.1
   B(rail?0xadb7be:0x131c25,s*w,1.32,z,.13,1.17,.154,.026)
   B(rail?white:ink,s*(w-.048),1.32,z,.05,1.145,.124)
   if(rail){
    B(0x5575a2,s*(w-.09),1.33,z,.049,1.10,.097,.018)
    B(0x8097b0,s*(w-.11),1.30,z,.044,.08,.136,.014)
   }else B(0x394a51,s*(w-.086),1.68,z,.02,.022,1.1)
  }
  if(rail){
   B(0xf4f4ee,s*1.10,2.294,0,.99,.14,11.35,.06).rotation.z=-s*.18
   B(0xf3fcff,s*.57,2.314,0,.226,.039,11.35).material.emissive.setHex(0xebf7ff)
   B(0x778893,s*.38,2.34,0,.097,.04,11.35)
   B(0x9cb1bc,s*1.306,1.927,0,.57,.052,11.35,.024)
   B(0xe9eff1,s*1.012,1.92,0,.062,.115,11.35,.026)
   bar(metal,[s*1.025,2.05,-5.6],[s*1.025,2.05,5.6],.019)
   for(let k=-5;k<=5;k++){
    let z=k*1.1
    B(0x96a8b2,s*1.02,2.096,z,.043,.392,.045)
    B(0x394958,s*.38,2.312,z,.074,.019,.89)
    B(0x30445a,s*1.24,1.882,z,.23,.026,.245,.012)
    for(let q of [-1,1])oval(white,s*1.24,1.866,z+q*.06,.037,.018,.037).material.emissive.set(0xffedbf)
    if(k%2===0){
     const c=[0x89362c,0x254157,0x805429,0x285765,0x474852][k/2+2]
     B(c,s*1.29,2.072,z+.321,.416,.236,.666,.061)
     for(let j of [-.18,.18])B(0x1a2834,s*1.29,2.076,z+.321+j,.426,.241,.032,.015)
     B(ink,s*1.07,2.117,z+.321,.026,.051,.167,.013)
    }
   }
  }else{
   B(0x1c2a38,s*1.1,2.08,0,.437,.237,11.4,.078)
   B(0x667078,s*.91,2.032,0,.042,.044,11.4,.018)
   bar(0xd79f34,[s*.438,2.014,-5.3],[s*.438,2.014,5.3],.022)
   for(let k=-4;k<=4;k++){
    let z=k*1.1
    bar(0x96a0a2,[s*.438,2.014,z],[s*.438,2.34,z],.013)
    if(k%2===0){
     bar(0x17212e,[s*.438,2.014,z],[s*.438,1.87,z],.012)
     mesh(room,new T.TorusGeometry(.063,.014,7,18),0xd79927,s*.438,1.816,z)
    }
    if(k%2!==0)B(0x8a9caf,s*.267,2.35,z,.087,.026,.72,.012).material.emissive.setHex(0x606256)
   }
   for(let z of [-4.41,4.41])bar(0xd79f34,[s*.438,.06,z],[s*.438,2.016,z],.021)
  }
 }
 for(let i=1;i<=8;i++)for(let j=0;j<(rail?5:4);j++){
  let z=(i-4.5)*1.1,x=(j<2?-1.5+j:j-1.5)*.47+(j<2?-.33:.33)-(rail?.235:0)
  const c=rail?0x14498b:0x154747
  B(0x242e3a,x,.22,z,.28,.4,.25)
  B(c,x,.47,z-.12,.446,.15,.49,.055)
  B(c,x,.84,z+.092,.454,rail?.932:.739,.151,.067).rotation.x=.1
  if(rail){
   B(0xaad8ef,x,1.23,z+.13,.385,.232,.192,.059)
   B(0x183c69,x,.819,z+.171,.39,.455,.072,.033).rotation.x=.075
   B(0xdce2e6,x,.824,z+.21,.365,.407,.047,.022).rotation.x=.075
   B(0x8495a5,x,.982,z+.245,.107,.036,.025,.01)
   for(let q of [-1,1]){
    B(0x0b3566,x+q*.196,.912,z+.066,.071,.677,.193,.033).rotation.x=.11
    B(metal,x+q*.142,.39,z+.121,.024,.28,.036)
    B(0x4c5b69,x+q*.144,.626,z+.22,.036,.029,.034)
   }
   B(0x344955,x,.274,z+.193,.333,.051,.125,.02)
   B(metal,x,.539,z+.196,.31,.023,.044)
   B(0x53677b,x+.213,.675,z-.12,.047,.06,.46,.022)
  }else{
   B(0x142732,x,.813,z+.167,.382,.55,.045,.019).rotation.x=.10
   B(0x26404a,x,.816,z+.19,.312,.335,.028,.013).rotation.x=.10
   B(0x131b24,x,1.146,z+.137,.38,.181,.186,.057)
   B(0xd09b45,x,1.183,z+.235,.181,.033,.024,.011)
   B(0x121d26,x+.215,.67,z-.12,.047,.06,.395,.022)
  }
  if((rail?[12,24,31,43,50,62,74,81]:[10,12,21,23,32,40,41,53,60,62,71,73,80,82]).includes(i*10+j))passenger(x,z,i*7+j*3)
 }
}
function exposure(v,layout,wide,a,alt){
 const sx=Math.sin(a),sz=-Math.cos(a)
 
 let d=(wide-Math.sign(sx)*v.x)/Math.max(.0001,Math.abs(sx)),z=v.z+sz*d
 let lit=alt>0&&Math.abs(z)<5.5&&1.30+d*Math.tan(alt*Math.PI/180)<1.87&&Math.abs(z/1.1-Math.round(z/1.1))>.08
 if(lit&&Math.abs(sz)>.001){
 for(let other of layout){
  let hit=(other.z+.09-v.z)/sz
  if(other!==v&&hit>.02&&hit<d&&1.30+hit*Math.tan(alt*Math.PI/180)<1.34&&Math.abs(other.x-v.x-hit*sx)<.217){lit=false;break}
 }
 }
 return lit
}
function sampleLayout(train){
 const layout=[]
 for(let i=1;i<=8;i++)for(let j=0;j<(train?5:4);j++){
 let x=(j<2?-1.5+j:j-1.5)*.47+(j<2?-.33:.33)-(train?.235:0)
 layout.push({x,z:(i-4.5)*1.1,left:j<2})
 }
 return layout
}
const layouts=[sampleLayout(false),sampleLayout(true)]
update()
function explainLight(a,alt){
 const layout=layouts[+isTrain]
 let lit=layout.filter(v=>exposure(v,layout,isTrain?1.59:1.32,a,alt))
 if(alt<=0||Math.abs(Math.sin(a))<.15)return
 if(lit.length===layout.length){
 id('result').textContent='Sun on both sides'
 id('why').textContent='Low sunlight reaches every sample seat.'
 }else if(lit.some(v=>v.left)&&lit.some(v=>!v.left)){
 const left=lit.filter(v=>v.left).length/layout.filter(v=>v.left).length
 const right=lit.filter(v=>!v.left).length/layout.filter(v=>!v.left).length
 id('result').textContent=left===right?'Either side':left<right?'Sit on the left':'Sit on the right'
 id('why').textContent='Sun reaches both sides. Look inside for shaded seats.'
 }else if(!lit.length){
 id('result').textContent='Either side'
 id('why').textContent='All sample seats are shaded at this angle.'
 }
}
let lastBearing=''
window.addEventListener('light-update',()=>{
 const {a,alt,heading,mode}=window.light
 explainLight(a,alt)
 const key=[mode,heading,isTrain].join()
 if(mode!=='example'&&key!==lastBearing){
 const desired=heading*Math.PI/180-Math.PI/2
 target=desired+2*Math.PI*Math.round((yaw-desired)/(2*Math.PI))
 stamp=null
 }
 lastBearing=key
})
update()
function drawInside(){
 const {a,alt}=window.light,key=[a,alt,innerWidth,innerHeight,!!env.image].join()
 if(!dirty&&key===old&&Math.abs(aim-look)<.001)return
 if(key!==old||dirty){
 old=key;dirty=false
 beam.position.set(Math.sin(a)*15,Math.tan(Math.min(Math.max(alt,.1),70)*Math.PI/180)*15,-Math.cos(a)*15).normalize().multiplyScalar(20)
 room.userData.shafts.uniforms.strength.value=alt>0?((isTrain?.0036:.008)*Math.min(1,alt/3)) :0
 beam.intensity=alt>0?5.7:0;beam.color.setHex(alt<12?0xffa342:0xffdc91);illuminate(a,alt)
 }
 look+=(aim-look)*.16
 let lightX=Math.sin(a-look)
 const rear=Math.cos(look)<0
 if(rear!==id('quick').classList.contains('behind'))showGuide(rear)
 id('inside').style.setProperty('--glow-x',lightX>0?'100%':'0%')
 id('inside').style.setProperty('--glow',alt>0?Math.abs(lightX)*Math.cos(alt*Math.PI/180)*.28:0)
 eye.aspect=root.clientWidth/root.clientHeight;eye.fov=eye.aspect<.8?95:70;eye.updateProjectionMatrix()
 let x=isTrain?-.235:0,z=1.15
 eye.position.set(x,1.568,z)
 eye.lookAt(x+Math.sin(look),1.445,z-Math.cos(look))
 camera.fov=eye.fov;camera.aspect=eye.aspect;camera.updateProjectionMatrix()
 camera.position.set(-z,2.5,x);camera.lookAt(-z+Math.cos(look),2.377,x+Math.sin(look))
 vehicle.visible=false;dome.position.copy(camera.position);renderer.render(world,camera);vehicle.visible=true
 renderer.autoClear=false;renderer.clearDepth();renderer.render(room,eye);renderer.autoClear=true
}
id('enter').onclick=()=>{
 if(!room||wide!==(isTrain?1.59:1.32))createRoom()
 dirty=true;inside=true;look=aim=0;setFacing(false)
 id('cabFoot').prepend(id('daybar'))
 id('inside').append(id('quick'))
 id('inside').hidden=false;id('cabName').textContent=tr(isTrain?'Vande Bharat':'Bus')
 document.body.classList.add('riding');window.scrollTo(0,0)
}
id('outside').onclick=()=>{
 document.querySelector('main').append(id('daybar'),id('quick'))
 showGuide(false);inside=false;size();stamp=null;document.body.classList.remove('riding');id('inside').hidden=true}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&inside)id('outside').click()})
root.addEventListener('pointerdown',e=>{if(inside){touch=e.clientX;root.setPointerCapture(e.pointerId)}})
root.addEventListener('pointermove',e=>{if(inside&&touch!=null){aim=aim+(touch-e.clientX)*.007;highlight();touch=e.clientX}})
root.addEventListener('lostpointercapture',()=>touch=null)

function highlight(){
 const rear=Math.cos(aim)<0
 id('prev').classList.toggle('selected',!rear);id('next').classList.toggle('selected',rear)
}
function setFacing(back){
 let angle=back?Math.PI:0
 aim=angle+Math.round((look-angle)/(2*Math.PI))*Math.PI*2
 highlight()
}
id('prev').onclick=()=>setFacing(false)
id('next').onclick=()=>setFacing(true)
id('daybar').addEventListener('pointerdown',()=>{target=yaw;drag=null})

id('hours').addEventListener('lostpointercapture',()=>stamp=null)
