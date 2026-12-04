'use strict';
// Compiled HTML templates are delivered as a classic script for file:// support.
(() => {
const e=F.escape;
const template=(heading,content)=> '<!doctype html><html lang="en-US"><head><meta charset="utf-8"><title>'+e(heading)+'</title></head><body style="margin:0;background:#efe9df;font:16px Arial,sans-serif;color:#141210"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efe9df"><tr><td style="padding:18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:590px;margin:auto;background:#fffaf2"><tr><td style="padding:24px;background:#141210;color:#efe9df;font:bold 24px Arial">FERROUS</td></tr><tr><td style="padding:24px"><h1 style="font-size:26px">'+e(heading)+'</h1>'+content+'</td></tr><tr><td style="padding:24px;border-top:1px solid #d4cbbf;font:13px monospace">FERROUS SUPPLY CO. · PITTSBURGH, PA<br>Demo mailbox · No real charges or shipments.</td></tr></table></td></tr></table></body></html>';
const subjects={confirmation:'Order confirmation',shipped:'Your order has shipped',out:'Out for delivery',delivered:'Delivered'};
F.addEmail=(order,type)=>{
 const emails=F.read('emails');
 if(emails.some(m=>m.order===order.id&&m.type===type))return emails;
 emails.unshift({order:order.id,email:order.address.email,type,subject:subjects[type],at:new Date().toISOString()});
 return emails;
};
const carrierLinks={USPS:'https://tools.usps.com/go/TrackConfirmAction?tLabels=',UPS:'https://www.ups.com/track?tracknum=',FedEx:'https://www.fedex.com/fedextrack/?trknbr=',DHL:'https://www.dhl.com/us-en/home/tracking.html?tracking-id='};
F.emailHTML=(message,order)=>{
 const label=order.label;
 const cutoff={shipped:1,out:3,delivered:4}[message.type];
 const events=label?.events.slice(0,cutoff+1)||[];
 const carrier=label?.rate.carrier;
 const table='<table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse">'+order.lines.map(l=>'<tr><td style="border-bottom:1px solid #d4cbbf">'+e(l.title)+' × '+l.qty+'</td><td align="right">'+F.money(l.price*l.qty)+'</td></tr>').join('')+'<tr><td><b>Order total</b></td><td align="right"><b>'+F.money(order.amount)+'</b></td></tr></table>';
 const content=message.type==='confirmation'?'<p>We’ve got your order '+e(order.id)+', '+e(order.address.name)+'. Here’s what’s going in the box.</p>'+table:'<p>Order '+e(order.id)+' · '+carrier+' '+e(label.rate.service)+'</p><p>Tracking <strong style="font-family:monospace">'+e(label.tracking)+'</strong></p><p><a style="color:#87300e" href="'+e(new URL('track.html?n='+encodeURIComponent(label.tracking)+(location.protocol==='file:'?location.hash:''),location.href).href)+'" target="_blank">Open demo tracking</a> · <a style="color:#87300e" href="'+carrierLinks[carrier]+encodeURIComponent(label.tracking)+'" target="_blank">'+carrier+' tracking website</a></p><table width="100%" cellpadding="6" cellspacing="0" style="border-top:1px solid #d4cbbf">'+events.map(item=>'<tr><td>'+e(item.status)+'</td><td>'+e(item.city)+'</td></tr>').join('')+'</table>';
 return template(message.subject,content);
};
})();


