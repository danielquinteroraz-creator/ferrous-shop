import * as T from '../../vendor/three/build/three.module.js';

const STEPS=84;

export function materialKit(){
  const size=192, height=new Float32Array(size*size);
  let seed=31;
  for(let i=0;i<height.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    height[i]=seed/4294967296;
  }
  const sample=(x,y)=>height[((y+size)%size)*size+(x+size)%size];
  function map(write){
    const canvas=new OffscreenCanvas(size,size),ctx=canvas.getContext('2d'),data=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=(y*size+x)*4;
      write(data.data,i,x,y);
      data.data[i+3]=255;
    }
    ctx.putImageData(data,0,0);
    const texture=new T.CanvasTexture(canvas);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(2,2);texture.anisotropy=4;
    return texture;
  }
  const normalMap=map((pixels,i,x,y)=>{
    const u=(sample(x-1,y)-sample(x+1,y))*.62,v=(sample(x,y-1)-sample(x,y+1))*.62;
    const length=Math.hypot(u,v,1);
    pixels[i]=(1+u/length)*127.5;pixels[i+1]=(1+v/length)*127.5;pixels[i+2]=(1+1/length)*127.5;
  });
  const roughnessMap=map((pixels,i,x,y)=>{
    pixels[i]=pixels[i+1]=pixels[i+2]=216+38*sample(x,y);
  });
  const cut=new T.Plane(new T.Vector3(0,0,-1),0);
  const base={normalMap,normalScale:new T.Vector2(.32,.32),roughnessMap,side:T.DoubleSide,envMapIntensity:1.15};
  const edgeHeat={value:0};
  const material=(params)=>{
    const result=new T.MeshPhysicalMaterial({...base,...params});
    result.onBeforeCompile=shader=>{
      shader.uniforms.edgeHeat=edgeHeat;
      shader.fragmentShader='uniform float edgeHeat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        'float forgingRim=pow(1.0-abs(dot(normal, normalize(vViewPosition))),3.4); outgoingLight+=vec3(1.0,.23,.055)*forgingRim*edgeHeat;\n#include <opaque_fragment>');
    };
    return result;
  };
  const iron=material({color:0x242220,metalness:.72,roughness:.68,clearcoat:.21,clearcoatRoughness:.43});
  const smooth=material({color:0x2a2724,metalness:.74,roughness:.62,normalScale:new T.Vector2(.15,.15)});
  const steel=material({color:0x303638,metalness:.79,roughness:.58,normalScale:new T.Vector2(.10,.10),vertexColors:true});
  const bone=material({color:0xd7c5a2,metalness:.08,roughness:.32,roughnessMap:null,normalMap:null,clearcoat:.65,clearcoatRoughness:.25});
  const brass=material({color:0xa28860,metalness:.79,roughness:.49,normalMap:null});
  return {iron,smooth,steel,bone,brass,textures:[normalMap,roughnessMap],cut,edgeHeat};
}
function lathe(points, material){
  const geometry=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),STEPS);
  const positions=geometry.attributes.position,normals=geometry.attributes.normal,uv=geometry.attributes.uv;
  const diameter=Math.max(...points.map(([r])=>r))*2;
  // Project the flat cooking surfaces in the XZ plane so their grain stays isotropic.
  for(let i=0;i<positions.count;i++){
    if(Math.abs(normals.getY(i))>.72)uv.setXY(i,.5+positions.getX(i)/diameter,.5+positions.getZ(i)/diameter);
  }
  return new T.Mesh(geometry,material);
}
function torus(radius,width,material){
  const mesh=new T.Mesh(new T.TorusGeometry(radius,width,10,64),material);
  mesh.rotation.x=Math.PI/2;return mesh;
}
function tube(points,width,material){
  return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,width,10,false),material);
}
function grip(material){
  const shape=new T.Shape();
  shape.moveTo(0,-.13);shape.bezierCurveTo(.34,-.21,.67,-.15,1.05,-.165);
  shape.bezierCurveTo(1.24,-.17,1.32,-.12,1.34,0);shape.bezierCurveTo(1.32,.15,1.23,.17,1.05,.165);
  shape.bezierCurveTo(.6,.135,.25,.16,0,.13);shape.closePath();
  const hole=new T.Path();hole.absellipse(1.12,0,.108,.071,0,Math.PI*2,true);shape.holes.push(hole);
  const geo=new T.ExtrudeGeometry(shape,{depth:.064,bevelEnabled:true,bevelThickness:.031,bevelSize:.036,bevelSegments:2,curveSegments:12});
  geo.rotateX(-Math.PI/2);
  const mesh=new T.Mesh(geo,material);mesh.rotation.z=.15;
  return mesh;
}
function loops(group,r,y,mat,count=2,width=1){
  for(let i=0;i<count;i++){
    const handle=tube([[r-.03,y,-.23],[r+.22,y+.05,-.25],[r+.33,y+.09,0],[r+.22,y+.05,.25],[r-.03,y,.23]],.064,mat);
    handle.scale.z=width;handle.rotation.y=i===0?Math.PI:0;group.add(handle);
  }
}
function skillet({radius:r,depth:d,material,kit,helper=true}){
  const model=new T.Group(),bottom=r*.84;
  const wall=.054;
  const body=lathe([[0,0],[bottom*.87,0],[bottom,.018],[r*.94,d*.56],[r,d],[r+.025,d+.022],[r+.022,d+.055],[r-.018,d+.061],[r-wall,d+.034],[r-wall-.015,d*.91],[bottom-.015,.091],[bottom*.89,.074],[0,.074]],material);
  {
    const pos=body.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      if(y<d*.66||Math.abs(z)<r*.7)continue;
      const bump=Math.pow(Math.abs(z)/Math.hypot(x,z),28)*.105;
      pos.setXYZ(i,x,y-bump*.28,z+Math.sign(z)*bump);
    }
    body.geometry.computeVertexNormals();
  }
  const handle=grip(material);handle.position.set(r-.08,d*.66,0);
  model.add(body,handle);
  if(helper)loops(model,r,d*.64,kit.iron,1);
  return model;
}
function wok(kit){
  const group=new T.Group(),r=1.22,d=.79;
  const profile=[[0,0],[.24,0],[.46,.052],[.69,.17],[.9,.35],[1.08,.56],[1.20,.75],
    [r,d],[r+.009,d+.018],[r-.008,d+.029],[r-.029,d+.018],[1.173,.748],[1.051,.575],
    [.877,.373],[.671,.195],[.448,.076],[.23,.031],[0,.031]];
  const bowl=lathe(profile,kit.steel);
  const positions=bowl.geometry.attributes.position;
  const colors=new Float32Array(positions.count*3);
  const blue=new T.Color(0xb9c4ca),bronze=new T.Color(0xeec08a),neutral=new T.Color(0xd3d6d1);
  const tint=new T.Color();
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i),angle=Math.atan2(positions.getX(i),positions.getZ(i));
    const temper=Math.max(0,1-Math.abs(y-.49-Math.sin(angle*2.8)*.058)/.28)*.85;
    tint.copy(neutral).lerp(blue,Math.max(0,1-y/d)*.52).lerp(bronze,temper);
    tint.toArray(colors,i*3);
  }
  bowl.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  // The rolled outer edge turns back into the grip, leaving the end visibly open.
  const stick=lathe([[.082,0],[.09,.10],[.077,1.19],[.072,1.31],[.059,1.31],[.059,1.16],
    [.065,.10],[.061,0],[.082,0]],kit.smooth);
  stick.rotation.z=-Math.PI/2+.27;stick.position.set(1.04,.57,0);
  group.add(bowl,stick);
  loops(group,r-.035,d*.83,kit.smooth,1,1.0);
  return group;
}
function pot(radius,depth,kit,enamel){
  const group=new T.Group(), mat=enamel?kit.bone:kit.iron,r=radius,d=depth;
  const bowl=lathe([[0,0],[r*.84,0],[r*.93,.055],[r,d*.68],[r,d],[r+.025,d+.025],[r-.01,d+.055],[r-.068,d],[r-.075,d*.73],[r*.79,.082],[0,.08]],mat);
  const lid=lathe([[0,d+.20],[r*.41,d+.195],[r*.7,d+.145],[r*.91,d+.084],[r+.025,d+.04],[r+.01,d],[r-.08,d-.012],[r*.57,d+.095],[0,d+.12]],mat);
  const lip=torus(r+.004,.028,enamel?kit.smooth:kit.iron);lip.position.y=d+.039;
  const knob=lathe([[0,d+.196],[.102,d+.196],[.078,d+.253],[.081,d+.309],[.158,d+.322],[.177,d+.345],[.169,d+.374],[.141,d+.386],[0,d+.388]],enamel?kit.brass:kit.smooth);
  group.add(bowl,lid,lip,knob);loops(group,r,d*.68,mat,2,enamel?1.35:1.08);
  return group;
}
function roundedPlate(w,h,r){
  const s=new T.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function plancha(kit){
  const group=new T.Group(),shape=roundedPlate(2.57,1.73,.13);
  const geo=new T.ExtrudeGeometry(shape,{depth:.115,bevelSegments:2,bevelSize:.053,bevelThickness:.03,curveSegments:8});
  geo.rotateX(-Math.PI/2);group.add(new T.Mesh(geo,kit.iron));
  for(let i=-9;i<=9;i++){
    const rib=new T.Mesh(new T.CapsuleGeometry(.018,1.49,4,8),kit.smooth);
    rib.rotation.x=Math.PI/2;rib.position.set(i*.128,.138,0);group.add(rib);
  }
  loops(group,1.27,.12,kit.iron);return group;
}
function trivet(kit){
  const group=new T.Group(),edge=torus(1,.112,kit.iron),center=torus(.29,.08,kit.smooth);
  edge.position.y=center.position.y=.09;group.add(edge,center);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,mesh=new T.Mesh(new T.CapsuleGeometry(.057,.74,4,8),kit.iron);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a),0,Math.sin(a)));
    mesh.position.set(Math.cos(a)*.61,.09,Math.sin(a)*.61);group.add(mesh);
  }
  return group;
}
export function model(id,kit){
  let object;
  if(id==='dutch')object=pot(.99,.66,kit,false);
  else if(id==='braiser')object=pot(1.15,.42,kit,true);
  else if(id==='plancha')object=plancha(kit);
  else if(id==='trivet')object=trivet(kit);
  else if(id==='wok')object=wok(kit);
  else {
    const [radius,depth]={no8:[.88,.25],no10:[1.08,.31],no12:[1.24,.33],steel:[1.04,.27]}[id]||[1.08,.31];
    object=skillet({radius,depth,kit,material:id==='steel'?kit.smooth:kit.iron,helper:id!=='no8'&&id!=='steel'});
  }
  const bounds=new T.Box3().setFromObject(object), size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  object.position.sub(center);
  const group=new T.Group();group.add(object);group.scale.setScalar(3.3/Math.max(size.x,size.y,size.z));
  return group;
}

