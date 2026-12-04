import * as T from '../../vendor/three/build/three.module.js';
import {RoomEnvironment} from '../../vendor/three/examples/jsm/environments/RoomEnvironment.js';
import {materialKit,model} from './models.mjs';
import {furnace} from './shader.mjs';

let canvas,gl,renderer,scene,pool,camera,kit,glow,reflection,activeModel,outline,shadow,background,copy,software=false;
let width=0,height=0;
const models=new Map();

function initialize(){
  canvas=new OffscreenCanvas(1,1);
  gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
  if(!gl){postMessage({kind:'unsupported'});return;}
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false});
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.autoClear=false;renderer.localClippingEnabled=true;
  const vendor=gl.getExtension('WEBGL_debug_renderer_info');
  software=Boolean(vendor&&/SwiftShader|Software|llvmpipe/i.test(gl.getParameter(vendor.UNMASKED_RENDERER_WEBGL)));
  scene=new T.Scene();pool=furnace();kit=materialKit();
  background=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
  copy=new T.Scene();
  copy.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{surface:{value:background.texture}},depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D surface;varying vec2 v;void main(){gl_FragColor=texture2D(surface,v);}'
  })));
  camera=new T.OrthographicCamera(-2,2,2,-2,.1,35);
  scene.add(new T.HemisphereLight(0xcbd8e7,0x474441,.85));
  shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{power:{value:.65}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float power;void main(){float a=1.-smoothstep(.08,1.,length(v*2.-1.));gl_FragColor=vec4(.006,.004,.003,a*a*power);}'
  }));
  shadow.rotation.x=-Math.PI/2;shadow.renderOrder=-1;scene.add(shadow);
  const lamp=(color,intensity,x,y,z)=>{
    const light=new T.DirectionalLight(color,intensity);
    light.position.set(x,y,z);scene.add(light);return light;
  };
  lamp(0xe1edff,2.8,-3,5,4);
  lamp(0xfff2e7,2.6,4,3,-4);
  glow=lamp(0xff591c,0,-1,-3,2);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();postMessage({kind:'unsupported'});});
  environment();
  postMessage({kind:'ready',software});
}

function use(id){
  if(!models.has(id)){
    const item=model(id,kit);
    item.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(item);
    item.userData.sphere=bounds.getBoundingSphere(new T.Sphere());
    item.userData.bounds=bounds;
    const samples=[];
    item.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const points=mesh.geometry.attributes.position;
      const stride=Math.max(1,Math.floor(points.count/280));
      for(let i=0;i<points.count;i+=stride)samples.push(new T.Vector3().fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld));
    });
    item.userData.samples=samples;
    models.set(id,item);
  }
  const mesh=models.get(id);
  if(mesh!==activeModel){activeModel?.removeFromParent();scene.add(mesh);activeModel=mesh;}
  return mesh;
}

function sectionOutline(item){
  if(!outline){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(18000),3).setUsage(T.DynamicDrawUsage));
    outline=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xff994e,transparent:true,opacity:.93,depthWrite:false}));
    outline.frustumCulled=false;scene.add(outline);
  }
  outline.visible=true;
  const positions=outline.geometry.attributes.position;
  const vertices=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  let count=0;item.updateMatrixWorld(true);
  item.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const source=mesh.geometry.attributes.position,index=mesh.geometry.index,length=index?.count??source.count;
    for(let face=0;face+2<length&&count+2<positions.count;face+=3){
      for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(source,index?index.getX(face+j):face+j).applyMatrix4(mesh.matrixWorld);
      const start=count;
      for(let j=0;j<3;j++){
        const a=vertices[j],b=vertices[(j+1)%3];
        if((a.z>0)===(b.z>0))continue;
        const t=a.z/(a.z-b.z);
        positions.setXYZ(count++,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,.004);
      }
      if(count-start!==2)count=start;
    }
  });
  positions.needsUpdate=true;outline.geometry.setDrawRange(0,count);
}

const projected=new T.Vector3(),spin=new T.Quaternion(),view=new T.Quaternion();
function renderModel({id,turn=0,tilt=0,hot=0,slice=false,cx=.5,cy=.5,fill=.74,maxHeight=.74,elevation=.48,hero=false,raw=false}){
  const item=use(id);
  item.rotation.set(tilt,turn,0);
  const {sphere,bounds,samples}=item.userData, distance=sphere.radius*4+1;
  camera.position.set(0,Math.sin(elevation)*distance,Math.cos(elevation)*distance);
  camera.lookAt(0,0,0);
  view.copy(camera.quaternion).invert();spin.multiplyQuaternions(view,item.quaternion);
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(const point of samples){
    projected.copy(point).applyQuaternion(spin);
    left=Math.min(left,projected.x);right=Math.max(right,projected.x);
    bottom=Math.min(bottom,projected.y);top=Math.max(top,projected.y);
  }
  const aspect=width/height, span=Math.max((right-left)/fill,(top-bottom)*aspect/maxHeight);
  const viewHeight=span/aspect;
  const centerX=(left+right)*.5+(.5-cx)*span,centerY=(top+bottom)*.5+(cy-.5)*viewHeight;
  camera.left=centerX-span*.5;camera.right=centerX+span*.5;
  camera.top=centerY+viewHeight*.5;camera.bottom=centerY-viewHeight*.5;
  camera.updateProjectionMatrix();
  shadow.scale.set((bounds.max.x-bounds.min.x)*.96,(bounds.max.z-bounds.min.z)*1.26,1);
  shadow.rotation.z=turn;shadow.position.set(0,bounds.min.y-.19,0);
  shadow.material.uniforms.power.value=hero?.74:.68;
  glow.intensity=hot*4.2;kit.edgeHeat.value=hot*(hero?.17:.27);
  kit.iron.clearcoat=raw?.03:.21;kit.iron.roughness=raw?.74:.68;
  for(const key of ['iron','steel','smooth','bone','brass']){
    const material=kit[key];
    if(Boolean(material.clippingPlanes)!==slice){material.clippingPlanes=slice?[kit.cut]:null;material.needsUpdate=true;}
  }
  if(slice)sectionOutline(item);
  else if(outline)outline.visible=false;
  renderer.render(scene,camera);
}

function environment(){
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  reflection=pmrem.fromScene(room,.04,.1,30,{size:64});
  scene.environment=reflection.texture;room.dispose();pmrem.dispose();

}

function render(frame){
  if(width!==frame.width||height!==frame.height){
    width=frame.width;height=frame.height;
    renderer.setSize(width,height,false);
    pool.uniforms.aspect.value=width/height;
  }
  renderer.clear();
  if(frame.pool){
    const source=frame.pool;
    const passScale=source.resolution??(software?.38:.65);
    const bw=Math.max(1,Math.round(width*passScale)),bh=Math.max(1,Math.round(height*passScale));
    if(bw!==background.width||bh!==background.height)background.setSize(bw,bh);
    pool.uniforms.time.value=source.time;pool.uniforms.pointer.value.set(source.x,source.y);
    pool.uniforms.cool.value=source.cool;pool.uniforms.heat.value=source.heat;
    renderer.setRenderTarget(background);
    renderer.render(pool.scene,pool.camera);
    renderer.setRenderTarget(null);
    renderer.render(copy,pool.camera);
  }
  if(frame.model)renderModel(frame.model);
  const bitmap=canvas.transferToImageBitmap();
  postMessage({kind:'frame',bitmap},[bitmap]);

}

function dispose(){
  if(renderer){
    for(const item of models.values())item.traverse(el=>el.geometry?.dispose());
    pool.scene.traverse(el=>{el.geometry?.dispose();el.material?.dispose();});
    for(const key of ['iron','steel','smooth','bone','brass'])kit[key].dispose();
    copy.traverse(el=>{el.geometry?.dispose();el.material?.dispose();});background.dispose();outline?.geometry.dispose();outline?.material.dispose();kit.textures.forEach(texture=>texture.dispose());shadow.geometry.dispose();shadow.material.dispose();reflection?.dispose();
    renderer.dispose();if(!gl.isContextLost())renderer.forceContextLoss();
  }
  close();
}

self.onmessage=({data})=>{
  if(data.kind==='init')initialize(data);
  if(data.kind==='render'&&renderer)render(data);
  if(data.kind==='dispose')dispose();
};


