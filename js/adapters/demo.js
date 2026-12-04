'use strict';
(() => {
  const wait=()=>new Promise(resolve=>setTimeout(resolve,500));
  const digits=count=>Array.from(crypto.getRandomValues(new Uint8Array(count)),n=>n%10).join('');
  F.brand = number => /^4/.test(number)?'Visa':/^5[1-5]/.test(number)?'Mastercard':/^3[47]/.test(number)?'American Express':'Card';
  F.createPayment = async ({method,card,expiry,cvc,approved,amount}) => {
    if(!Number.isFinite(amount) || amount<=0) throw Error('The order total changed. Please review your cart.');
    if(method==='paypal'){
      if(!approved) throw Error('Approve the simulated PayPal payment first.');
    } else {
      const number=card.replace(/\s/g,'');
      const valid=/^\d{13,19}$/.test(number)&&[...number].reverse().reduce((total,n,i)=>{
        const d=Number(n)*(i%2?2:1);return total+(d>9?d-9:d);
      },0)%10===0;
      if(!valid) throw Error('The card number is invalid. Enter a Stripe test number.');
      if(!['4242424242424242','4000000000000002','5555555555554444','378282246310005'].includes(number)) throw Error('This demo accepts only the listed Stripe test card numbers.');
      const match=expiry.match(/^(\d\d)\s*\/\s*(\d\d)$/);
      const today=new Date();
      if(!match || +match[1]<1 || +match[1]>12 || new Date(2000+ +match[2],+match[1])<=today) throw Error('Enter a future expiry in MM/YY format.');
      if(!(F.brand(number)==='American Express'?/^\d{4}$/:/^\d{3}$/).test(cvc)) throw Error('Enter a valid security code for this card.');
      await wait();
      if(number==='4000000000000002') throw Error('Your test card was declined. Try 4242 4242 4242 4242.');
      return {id:'demo_pi_'+digits(12),method:F.brand(number),last4:number.slice(-4)};
    }
    await wait();
    return {id:'demo_pp_'+digits(12),method:'PayPal'};
  };
  F.statuses=['Label created','Picked up','In transit','Out for delivery','Delivered'];
  F.createLabel = async ({order,rate}) => {
    if(order.label) throw Error('This order already has a shipping label.');
    await wait();
    const tracking={USPS:()=> '9400'+digits(18), UPS:()=> '1Z'+digits(16), FedEx:()=>digits(12), DHL:()=>digits(10)}[rate.carrier]();
    return {tracking,rate,events:[{status:F.statuses[0],city:'Pittsburgh, PA',at:new Date().toISOString()}]};
  };
  F.getTracking = async ({tracking}) => F.read('orders').find(order=>order.label?.tracking===tracking)?.label || null;
})();
