'use strict';
(() => {
const {$,main,escape:e,money}=F;
const views=['Dashboard','Products','Inventory','Orders'];
let photos=[];
const tabs=()=>'<nav aria-label="Office views" class="office-tabs">'+views.map(v=>'<a class="button outline" href="?view='+v.toLowerCase()+'" '+(view()===v.toLowerCase()?'aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav>';
const view=()=>F.query.get('view')||'dashboard';
const address=a=>e(a.name)+'<br>'+e(a.street)+(a.unit?'<br>'+e(a.unit):'')+'<br>'+e(a.city)+', '+e(a.state)+' '+e(a.zip);
const orderUrl=id=>'?view=orders&amp;id='+encodeURIComponent(id);
const row=(name,value)=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>';
function barcode(code){
 let x=8;
 const bars=[...code].map((char,i)=>[1+(char.charCodeAt(0)%4),2,1+(i%3),2,1].map(width=>{const bar='<rect x="'+x+'" y="4" width="'+width+'" height="58"/>';x+=width+2;return bar;}).join('')).join('');
 return '<svg viewBox="0 0 '+(x+8)+' 66" role="img" aria-label="Simulated barcode for '+e(code)+'">'+bars+'</svg>';
}
function print(order,kind){
 const label=kind==='label',shipment=order.label;
 const content=label?'<div class="print-label"><p class="print-demo">DEMO SHIPPING LABEL</p><h2>'+e(shipment.rate.carrier)+' '+e(shipment.rate.service)+'</h2><p>FROM<br>Ferrous Supply Co.<br>Foundry Office · Pittsburgh, PA 15201</p><p><strong>SHIP TO</strong><br>'+address(order.address)+'</p><p>WEIGHT '+shipment.rate.weight+' LB · ZONE '+shipment.rate.zone+'</p>'+barcode(shipment.tracking)+'<p class="mono">'+e(shipment.tracking)+'</p></div>':'<div class="print-slip"><p class="print-demo">FERROUS SUPPLY CO. / DEMO</p><h2>Packing slip</h2><p>Order '+e(order.id)+' · '+F.date(order.at)+'</p><p><strong>Ship to</strong><br>'+address(order.address)+'</p><table><thead><tr><th>Item</th><th>SKU</th><th>Quantity</th></tr></thead><tbody>'+order.lines.map(l=>'<tr><td>'+e(l.title)+' / '+e(l.name)+'</td><td>'+e(l.sku)+'</td><td>'+l.qty+'</td></tr>').join('')+'</tbody></table><p>Cast in Pittsburgh. Packed by the Foundry office.</p></div>';
 $('#print-area').innerHTML=content;
 document.body.dataset.print=kind;
 window.print();
}
function showOrder(order){
 const section=$('#office');
 section.innerHTML='<p><a href="?view=orders">All orders</a></p><div class="office-grid"><article class="panel"><h2>'+e(order.id)+'</h2><dl class="office-detail">'+row('Placed',F.date(order.at))+row('Customer',e(order.address.email))+row('Ship to',address(order.address))+row('Paid with',e(order.payment.method))+row('Requested service',e(order.rate.carrier)+' '+e(order.rate.service))+'</dl>'+F.orderLines(order)+'</article><article class="panel"><h2>Fulfillment</h2><div class="form-actions">'+(order.label?'<button class="button outline" id="print-label">Print label</button><button class="button hot" id="advance" '+(order.label.events.length===5?'disabled':'')+'>Advance status</button>':'<button class="button hot" id="buy-label">Buy label</button>')+'<button class="button outline" id="print-slip">Print packing slip</button></div>'+F.timeline(order)+'<p id="office-error" role="alert" class="error"></p></article></div>';
 $('#print-slip').onclick=()=>print(order,'slip');
 $('#print-label')?.addEventListener('click',()=>print(order,'label'));
 $('#buy-label')?.addEventListener('click',async()=>{
  F.sheet('Buy shipping label','<p>Simulated carrier purchase for '+e(order.id)+'.</p><div id="label-quote" class="skeleton" role="status">Calculating carrier rates…</div>');
  try{
   const rates=await F.getRates({zip:order.address.zip,lines:order.lines,residential:order.address.residential});
   if(!$('#sheet').open)return;
   $('#label-quote').outerHTML='<form id="label-form">'+F.rateList(rates,true)+'<p class="error" role="alert" id="label-error"></p><button class="button hot">Confirm label purchase</button></form>';
   [...document.querySelectorAll('#label-form input')].find(i=>i.value===order.rate.id).checked=true;
   $('#label-form').onsubmit=async ev=>{
    ev.preventDefault();const form=ev.target,button=form.querySelector('button');
    const rate=rates.find(r=>r.id===new FormData(form).get('rate'));if(!rate||button.disabled)return;
    button.disabled=true;
    try{
     const label=await F.createLabel({order,rate}),orders=F.read('orders'),latest=orders.find(o=>o.id===order.id);
     if(!latest||latest.label)throw Error('This order already has a label or was reset.');
     latest.label=label;F.write('orders',orders);$('#sheet').close();showOrder(latest);$('#print-label').focus();F.say('Shipping label created.');
    }catch(err){$('#label-error').textContent=err.message;button.disabled=false;}
   };
  }catch(err){const target=$('#label-quote');if(target)target.textContent=err.message;}
 });
 $('#advance')?.addEventListener('click',()=>{
  const orders=F.read('orders'),latest=orders.find(o=>o.id===order.id);if(!latest?.label)return;
  const index=latest.label.events.length;if(index>=F.statuses.length)return;
  const destination=latest.address.city+', '+latest.address.state;
  const hub=({CA:'Reno, NV',WA:'Portland, OR',OR:'Boise, ID',TX:'Memphis, TN',FL:'Atlanta, GA',NY:'Harrisburg, PA'})[latest.address.state]||(/^(AK|HI|AZ|NV|UT|ID|MT|WY|CO|NM)$/.test(latest.address.state)?'Denver, CO':'Columbus, OH');
  latest.label.events.push({status:F.statuses[index],city:['Pittsburgh, PA','Pittsburgh, PA',hub,destination,destination][index],at:new Date().toISOString()});
  const email={1:'shipped',3:'out',4:'delivered'}[index];F.commit(email?{orders,emails:F.addEmail(latest,email)}:{orders});
  showOrder(latest);($('#advance').disabled?$('#print-label'):$('#advance')).focus();F.say(F.statuses[index]);
 });
}
function orderList(){
 const orders=F.read('orders'),selected=orders.find(o=>o.id===F.query.get('id'));
 if(selected){showOrder(selected);return;}
 $('#office').innerHTML='<h2>Orders</h2>'+(orders.length?'<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>'+orders.map(o=>'<tr><td><a href="'+orderUrl(o.id)+'">'+e(o.id)+'</a></td><td>'+e(o.address.email)+'</td><td>'+money(o.amount)+'</td><td>'+(o.label?.events.at(-1).status||'Paid')+'</td></tr>').join('')+'</tbody></table></div>':'<p>No orders yet. Place a test order from the storefront.</p>');
}
const field=(label,key,value='',attrs='')=>'<label>'+label+'<input name="'+key+'" value="'+e(value)+'" '+attrs+'></label>';
function variants(v){
 return '<fieldset class="variant-row"><legend>Variant</legend><div class="form-grid">'+field('Name','vname',v.name,'required')+field('SKU','sku',v.sku,'required')+field('Price (USD)','price',v.price,'type="number" min=".01" step=".01" required')+field('Inventory','stock',v.stock,'type="number" min="0" step="1" required')+field('Boxed item weight (lb)','weight',v.weight,'type="number" min=".01" step=".01" required')+['Length','Width','Height'].map((label,i)=>field(label+' (in)','dim'+i,v.dims[i],'type="number" min=".1" step=".1" required')).join('')+'</div><button class="button outline remove-variant" type="button">Remove variant</button></fieldset>';
}
async function downscale(file){
 if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))throw Error('Choose a PNG, JPEG, WebP, GIF, or AVIF image.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const scale=Math.min(1,900/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/webp',.78);
 }finally{URL.revokeObjectURL(url);}
}
function productForm(product){
 const p=product||{title:'',category:'Cast iron',description:'',compare:0,photos:[],variants:[]};
 const empty={name:'Standard',sku:'',price:'',stock:0,weight:'',dims:['','','']};
 photos=[...p.photos];
 $('#office').innerHTML='<p><a href="?view=products">All products</a></p><form id="edit-product" class="panel"><h2>'+(product?'Edit '+e(p.title):'New product')+'</h2><div class="form-grid">'+field('Title','title',p.title,'required')+'<label>Category<select name="category">'+F.categories.map(category=>'<option '+(p.category===category?'selected':'')+'>'+category+'</option>').join('')+'</select></label>'+field('Compare-at price (USD)','compare',p.compare||'','type="number" min="0" step=".01"')+'<label class="check"><input name="fragile" type="checkbox" '+(p.fragile?'checked':'')+'> Fragile double-boxing</label></div><label>Description<textarea name="description" rows="4" required>'+e(p.description)+'</textarea></label><h3>Photos</h3><div class="drop" id="drop"><label>Drop photos here or choose files<input type="file" id="upload" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple></label></div><p id="upload-status" role="status"></p><div id="photo-list" class="photo-list"></div><h3>Variants</h3><div id="variants">'+(p.variants.length?p.variants:[empty]).map(variants).join('')+'</div><div class="form-actions"><button class="button outline" id="add-variant" type="button">Add variant</button><button class="button hot" id="save-product">Save product</button></div><p id="product-error" role="alert" class="error"></p></form>';
 const renderPhotos=()=>{
  $('#photo-list').innerHTML=photos.map((photo,i)=>'<div class="photo-edit">'+F.photo(photo,'Product photo '+(i+1))+'<div><button type="button" class="icon" data-photo="'+i+'" data-move="-1" aria-label="Move photo '+(i+1)+' earlier" '+(!i?'disabled':'')+'>‹</button><button type="button" class="icon" data-photo="'+i+'" data-move="1" aria-label="Move photo '+(i+1)+' later" '+(i===photos.length-1?'disabled':'')+'>›</button><button type="button" class="icon" data-photo="'+i+'" data-move="0" aria-label="Remove photo '+(i+1)+'">×</button></div></div>').join('');
 };
 renderPhotos();
 $('#photo-list').onclick=ev=>{
  const b=ev.target.closest('[data-photo]');if(!b)return;
  const i=+b.dataset.photo,move=+b.dataset.move;
  const [image]=photos.splice(i,1);if(move)photos.splice(i+move,0,image);renderPhotos();
  ($('#photo-list button:not(:disabled)')||$('#upload')).focus();
 };
 async function upload(files){
  const save=$('#save-product'),status=$('#upload-status');if(save.disabled)return;
  save.disabled=true;status.textContent='Preparing photos…';
  try{for(const file of files) photos.push(await downscale(file));status.textContent='Photos ready.';}
  catch(err){status.textContent=err.message;}
  finally{save.disabled=false;renderPhotos();}
 }
 $('#upload').onchange=ev=>upload(ev.target.files);
 $('#drop').ondragover=ev=>ev.preventDefault();
 $('#drop').ondrop=ev=>{ev.preventDefault();upload(ev.dataTransfer.files);};
 $('#add-variant').onclick=()=>{$('#variants').insertAdjacentHTML('beforeend',variants(empty));$('#variants').lastElementChild.querySelector('input').focus();};
 $('#variants').onclick=ev=>{
  if(!ev.target.closest('.remove-variant'))return;
  if($('#variants').children.length===1){$('#product-error').textContent='Keep at least one variant.';return;}
  ev.target.closest('.variant-row').remove();$('#add-variant').focus();
 };
 $('#edit-product').onsubmit=ev=>{
  ev.preventDefault();const form=ev.target,data=new FormData(form),error=$('#product-error');
  const title=data.get('title').trim(),description=data.get('description').trim(),edits=F.read('products');
  if(!title||!description){error.textContent='Enter a title and description.';return;}
  const id=p.id||((title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'product')+'-'+Date.now().toString(36));
  const rows=[...form.querySelectorAll('.variant-row')].map(row=>{
   const val=key=>row.querySelector('[name="'+key+'"]').value.trim();
   return {name:val('vname'),sku:val('sku').toUpperCase(),price:+val('price'),stock:+val('stock'),weight:+val('weight'),dims:[0,1,2].map(i=>+val('dim'+i))};
  });
  const skus=rows.map(v=>v.sku),other=F.products().filter(item=>item.id!==id).flatMap(item=>item.variants.map(v=>v.sku));
  if(rows.some(v=>!v.name||!v.sku)||new Set(skus).size!==skus.length||skus.some(sku=>other.includes(sku))){error.textContent='Each variant needs a name and a unique SKU.';return;}
  edits[id]={id,title,description,category:data.get('category'),compare:+data.get('compare'),fragile:data.has('fragile'),variants:rows,photos};
  try{F.write('products',edits);F.go('?view=products');}catch{error.textContent='Browser image storage is full. Remove some photos and try again.';}
 };
}
function products(){
 if(F.query.has('new')||F.query.has('id')){productForm(F.product(F.query.get('id')));return;}
 $('#office').innerHTML='<div class="split"><h2>Products</h2><a class="button hot" href="?view=products&amp;new=1">Add product</a></div><div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Variants</th></tr></thead><tbody>'+F.products().map(p=>'<tr><td><a href="?view=products&amp;id='+encodeURIComponent(p.id)+'">'+e(p.title)+'</a></td><td>'+e(p.category)+'</td><td>'+p.variants.length+'</td></tr>').join('')+'</tbody></table></div>';
}
function inventory(){
 const products=F.products();
 $('#office').innerHTML='<h2>Inventory</h2><form id="inventory"><div class="table-wrap"><table><thead><tr><th>Product / variant</th><th>SKU</th><th>In stock</th></tr></thead><tbody>'+products.flatMap((p,i)=>p.variants.map((v,j)=>'<tr><td>'+e(p.title)+' / '+e(v.name)+'</td><td class="mono">'+e(v.sku)+'</td><td><input type="number" min="0" step="1" required aria-label="Stock for '+e(v.sku)+'" name="stock-'+i+'-'+j+'" value="'+v.stock+'"></td></tr>')).join('')+'</tbody></table></div><button class="button hot">Save inventory</button><p role="status" id="inventory-status"></p></form>';
 $('#inventory').onsubmit=ev=>{
  ev.preventDefault();const data=new FormData(ev.target),edits=F.read('products');
  for(const [i,p] of products.entries()) for(const [j,v] of p.variants.entries()){
   const qty=+data.get('stock-'+i+'-'+j);if(qty===v.stock)continue;
   const latest=edits[p.id]||F.product(p.id),saved=latest.variants.find(item=>item.sku===v.sku);
   if(saved){saved.stock=qty;edits[p.id]=latest;}
  }
  try{F.write('products',edits);$('#inventory-status').textContent='Inventory saved.';}catch{$('#inventory-status').textContent='Inventory could not be saved.';}
 };
}
function dashboard(){
 const day=date=>new Date(date).toLocaleDateString('en-US',{timeZone:'America/New_York'});
 const today=F.read('orders').filter(o=>day(o.at)===day(Date.now())), low=F.products().flatMap(p=>p.variants.filter(v=>v.stock<=3).map(v=>({v,p})));
 $('#office').innerHTML='<h2>Today in the foundry</h2><dl class="metrics">'+row('Orders today',today.length)+row('Test revenue',money(today.reduce((n,o)=>n+o.amount,0)))+row('Low-stock variants',low.length)+'</dl><section class="panel"><h3>Low stock</h3><ul class="summary-lines">'+low.map(({v,p})=>'<li><a href="?view=products&amp;id='+encodeURIComponent(p.id)+'">'+e(p.title)+' / '+e(v.name)+'</a><b class="mono">'+v.stock+' left</b></li>').join('')+'</ul></section><button class="button outline" id="reset">Reset demo data</button>';
 $('#reset').onclick=()=>{
  F.sheet('Reset demo data?','<p>This clears orders, email, product edits, inventory changes and your cart in this browser.</p><button class="button hot" id="confirm-reset">Clear demo data</button>');
  $('#confirm-reset').onclick=()=>{F.reset();F.go('index.html');};
 };
}
F.pages.admin=()=>{
 main.innerHTML='<div class="wrap">'+F.title('Ferrous Supply Co. / Admin','Foundry office.')+tabs()+'<div id="office"></div></div>';
 document.body.insertAdjacentHTML('beforeend','<div id="print-area"></div>');
 ({orders:orderList,products,inventory,dashboard}[view()]||dashboard)();
};
})();

