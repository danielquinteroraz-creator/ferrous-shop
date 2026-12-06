'use strict';
(() => {
  const {$,escape:e,money,main}=F;
  const editions=['no8','no10','no12','dutch','wok','plancha','braiser','trivet','steel'];
  const matter={no8:'CAST IRON · 4.4 LB',no10:'CAST IRON · 6.1 LB',no12:'CAST IRON · 8.2 LB',dutch:'CAST IRON · 5.5 QT',wok:'CARBON STEEL · TEMPERED',plancha:'CAST IRON · DOUBLE BURNER',braiser:'BONE ENAMEL · CAST IRON',trivet:'CAST IRON · 1.8 LB',steel:'CARBON STEEL · SPUN'};
  const cutouts=new Set([...editions,'knife','scraper','chainmail','wax','sleeve']);
  const productionPhoto=p=>p.photos.length&&p.photos[0]===p.id&&cutouts.has(p.id);
  const picture=(p,alt='',lazy=true)=>{
    if(!productionPhoto(p))return F.photo(p.photos[0],alt,{sizes:'(max-width:700px) 70vw, 35vw'});
    return '<img class="floating-photo" src="assets/img/cutouts/'+e(p.id)+'.webp" alt="'+e(alt)+'" width="600" height="600" '+(lazy?'loading="lazy"':'')+' decoding="async">';
  };
  const link=(label,url,classes='')=>F.link('<span>'+label+'</span>',url,classes+' magnetic');
  const displayNumber=i=>String(i+1).padStart(2,'0');

  function preview(p,i){
    const variant=p.variants.find(v=>v.stock)||p.variants[0];
    const url='product.html?p='+encodeURIComponent(p.id);
    return '<article class="showroom-piece" data-piece="'+i+'"><span class="piece-index" aria-hidden="true">'+displayNumber(i)+'</span><div class="showroom-model" data-model="'+e(p.id)+'">'+picture(p,'',true)+'<canvas aria-hidden="true"></canvas></div><div class="piece-caption"><p class="eyebrow">'+matter[p.id]+'</p><h3><a href="'+url+'">'+e(p.title)+'</a></h3><p class="mono">'+money(variant.price)+'</p><div class="piece-actions">'+link('Inspect piece',url,'outline')+(variant.stock?'<button class="button hot magnetic" data-add="'+e(p.id)+'" data-sku="'+e(variant.sku)+'"><span>Add to cart</span></button>':link('Notify me',url,'hot'))+'</div></div></article>';
  }
  F.pages.index=()=>{
    main.innerHTML=`
      <section class="molten-hero" id="furnace">
        <div class="hero-gl" aria-hidden="true"></div>
        <div class="furnace-grid" aria-hidden="true"></div>
        <div class="hero-labels mono"><span>PGH 15201 / IRON FOUNDRY</span><span>FURNACE 01 <b aria-hidden="true">◆</b> 1,420 °C</span></div>
        <div class="furnace-copy">
          <h1><span>POUR ONCE.</span><span>COOK <em>FOREVER.</em></span></h1>
          <div class="furnace-actions">${link('Shop the pour','shop.html','hot')}<a href="#showroom" class="monitor-link">Enter the showroom <span aria-hidden="true">↓</span></a></div>
        </div>
        <div class="hero-bottom mono"><span>NO. 10 SKILLET / BATCH 0412</span><span>CAST IN PITTSBURGH, PA</span></div>
      </section>
      <div class="furnace-ticker mono" aria-label="Dispatch bulletin"><span>Batch 0412</span><i aria-hidden="true"></i><span>Cast iron / carbon steel</span><i aria-hidden="true"></i><span>Dispatch in 1–2 business days</span><a href="shipping.html">Shipping &amp; returns</a></div>
      <section class="showroom-reel" id="showroom" aria-labelledby="showroom-title">
        <div class="showroom-pin">
          <header class="showroom-header"><div><p class="eyebrow">FERROUS FOUNDRY / RANGE 01</p><h2 id="showroom-title">The showroom.</h2></div><div class="showroom-controls"><button class="icon" type="button" id="showroom-prev" aria-label="Previous product">‹</button><span class="mono" id="showroom-count">01 / 09</span><button class="icon" type="button" id="showroom-next" aria-label="Next product">›</button></div></header>
          <div class="showroom-window"><div class="showroom-track">${editions.map((id,i)=>preview(F.product(id),i)).join('')}</div></div>
          <div class="showroom-footer mono"><span class="hint-hover">SCROLL OVER A PIECE TO ADVANCE · DRAG TO TURN</span><span class="hint-touch">USE THE ARROWS TO BROWSE · DRAG TO TURN</span><a href="shop.html">View the full range</a></div>
        </div>
      </section>
      <section class="cooling-field" aria-labelledby="cool-title">
        <div class="cooling-copy"><p class="eyebrow">BATCH 0412 / COOLING CYCLE</p><h2 id="cool-title">The heat goes.<br>The iron stays.</h2><p>Iron fills a cavity in packed sand at 1,420 °C. We break the mould after it cools and season each pan before it leaves the foundry.</p></div>
        <div class="cooling-readout mono"><span>MOULD TEMPERATURE</span><output>21 °C</output><span>CAST IRON / SAND MOULD</span></div>
      </section>
      <section class="dispatch-terminal wrap" aria-labelledby="terminal-title">
        <div class="terminal-copy"><p class="eyebrow">DISPATCH / ORIGIN ZIP 15201</p><h2 id="terminal-title">Heavy metal.<br>Honest freight.</h2><p>Ships from Pittsburgh in 1–2 business days. Follow your order from pickup to delivery in your account and by email.</p></div>
        <div class="terminal-instrument"><div class="terminal-header mono"><span>ORIGIN: PGH</span><span><i aria-hidden="true"></i> TEST QUOTES</span></div>
        <div class="terminal-body"><h3>Quote a 5.5 qt Dutch oven.</h3><form id="home-rates" class="inline-form"><label>Destination ZIP<input inputmode="numeric" name="zip" pattern="[0-9]{5}" value="94043" required></label><button class="button hot magnetic"><span>Check rates</span></button></form><div id="home-rate-result" aria-live="polite"></div></div></div>
      </section>
      <section class="stamped-notes wrap" aria-labelledby="notes-title">
        <div><p class="eyebrow">FROM THE STOVE</p><h2 id="notes-title">In circulation.</h2><p class="fine">Fictional owner reviews for the Ferrous demo.</p></div>
        <figure><blockquote>“It stays on the stove. I tried putting it away once.”</blockquote><figcaption class="mono">NO. 10 SKILLET / OH</figcaption></figure>
        <figure><blockquote>“Four grilled cheeses at once. That’s the whole review.”</blockquote><figcaption class="mono">PLANCHA / NY</figcaption></figure>
        ${link('Shop the foundry','shop.html','outline')}
      </section>`;
    showroom();
    const form=$('#home-rates'),result=$('#home-rate-result');
    form.onsubmit=async event=>{
      event.preventDefault();const button=form.querySelector('button');if(button.disabled)return;
      button.disabled=true;result.innerHTML='<p class="mono" role="status">Checking carriers…</p>';
      const product=F.product('dutch');
      try{
        const rates=await F.getRates({zip:form.elements.zip.value.trim(),lines:[{...product.variants[0],qty:1,fragile:product.fragile}]});
        const first=[...rates].sort((a,b)=>a.cost-b.cost)[0];
        const fast=[...rates].sort((a,b)=>a.transit-b.transit||a.cost-b.cost)[0];
        result.innerHTML=F.rateList(first===fast?[first]:[first,fast]);
      }catch(error){result.textContent=error.message;}
      finally{button.disabled=false;}
    };
    launch();
  };

  function showroom(){
    const section=$('.showroom-reel'),track=$('.showroom-track'),hero=$('.molten-hero');
    const pieces=[...track.children], prev=$('#showroom-prev'),next=$('#showroom-next'),meter=$('#showroom-count');
    const lastIndex=pieces.length-1, clamp=v=>Math.max(0,Math.min(lastIndex,v));
    let latched=-1e9,lockUntil=0,travel=0,position=0,target=0,last=-1,anim=0,frame=0,previousY=scrollY,previousTime=performance.now(),active=0;
    // Hero headline reacts to page scroll speed (unchanged behaviour)
    function heroDraw(now){
      frame=0;
      const y=scrollY, velocity=Math.min(1,Math.abs(y-previousY)/Math.max(15,now-previousTime)/3);
      if(!F.reduce.matches&&y<innerHeight){
        hero.style.setProperty('--headline-width',(69-velocity*8)+'%');
        hero.style.setProperty('--shimmer',velocity.toFixed(2));
        if(velocity>.006)queue();
      }
      previousY=y;previousTime=now;
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(heroDraw);};
    // The showroom only moves sideways while the wheel is used over a product
    function render(){
      if(!F.reduce.matches)track.style.transform='translate3d('+(-position*100)+'%,0,0)';
      active=Math.round(position);
      if(active!==last){
        last=active;section.dataset.active=active;
        meter.textContent=displayNumber(active)+' / '+String(pieces.length).padStart(2,'0');
        prev.disabled=active===0;next.disabled=active===lastIndex;
        document.dispatchEvent(new CustomEvent('showroomchange',{detail:active}));
      }
      if(!F.reduce.matches)pieces.forEach((piece,i)=>{piece.inert=Math.abs(i-position)>.66;});
    }
    function animate(){
      anim=0;
      position+=(target-position)*.16;
      if(Math.abs(target-position)<.002)position=target;else anim=requestAnimationFrame(animate);
      render();
    }
    const kick=()=>{if(!anim)anim=requestAnimationFrame(animate);}
    function go(index){target=clamp(index);if(F.reduce.matches){position=target;render();}else kick();}
    const models=[...track.querySelectorAll('.showroom-model')];
    // Pieces fade to inert while sliding, so hit-test the model boxes instead of relying on event.target
    const overModel=(x,y)=>models.some(m=>{const r=m.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;});
    $('.showroom-window').addEventListener('wheel',event=>{
      // A gesture that starts over a piece stays with the showroom until the wheel pauses (600 ms)
      if(F.reduce.matches||!overModel(event.clientX,event.clientY)&&event.timeStamp-latched>600)return;
      const unit=event.deltaMode===1?33:event.deltaMode===2?innerHeight:1;
      const delta=(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY)*unit;
      // At the first/last piece let the page keep scrolling normally
      if(!delta||(delta<0&&target<=0)||(delta>0&&target>=lastIndex))return;
      event.preventDefault();
      const t=event.timeStamp;
      if(t-latched>600)travel=0;
      latched=t;
      // One piece per gesture step: works for mouse-wheel notches and trackpads alike
      if(t<lockUntil)return;
      travel+=delta;
      if(Math.abs(travel)>=45){go(Math.round(target)+Math.sign(travel));travel=0;lockUntil=t+430;}
    },{passive:false});
    prev.onclick=()=>go(active-1);next.onclick=()=>go(active+1);
    section.addEventListener('keydown',event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'||F.reduce.matches)return;
      event.preventDefault();go(active+(event.key==='ArrowLeft'?-1:1));
    });
    function motion(){
      if(F.reduce.matches){track.style.removeProperty('transform');pieces.forEach(piece=>{piece.inert=false;});}
      else render();
    }
    F.reduce.addEventListener('change',motion);
    addEventListener('scroll',queue,{passive:true});motion();
  }

  const shop=F.pages.shop;
  F.floorCard=(p,feature,span)=>{
    const variant=p.variants.find(v=>v.stock)||p.variants[0], url='product.html?p='+encodeURIComponent(p.id);
    const index=F.products().findIndex(item=>item.id===p.id);
    const model=editions.includes(p.id)&&productionPhoto(p)?' data-model="'+e(p.id)+'"':'';
    return '<article class="tile floor-piece '+(feature?'feature ':'')+span+'"><div class="tilt"><span class="floor-index mono" aria-hidden="true">'+displayNumber(index)+'</span><a class="floor-object" '+model+' href="'+url+'" aria-label="'+e(p.title)+'">'+picture(p)+'<canvas aria-hidden="true"></canvas></a><div class="floor-light"></div><div class="floor-caption"><div><p class="eyebrow">'+e(variant.stock?p.category:'Sold out')+'</p><h3><a href="'+url+'">'+e(p.title)+'</a></h3><span class="mono">'+money(variant.price)+'</span></div>'+(variant.stock?'<button class="icon quick magnetic" data-add="'+e(p.id)+'" data-sku="'+e(variant.sku)+'" aria-label="Quick add '+e(p.title)+'"><span>+</span></button>':link('Notify me',url,'outline'))+'</div></div></article>';
  };
  F.pages.shop=()=>{
    shop();
    const title=$('.page-title');
    title.querySelector('.eyebrow').textContent='FERROUS / PITTSBURGH, PA';
    title.querySelector('h1').innerHTML='The foundry <em>floor.</em>';
    title.querySelector('p:last-child').textContent='Cast iron, carbon steel and the tools to keep them going.';
    $('.shop-floor').classList.add('molten-floor');
    launch();
  };
  const product=F.pages.product;
  F.pages.product=()=>{
    product();
    const p=F.product(F.query.get('p'));if(!p)return;
    const section=$('.product'),gallery=$('#gallery'),panel=$('.product-detail');
    const supportsModel=editions.includes(p.id)&&productionPhoto(p);
    const zone=document.createElement('section');
    zone.className='viewer-stage';
    zone.setAttribute('aria-label','Product inspection');
    zone.innerHTML='<div class="viewer-register mono"><span>FERROUS / WORKPIECE</span><span class="viewer-sku">'+e(p.variants[0].sku)+'</span><button type="button" class="viewer-full">Full screen</button></div><div class="viewer-object" '+(supportsModel?'tabindex="0" aria-label="Cookware model. Arrow keys rotate; plus and minus zoom." data-model="'+e(p.id)+'"':'')+'>'+picture(p,p.title,false)+'</div><div class="section-gauge mono" hidden><span>SECTION A–A</span><strong id="wall-mm"></strong><span>ILLUSTRATIVE WALL DIMENSION</span></div><div class="viewer-display" hidden><div class="viewer-controls"><button type="button" data-view="heat" aria-pressed="false">Heat</button><button type="button" data-view="section" aria-pressed="false">Cross-section</button><button type="button" data-view="zoom-out" aria-label="Zoom out">−</button><button type="button" data-view="zoom-in" aria-label="Zoom in">+</button><button type="button" data-view="reset">Reset</button></div><p class="mono fine">Drag to rotate · + / − to zoom</p></div><a class="viewer-photos mono" href="#gallery">View photography ↓</a>';
    section.prepend(zone);$('.product-wrap').classList.add('molten-product');
    const detail=document.createElement('section');detail.className='photo-bench';
    detail.innerHTML='<div><p class="eyebrow">MATERIAL / FINISH</p><h2>On the bench.</h2><p>Photographs and finish details for '+e(p.title)+'.</p></div>';
    detail.append(gallery);section.after(detail);
    panel.classList.add('purchase-instrument');
    const variantForm=$('#product-form'),sku=zone.querySelector('.viewer-sku');
    function syncSku(){if(sku)sku.textContent=variantForm.elements.variant.value;}
    variantForm.addEventListener('change',syncSku);syncSku();
    const full=zone.querySelector('.viewer-full');
    if(!zone.requestFullscreen)full.hidden=true;
    full.onclick=()=>{
      const change=document.fullscreenElement===zone?document.exitFullscreen():zone.requestFullscreen();
      change.catch(()=>{});
    };
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===zone?'Exit full screen':'Full screen';});
    if(supportsModel)launch();
  };

  function launch(){
    if(!/^https?:$/.test(location.protocol)){document.body.classList.add('molten-fallback');return;}
    let loading=false;
    const run=()=>{
      if(loading)return;loading=true;
      const fallback=()=>document.body.classList.add('molten-fallback');
      import('./molten/render.mjs').then(mod=>{if(!mod.start({page:F.page}))fallback();}).catch(fallback);
    };
    requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(run,350)));
    addEventListener('pageshow',event=>{if(event.persisted){loading=false;run();}});
  }

  // Preserve the native click, file navigation and history paths outside the storefront.
  if(/^https?:$/.test(location.protocol)){
    let leaving=false;
    const oldGo=F.go, store=/\/(index|shop|product|checkout|order)\.html$/;
    function wipe(to){
      if(leaving)return;
      if(F.reduce.matches||!store.test(new URL(to,location.href).pathname)){oldGo(to);return;}
      leaving=true;
      const el=document.createElement('div');
      el.className='molten-wipe';el.setAttribute('aria-hidden','true');
      el.setAttribute('popover','manual');document.body.append(el);
      if(el.showPopover)el.showPopover();else el.removeAttribute('popover');
      setTimeout(()=>oldGo(to),440);
    }
    F.go=wipe;
    addEventListener('pageshow',()=>{
      leaving=false;document.querySelector('.molten-wipe')?.remove();
    });
    document.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const a=event.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;
      const target=new URL(a.href);
      if(target.origin!==location.origin||!store.test(target.pathname)||target.pathname===location.pathname&&target.search===location.search)return;
      event.preventDefault();wipe(a.href);
    });
  }
})();

