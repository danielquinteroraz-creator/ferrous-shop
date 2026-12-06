'use strict';
(() => {
const {root,main,escape:e,money}=F;
const $=(selector,scope=document)=>scope.querySelector(selector);
F.$=$;
const button=(text,classes='')=>'<button class="button '+classes+'">'+text+'</button>';
F.link=(label,url,cls='')=>'<a class="button '+cls+'" href="'+root+url+'">'+label+'</a>';
F.title=(tag,title,intro='')=>'<header class="page-title"><p class="eyebrow">'+tag+'</p><h1>'+title+'</h1>'+(intro?'<p>'+intro+'</p>':'')+'</header>';
F.say=message=>{$('#announce').textContent=message;};
F.photo=(photo,alt,options={})=>{
  if(!photo)return '<div class="photo empty-photo">Photo pending</div>';
  const uploaded=/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(photo);
  return '<img class="photo" width="1200" height="1200" '+(options.eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async" alt="'+e(alt)+'" src="'+(uploaded?photo:root+'assets/img/'+e(photo)+'-600.webp')+'" '+(uploaded?'':'srcset="'+root+'assets/img/'+e(photo)+'-600.webp 600w, '+root+'assets/img/'+e(photo)+'-1200.webp 1200w" sizes="'+(options.sizes||'(max-width: 650px) 90vw, 48vw')+'"')+'>';
};
const cart=$('#cart'), sheet=$('#sheet');
F.dialog=(dialog,body)=>{
  dialog.innerHTML=body;
  if(!dialog.open)dialog.showModal();
};
for(const dialog of [cart,sheet]){
  dialog.addEventListener('click',event=>{
    if(event.target===dialog || event.target.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const focusables=[...dialog.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled)')].filter(el=>el.getClientRects().length);
    if(event.shiftKey && document.activeElement===focusables[0]){event.preventDefault();focusables.at(-1)?.focus();}
    if(!event.shiftKey && document.activeElement===focusables.at(-1)){event.preventDefault();focusables[0]?.focus();}
  });
}
F.sheet=(title,body)=>F.dialog(sheet,'<div class="dialog-content"><div class="split"><h2 id="sheet-title">'+e(title)+'</h2><button class="icon" data-close aria-label="Close dialog">×</button></div>'+body+'</div>');
function count(animate=false){
  const number=$('#cart-count');
  number.textContent=F.read('cart').reduce((sum,line)=>sum+line.qty,0);
  if(animate) number.animate?.([{transform:'translateY(7px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:230});
}
F.reduce=matchMedia('(prefers-reduced-motion: reduce)');
function fly(source){
  if(!source||F.reduce.matches)return;
  const target=$('#cart-toggle');
  const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();
  const origin=a.bottom>0&&a.top<innerHeight?a:($('#buy')?.getBoundingClientRect()||a);
  const x=Math.max(20,Math.min(innerWidth-20,origin.left+origin.width/2));
  const y=Math.max(20,Math.min(innerHeight-20,origin.top+origin.height/2));
  const dx=b.left+b.width/2-x,dy=Math.max(22,b.top+b.height/2)-y;
  const ember=document.createElement('i');ember.className='fly ember';ember.setAttribute('aria-hidden','true');
  ember.style.left=x+'px';ember.style.top=y+'px';document.body.append(ember);
  ember.animate([
    {transform:'translate(0,0) scale(.5)',opacity:1},
    {transform:'translate('+dx*.38+'px,'+(dy*.31-58)+'px) scale(1.4)',offset:.37},
    {transform:'translate('+dx*.75+'px,'+(dy*.72-75)+'px) scale(.85)',offset:.73},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.18)',opacity:.18}
  ],{duration:570,easing:'cubic-bezier(.33,.1,.47,1)'}).finished.then(()=>ember.remove(),()=>ember.remove());
}
F.add=(id,sku,qty,source)=>{
  const product=F.product(id),variant=product?.variants.find(v=>v.sku===sku);
  const items=F.read('cart'),item=items.find(l=>l.id===id&&l.sku===sku);
  if(!Number.isInteger(qty)||qty<1||!variant||qty+(item?.qty||0)>variant.stock){F.say('That quantity is unavailable.');return false;}
  if(item)item.qty+=qty;else items.push({id,sku,qty});
  F.write('cart',items);count(!F.reduce.matches);fly(source);F.say(product.title+' added to your cart.');
  return true;
};
function showCart(){
  const lines=F.lines(),sub=F.subtotal(lines),remainder=Math.max(0,150-sub);
  F.dialog(cart,'<div class="dialog-content"><p class="eyebrow order-register">Ferrous Supply / Order desk</p><div class="split"><h2 id="cart-title">Your cart</h2><button class="icon" data-close aria-label="Close cart">×</button></div><p class="eyebrow">'+(remainder?money(remainder)+' to free Ground':'Free Ground unlocked')+'</p><progress max="150" value="'+Math.min(150,sub)+'" aria-label="Progress toward free Ground shipping"></progress><p class="fine">Contiguous US. Fragile packaging fees still apply.</p>'+(!lines.length?'<p>Your cart is empty.</p>'+F.link('Shop the pour','shop.html'):'<ul class="cart-lines">'+lines.map(l=>'<li>'+F.photo(l.photo,l.title)+'<div><a href="'+root+'product.html?p='+encodeURIComponent(l.id)+'"><strong>'+e(l.title)+'</strong></a><div class="fine">'+e(l.name)+' · '+money(l.price)+'</div><div class="cart-buttons"><button class="icon" data-cart="-1" data-sku="'+e(l.sku)+'" aria-label="Decrease '+e(l.title)+' quantity">−</button><span class="mono">'+l.qty+'</span><button class="icon" data-cart="1" data-sku="'+e(l.sku)+'" aria-label="Increase '+e(l.title)+' quantity" '+(l.qty>=l.stock?'disabled':'')+'>+</button><button class="text-button" data-cart="remove" data-sku="'+e(l.sku)+'">Remove</button></div></div></li>').join('')+'</ul><div class="split subtotal"><strong>Subtotal</strong><span class="mono">'+money(sub)+'</span></div>'+F.link('<span>Proceed to checkout</span>','checkout.html','hot magnetic wide'))+'</div>');
}
cart.addEventListener('click',event=>{
  const action=event.target.closest('[data-cart]');if(!action)return;
  const items=F.read('cart'),line=items.find(l=>l.sku===action.dataset.sku);
  if(!line)return;
  line.qty=action.dataset.cart==='remove'?0:line.qty+Number(action.dataset.cart);
  F.write('cart',items.filter(l=>l.qty>0));count(!F.reduce.matches);showCart();
  ([...cart.querySelectorAll('[data-cart]')].find(el=>el.dataset.sku===action.dataset.sku&&el.dataset.cart===action.dataset.cart&&!el.disabled)||$('[data-close]',cart)).focus();
  F.say(line.qty?'Cart quantity updated.':'Item removed.');
});
function chrome(){
  if(/^https?:$/.test(location.protocol)){
    const manifest=document.createElement('link');manifest.rel='manifest';manifest.href=root+'site.webmanifest';document.head.append(manifest);
  }
  $('#header').innerHTML=(!F.read('ribbon')?'<div class="ribbon"><span>Demo store — test mode, no real charges or shipments</span><button class="icon" id="dismiss" aria-label="Dismiss demo notice">×</button></div>':'')+
  '<nav class="nav" aria-label="Main navigation"><a class="brand" href="'+root+'index.html" aria-label="Ferrous Supply Co. home"><img src="'+root+'assets/img/wordmark.svg" alt="FERROUS" width="142" height="32"></a><div class="nav-links"><a href="'+root+'shop.html">Shop</a><a href="'+root+'account.html">Account</a><button class="button cart-toggle magnetic" id="cart-toggle"><span>Cart <b id="cart-count">0</b></span></button></div></nav>';
  $('#dismiss')?.addEventListener('click',()=>{F.write('ribbon',true);$('.ribbon').remove();$('.brand').focus();});
  $('#cart-toggle').addEventListener('click',showCart);count();
  $('#footer').innerHTML='<div class="footer-main"><div><img src="'+root+'assets/img/wordmark.svg" alt="Ferrous Supply Co." width="180" height="40"><p>Cast in Pittsburgh, PA<br>Made to be inherited.</p></div><nav aria-label="Store help">'+[['shipping','Shipping & returns'],['faq','FAQ'],['contact','Contact'],['track','Track a package'],['inbox','Demo mailbox'],['admin/index','Foundry office']].map(([path,label])=>'<a href="'+root+path+'.html">'+label+'</a>').join('')+'</nav></div><div class="footer-meta"><span>FERROUS SUPPLY CO. · PGH 15201</span><a href="'+root+'privacy.html">Privacy</a><a href="'+root+'terms.html">Terms</a><a href="'+root+'proposal.html">How this would go live</a></div>';
}
const card=(p,feature=false,span='')=>{
 if((F.page==='shop'||F.page==='product')&&F.floorCard)return F.floorCard(p,feature,span);
 const inStock=p.variants.some(v=>v.stock),v=p.variants.find(v=>v.stock)||p.variants[0],href='product.html?p='+encodeURIComponent(p.id);
 return '<article class="tile '+(feature?'feature ':'')+span+'"><div class="tilt"><a class="tile-image" href="'+href+'" aria-label="'+e(p.title)+'">'+F.photo(p.photos[0],p.title,{sizes:'(max-width: 650px) 90vw, '+(feature?'55vw':'30vw')})+'</a><span class="tile-badge">'+(!inStock?'Sold out':v.stock<=3?v.stock+' left':e(p.category))+'</span><div class="shine"></div><div class="tile-caption"><div><h3><a href="'+href+'">'+e(p.title)+'</a></h3><span class="mono">'+money(v.price)+'</span></div>'+(inStock?'<button class="icon quick magnetic" data-add="'+e(p.id)+'" data-sku="'+e(v.sku)+'" aria-label="Quick add '+e(p.title)+'"><span>+</span></button>':F.link('Notify me',href,'outline'))+'</div></div></article>';
};
F.card=card;
const chips=(legend,name,options)=>'<fieldset class="chip-group"><legend>'+legend+'</legend><div class="chip-set">'+options.map(([val,label],i)=>'<label class="choice-chip"><input type="radio" name="'+name+'" value="'+e(val)+'" '+(i===0?'checked':'')+'><span>'+e(label)+'</span></label>').join('')+'</div></fieldset>';
F.pages.shop=()=>{
 main.innerHTML='<div class="wrap shop-floor">'+F.title('The Ferrous catalog','Shop the foundry.','Pittsburgh iron for a stove that gets used.')+'<form id="filters" class="filters shop-filters">'+chips('Material & tools','category',[['','All goods'],...F.categories.map(c=>[c,c])])+chips('Price','price',[['0','Any price'],['50','Up to $50'],['100','Up to $100'],['150','Up to $150']])+'<div class="sort-stock"><label class="sort-control">Sort<select name="sort"><option value="default">Foundry order</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label><label class="choice-chip"><input type="checkbox" name="stock"><span>In stock</span></label></div></form><p id="result-count" class="eyebrow" aria-live="polite"></p><div id="results" class="grid shop-grid"></div></div>';
 const filters=$('#filters'),min=p=>Math.min(...p.variants.map(v=>v.price));
 const render=()=>{
  const {category,price,sort,stock}=filters.elements;
  const products=F.products().filter(p=>(!category.value||p.category===category.value)&&p.variants.some(v=>(!stock.checked||v.stock>0)&&(!+price.value||v.price<=+price.value)));
  if(sort.value!=='default')products.sort((a,b)=>(min(a)-min(b))*(sort.value==='low'?1:-1));
  $('#result-count').textContent=products.length+' goods';
  $('#results').innerHTML=products.map((p,i)=>{
   const left=products.length-i, head=i%3===0;
   const span=head&&left===1?'single-tail':left<=2&&products.length%3===2?'pair-tail':'';
   return card(p,head&&left>=3,span);
  }).join('')||'<p>No goods match those filters.</p>';
  F.motion();
 };
 filters.addEventListener('change',render);render();
};
F.rateList=(rates,interactive=false)=>{
 if(!rates.length)return '';
 const cheap=Math.min(...rates.map(r=>r.cost)),fast=Math.min(...rates.map(r=>r.transit));
 const cheapest=rates.find(r=>r.cost===cheap)?.id,fastest=[...rates].filter(r=>r.transit===fast).sort((a,b)=>a.cost-b.cost)[0]?.id;
 const tag=interactive?'label':'div';
 return '<div class="rate-list">'+rates.map(r=>'<'+tag+' class="rate" data-delivery="'+e(r.delivery)+'">'+(interactive?'<input type="radio" name="rate" value="'+r.id+'" required>':'')+'<span><strong>'+r.carrier+' '+r.service+'</strong><small>'+r.transit+' business day'+(r.transit===1?'':'s')+' · '+F.date(r.delivery)+'</small><span class="rate-tags">'+(r.id===cheapest?'<small>Lowest price</small>':'')+(r.id===fastest?'<small>Fastest</small>':'')+'</span></span><b class="mono">'+(r.cost?money(r.cost):'Free')+'</b></'+tag+'>').join('')+'</div>';
};
F.pages.product=()=>{
 const p=F.product(F.query.get('p'));
 if(!p){F.pages['404']();return;}
 document.title=p.title+' | Ferrous Supply Co.';
 const initial=p.variants.find(v=>v.stock)||p.variants[0];
 const related=F.products().filter(x=>x.id!==p.id);
 const pairOrder=['scraper','chainmail','wax','trivet'];
 const pairRank=item=>pairOrder.includes(item.id)?pairOrder.indexOf(item.id):pairOrder.length;
 related.sort((a,b)=>pairRank(a)-pairRank(b));
 const options=p.variants.map(v=>'<label class="choice-chip variant-chip"><input type="radio" name="variant" value="'+e(v.sku)+'" '+(v===initial?'checked':'')+'><span>'+e(v.name)+'<small>'+(!v.stock?'Sold out':v.stock<=3?v.stock+' left':money(v.price))+'</small></span></label>').join('');
 const care=p.category==='Care'?'Rinse and dry after use. Store away from the stovetop.':p.id==='braiser'?'Wash cooled enamel with warm water and a soft sponge. Avoid hard knocks and sudden temperature changes.':'Wash by hand, dry thoroughly, and rub bare iron or steel with a whisper of neutral oil. Keep wood and leather away from direct heat.';
 main.innerHTML='<div class="wrap product-wrap"><div class="breadcrumb"><a href="shop.html">Shop</a> / '+e(p.category)+'</div><div class="product"><div id="gallery" class="gallery"><div id="gallery-photo" class="reveal-target"></div><div class="gallery-buttons"><button class="icon" id="prev" aria-label="Previous photo">‹</button><span id="gallery-count" class="mono"></span><button class="icon" id="next" aria-label="Next photo">›</button></div></div><section class="product-detail"><p class="eyebrow product-register">Ferrous Supply Co. / '+e(p.category)+'</p><h1 class="width-heading">'+e(p.title)+'</h1><p class="product-origin mono">'+(['no8','no10','no12','dutch','plancha'].includes(p.id)?'BATCH 0412 · PITTSBURGH FOUNDRY':'FERROUS CATALOG · PITTSBURGH, PA')+'</p><p id="product-price" class="product-price mono"></p><p class="product-description">'+e(p.description)+'</p><form id="product-form"><fieldset class="chip-group"><legend>'+ (p.variants.some(v=>/^(Raw|Seasoned)$/.test(v.name))?'Finish':'Variant')+'</legend><div class="chip-set">'+options+'</div></fieldset><p id="stock" class="eyebrow" aria-live="polite"></p><div class="buy-row" id="purchase-row"><div class="quantity"><label for="product-qty">Quantity</label><div class="qty-step"><button class="icon" type="button" data-step="-1" aria-label="Decrease quantity">−</button><input id="product-qty" name="qty" type="number" min="1" value="1" required><button class="icon" type="button" data-step="1" aria-label="Increase quantity">+</button></div></div><button class="button hot magnetic" id="buy"><span>Add to cart</span></button><button class="button outline magnetic" hidden type="button" id="notify"><span>Notify me</span></button></div><p id="buy-feedback" aria-live="polite"></p></form><p class="shipping-note"><span class="mono">PGH 15201</span> Ships from Pittsburgh in 1–2 days</p><section class="product-rates"><div class="label-top mono"><span>SHIPPING ESTIMATOR</span><span>US / TEST RATES</span></div><div class="label-body"><h2>Quote your delivery.</h2><form id="estimate" class="inline-form"><label>Destination ZIP<input name="zip" inputmode="numeric" pattern="[0-9]{5}" required placeholder="15201"></label><button class="button hot magnetic"><span>Get rates</span></button></form><p class="fine">Quotes use your selected variant and quantity.</p><div id="estimate-result" aria-live="polite"></div></div></section><section class="product-specs"><h2>Weight &amp; dimensions</h2><table class="specs"><tbody id="specs"></tbody></table></section><details><summary>Care guide</summary><p>'+care+'</p></details></section></div><section class="collection related"><h2 class="width-heading">Pairs with.</h2><div class="related-rail" tabindex="0" role="region" aria-label="Related products">'+related.slice(0,4).map(x=>card(x)).join('')+'</div></section></div>';
 let current=0,start,quoteVersion=0;
 const gallery=$('#gallery'),form=$('#product-form'),qty=form.elements.qty, row=$('#purchase-row');
 const selected=()=>p.variants.find(v=>v.sku===form.elements.variant.value);
 const shots=p.photos.length===1?[{photo:p.photos[0],detail:false},{photo:p.photos[0],detail:true}]:p.photos.map(photo=>({photo,detail:false}));
 if(!shots.length)shots.push({photo:null,detail:false});
 const show=()=>{
  const shot=shots[current];
  $('#gallery-photo').classList.toggle('detail-crop',shot.detail);
  $('#gallery-photo').innerHTML=F.photo(shot.photo,p.title+(shot.detail?' texture detail':''),{eager:true});
  $('#gallery-count').textContent=(current+1)+' / '+shots.length;
 };
 const change=delta=>{current=(current+delta+shots.length)%shots.length;show();};
 $('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
 gallery.addEventListener('touchstart',ev=>{start=ev.touches[0].clientX;},{passive:true});
 gallery.addEventListener('touchend',ev=>{const dx=ev.changedTouches[0].clientX-start;if(Math.abs(dx)>55)change(dx<0?1:-1);},{passive:true});
 function quantity(){
  const v=selected(),held=F.read('cart').find(l=>l.id===p.id&&l.sku===v.sku)?.qty||0,available=Math.max(0,v.stock-held);
  qty.max=Math.max(1,available);
  row.querySelector('[data-step="-1"]').disabled=!available||+qty.value<=1;
  row.querySelector('[data-step="1"]').disabled=!available||+qty.value>=+qty.max;
  qty.disabled=!available;
  $('#buy').disabled=!available;$('#buy').hidden=!v.stock;$('#notify').hidden=!!v.stock;
  $('#buy span').textContent=v.stock&&!available?'In your cart':'Add to cart';
 }
 function invalidate(){quoteVersion++;$('#estimate-result').textContent='';}
 function update(){
  const v=selected(),price=$('#product-price');
  price.innerHTML=F.retailPrice?F.retailPrice(p,v):money(v.price)+(p.compare>v.price?' <s>'+money(p.compare)+'</s>':'');
  if(!F.reduce.matches)price.animate([{transform:'translateY(5px)',opacity:.4},{transform:'none',opacity:1}],180);
  quantity();qty.value=Math.min(+qty.value||1,+qty.max);quantity();
  $('#stock').textContent=(v.stock?v.stock+' in stock':'Sold out')+' / '+v.sku;
  $('#specs').innerHTML='<tr><th scope="row">Weight</th><td>'+v.weight+' lb</td></tr><tr><th scope="row">Packed dimensions</th><td>'+v.dims.join(' × ')+' in</td></tr><tr><th scope="row">SKU</th><td>'+e(v.sku)+'</td></tr>';
  $('#buy-feedback').textContent='';invalidate();
 }
 show();update();
 form.addEventListener('change',event=>{if(event.target.name==='variant')update();if(event.target===qty){qty.value=Math.max(1,Math.min(+qty.max,Math.round(+qty.value)||1));quantity();invalidate();}});
 row.addEventListener('click',event=>{
  const step=event.target.closest('[data-step]');if(!step)return;
  qty.stepUp(Number(step.dataset.step));quantity();invalidate();
  if(!F.reduce.matches)qty.animate([{transform:'translateY(4px)',opacity:.5},{transform:'none',opacity:1}],150);
 });
 form.onsubmit=event=>{
  event.preventDefault();if($('#buy').disabled)return;
  const ok=F.add(p.id,selected().sku,+qty.value,gallery);
  $('#buy-feedback').textContent=ok?'Added to your cart.':'That quantity is unavailable.';
  quantity();qty.value=Math.min(+qty.value||1,+qty.max);quantity();invalidate();
 };
 $('#cart').addEventListener('close',()=>{quantity();qty.value=Math.min(+qty.value||1,+qty.max);quantity();});
 $('#estimate').onsubmit=async event=>{
  event.preventDefault();
  const result=$('#estimate-result'),v=selected(),version=++quoteVersion;
  result.innerHTML='<div class="skeleton" role="status">Calculating carrier rates…</div>';
  try{const rates=await F.getRates({zip:event.target.elements.zip.value.trim(),lines:[{...v,qty:+qty.value||1,fragile:p.fragile}]});if(version===quoteVersion)result.innerHTML=F.rateList(rates);}
  catch(error){if(version===quoteVersion)result.textContent=error.message;}
 };
 $('#notify').onclick=()=>{
  F.sheet('Back in stock notice','<form id="notice"><label>Email<input type="email" name="email" autocomplete="email" required></label>'+button('Save demo notice','hot')+'<p aria-live="polite" id="notice-result"></p></form>');
  $('#notice').onsubmit=event=>{event.preventDefault();F.write('notices',[...F.read('notices'),{id:p.id,sku:selected().sku,email:event.target.elements.email.value}]);$('#notice-result').textContent='Saved in this browser. This demo sends no external email.';};
 };
};
const addFeedback=new WeakMap();
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-add]');if(!b)return;
 const ok=F.add(b.dataset.add,b.dataset.sku,1,b.closest('.tile'));
 if(ok){
  const label=b.firstElementChild,original=b.dataset.idleLabel??=label.textContent;
  clearTimeout(addFeedback.get(b));
  label.textContent=b.classList.contains('quick')?'✓':'Added';
  addFeedback.set(b,setTimeout(()=>{label.textContent=original;},850));
  document.dispatchEvent(new CustomEvent('ferrous-added',{detail:b}));
 }
});
F.motion=()=>{
 if(F.reduce.matches)return;
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 for(const tile of document.querySelectorAll('.tilt:not([data-motion])')){
  tile.dataset.motion='1';
  tile.addEventListener('pointermove',event=>{
   if(!fine.matches||F.reduce.matches||event.pointerType==='touch')return;
   const r=tile.parentElement.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
   tile.dataset.point='1';tile.style.setProperty('--rx',(-y*10)+'deg');tile.style.setProperty('--ry',x*10+'deg');
   tile.style.setProperty('--sx',(x+.5)*100+'%');tile.style.setProperty('--sy',(y+.5)*100+'%');
  });
  tile.addEventListener('pointerleave',()=>{delete tile.dataset.point;tile.style.removeProperty('--rx');tile.style.removeProperty('--ry');});
 }
};
let magnet;
document.addEventListener('pointermove',event=>{
 const b=event.target.closest('.magnetic');
 if(magnet && magnet!==b){magnet.style.removeProperty('--mx');magnet.style.removeProperty('--my');magnet=null;}
 if(!b||b.disabled||event.pointerType==='touch'||F.reduce.matches||!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
 const rect=b.getBoundingClientRect();
 const x=(event.clientX-rect.left-rect.width/2)*.26,y=(event.clientY-rect.top-rect.height/2)*.32;
 b.style.setProperty('--mx',x+'px');b.style.setProperty('--my',y+'px');magnet=b;
},{passive:true});
document.addEventListener('DOMContentLoaded',()=>{
 chrome();F.retailChrome?.();(F.pages[F.page]||F.pages['404'])();F.motion();
 if('IntersectionObserver' in window&&!F.reduce.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('arrived');observer.unobserve(entry.target);}
  }),{threshold:.14});
  document.querySelectorAll('.width-heading,.tile,.section-head,.reveal-target').forEach(el=>observer.observe(el));
 }
});
})();
