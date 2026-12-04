const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const walls={no8:4.1,no10:4.5,no12:4.8,dutch:5.2,wok:1.8,steel:2.1,plancha:6.4,braiser:5.2,trivet:7};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');

export function start({page}){
  if(!('Worker' in window)||!('OffscreenCanvas' in window))return;
  const worker=new Worker(new URL('./engine.worker.mjs',import.meta.url),{type:'module'});
  const controller=new AbortController(),{signal}=controller,opts={passive:true,signal};
  const hero=document.querySelector('.molten-hero'),story=document.querySelector('.cooling-field'),viewer=document.querySelector('.viewer-object');
  const stages=[...document.querySelectorAll('.showroom-model')],display=document.querySelector('.viewer-display');
  const working=new Set(),pending=new Set(),surfaces=new WeakMap();
  let observer,resize,thumbs,frame=0,disposed=false,ready=false,inFlight=null,dirty=true;
  let heroSize={width:1,height:1},storySize=heroSize,viewSize=heroSize;
  let scroll=scrollY,viewport=innerHeight,heroTop=0,heroHeight=1,storyTop=0;
  let stageIndex=Number(document.querySelector('.showroom-reel')?.dataset.active||0);
  let lastTouch=-100,heroTime=0,lastTime=0,cadence=16.7,shaderScale=.60,shaderFloor=.24,shaderCeiling=.67,tuneAt=0;
  let preloadFirst=Boolean(stages[0]);
  let x=.58,y=.45,aimX=x,aimY=y;
  let yaw=0,pitch=0,zoom=1,heat=false,section=false,raw=false,drag=null;

  function measure(){
    viewport=innerHeight;
    if(hero){const r=hero.getBoundingClientRect();heroTop=r.top+scrollY;heroHeight=r.height;heroSize={width:r.width,height:r.height};}
    if(story){const r=story.getBoundingClientRect();storyTop=r.top+scrollY;storySize={width:r.width,height:r.height};}
    if(viewer)viewSize={width:viewer.clientWidth,height:viewer.clientHeight};
    update();
  }
  function send(host,dimensions,scale,state,marker=host){
    if(!host||!host.isConnected)return;
    inFlight={host,marker};
    worker.postMessage({kind:'render',width:Math.max(1,Math.round(dimensions.width*scale)),height:Math.max(1,Math.round(dimensions.height*scale)),...state});
  }
  const modelDpr=()=>clamp(devicePixelRatio||1,1,1.75);
  function heroFrame(){
    const host=hero.querySelector('.hero-gl'),p=reduced.matches?.44:clamp((scroll-heroTop)/heroHeight,0,1);
    const idle=heroTime-lastTouch>2;
    if(reduced.matches){aimX=.66;aimY=.46;}
    else if(idle){aimX=.66+Math.sin(heroTime*.53)*.12;aimY=.47+Math.cos(heroTime*.43)*.12;}
    const ease=reduced.matches?1:.075;
    x+=(aimX-x)*ease;y+=(aimY-y)*ease;
    const narrow=heroSize.width/heroSize.height<1.04;
    send(host,heroSize,modelDpr(),{
      pool:{time:reduced.matches?4:heroTime,cool:p*.66,x,y,heat:reduced.matches?.42:idle?.42:.89,
        resolution:Math.min(shaderScale,mobile.matches?.55:.67)},
      model:{id:'no10',turn:-.34-p*.89+(reduced.matches?0:Math.sin(heroTime*.44)*.045),
        tilt:.07+p*.20,cx:narrow?.51:.718,cy:narrow?.552-p*.08:.227-p*.065,
        fill:narrow?.84:.49,maxHeight:narrow?.26:.34,elevation:narrow?.49:.48,
        hero:true,hot:Math.max(0,.41-p*.52)}
    },hero);
  }
  function coolFrame(){
    const p=reduced.matches?1:clamp((scroll-storyTop+viewport*.75)/(viewport+storySize.height*.29),0,1);
    send(story,storySize,mobile.matches?.63:.79,{pool:{time:reduced.matches?5:heroTime,cool:.15+p*.9,x:.72,y:.49,heat:.15*(1-p)}});
    const temperature=story.querySelector('output'),degrees=Math.round(1420-1399*p);
    if(temperature.dataset.value!==String(degrees)){temperature.value=degrees.toLocaleString('en-US')+' °C';temperature.dataset.value=degrees;}
  }
  function viewerFrame(){
    send(viewer,viewSize,modelDpr(),{
      model:{id:viewer.dataset.model,turn:-.65+yaw,tilt:.06+pitch,fill:Math.min(.91,.72*zoom),maxHeight:Math.min(.78,.70*zoom),
        elevation:viewer.dataset.model==='wok'?.34:.48,hot:heat?.9:0,slice:section,raw}
    });
  }
  function snapshot(host,live=false){
    const id=host.dataset.model;
    if(!Object.hasOwn(walls,id)||!host.isConnected)return;
    const showroom=host.classList.contains('showroom-model');
    const dimensions={width:host.clientWidth,height:host.clientHeight};
    send(host,dimensions,modelDpr(),{
      model:{id,turn:-.65+Number(host.dataset.turn||0)+(live&&!reduced.matches?Math.sin(heroTime*.57)*.23:0),
        tilt:.075,fill:showroom?(mobile.matches?.88:.79):.87,maxHeight:showroom?.68:.73,
        elevation:id==='wok'?.33:.48,hot:showroom?.065:0}
    });
  }
  const inView=(top,height)=>scroll+viewport>top&&scroll<top+height;
  const storyActive=()=>story&&scroll+viewport>storyTop+48&&scroll<storyTop+storySize.height;
  const animated=()=>!reduced.matches&&(hero&&inView(heroTop,heroHeight)||storyActive()||working.has(stages[stageIndex]));
  function draw(now){
    frame=0;
    if(disposed||document.hidden||!ready||inFlight)return;
    const refresh=dirty;dirty=false;
    const elapsed=now-lastTime;
    if(lastTime&&elapsed<180)cadence+=(elapsed-cadence)*.15;
    if(now-tuneAt>730){shaderScale=cadence>22?Math.max(shaderFloor,shaderScale-.095):cadence<18?Math.min(shaderCeiling,shaderScale+.035):shaderScale;tuneAt=now;}
    heroTime+=Math.min(.075,elapsed/1000);lastTime=now;
    if(preloadFirst&&hero.classList.contains('has-webgl')){
      preloadFirst=false;
      pending.delete(stages[0]);
      snapshot(stages[0]);
    }
    else if(working.has(stages[stageIndex])&&!stages[stageIndex].classList.contains('has-webgl')){
      pending.delete(stages[stageIndex]);snapshot(stages[stageIndex]);
    }
    else if(hero&&inView(heroTop,heroHeight)&&(refresh||!reduced.matches))heroFrame();
    else if(storyActive()&&(refresh||!reduced.matches))coolFrame();
    else if(viewer&&working.has(viewer)&&refresh)viewerFrame();
    else{
      const next=pending.values().next().value;
      if(next){pending.delete(next);snapshot(next);}
      else if(working.has(stages[stageIndex])&&(refresh||!reduced.matches))snapshot(stages[stageIndex],true);
    }
  }
  function schedule(){if(!frame&&!disposed&&!document.hidden)frame=requestAnimationFrame(draw);}
  function update(){dirty=true;schedule();}
  function paint(host,marker,bitmap){
    if(!host.isConnected||document.hidden){bitmap.close();return;}
    let surface=surfaces.get(host);
    if(!surface){
      const canvas=host.querySelector(':scope > canvas')||document.createElement('canvas');
      if(!canvas.parentNode){canvas.className='molten-canvas';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);}
      const context=canvas.getContext('bitmaprenderer')||canvas.getContext('2d');
      surface={canvas,context};surfaces.set(host,surface);
    }
    const {canvas,context}=surface;
    if(canvas.width!==bitmap.width||canvas.height!==bitmap.height){canvas.width=bitmap.width;canvas.height=bitmap.height;}
    if(context.transferFromImageBitmap)context.transferFromImageBitmap(bitmap);
    else{context.clearRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0);bitmap.close();}
    marker.classList.add('has-webgl');
    if(marker===viewer)display.hidden=false;
  }
  worker.onmessage=({data})=>{
    if(disposed){data.bitmap?.close();return;}
    if(data.kind==='ready'){
      ready=true;
      if(data.software){shaderScale=.38;shaderFloor=.18;shaderCeiling=.44;}
      document.querySelector('.showroom-reel')?.classList.add('render-ready');
      update();
    }
    if(data.kind==='unsupported'){dispose(true);}
    if(data.kind==='frame'){
      if(inFlight)paint(inFlight.host,inFlight.marker,data.bitmap);else data.bitmap.close();
      inFlight=null;
      if(animated()&&!frame&&performance.now()-lastTime>=16)draw(performance.now());
      else if(dirty||pending.size||animated()||preloadFirst&&hero.classList.contains('has-webgl'))schedule();
    }
  };
  worker.onerror=event=>{event.preventDefault();dispose(true);};
  worker.postMessage({kind:'init'});
  observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){
        working.add(target);
        if(target.matches('.showroom-model,.floor-object')&&!target.classList.contains('has-webgl'))pending.add(target);
      }else{working.delete(target);pending.delete(target);}
    }
    update();
  },{threshold:.06});
  if(viewer)observer.observe(viewer);
  stages.forEach(el=>observer.observe(el));
  if(page==='shop'){
    const floor=document.querySelector('#results');
    const sync=()=>{
      for(const element of working)if(!element.isConnected){working.delete(element);observer.unobserve(element);}
      floor.querySelectorAll('.floor-object[data-model]').forEach(el=>observer.observe(el));
    };
    thumbs=new MutationObserver(sync);thumbs.observe(floor,{childList:true});sync();
  }
  if(hero){
    const trackHeat=event=>{
      if(reduced.matches)return;
      const r=hero.getBoundingClientRect();aimX=event.clientX/r.width;aimY=1-(event.clientY-r.top)/r.height;
      lastTouch=heroTime;update();
    };
    hero.addEventListener('pointermove',trackHeat,opts);
    hero.addEventListener('touchmove',event=>{if(event.touches[0])trackHeat(event.touches[0]);},opts);
    document.addEventListener('showroomchange',event=>{stageIndex=event.detail;update();},{signal});
    for(const stage of stages){
      stage.addEventListener('pointerdown',event=>{
        if(event.button!==0)return;
        stage.setPointerCapture(event.pointerId);drag={x:event.clientX,id:event.pointerId,element:stage};
      },{signal});
      stage.addEventListener('pointermove',event=>{
        if(drag?.id!==event.pointerId||drag.element!==stage)return;
        stage.dataset.turn=Number(stage.dataset.turn||0)+(event.clientX-drag.x)*.012;drag.x=event.clientX;
        if(reduced.matches)pending.add(stage);update();
      },opts);
      stage.addEventListener('lostpointercapture',()=>{drag=null;},{signal});
    }
  }
  if(viewer){
    const form=document.querySelector('#product-form'),variants=window.F.product(viewer.dataset.model)?.variants;
    function updateFinish(){
      raw=variants?.find(variant=>variant.sku===form.elements.variant.value)?.name.toLowerCase()==='raw';
      update();
    }
    form.addEventListener('change',event=>{if(event.target.name==='variant')updateFinish();},{signal});
    updateFinish();
    viewer.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      viewer.setPointerCapture(event.pointerId);drag={id:event.pointerId,x:event.clientX,y:event.clientY};viewer.classList.add('is-grabbing');
    },{signal});
    viewer.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      yaw+=(event.clientX-drag.x)*.009;pitch=clamp(pitch+(event.clientY-drag.y)*.007,-.78,.62);
      drag.x=event.clientX;drag.y=event.clientY;update();
    },opts);
    viewer.addEventListener('lostpointercapture',()=>{drag=null;viewer.classList.remove('is-grabbing');},{signal});
    const zoomBy=n=>{zoom=clamp(zoom+n,.72,1.48);update();};
    viewer.addEventListener('wheel',event=>{
      if(!event.ctrlKey&&!event.metaKey)return;
      event.preventDefault();zoomBy(-Math.sign(event.deltaY)*.08);
    },{passive:false,signal});
    viewer.addEventListener('keydown',event=>{
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();yaw+=event.key==='ArrowLeft'?.19:-.19;update();}
      if(event.key==='+'||event.key==='-'){event.preventDefault();zoomBy(event.key==='+'?.12:-.12);}
    },{signal});
    display.addEventListener('click',event=>{
      const button=event.target.closest('button');if(!button)return;
      const action=button.dataset.view;
      if(action==='heat'){heat=!heat;button.setAttribute('aria-pressed',heat);}
      if(action==='section'){
        section=!section;button.setAttribute('aria-pressed',section);
        document.querySelector('.section-gauge').hidden=!section;
        document.querySelector('#wall-mm').textContent=walls[viewer.dataset.model].toFixed(1)+' mm';
        if(section){yaw=.15;pitch=.12;}
      }
      if(action==='zoom-in'||action==='zoom-out')zoomBy(action==='zoom-in'?.12:-.12);
      if(action==='reset'){yaw=pitch=0;zoom=1;}
      update();
    },{signal});
  }
  addEventListener('scroll',()=>{scroll=scrollY;update();},opts);
  addEventListener('resize',measure,opts);resize=new ResizeObserver(measure);
  for(const el of [hero,story,viewer])if(el)resize.observe(el);
  reduced.addEventListener('change',update,{signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else{lastTime=performance.now();update();}
  },{signal});
  function dispose(fallback=false){
    if(disposed)return;
    disposed=true;controller.abort();cancelAnimationFrame(frame);
    observer.disconnect();resize.disconnect();thumbs?.disconnect();pending.clear();working.clear();
    worker.postMessage({kind:'dispose'});
    document.querySelectorAll('.has-webgl').forEach(el=>el.classList.remove('has-webgl'));
    document.querySelector('.showroom-reel')?.classList.remove('render-ready');
    document.querySelectorAll('.molten-canvas').forEach(el=>el.remove());
    if(display)display.hidden=true;
    if(fallback)document.body.classList.add('molten-fallback');
  }
  addEventListener('pagehide',()=>dispose(),{once:true,signal});
  measure();
  return dispose;
}





