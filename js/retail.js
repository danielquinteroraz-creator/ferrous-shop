'use strict';
(() => {
const {$,main,root,escape:e,money}=F;
const cats=[
 ['Cast iron','no10',p=>p.category==='Cast iron'&&!/enamel/i.test(p.title)],
 ['Carbon steel','wok',p=>p.category==='Carbon steel'],
 ['Enamel','braiser',p=>/enamel/i.test(p.title)],
 ['Knives & tools','knife',p=>p.category==='Tools'],
 ['Care','chainmail',p=>p.category==='Care']
];
const link=(text,href,cls='')=>'<a class="'+cls+'" href="'+root+href+'">'+text+'</a>';
const shop=(params={})=>'shop.html?'+new URLSearchParams(params);
const product=p=>'product.html?p='+encodeURIComponent(p.id);
const stock=p=>p.variants.some(v=>v.stock>0);
const variant=p=>p.variants.find(v=>v.stock>0)||p.variants[0];
const collection={
 deals:p=>p.compare>variant(p).price,
 bestsellers:p=>stats(p).count>=95,
 gifts:p=>variant(p).price<=160,
 starter:p=>['no10','scraper','wax'].includes(p.id)
};
const collectionName={deals:'Deals of the week',bestsellers:'Bestsellers',gifts:'Holiday gift guide',starter:'Starter set essentials'};
const price=p=>variant(p).price;
const stats=p=>p.reviews||{rating:4.6,count:17};
const stars=p=>{
 const {rating,count}=stats(p),n=Math.round(rating);
 return '<span class="ret-stars" aria-label="'+rating+' out of 5 stars">'+
 '\u2605'.repeat(n)+'<span class="star-empty" aria-hidden="true">'+'\u2606'.repeat(5-n)+'</span></span> <span class="ret-review-count">('+count+')</span>';
};
const splitPrice=n=>{
 const [d,c]=money(n).split('.');
 return '<span class="ret-price" aria-label="'+money(n)+'">'+d+'<sup>'+c+'</sup></span>';
};
F.retailPrice=(p,v)=>splitPrice(v.price)+(p.compare>v.price?'<small class="ret-list-price"><s>List price '+money(p.compare)+'</s> <b>Save '+money(p.compare-v.price)+'</b></small>':'');
const cutoutIds=['no8','no10','no12','dutch','wok','steel','plancha','braiser','trivet','knife','scraper','chainmail','wax','sleeve'];
const photo=p=>p.photos[0]===p.id&&cutoutIds.includes(p.id)?
 '<img src="'+root+'assets/img/cutouts/'+p.id+'.webp" width="600" height="600" loading="lazy" decoding="async" alt="">':
 F.photo(p.photos[0],'');
const saved=()=>F.read('wishlist');
const wish=(p,long=false)=>'<button type="button" class="wish-toggle '+(long?'wish-long':'')+'" data-wish="'+e(p.id)+'" '+(long?'data-long="true" ':'')+'aria-pressed="false" aria-label="Add '+e(p.title)+' to wishlist"><span aria-hidden="true">♡</span>'+(long?'<b>Add to wishlist</b>':'')+'</button>';
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const person=icon('<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>');
const heart=icon('<path d="M20 5a5 5 0 0 0-8 2 5 5 0 0 0-8-2c-4 4 2 10 8 15 6-5 12-11 8-15Z"/>');
const bag=icon('<path d="M4 7h16l1 14H3L4 7Z M8 9V6a4 4 0 0 1 8 0v3"/>');
const lens=icon('<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>');
const terms=q=>q.toLowerCase().trim().split(/\s+/).filter(Boolean);
const find=(p,q)=>terms(q).every(word=>[p.title,p.id,p.category,p.description,...cats.filter(cat=>cat[2](p)).map(cat=>cat[0]),...p.variants.flatMap(v=>[v.sku,v.name])].join(' ').toLowerCase().includes(word));
function highlight(text,q){
 const words=terms(q).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 if(!words.length)return e(text);
 const regex=new RegExp('('+words.join('|')+')','gi');
 return text.split(regex).map((part,i)=>i%2?'<mark>'+e(part)+'</mark>':e(part)).join('');
}
const cutoff=()=>{
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date());
 const get=k=>parts.find(p=>p.type===k)?.value;
 const minutes=840-Number(get('hour'))*60-Number(get('minute'));
 return !['Sat','Sun'].includes(get('weekday'))&&minutes>0?minutes:0;
};
const delivery=p=>stock(p)?(cutoff()?'Ships today if ordered by 2 pm ET':'Ships next business day'):'Currently out of stock';
function card(p,{q='',deal=false,moving=false}={}){
 const v=variant(p);
 return '<article class="tile ret-card"><div class="tilt"><div class="ret-image">'+link(photo(p),product(p),'ret-picture').replace('href=','aria-label="'+e(p.title)+'" href=')+wish(p)+(deal?'<span class="ret-deal">Deal</span>':'')+'</div><div class="ret-card-body"><p class="rating">'+stars(p)+'</p><h3>'+link(highlight(p.title,q),product(p))+'</h3><div>'+F.retailPrice(p,v)+'</div><p class="ret-delivery">'+delivery(p)+'</p>'+(stock(p)?'<button type="button" class="button hot magnetic ret-add" data-add="'+e(p.id)+'" data-sku="'+e(v.sku)+'" '+(moving?'data-move-wish="'+e(p.id)+'"':'')+'><span>'+(moving?'Move to cart':'Quick add')+'</span></button>':link('See availability',product(p),'button outline'))+'</div></div></article>';
}
function syncWishes(){
 const list=saved();
 const count=$('#wish-count');if(count)count.textContent=list.length;
 document.querySelectorAll('[data-wish]').forEach(b=>{
  const on=list.includes(b.dataset.wish),p=F.product(b.dataset.wish);
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove ':'Add ')+(p?.title||'product')+(on?' from wishlist':' to wishlist'));
  b.querySelector('span').textContent=on?'♥':'♡';
  if(b.dataset.long)b.querySelector('b').textContent=on?'Saved to wishlist':'Add to wishlist';
 });
}
function setWish(id,remove=false){
 const list=saved(),exists=list.includes(id);
 F.write('wishlist',exists||remove?list.filter(x=>x!==id):[...list,id]);
 syncWishes();
 F.say(exists||remove?'Removed from wishlist.':'Saved to wishlist.');
 if(F.page==='wishlist'){F.pages.wishlist();(main.querySelector('[data-wish]')||main.querySelector('.ret-empty a'))?.focus();}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-wish]');if(b)setWish(b.dataset.wish);
});
document.addEventListener('ferrous-added',ev=>{
 const button=ev.detail;
 if(button.dataset.moveWish)setWish(button.dataset.moveWish,true);
});
const retailerNav=[
 ['Deals',shop({collection:'deals'})],['Bestsellers',shop({collection:'bestsellers'})],['Gift guide',shop({collection:'gifts'})]
];
F.retailChrome=()=>{
 const header=$('#header'),nav=header.querySelector('.nav'),cart=$('#cart-toggle'),brand=nav.querySelector('.brand');
 header.classList.add('ret-header');document.body.id='top';
 header.querySelector('.ribbon')?.remove();
 nav.classList.add('ret-nav');
 nav.replaceChildren(brand);
 nav.insertAdjacentHTML('beforeend','<form class="ret-search" role="search" action="'+root+'shop.html"><label class="sr" for="ret-q">Search products</label><input id="ret-q" name="q" type="search" placeholder="What are you cooking with?" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ret-suggestions" autocomplete="off" value="'+(F.page==='shop'?e(F.query.get('q')||''):'')+'"><button type="submit" aria-label="Search">'+lens+'</button><div id="ret-suggestions" role="listbox" aria-label="Search suggestions" hidden></div></form><div class="ret-actions">'+link(person+'<span>Account</span>','account.html','ret-action')+link(heart+'<span>Wishlist</span><b id="wish-count">0</b>','wishlist.html','ret-action')+'</div>');
 cart.classList.add('ret-action');cart.querySelector('span').insertAdjacentHTML('afterbegin',bag);$('.ret-actions',header).append(cart);
 header.insertAdjacentHTML('afterbegin','<div class="usp-bar" tabindex="0" aria-label="Store benefits"><span>Free shipping over $150</span><span>Order by 2 pm ET, ships today</span><span>Free 30-day returns</span><span>Lifetime warranty on cast iron</span><span class="ret-test">Demo store — test mode</span></div>');
 header.insertAdjacentHTML('beforeend','<nav class="ret-secondary" aria-label="Departments and customer service"><div class="ret-nav-links"><button id="cat-open" type="button" aria-expanded="false" aria-controls="cat-panel">☰ <span>All categories</span></button>'+retailerNav.map(([t,h])=>link(t,h)).join('')+'</div><div class="ret-service">'+link('Track your order','track.html')+link('Customer service','faq.html')+link('Shipping &amp; returns','shipping.html')+'</div><div id="cat-panel" hidden><div class="cat-menu">'+cats.map(([label,id,test])=>link('<strong>'+label+'</strong><span>'+F.products().filter(test).length+' products</span>',shop({category:label}))).join('')+'</div>'+link(photo(F.product('no10'))+'<span>Featured · No. 10 Skillet</span>',product(F.product('no10')),'cat-feature')+'</div></nav>');
 const cat=$('#cat-open'), catPanel=$('#cat-panel'), input=$('#ret-q'), popup=$('#ret-suggestions');
 catPanel.insertAdjacentHTML('beforeend','<div class="cat-mobile-service">'+link('Track your order','track.html')+link('Customer service','faq.html')+link('Shipping &amp; returns','shipping.html')+'</div>');
 let active=-1,options=[];
 function closeSearch(){popup.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
 function menu(on){catPanel.hidden=!on;cat.setAttribute('aria-expanded',on);if(on)closeSearch();}
 cat.onclick=()=>menu(catPanel.hidden);
 function suggestions(){
  const q=input.value.trim();if(!q){closeSearch();return;}
  menu(false);
  const products=F.products().filter(p=>find(p,q)).slice(0,5);
  options=[...products.map(p=>[product(p),photo(p)+'<span>'+highlight(p.title,q)+'</span><b>'+money(price(p))+'</b>']),
    ...cats.filter(([label])=>label.toLowerCase().includes(q.toLowerCase())).map(([label])=>[shop({category:label}),'<span>'+e(label)+'</span><small>Category</small>']),
    [shop({q}),'<span>Search for “'+e(q)+'”</span>'+lens]];
  popup.innerHTML=options.map(([,label],i)=>'<div id="ret-suggest-'+i+'" role="option" aria-selected="false" data-suggest="'+i+'">'+label+'</div>').join('');
  active=-1;popup.hidden=false;input.setAttribute('aria-expanded','true');
 }
 function choose(i){if(options[i])F.go(root+options[i][0]);}
 input.oninput=suggestions;input.onfocus=suggestions;
 popup.onpointerdown=ev=>ev.preventDefault();
 popup.onclick=ev=>{const row=ev.target.closest('[data-suggest]');if(row)choose(+row.dataset.suggest);};
 input.onkeydown=ev=>{
  if(ev.key==='Escape'){closeSearch();return;}
  if(ev.key==='Tab'){closeSearch();return;}
  if(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp')return;
  if(popup.hidden)suggestions();
  if(popup.hidden)return;
  ev.preventDefault();active=active<0?(ev.key==='ArrowDown'?0:options.length-1):(active+(ev.key==='ArrowDown'?1:-1)+options.length)%options.length;
  [...popup.children].forEach((node,i)=>node.setAttribute('aria-selected',String(i===active)));
  input.setAttribute('aria-activedescendant','ret-suggest-'+active);
  popup.children[active].scrollIntoView({block:'nearest'});
 };
 input.onblur=closeSearch;
 input.form.onsubmit=ev=>{ev.preventDefault();if(active>=0)choose(active);else F.go(root+shop(input.value.trim()?{q:input.value.trim()}:{}));};
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!catPanel.hidden){menu(false);cat.focus();}});
 document.addEventListener('pointerdown',ev=>{if(!catPanel.contains(ev.target)&&!cat.contains(ev.target))menu(false);if(!input.form.contains(ev.target))closeSearch();});
 let compact=false;
 function headerScroll(){const next=scrollY>65;if(next!==compact){compact=next;header.classList.toggle('compact',compact);}}
 addEventListener('scroll',headerScroll,{passive:true});headerScroll();
 new ResizeObserver(()=>document.documentElement.style.scrollPaddingTop=(header.offsetHeight+8)+'px').observe(header);
 const columns=[
 ['Shop',[['All cookware','shop.html'],...retailerNav]],
 ['Customer service',[['Track your order','track.html'],['FAQ','faq.html'],['Contact us','contact.html'],['Shipping & returns','shipping.html']]],
 ['About FERROUS',[['From Pittsburgh','index.html#from-foundry'],['How this would go live','proposal.html'],['Foundry office','admin/index.html'],['Demo mailbox','inbox.html']]],
 ['Business orders',[['Trade and bulk orders','contact.html'],['Request a quote','contact.html']]]
 ];
 $('#footer').classList.add('ret-footer');
 $('#footer').innerHTML='<div class="ret-footer-top">'+columns.map(([title,links])=>'<div><h2>'+title+'</h2>'+links.map(([t,h])=>link(e(t),h)).join('')+'</div>').join('')+'<div class="ret-news"><h2>Foundry newsletter</h2><form><label for="newsletter-email">Email address</label><input type="email" id="newsletter-email" required placeholder="you@example.com"><button type="submit" class="button hot">Sign up</button><p class="fine" aria-live="polite"></p></form></div></div><div class="ret-footer-bottom"><img src="'+root+'assets/img/wordmark.svg" alt="FERROUS" width="120" height="27"><span>Visa · Mastercard · Amex · PayPal</span>'+link('Privacy','privacy.html')+link('Terms','terms.html')+'<a href="#top">Back to top ↑</a></div>';
 $('.ret-news form').onsubmit=ev=>{ev.preventDefault();$('.ret-news p').textContent='Thanks for signing up for the demo. No email will be sent.';ev.target.reset();};
 syncWishes();
};
function carousel(title,products,{id='',deal=false,extra=''}={}){
 if(!products.length)return '';
 return '<section class="ret-section" '+(id?'id="'+id+'"':'')+'><div class="ret-section-head"><div><h2>'+title+'</h2>'+extra+'</div><div class="ret-rail-controls"><button type="button" data-rail="-1" aria-label="Previous '+title+'">‹</button><button type="button" data-rail="1" aria-label="Next '+title+'">›</button></div></div><div class="ret-rail" tabindex="0" aria-label="'+title+' products">'+products.map(p=>card(p,{deal})).join('')+'</div></section>';
}
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-rail]');if(!button)return;
 const rail=button.closest('.ret-section').querySelector('.ret-rail');
 rail.scrollBy({left:Number(button.dataset.rail)*Math.max(155,rail.clientWidth*.85),behavior:F.reduce.matches?'instant':'smooth'});
});
const all=()=>F.products();
const list=ids=>ids.map(F.product).filter(Boolean);
const home=F.pages.index;
if(home)F.pages.index=()=>{
 home();
 const hero=$('.molten-hero'),showroom=$('#showroom'),oldForm=$('.dispatch-terminal');
 $('#showroom-title').textContent='Inspect in 3D';
 const departments=[...cats.map(([label,id])=>[label,id,{category:label}]),['Bestsellers','dutch',{collection:'bestsellers'}],['Deals','no10',{collection:'deals'}],['Gift guide','trivet',{collection:'gifts'}]];
 const top=document.createElement('section');top.className='ret-hero-row';
 top.innerHTML='<div class="ret-categories" aria-label="Shop departments">'+departments.map(([label,id,params])=>link(photo(F.product(id))+'<span>'+label+'</span>',shop(params))).join('')+'</div>';
 top.prepend(hero);
 const recent=list(F.read('recent'));
 const featured=list(['no10','dutch','wok','braiser','plancha','knife']);
 const promos=[
 ['Holiday gift guide','Useful gifts, built for years.','sleeve',{collection:'gifts'}],
 ['Starter set essentials','Skillet, scraper and seasoning wax.','scraper',{collection:'starter'}],
 ['Deals of the week','See the current foundry offers.','no10',{collection:'deals'}],
 ['New · Bone Enamel Braiser','Low and wide, with a tight lid.','braiser',null]
 ];
 const best=all().filter(collection.bestsellers).sort((a,b)=>stats(b).count-stats(a).count);
 main.innerHTML='<div class="ret-wrap" id="ret-home"></div>';
 const container=$('#ret-home');container.append(top);
 container.insertAdjacentHTML('beforeend','<section class="ret-promos" aria-label="Featured offers">'+promos.map(([title,copy,id,params])=>link('<div><h2>'+title+'</h2><p>'+copy+'</p><span>Shop now →</span></div>'+photo(F.product(id)),params?shop(params):product(F.product(id)))).join('')+'</section>'+
 carousel('Trending now',featured,{extra:'<p class="fine">Ratings and reviews are demo data.</p>'})+carousel('Deals of the week',all().filter(collection.deals),{deal:true,id:'weekly-deals',extra:'<p class="deal-clock"></p>'}));
 container.append(showroom);
 container.insertAdjacentHTML('beforeend',carousel('Bestsellers',best)+carousel('Recently viewed',recent)+
 '<section class="ret-trust" aria-label="Shopping with FERROUS"><div><strong>4.8/5</strong><span>From 2,431 demo reviews</span></div><div><strong>Secure payment options</strong><span class="ret-badges"><b>VISA</b><b>MASTERCARD</b><b>AMEX</b><b>PAYPAL</b></span></div><div><strong>US delivery</strong><span class="ret-badges"><b>USPS</b><b>UPS</b><b>FEDEX</b><b>DHL</b></span></div></section><section id="from-foundry" class="ret-foundry"><div><p class="eyebrow">Pittsburgh · Batch 0412</p><h2>From the foundry.</h2><p>We pour, season, and ship cookware from Pittsburgh, Pennsylvania.</p></div>'+link('Shipping &amp; returns','shipping.html','button outline')+'</section>');
 const bench=$('#from-foundry');const rates=oldForm?.querySelector('.terminal-instrument');
 if(rates){const details=document.createElement('details');details.innerHTML='<summary>Estimate delivery for a Dutch oven</summary>';details.append(rates);bench.append(details);}
 const clock=$('.deal-clock');if(clock){
  function tick(){
   const now=new Date(),parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(now);
   const get=k=>parts.find(v=>v.type===k)?.value;
   const days=(7-['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(get('weekday')))%7;
   let seconds=days*86400+86340-Number(get('hour'))*3600-Number(get('minute'))*60-Number(get('second'));
   if(seconds<0)seconds+=604800;
   clock.textContent='Ends Sunday at 11:59 pm ET · '+Math.floor(seconds/86400)+'d '+String(Math.floor(seconds/3600)%24).padStart(2,'0')+'h '+String(Math.floor(seconds/60)%60).padStart(2,'0')+'m '+String(seconds%60).padStart(2,'0')+'s';
  }
  tick();const timer=setInterval(tick,1000);addEventListener('pagehide',()=>clearInterval(timer),{once:true});
 }
};
F.pages.shop=()=>{
 const q=F.query.get('q')||'',group=F.query.get('collection'),filter=F.query.get('category');
 const source=all().filter(p=>find(p,q)&&(!Object.hasOwn(collection,group)||collection[group](p)));
 let limit=8;
 const catFilter='<fieldset><legend>Category</legend>'+cats.map(([name,,test])=>'<label><input type="checkbox" name="department" value="'+e(name)+'" '+(name===filter?'checked':'')+'> '+name+' <small>'+source.filter(test).length+'</small></label>').join('')+'</fieldset>';
 main.innerHTML='<div class="ret-wrap ret-listing"><nav class="ret-crumb" aria-label="Breadcrumb">'+link('Home','index.html')+' / '+(q?'Search':'Shop')+'</nav><header class="ret-listing-head"><p class="eyebrow">Ferrous / Pittsburgh, PA</p><h1>'+(q?'Results for “'+e(q)+'”':(Object.hasOwn(collectionName,group)?collectionName[group]:'Shop cookware'))+'</h1><p id="ret-results-count" aria-live="polite"></p></header><div class="listing-layout"><aside class="ret-facets" id="ret-facet-dock"><form id="ret-filters" aria-label="Product filters"><h2>Filters</h2>'+catFilter+'<fieldset><legend>Price range</legend><div class="ret-minmax"><label>Min ($)<input type="number" min="0" name="min" placeholder="0"></label><label>Max ($)<input type="number" min="0" name="max" placeholder="200"></label></div></fieldset><fieldset><legend>Rating &amp; availability</legend><label><input type="checkbox" name="rating"> 4★ &amp; up</label><label><input type="checkbox" name="stock"> In stock</label></fieldset><fieldset><legend>Material / finish</legend>'+['Cast iron','Carbon steel','Enamel','Raw','Seasoned'].map(value=>'<label><input type="checkbox" name="finish" value="'+value+'"> '+value+'</label>').join('')+'</fieldset></form></aside><section class="ret-results" aria-label="Products"><div class="ret-sort"><button class="button outline mobile-filters" id="ret-open-filters">Filters</button><label>Sort <select id="ret-sort"><option value="relevance">Relevance</option><option value="rated">Best rated</option><option value="low">Price low–high</option><option value="high">Price high–low</option><option value="new">Newest</option></select></label><div class="view-toggle" aria-label="Product layout"><button data-view-mode="grid" aria-pressed="true">Grid</button><button data-view-mode="list" aria-pressed="false">List</button></div></div><div id="ret-active"></div><div class="ret-grid" id="results"></div><button class="button outline" id="ret-more">Show more</button></section></div></div>';
 const form=$('#ret-filters'),results=$('#results'),sort=$('#ret-sort'),active=$('#ret-active'),more=$('#ret-more');
 const selected=name=>[...form.querySelectorAll('[name="'+name+'"]:checked')].map(el=>el.value);
 function render(){
  const chosen=selected('department'),finishes=selected('finish'),min=form.elements.min.value,max=form.elements.max.value;
  const filtered=source.filter(p=>
   (!chosen.length||cats.some(([name,,test])=>chosen.includes(name)&&test(p)))&&
   (!finishes.length||finishes.includes(p.category)||finishes.includes('Enamel')&&/enamel/i.test(p.title)||p.variants.some(v=>finishes.includes(v.name)))&&
   (min===''||price(p)>=+min)&&(max===''||price(p)<=+max)&&(!form.elements.rating.checked||stats(p).rating>=4)&&(!form.elements.stock.checked||stock(p)));
  const sorts={rated:(a,b)=>stats(b).rating-stats(a).rating||stats(b).count-stats(a).count,low:(a,b)=>price(a)-price(b),high:(a,b)=>price(b)-price(a),new:(a,b)=>String(b.id==='braiser'?'z':source.indexOf(b).toString().padStart(3,'0')).localeCompare(a.id==='braiser'?'z':source.indexOf(a).toString().padStart(3,'0'))};
  if(sorts[sort.value])filtered.sort(sorts[sort.value]);
  $('#ret-results-count').textContent=filtered.length+' '+(filtered.length===1?'result':'results');
  results.innerHTML=filtered.length?filtered.slice(0,limit).map(p=>card(p,{q,deal:collection.deals(p)})).join(''):'<div class="ret-empty"><h2>No products found.</h2><p>Try “skillet”, “carbon steel”, or remove a filter.</p>'+link('Browse all cookware','shop.html','button hot')+'</div>';
  more.hidden=filtered.length<=limit;
  const fields=[...form.querySelectorAll('input')].filter(el=>el.type==='checkbox'?el.checked:el.value!=='');
  active.innerHTML=fields.map((el,i)=>'<button type="button" data-chip="'+i+'">'+e(el.type==='number'?(el.name==='min'?'Min ':'Max ')+money(+el.value):el.name==='rating'?'4★ & up':el.name==='stock'?'In stock':el.value)+' ×</button>').join('')+(fields.length?'<button type="button" data-clear>Clear all</button>':'');
  active.onclick=ev=>{
   const b=ev.target.closest('button');if(!b)return;
   for(const el of b.hasAttribute('data-clear')?fields:[fields[+b.dataset.chip]]){if(el.type==='checkbox')el.checked=false;else el.value='';}
   limit=8;render();
  };
  syncWishes();F.motion();
 }
 form.addEventListener('change',()=>{limit=8;render();});form.onsubmit=ev=>{ev.preventDefault();render();};
 sort.onchange=()=>{limit=8;render();};more.onclick=()=>{limit+=8;render();};
 $('.view-toggle').onclick=ev=>{const b=ev.target.closest('[data-view-mode]');if(!b)return;results.classList.toggle('is-list',b.dataset.viewMode==='list');[...b.parentElement.children].forEach(el=>el.setAttribute('aria-pressed',String(el===b)));};
 $('#ret-open-filters').onclick=()=>{
  F.sheet('Filter products','<div id="mobile-facet-body"></div><form method="dialog"><button class="button hot">View results</button></form>');
  const sheet=$('#sheet');sheet.classList.add('ret-mobile-sheet');$('#mobile-facet-body').append(form);form.querySelector('input').focus();
  sheet.addEventListener('close',()=>{$('#ret-facet-dock').append(form);sheet.classList.remove('ret-mobile-sheet');$('#ret-open-filters').focus();},{once:true});
 };
 render();
};
F.pages.wishlist=()=>{
 const products=list(saved());
 main.innerHTML='<div class="ret-wrap ret-listing"><nav class="ret-crumb" aria-label="Breadcrumb">'+link('Home','index.html')+' / Wishlist</nav><header class="ret-listing-head"><h1>Your wishlist</h1><p>'+products.length+' saved '+(products.length===1?'item':'items')+'</p></header>'+(products.length?'<div class="ret-grid wish-grid">'+products.map(p=>card(p,{moving:true})).join('')+'</div>':'<div class="ret-empty"><h2>Keep your favorites handy.</h2><p>Tap the heart on a product to save it here.</p>'+link('Shop cookware','shop.html','button hot')+'</div>')+'</div>';
 syncWishes();F.motion();
};
const baseProduct=F.pages.product;
F.pages.product=()=>{
 baseProduct();
 const p=F.product(F.query.get('p'));if(!p)return;
 F.write('recent',[p.id,...F.read('recent').filter(id=>id!==p.id)].slice(0,8));
 const wrap=$('.product-wrap'),box=$('.product-detail'),form=$('#product-form'),description=$('.product-description'),specs=$('.product-specs'),care=$('details',box);
 wrap.classList.add('ret-product');
 $('h1',box).insertAdjacentHTML('afterend','<a class="buy-rating" href="#product-reviews">'+stars(p)+' <span>'+stats(p).count+' reviews</span></a>');
 box.querySelector('#buy-feedback').insertAdjacentHTML('afterend',wish(p,true));
 const estimator=$('.product-rates');
 estimator.insertAdjacentHTML('afterbegin','<div class="buy-delivery"><strong id="buy-delivery-text"></strong><p>Sold and shipped by FERROUS · Free 30-day returns</p><p id="delivery-window" aria-live="polite"></p></div>');
 $('.shipping-note',box)?.remove();
 function updatePromise(){
  const v=p.variants.find(v=>v.sku===form.elements.variant.value),minutes=cutoff();
  $('#buy-delivery-text').textContent=v.stock?'In stock · '+(minutes?'Ships today if ordered within '+(Math.floor(minutes/60)?Math.floor(minutes/60)+' h ':'')+(minutes%60)+' min':'Ships next business day'):'Currently out of stock';
  $('#delivery-window').textContent='';
 }
 form.addEventListener('change',updatePromise);updatePromise();
 const result=$('#estimate-result');
 new MutationObserver(()=>{
  const dates=[...result.querySelectorAll('[data-delivery]')].map(el=>new Date(el.dataset.delivery));
  const target=$('#delivery-window');
  target.textContent=dates.length?'Estimated delivery '+new Date(Math.min(...dates)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' – '+new Date(Math.max(...dates)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'';
 }).observe(result,{childList:true,subtree:true});
 const photos=$('.photo-bench'),viewer=$('.viewer-stage'),gallery=$('#gallery');
 const thumbBar=document.createElement('div');thumbBar.className='ret-thumbnails';
 thumbBar.innerHTML=(viewer?'<button type="button" data-media="model">3D view</button>':'')+p.photos.map((name,i)=>'<button type="button" data-media="'+i+'" aria-label="View photo '+(i+1)+'">'+F.photo(name,'')+'</button>').join('');
 if(viewer)viewer.append(thumbBar);else gallery.after(thumbBar);
 const viewerObject=viewer?.querySelector('.viewer-object');
 const inlinePhoto=document.createElement('div');
 inlinePhoto.className='ret-inline-photo';inlinePhoto.hidden=true;
 if(viewerObject)viewerObject.append(inlinePhoto);
 thumbBar.querySelector('[data-media="model"]')?.setAttribute('aria-pressed','true');
 thumbBar.onclick=ev=>{
  const b=ev.target.closest('[data-media]');if(!b)return;
  for(const thumb of thumbBar.children)thumb.setAttribute('aria-pressed',String(thumb===b));
  if(b.dataset.media==='model'){inlinePhoto.hidden=true;viewer?.classList.remove('photo-selected');return;}
  const desired=+b.dataset.media;
  if(viewerObject){
   inlinePhoto.innerHTML=F.photo(p.photos[desired],p.title,{eager:true});
   inlinePhoto.hidden=false;viewer.classList.add('photo-selected');
   return;
  }
  const current=Number($('#gallery-count').textContent.split('/')[0])-1;
  for(let i=current;i<desired;i++)$('#next').click();
  for(let i=current;i>desired;i--)$('#prev').click();
 };
 $('.related',wrap)?.remove();
 const counts=stats(p),deficit=Math.round((5-counts.rating)*100);
 const one=Math.floor(deficit*.041),two=Math.floor(deficit*.065),three=Math.floor(deficit*.11),four=deficit-4*one-3*two-2*three;
 const percent=[100-one-two-three-four,four,three,two,one];
 const reviewCopy=[['5','Casey M.','Exactly what I wanted for a weeknight stove.'],['5','Jordan T.','The finish looks even better after a few uses.'],['4','Riley A.','Arrived well packed. The care notes were useful.']];
 const extras=document.createElement('div');extras.className='ret-product-more';
 extras.innerHTML='<nav class="ret-product-nav" aria-label="Product details"><a href="#description">Description</a><a href="#specifications">Specifications</a><a href="#product-reviews">Reviews</a></nav><section id="description" class="ret-detail"><h2>Description</h2></section><section id="specifications" class="ret-detail"></section><section id="product-reviews" class="ret-detail"><h2>Reviews</h2><p class="fine">Demo reviews and purchase labels.</p><div class="ret-review-layout"><div><p>'+stars(p)+' · '+counts.rating.toFixed(1)+'/5</p>'+percent.map((n,i)=>'<label class="histogram">'+(5-i)+' ★ <meter min="0" max="100" value="'+n+'" aria-label="'+(5-i)+' star reviews, '+n+' percent"></meter> '+n+'%</label>').join('')+'</div><div>'+reviewCopy.map(([n,author,copy],i)=>'<article class="review"><strong>'+author+'</strong> <span class="ret-stars" aria-label="'+n+' stars">'+'★'.repeat(+n)+'</span><small>Verified purchase · demo</small><p>'+copy+'</p><button type="button" data-help="'+i+'" aria-pressed="false">Helpful</button></article>').join('')+'</div></div></section>';
 const pairs=list((p.id==='knife'?['trivet','wax']:['scraper','wax','trivet']).filter(id=>id!==p.id)).filter(stock).slice(0,2);
 if(pairs.length)extras.insertAdjacentHTML('beforeend','<section class="ret-detail ret-bundle"><h2>Frequently bought together</h2><div class="bundle-items">'+[p,...pairs].map(item=>link(photo(item)+'<span>'+e(item.title)+'</span>',product(item))).join('<span aria-hidden="true">+</span>')+'</div><p id="bundle-total"></p><button id="bundle-add" class="button hot magnetic"><span>Add all to cart</span></button><p id="bundle-message" aria-live="polite"></p></section>');
 extras.insertAdjacentHTML('beforeend',carousel('Customers also viewed',all().filter(item=>item.id!==p.id).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,8)));
 if(photos)photos.after(extras);else wrap.append(extras);
 $('#description').append(description);if(care)$('#description').append(care);if(specs)$('#specifications').append(specs);
 const bundle=$('#bundle-add');
 if(bundle){
  const chosen=()=>[p.variants.find(v=>v.sku===form.elements.variant.value),...pairs.map(variant)];
  function updateBundle(){$('#bundle-total').textContent='Combined price '+money(chosen().reduce((sum,v)=>sum+v.price,0));}
  updateBundle();form.addEventListener('change',updateBundle);
  bundle.onclick=()=>{
   const selected=chosen(),cart=F.read('cart');
   if(selected.some(v=>v.stock<1+(cart.find(l=>l.sku===v.sku)?.qty||0))){$('#bundle-message').textContent='One of these items is unavailable in that quantity.';return;}
   [p,...pairs].forEach((item,i)=>F.add(item.id,selected[i].sku,1,bundle));$('#bundle-message').textContent='All items added to your cart.';
  };
 }
 const help=F.read('helpful');
 function syncHelpful(){extras.querySelectorAll('[data-help]').forEach(b=>{const on=help.includes(p.id+':'+b.dataset.help);b.textContent=on?'Marked helpful':'Helpful';b.setAttribute('aria-pressed',String(on));});}
 extras.addEventListener('click',ev=>{const b=ev.target.closest('[data-help]');if(!b)return;const key=p.id+':'+b.dataset.help,index=help.indexOf(key);if(index<0)help.push(key);else help.splice(index,1);F.write('helpful',help);syncHelpful();});
 syncHelpful();syncWishes();F.motion();
};
document.addEventListener('DOMContentLoaded',syncWishes);
})();
