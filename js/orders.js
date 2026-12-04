'use strict';
(() => {
const {$,main,escape:e,money}=F;
F.orderLines=order=>'<ul class="summary-lines">'+order.lines.map(l=>'<li><span>'+e(l.title)+'<small>'+e(l.name)+' · '+e(l.sku)+' × '+l.qty+'</small></span><b class="mono">'+money(l.price*l.qty)+'</b></li>').join('')+'</ul><dl class="totals"><div><dt>Subtotal</dt><dd>'+money(order.subtotal)+'</dd></div><div><dt>Shipping</dt><dd>'+money(order.rate.cost)+'</dd></div><div><dt>Estimated tax</dt><dd>'+money(order.tax)+'</dd></div><div class="total"><dt>Total</dt><dd>'+money(order.amount)+'</dd></div></dl>';
F.timeline=order=>{
 if(!order.label)return '<p>Awaiting a shipping label.</p>';
 const {label,address}=order,[lat,lon]=F.centers[address.state];
 const project=(lat,lon)=>[48+(lon+125)*5.22,35+(50-lat)*5.2];
 const [x,y]=project(40.45,-79.96),[xx,yy]=['AK','HI'].includes(address.state)?(address.state==='AK'?[52,161]:[121,163]):project(lat,lon);
 return '<p class="mono tracking-number">'+e(label.tracking)+'</p><svg class="route" viewBox="0 0 390 190" role="img" aria-label="Approximate route from Pittsburgh to '+e(address.city)+', '+e(address.state)+'"><path fill="#d7d6c4" stroke="#858777" d="M43 27l41 10 25 1 48 4 67 5 14 6 11-3 19 11 19-4 25-13 11-18 18-5 10 19-15 9-11 12-1 13-13 11-4 12-17 12-16 25 6 21-10 5-15-25-25-2-21 12-21 1-19 20-13-7-17-23-26-8-18-20-19-4-19-16-10-29zM35 149l35 6-7 16-24-5-14 4 4-11zM108 159l10-4 8 8 13 3-6 6z"/><path d="M'+x+' '+y+' Q '+((x+xx)/2)+' '+(Math.min(y,yy)-37)+' '+xx+' '+yy+'" fill="none" stroke="#2f6b5a" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#b43d13"/><circle cx="'+xx+'" cy="'+yy+'" r="5" fill="#2f6b5a"/></svg><ol class="timeline">'+F.statuses.map((status,i)=>{
  const event=label.events[i];return '<li class="'+(event?'complete':'')+'" '+(i===label.events.length-1?'aria-current="step"':'')+'><strong>'+status+'</strong>'+(event?'<small>'+e(event.city)+' · '+F.date(event.at)+'</small>':'')+'</li>';
 }).join('')+'</ol>';
};
F.pages.order=()=>{
 const order=F.read('orders').find(o=>o.id===F.query.get('o'));if(!order){F.pages['404']();return;}
 main.innerHTML='<div class="wrap narrow">'+F.title('Order '+e(order.id),'You’re on the books.','Payment approved in test mode. Your order is headed to the Foundry office.')+'<section class="panel"><h2>Order summary</h2>'+F.orderLines(order)+'<p>'+e(order.rate.carrier)+' '+e(order.rate.service)+' · estimated '+F.date(order.rate.delivery)+'</p>'+F.link('View the email we sent you','inbox.html?o='+encodeURIComponent(order.id),'hot magnetic')+'</section></div>';
};
F.pages.account=()=>{
 const email=F.read('email'),orders=F.read('orders').filter(o=>o.address.email===email);
 main.innerHTML='<div class="wrap narrow">'+F.title('Customer account','Your orders.','Demo sign-in uses an email address and keeps your session in this browser.')+'<form class="panel inline-form" id="sign-in"><label>Email address<input type="email" name="email" autocomplete="email" value="'+e(email)+'" required></label><button class="button hot">'+(email?'Switch account':'Sign in to demo')+'</button>'+(email?'<button type="button" id="sign-out" class="button outline">Sign out</button>':'')+'</form>'+(email?(orders.length?orders.map(o=>'<article class="panel stack"><div class="split"><h2>'+e(o.id)+'</h2><span class="mono">'+F.date(o.at)+'</span></div>'+F.orderLines(o)+F.timeline(o)+(o.label?F.link('Open public tracking','track.html?n='+encodeURIComponent(o.label.tracking),'outline'):'')+'</article>').join(''):'<p>No orders for this email yet.</p>'):'')+'</div>';
 $('#sign-in').onsubmit=ev=>{ev.preventDefault();F.write('email',ev.target.elements.email.value.trim().toLowerCase());F.pages.account();};
 $('#sign-out')?.addEventListener('click',()=>{F.write('email','');F.pages.account();});
};
F.pages.track=async()=>{
 const number=(F.query.get('n')||'').trim().toUpperCase();
 main.innerHTML='<div class="wrap narrow">'+F.title('Parcel desk','Track a package.')+'<form class="panel inline-form" id="tracking-form"><label>Tracking number<input name="n" value="'+e(number)+'" required></label><button class="button hot">Track package</button></form><div id="tracking-result" aria-live="polite"></div></div>';
 $('#tracking-form').onsubmit=ev=>{ev.preventDefault();F.go('track.html?n='+encodeURIComponent(ev.target.elements.n.value.trim()));};
 if(number){
  const label=await F.getTracking({tracking:number}),order=F.read('orders').find(o=>o.label?.tracking===number);
  $('#tracking-result').innerHTML=label&&order?'<article class="panel stack"><h2>'+e(label.rate.carrier)+' '+e(label.rate.service)+'</h2>'+F.timeline(order)+'</article>':'<p>No package matches that tracking number in this browser.</p>';
 }
};
F.pages.inbox=()=>{
 const reference=F.query.get('o'),email=F.read('email');
 const orders=F.read('orders'),messages=F.read('emails').filter(m=>reference?m.order===reference:!email||m.email===email);
 main.innerHTML='<div class="wrap">'+F.title('Demo mailbox','Foundry dispatch.','Order emails delivered inside this browser.')+'<div class="mail-grid"><section class="panel mail-list" aria-label="Messages">'+(messages.length?messages.map((m,i)=>'<button class="mail-item" data-message="'+i+'"><strong>'+e(m.subject)+'</strong><small>'+e(m.order)+' · '+F.date(m.at)+'</small></button>').join(''):'<p>Your mailbox is empty.</p>')+'</section><div id="message"></div></div></div>';
 const select=i=>{
  const m=messages[i],o=orders.find(item=>item.id===m.order);
  for(const button of main.querySelectorAll('[data-message]')) button.setAttribute('aria-pressed',String(+button.dataset.message===i));
  if(!o)return;
  $('#message').innerHTML='<p class="mono fine">To '+e(m.email)+'</p><iframe class="message-frame" title="'+e(m.subject)+'" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe>';
  $('.message-frame').srcdoc=F.emailHTML(m,o);
 };
 main.querySelectorAll('[data-message]').forEach(button=>button.onclick=()=>select(+button.dataset.message));
 if(messages.length)select(0);
};
})();
