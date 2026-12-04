'use strict';
(() => {
  const states = 'ME:039-049 NH:030-038 VT:050-059 MA:010-027 RI:028-029 CT:060-069 NY:100-149,005,063 NJ:070-089 PA:150-196 DE:197-199 MD:206-219 DC:200,202-205 VA:201,220-246 WV:247-268 NC:270-289 SC:290-299 GA:300-319,398-399 FL:320-349 AL:350-369 TN:370-385 MS:386-397 KY:400-427 OH:430-459 IN:460-479 MI:480-499 IA:500-528 WI:530-549 MN:550-567 SD:570-577 ND:580-588 MT:590-599 IL:600-629 MO:630-658 KS:660-679 NE:680-693 LA:700-715 AR:716-729 OK:730-749 TX:750-799,885 CO:800-816 WY:820-831 ID:832-838 UT:840-847 AZ:850-865 NM:870-884 NV:889-898 CA:900-961 HI:967-968 OR:970-979 WA:980-994 AK:995-999'.split(' ');
  F.states = states.map(entry=>entry.slice(0,2)).sort();
  F.zipState = zip => {
    if (!/^\d{5}$/.test(zip)) return '';
    if (/^055/.test(zip)) return 'MA';
    if (zip==='06390') return 'NY';
    if (/^063/.test(zip)) return 'CT';
    const prefix=Number(zip.slice(0,3));
    return states.find(entry=>entry.slice(3).split(',').some(range=>{
      const [min,max=min]=range.split('-').map(Number); return prefix>=min && prefix<=max;
    }))?.slice(0,2) || '';
  };
  const centers = {PA:[40.45,-79.96],NY:[42.9,-75],OH:[40.4,-82.9],CA:[36.8,-119.4],WA:[47.4,-121.5],OR:[44,-121],TX:[31,-98],FL:[28,-82],IL:[40,-89],CO:[39,-105],AZ:[34,-112],NV:[39,-117],UT:[39,-111],NM:[34,-106],ID:[44,-115],MT:[47,-110],WY:[43,-107],MA:[42,-72],ME:[45,-69],VT:[44,-73],NH:[44,-71],RI:[41.7,-71.5],CT:[41.6,-72.7],NJ:[40,-74],VA:[37,-79],WV:[39,-81],MD:[39,-77],DE:[39,-75],DC:[38.9,-77],NC:[35,-80],SC:[34,-81],GA:[33,-84],AL:[32,-87],TN:[36,-86],KY:[37,-85],IN:[40,-86],MI:[44,-85],WI:[44,-89],MN:[46,-94],IA:[42,-93],MO:[38,-92],AR:[35,-92],MS:[33,-90],LA:[31,-92],OK:[36,-97],KS:[38,-98],NE:[41,-100],SD:[44,-100],ND:[47,-100],AK:[62,-150],HI:[21,-157]};
  F.centers=centers;
  const services = [
    ['usps-ground','USPS','Ground Advantage',7.20,0.49,0.69,2,true],
    ['usps-priority','USPS','Priority Mail',9.65,0.73,0.94,2],
    ['usps-express','USPS','Priority Mail Express',29.45,1.04,2.15,1],
    ['ups-ground','UPS','Ground',8.5,0.52,0.78,2,true],
    ['ups-air','UPS','2nd Day Air',17.89,1.09,1.81,2],
    ['fedex-home','FedEx','Home Delivery',9.29,0.51,0.84,2,true],
    ['fedex-saver','FedEx','Express Saver',15.60,0.94,1.38,3],
    ['dhl-express','DHL','Express',27.50,1.24,1.84,2]
  ];
  const rad = d=>d*Math.PI/180;
  const addDays = business => {
    const date = new Date();
    while(business>0){date.setDate(date.getDate()+1);if(date.getDay()!==0&&date.getDay()!==6) business--;}
    return date.toISOString();
  };
  F.getRates = async ({zip,lines,residential=true}) => {
    const state=F.zipState(zip);
    if(!state || !lines.length) throw Error('Enter a valid US ZIP code to calculate shipping.');
    const [lat,lon] = centers[state], [startLat,startLon]=centers.PA;
    const miles=zip==='15201'?0:Math.max(state=== 'PA'?Math.abs(Number(zip)-15201)/10:0,3959*2*Math.asin(Math.sqrt(Math.sin(rad(lat-startLat)/2)**2+Math.cos(rad(lat))*Math.cos(rad(startLat))*Math.sin(rad(lon-startLon)/2)**2)));
    const zone=[50,150,300,600,1000,1400,1800].filter(limit=>miles>limit).length+1;
    const packages=lines.map(l=>{
      const padding=l.fragile?2:0;
      const volume=l.dims.reduce((total,n)=>total*(n+padding),1);
      return {count:l.qty,weight:l.weight+(l.fragile?1.5:.35),dim:volume/139};
    });
    const weight=F.round(packages.reduce((n,p)=>n+p.weight*p.count,0));
    const dimWeight=F.round(packages.reduce((n,p)=>n+p.dim*p.count,0));
    const billed=Math.max(weight,dimWeight);
    const fragile=lines.reduce((total,l)=>total+(l.fragile?6.5*l.qty:0),0);
    const free=F.subtotal(lines)>=150 && !['AK','HI'].includes(state);
    await new Promise(resolve=>setTimeout(resolve,300+Math.random()*600));
    return services.map(([id,carrier,service,base,perLb,perZone,days,ground])=>{
      const transit=days+(ground?Math.floor(zone/2):zone===8?1:0);
      const cost=F.round((free&&ground?0:base+perLb*billed+perZone*(zone-1)+(residential&&carrier!=='USPS'?2.5:0))+fragile);
      return {id,carrier,service,cost,transit,delivery:addDays(transit),zone,weight,dimWeight,fragile};
    });
  };
  const tax = {AL:.04,AK:0,AZ:.056,AR:.065,CA:.0725,CO:.029,CT:.0635,DE:0,DC:.06,FL:.06,GA:.04,HI:.04,ID:.06,IL:.0625,IN:.07,IA:.06,KS:.065,KY:.06,LA:.05,ME:.055,MD:.06,MA:.0625,MI:.06,MN:.06875,MS:.07,MO:.04225,MT:0,NE:.055,NV:.0685,NH:0,NJ:.06625,NM:.04875,NY:.04,NC:.0475,ND:.05,OH:.0575,OK:.045,OR:0,PA:.06,RI:.07,SC:.06,SD:.042,TN:.07,TX:.0625,UT:.061,VT:.06,VA:.053,WA:.065,WV:.06,WI:.05,WY:.04};
  F.tax = (state,subtotal) => F.round(subtotal*(tax[state]||0));
})();
