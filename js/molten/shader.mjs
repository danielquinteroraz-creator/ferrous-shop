import * as T from '../../vendor/three/build/three.module.js';

export function furnace() {
  const uniforms = {
    time: {value: 0}, pointer: {value: new T.Vector2(.65,.42)},
    aspect: {value: 1}, heat: {value: 0}, cool: {value: 0}
  };
  const material = new T.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 uv0;
      void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 uv0;
      uniform float time, aspect, heat, cool;
      uniform vec2 pointer;
            float hash(vec2 p){
        vec3 s=fract(p.xyx*vec3(.1031,.1013,.0973));
        s+=dot(s,s.yzx+33.33);
        return fract((s.x+s.y)*s.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float fb(vec2 p){
        return .57*noise(p)+.29*noise(mat2(.7,.7,-.7,.7)*p*2.04)+.14*noise(p*4.19);
      }
      vec3 fired(float x){
        vec3 low=mix(vec3(.026,.010,.009),vec3(.42,.036,.007),smoothstep(.0,.46,x));
        vec3 hot=mix(vec3(.93,.106,.013),vec3(1.,.75,.34),smoothstep(.54,.94,x));
        return mix(mix(low,hot,smoothstep(.39,.63,x)),vec3(1.,.96,.83),smoothstep(.88,1.16,x));
      }
      void main(){
        vec2 u=uv0, q=(u-vec2(.49,.46))*vec2(max(aspect,.7),1.);
        vec2 p=q*3.15;
        vec2 dp=(u-pointer)*vec2(max(aspect,.7),1.);
        float dist=length(dp), pulse=exp(-dist*6.8)*heat;
        p+=normalize(dp+vec2(.0001))*.092*sin(dist*43.-time*5.)*pulse;
        vec2 drift=vec2(time*.056,-time*.082);
        vec2 flow=vec2(fb(p+drift),fb(p+vec2(3.2,7.9)-drift));
        p+=1.42*flow;
        float v=fb(p*1.48+vec2(-.3,time*.072));
        float grains=noise(p*32.+v*.9);
        float seam=.5-abs(v-.48);
        float cracks=pow(clamp(seam*2.,0.,1.),30.);
        float curl=.5+.5*sin((v+noise(p*2.7)*.12)*38.);
        float field=fb(p*.93+flow);
        float core=smoothstep(.25,.58,field);
        float bowl=exp(-length((q-vec2(.26,-.18))*vec2(.65,1.6))*1.15);
        float bias=smoothstep(.06,.84,u.x)*.18 + (1.-u.y)*.12;
        float glow=(.33*core+.64*cracks+.14*curl+.24*bias)*bowl + .27*pulse;
        float crust=smoothstep(.13,.86,cool+(.54-v)*.81);
        glow*=1.-crust*.96;
        vec3 color=fired(glow*1.48);
        vec3 rock=vec3(.091,.073,.061)*(noise(p*10.)*.56+grains*.37);
        color+=rock*(1.-smoothstep(.22,.8,glow))*(.7+crust);
        float veil=smoothstep(.03,.66,u.x)*.68+.32;
        color*=mix(.62,1.,veil)*(.73+.27*(1.-u.y));
        color+=vec3(.15,.026,.004)*pow(pulse,.9)*.45;
        gl_FragColor=vec4(color,1.);
      }
    `
  });
  const scene = new T.Scene();
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return {scene, camera:new T.Camera(), uniforms};
}

