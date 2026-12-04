'use strict';
(() => {
const {$,main,money}=F;
const clamp=x=>Math.min(1,Math.max(0,x));
const stage=(p,a,b)=>clamp((p-a)/(b-a));
const smooth=t=>t*t*(3-2*t);
const heading=(label,title)=>'<p class="eyebrow">'+label+'</p><h2 class="width-heading">'+title+'</h2>';
const cta=(label,url)=>F.link('<span>'+label+'</span>',url,'hot magnetic');
const pan='M137 281 C160 239 215 215 309 214 C380 214 438 233 466 258 L657 199 Q676 194 682 208 L687 226 Q689 239 673 244 L485 314 C472 358 408 386 308 388 C208 388 139 359 127 323 Q121 303 137 281Z';
const sparks=Array.from({length:17},(_,i)=>'<circle r="'+(i%3===0?2.8:1.6)+'" fill="'+(i%2?'#ffd999':'#ff813d')+'"/>').join('');
const mould=`<svg class="mould-drawing" viewBox="0 0 760 470" aria-hidden="true">
 <defs>
  <pattern id="sand" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#4b3930"/><circle cx="2" cy="2" r="1" fill="#947262"/><circle cx="6" cy="6" r=".8" fill="#231b17"/></pattern>
  <linearGradient id="metal-stream" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#ff4f14"/><stop offset=".48" stop-color="#ffcd73"/><stop offset="1" stop-color="#f33b12"/></linearGradient>
  <linearGradient id="hot-pool" x2="0" y2="1"><stop stop-color="#ffbc5a"/><stop offset="1" stop-color="#e43d16"/></linearGradient>
  <clipPath id="pan-void"><path d="${pan}"/></clipPath>
 </defs>
 <g stroke="#665247" fill="none"><path d="M44 411H710 M62 402v18 M698 402v18 M380 405v12" stroke-dasharray="4 4"/><path d="M69 96h78m-78 0v99 M690 77h-75m75 0v85" opacity=".6"/></g>
 <g id="sand-left"><path d="M64 259 173 194 351 183 346 258 326 302 342 344 328 405 75 402 54 366Z" fill="url(#sand)" stroke="#917467" stroke-width="2"/><path d="M70 373 137 388 328 393 M92 240l53 17-7 37-69 34" stroke="#b59881" opacity=".5" fill="none"/></g>
 <g id="sand-right"><path d="M351 183 489 193 680 161 710 190 716 366 671 408 328 405 342 344 326 302 346 258Z" fill="url(#sand)" stroke="#917467" stroke-width="2"/><path d="M685 271l-84 16-12 62-64 42 M473 199l-13 49 22 36" stroke="#b59881" opacity=".5" fill="none"/></g>
 <g id="cast-metal"><path d="${pan}" fill="#1e1917" stroke="#ac8a75" stroke-width="2"/>
  <g clip-path="url(#pan-void)"><rect id="molten-pool" x="111" y="191" width="598" height="215" fill="url(#hot-pool)"/><path id="red-pool" d="${pan}" fill="#a82b19"/><path id="cooled-pool" d="${pan}" fill="#595955"/><path id="metal-rim" d="M143 294 Q204 246 323 245 Q402 246 454 277 L652 218" fill="none" stroke="#ead0ae" stroke-opacity=".5" stroke-width="3"/></g>
 </g>
 <g id="pour-ladle"><path d="M94 39 22 16 17 34 89 66Z" fill="#6e5b50" stroke="#ab8972" stroke-width="2"/><path d="M83 40 Q138 43 197 87 Q171 137 124 126 Q88 111 83 40Z" fill="#615148" stroke="#ac8c77" stroke-width="2"/><ellipse cx="144" cy="66" rx="60" ry="15" transform="rotate(24 144 66)" fill="#f46b24" stroke="#ffb15c" stroke-width="3"/></g>
 <g id="metal-fall"><path id="fall-wide" d="M185 82 C197 140 246 185 270 320" fill="none" stroke="#ff5a1f" stroke-opacity=".24" stroke-width="29"/><path id="fall-core" d="M185 82 C197 140 246 185 270 320" fill="none" stroke="url(#metal-stream)" stroke-width="12" stroke-linecap="round"/></g>
 <g id="pour-sparks">${sparks}</g>
</svg>`;
function runPour(){
 const section=$('.pour-reel'), art=$('.pour-stage'), svg=$('.mould-drawing');
 const parts=Object.fromEntries(['sand-left','sand-right','cast-metal','molten-pool','red-pool','cooled-pool','metal-rim','pour-ladle','metal-fall','fall-core','fall-wide','pour-sparks'].map(id=>[id,$('#'+id)]));
 const temp=$('#pour-temp'), phase=$('#pour-phase'), stamp=$('.batch-stamp');
 let top=0,travel=1,frame,lastTemp,lastPhase;
 const opacity=(id,value)=>parts[id].style.opacity=value;
 const transform=(id,value)=>parts[id].style.transform=value;
 function draw(){
  frame=0;
  const p=F.reduce.matches?1:clamp((scrollY-top)/travel);
  const fill=smooth(stage(p,.08,.46)),cool=smooth(stage(p,.46,.76)),breakup=smooth(stage(p,.73,.91)),reveal=smooth(stage(p,.79,.95)),press=smooth(stage(p,.91,1));
  const stream=smooth(stage(p,.03,.12))*(1-smooth(stage(p,.4,.49)));
  const wobble=Math.sin(p*126)*7, surface=393-fill*175;
  art.dataset.phase=p<.08?'ready':p<.46?'pouring':p<.76?'cooling':p<.92?'breakout':'stamped';
  transform('molten-pool','translateY('+(surface-191)+'px)');
  opacity('molten-pool',fill>0?1:0);
  opacity('red-pool',smooth(stage(p,.46,.6)));opacity('cooled-pool',smooth(stage(p,.57,.77)));
  opacity('metal-rim',fill*(1-breakup));
  opacity('metal-fall',stream);
  const path='M185 82 C'+(201+wobble)+' 145 '+(243-wobble)+' 190 270 '+surface;
  parts['fall-core'].setAttribute('d',path);parts['fall-wide'].setAttribute('d',path);
  opacity('pour-ladle',1-smooth(stage(p,.45,.59)));
  transform('pour-ladle','translate('+(-40*cool)+'px,'+(-32*cool)+'px) rotate('+(-6*stream)+'deg)');
  transform('sand-left','translate('+(-146*breakup)+'px,'+(51*breakup)+'px) rotate('+(-8*breakup)+'deg)');
  transform('sand-right','translate('+(151*breakup)+'px,'+(73*breakup)+'px) rotate('+(9*breakup)+'deg)');
  opacity('sand-left',1-breakup);opacity('sand-right',1-breakup);
  opacity('cast-metal',1-reveal);
  Array.from(parts['pour-sparks'].children).forEach((spark,i)=>{
   const age=(p*14+i*.367)%1, angle=i*2.4;
   spark.style.transform='translate('+(270+Math.cos(angle)*age*(24+i*4))+'px,'+(surface-age*(38+i*3)+28*age*age)+'px)';
   spark.style.opacity=stream*(1-age)*.9;
  });
  svg.style.opacity=1-reveal;
  art.style.setProperty('--finished',reveal);
  stamp.style.opacity=press;
  stamp.style.transform='scale('+(1.24-press*.24)+') rotate(-7deg)';
  const degrees=Math.round(1420-1399*cool),label={ready:'Mould ready',pouring:'Filling the mould',cooling:'Cooling in sand',breakout:'Breaking the mould',stamped:'Seasoned and stamped'}[art.dataset.phase];
  if(degrees!==lastTemp){temp.textContent=degrees.toLocaleString('en-US')+' °C';lastTemp=degrees;}
  if(label!==lastPhase){phase.textContent=label;lastPhase=label;}
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw);};
 function measure(){
  top=section.getBoundingClientRect().top+scrollY;
  travel=Math.max(1,section.offsetHeight-$('.pour-pin').offsetHeight);
  queue();
 }
 addEventListener('scroll',()=>{if(!F.reduce.matches&&scrollY>=top-innerHeight&&scrollY<=top+travel+innerHeight)queue();},{passive:true});
 addEventListener('resize',measure);F.reduce.addEventListener('change',measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(section);
 document.fonts.ready.then(measure);measure();draw();
}
const care=[
 ['Rinse','Warm water and a brush will lift most of dinner. Use a scraper for the bit that won.'],
 ['Dry over heat','Set it over low heat for a minute. Wait until the last water mark disappears.'],
 ['Oil, then buff','Rub in a few drops of neutral oil. Wipe it back off until the iron looks almost dry.'],
 ['Cook again','A thin sheen builds with use. Put the pan somewhere you can reach it tomorrow.']
];
const owners=[
 ['The big handle earns its keep when the Dutch oven is full of bread.','5.5 qt Dutch Oven','PA'],
 ['It stays on the stove. I tried putting it away once.','No. 10 Skillet','OH'],
 ['Flat on my electric burner. Hot enough to char green beans without steaming them.','Carbon Steel Wok','IL'],
 ['Four grilled cheeses at once. That’s the whole review.','Double Burner Plancha','NY']
];
F.pages.index=()=>{
 main.innerHTML=`
 <section class="hero">
  <div class="hero-copy"><p class="eyebrow"><span class="spark"></span> Ferrous Supply Co. / Pittsburgh, PA</p><h1 class="width-heading">Pour once.<br>Cook <em>forever.</em></h1><p>Cast iron and carbon steel from a small Pittsburgh foundry. Made to be inherited.</p>${cta('Shop the foundry','shop.html')}<a class="hero-scroll mono" href="#the-pour">See the pour <span aria-hidden="true">↓</span></a></div>
  <div class="hero-art">${F.photo('no10','No. 10 skillet on the foundry bench',{eager:true,sizes:'(max-width: 700px) 100vw, 54vw'})}<div class="hero-index"><span>CAST IRON / 6.1 LB</span><a href="product.html?p=no10">NO. 10 SKILLET</a></div></div>
 </section>
 <div class="ticker" aria-label="Foundry bulletin"><div>${Array.from({length:3},(_,i)=>'<span '+(i?'aria-hidden="true"':'')+'>BATCH 0412 <b>✦</b> POUR TEMP 1,420 °C <b>✦</b> PITTSBURGH, PA 15201 <b>✦</b> Orders by 2 pm ET ship today <b>✦</b></span>').join('')}</div></div>
 <section class="pour-reel" id="the-pour" aria-labelledby="pour-title"><div class="pour-pin"><div class="wrap pour-layout">
  <div class="pour-copy"><p class="eyebrow">Sand casting / Pittsburgh</p><h2 id="pour-title" class="width-heading">The pour.</h2><p>Molten iron fills a cavity in packed sand. After it cools, we break the mould and lift out the skillet.</p><a href="#working-iron" class="pour-skip">Skip to cookware</a></div>
  <figure class="pour-stage"><div class="pour-readout mono"><span id="pour-phase">Seasoned and stamped</span><strong id="pour-temp">21 °C</strong></div><div class="pour-frame">${mould}<div class="finished-pan">${F.photo('no12','Finished No. 12 skillet after seasoning',{sizes:'(max-width: 700px) 96vw, 60vw'})}</div><span class="batch-stamp mono">BATCH<br><b>0412</b></span></div><figcaption class="mono">Mould section <span>NO. 12 / CAST IRON</span></figcaption></figure>
 </div></div></section>
 <section class="wrap collection editorial-collection" id="working-iron"><div class="split section-head"><div>${heading('From the current pour','The working iron.')}</div>${F.link('<span>All cookware</span>','shop.html','outline magnetic')}</div><div class="grid home-grid">${['dutch','wok','knife','braiser','plancha','trivet'].map((id,i)=>F.card(F.product(id),i===0||i===3)).join('')}</div></section>
 <section class="dispatch"><div class="wrap dispatch-layout"><div>${heading('Dispatch / ZIP 15201','Why it ships<br>the way it does.')}<p>Iron is dense. An enamel braiser needs a second box. We quote the weight, dimensions, and distance before you pay.</p><dl class="dispatch-facts"><div><dt>1–2 business days</dt><dd>Ships from Pittsburgh</dd></div><div><dt>From pickup to porch</dt><dd>Tracking in your account and by email</dd></div></dl></div>
 <section class="dispatch-label" aria-labelledby="dispatch-title"><div class="label-top mono"><span>FERROUS DISPATCH</span><span>PGH / 15201</span></div><div class="label-body"><p class="eyebrow">Sample parcel / 5.5 qt Dutch oven</p><h3 id="dispatch-title">Where’s it headed?</h3><form id="home-rates" class="inline-form"><label>Destination ZIP<input name="zip" inputmode="numeric" pattern="[0-9]{5}" value="94043" required></label><button class="button hot magnetic"><span>Check rates</span></button></form><p class="fine">Sample quote for one Dutch oven. All rates are simulated.</p><div id="home-rate-result" aria-live="polite"></div></div><div class="label-stripes" aria-hidden="true"></div></section></div></section>
 <section class="wrap care-section"><div class="section-head">${heading('At the sink','Keep the seasoning.')}</div><div class="care-layout"><figure class="care-photo reveal-target">${F.photo('seasoning','Hands oiling a skillet on the foundry bench',{sizes:'(max-width: 700px) 90vw, 40vw'})}<figcaption class="mono">Buff until the surface looks dry.</figcaption></figure><ol class="care-steps">${care.map(([title,copy],i)=>'<li><span class="mono">0'+(i+1)+'</span><div><h3>'+title+'</h3><p>'+copy+'</p></div></li>').join('')}</ol></div></section>
 <section class="foundry-log"><div class="wrap log-layout"><div>${heading('Field notes / Pittsburgh','From the<br>batch book.')}<p>A good pour starts before the furnace is lit. The batch book records what went through the sand and what made it onto the bench.</p></div><div class="log-records"><article><strong class="mono">0412</strong><div><p class="eyebrow">April 12 / Cast iron</p><h3>The skillet pour</h3><p>Check the floor for wobble before the first coat of oil.</p></div></article><article><strong class="mono">0415</strong><div><p class="eyebrow">April 15 / Enamel</p><h3>The bone braisers</h3><p>Fit each lid and wrap it separately before double-boxing.</p></div></article></div></div></section>
 <section class="wrap owner-section"><div class="section-head">${heading('From the stove','Out in the world.')}<p class="fine">Fictional owner reviews written for this demo.</p></div><div class="owner-wall">${owners.map(([quote,product,state])=>'<figure><blockquote>“'+quote+'”</blockquote><figcaption class="mono">'+product+' / '+state+'</figcaption></figure>').join('')}</div></section>
 <section class="last-pour"><div class="wrap last-layout"><h2 class="width-heading">Put it on<br>the burner.</h2><div><p>Pick the piece you’ll reach for tomorrow.</p>${F.link('<span>Shop all cookware</span>','shop.html','magnetic')}</div></div></section>`;
 runPour();
 const form=$('#home-rates'),result=$('#home-rate-result'),submit=form.querySelector('button');
 form.onsubmit=async event=>{
  event.preventDefault();if(submit.disabled)return;
  const variant=F.product('dutch').variants[0];submit.disabled=true;
  result.innerHTML='<div class="skeleton" role="status">Checking carriers…</div>';
  try{
   const rates=await F.getRates({zip:form.elements.zip.value.trim(),lines:[{...variant,qty:1,fragile:F.product('dutch').fragile}]});
   const cheapest=[...rates].sort((a,b)=>a.cost-b.cost)[0];
   const fastest=[...rates].sort((a,b)=>a.transit-b.transit||a.cost-b.cost)[0];
   result.innerHTML=F.rateList(cheapest===fastest?[cheapest]:[cheapest,fastest]);
  }catch(error){result.textContent=error.message;}
  finally{submit.disabled=false;}
 };
};
})();

