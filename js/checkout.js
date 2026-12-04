'use strict';
(() => {
const {$,main,escape:e,money}=F;
const labels=['Contact','Shipping address','Shipping method','Payment','Review'];
F.pages.checkout=()=>{
 let step=0,rates=[],rate=null,method='card',approved=false,pending=false,card={card:'',expiry:'',cvc:''};
 const details={email:F.read('email'),name:'',street:'',unit:'',city:'',state:'',zip:'',residential:true};
 const lines=F.lines(),subtotal=F.subtotal(lines);
 if(!lines.length){main.innerHTML='<div class="wrap">'+F.title('Checkout','Your cart is empty.')+F.link('Shop cookware','shop.html','hot')+'</div>';return;}
 const lineList=()=>'<ul class="summary-lines">'+lines.map(l=>'<li><span>'+e(l.title)+'<small>'+e(l.name)+' × '+l.qty+'</small></span><b class="mono">'+money(l.qty*l.price)+'</b></li>').join('')+'</ul>';
 const totals=()=>{
  const tax=F.tax(details.state,subtotal);
  return '<dl class="totals"><div><dt>Subtotal</dt><dd>'+money(subtotal)+'</dd></div><div><dt>Shipping</dt><dd>'+(rate?money(rate.cost):'Pending')+'</dd></div><div><dt>Estimated tax</dt><dd>'+(details.state?money(tax):'Pending')+'</dd></div><div class="total"><dt>Total</dt><dd>'+money(subtotal+(rate?.cost||0)+tax)+'</dd></div></dl>';
 };
 const field=(label,name,attrs='',value=details[name])=>'<label>'+label+'<input name="'+name+'" '+attrs+' value="'+e(value)+'"></label>';
 const address=()=>'<div class="form-grid">'+field('Full name','name','required autocomplete="shipping name"')+field('Street address','street','required autocomplete="shipping address-line1"')+field('Apartment or suite (optional)','unit','autocomplete="shipping address-line2"')+field('City','city','required autocomplete="shipping address-level2"')+'<label>State<select name="state" required autocomplete="shipping address-level1"><option value="">Select state</option>'+F.states.map(s=>'<option '+(s===details.state?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+field('ZIP code','zip','required inputmode="numeric" pattern="[0-9]{5}" autocomplete="shipping postal-code"')+'</div><label class="check"><input name="residential" type="checkbox" '+(details.residential?'checked':'')+'> Residential delivery</label><p class="fine">United States only. Use a fictional name and address.</p>';
 const payment=()=>'<fieldset><legend>Payment method</legend><label class="check"><input type="radio" name="pay" value="card" '+(method==='card'?'checked':'')+'> Card</label><label class="check"><input type="radio" name="pay" value="paypal" '+(method==='paypal'?'checked':'')+'> PayPal</label></fieldset><div id="payment-fields">'+(method==='card'?'<div class="card-element">'+field('Test card number','card','required inputmode="numeric" maxlength="23" autocomplete="off"',card.card)+'<p class="eyebrow" id="brand">'+F.brand(card.card.replace(/\s/g,''))+'</p><div class="form-grid">'+field('Expiration (MM/YY)','expiry','required inputmode="numeric" maxlength="7" placeholder="MM/YY" autocomplete="off"',card.expiry)+field('CVC','cvc','required inputmode="numeric" maxlength="4" autocomplete="off"',card.cvc)+'</div></div><p class="fine">Use 4242 4242 4242 4242 to pay or 4000 0000 0000 0002 to test a decline. Use a future date and any three-digit CVC.</p>':'<button type="button" class="button outline paypal" id="paypal">'+(approved?'PayPal approved':'Approve with PayPal')+'</button>')+'</div>';
 const review=()=>'<dl class="review"><dt>Contact</dt><dd>'+e(details.email)+'</dd><dt>Ship to</dt><dd>'+e(details.name)+'<br>'+e(details.street)+' '+e(details.unit)+'<br>'+e(details.city)+', '+e(details.state)+' '+e(details.zip)+'</dd><dt>Shipping method</dt><dd>'+rate.carrier+' '+rate.service+' · '+F.date(rate.delivery)+'</dd><dt>Payment</dt><dd>'+(method==='paypal'?'PayPal test approval':F.brand(card.card.replace(/\s/g,''))+' ending in '+e(card.card.slice(-4)))+'</dd></dl>';
 function render(focus=false){
  const body=[()=>field('Email address','email','type="email" required autocomplete="email"')+'<p class="fine">Order updates appear in the demo mailbox for this address.</p>',address,()=>rates.length?F.rateList(rates,true):'<div class="skeleton" role="status">Calculating carrier rates…</div>',payment,review][step]();
  main.innerHTML='<div class="wrap">'+F.title('Ferrous Supply Co. / Test mode','Checkout.')+'<ol class="steps">'+labels.map((label,i)=>'<li '+(step===i?'aria-current="step"':'')+'><span>'+(i+1)+'</span> '+label+'</li>').join('')+'</ol><div class="checkout-grid"><form id="checkout-form" class="panel"><h2 id="step-heading" tabindex="-1">'+labels[step]+'</h2>'+body+'<p id="checkout-error" class="error" role="alert"></p><div class="form-actions">'+(step?'<button class="button outline" type="button" id="back">Back</button>':'')+'<button class="button hot magnetic" id="continue" '+(step===2&&!rates.length?'disabled':'')+'><span>'+(step===4?'Place order':'Continue')+'</span></button></div></form><aside class="panel order-summary"><h2>Order summary</h2>'+lineList()+totals()+'</aside></div></div>';
  const form=$('#checkout-form');
  if(focus)$('#step-heading').focus();
  if(step===2&&rate){const option=[...form.querySelectorAll('[name=rate]')].find(input=>input.value===rate.id);if(option)option.checked=true;}
  if(step===2)form.onchange=event=>{
   if(event.target.name==='rate'){rate=rates.find(r=>r.id===event.target.value);$('.totals').outerHTML=totals();}
  };
  const saveCard=()=>{if(method==='card')for(const key of ['card','expiry','cvc'])card[key]=form.elements[key].value;};
  if(step===3){
   for(const option of form.querySelectorAll('[name=pay]'))option.onchange=()=>{saveCard();method=option.value;render();document.querySelector('[name=pay]:checked').focus();};
   form.elements.card?.addEventListener('input',event=>{$('#brand').textContent=F.brand(event.target.value.replace(/\s/g,''));});
   $('#paypal')?.addEventListener('click',()=>{
    F.sheet('PayPal test approval','<p>Approve '+money(subtotal+rate.cost+F.tax(details.state,subtotal))+' for Ferrous Supply Co. in this browser.</p><button class="button hot" id="approve">Approve test payment</button>');
    $('#approve').onclick=()=>{approved=true;$('#sheet').close();$('#paypal').textContent='PayPal approved';$('#checkout-error').textContent='';};
   });
  }
  $('#back')?.addEventListener('click',()=>{if(pending)return;if(step===3)saveCard();step--;render(true);});
  form.onsubmit=async event=>{
   event.preventDefault();if(pending)return;
   const error=$('#checkout-error');error.textContent='';
   if(step===0){details.email=form.elements.email.value.trim().toLowerCase();step++;render(true);return;}
   if(step===1){
    const data=new FormData(form);for(const key of ['name','street','unit','city','state','zip'])details[key]=String(data.get(key)).trim();
    details.residential=data.has('residential');
    if(!details.name||!details.street||!details.city){error.textContent='Enter a name, street address and city.';return;}
    if(F.zipState(details.zip)!==details.state){error.textContent='That ZIP code does not match the selected state.';form.elements.zip.focus();return;}
    rates=[];rate=null;approved=false;step++;pending=true;render(true);
    try{rates=await F.getRates({zip:details.zip,lines,residential:details.residential});render(true);}
    catch(err){step--;render(true);$('#checkout-error').textContent=err.message;}finally{pending=false;}
    return;
   }
   if(step===2){rate=rates.find(r=>r.id===new FormData(form).get('rate'));if(!rate){error.textContent='Choose a shipping method.';return;}step++;render(true);return;}
   if(step===3){saveCard();if(method==='paypal'&&!approved){error.textContent='Approve the test payment first.';return;}step++;render(true);return;}
   pending=true;$('#continue').disabled=true;$('#back').disabled=true;$('#continue').textContent='Processing test payment…';F.say('Processing test payment.');
   try{
    const tax=F.tax(details.state,subtotal),amount=F.round(subtotal+rate.cost+tax);
    const payment=await F.createPayment({method,...card,approved,amount});
    const orders=F.read('orders'),edits=F.read('products');
    for(const line of lines){
     const product=edits[line.id]||F.product(line.id),v=product?.variants.find(v=>v.sku===line.sku);
     if(!v||v.stock<line.qty||v.price!==line.price)throw Error('Stock or price changed. Return to your cart and try again.');
     v.stock-=line.qty;edits[line.id]=product;
    }
    const reference=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0');
    const order={id:'FS-'+reference,at:new Date().toISOString(),address:{...details},subtotal,tax,amount,payment,rate,lines};
    F.commit({products:edits,orders:[order,...orders],emails:F.addEmail(order,'confirmation'),email:details.email,cart:[]});
    card={card:'',expiry:'',cvc:''};
    $('#continue').textContent='Order placed';F.say('Order placed.');
    setTimeout(()=>F.go('order.html?o='+encodeURIComponent(order.id)),280);
   }catch(err){step=3;render(true);$('#checkout-error').textContent=err.message;pending=false;}
  };
 }
 render();
};
})();

