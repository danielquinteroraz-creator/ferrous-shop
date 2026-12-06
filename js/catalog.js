'use strict';
window.F = {
  page: document.body.dataset.page, root: document.body.dataset.page === 'admin' ? '../' : '',
  main: document.querySelector('main'), query: new URLSearchParams(location.search), pages: {},
  money: n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n),
  escape: s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),
  date: d => new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),
  round: n => Math.round(n * 100) / 100
};
(() => {
  // Chromium scopes storage for file URLs differently across platforms. Carry demo state
  // between local pages when opened directly. HTTP always uses first-party localStorage.
  let fileState = {};
  if(location.protocol === 'file:') {
    try { fileState = JSON.parse(decodeURIComponent(location.hash.slice(1))) || {}; } catch {}
    F.syncFile = () => history.replaceState(null,'','#'+encodeURIComponent(JSON.stringify(fileState)));
    F.go = href => location.assign(href + (location.protocol==='file:' ? '#'+encodeURIComponent(JSON.stringify(fileState)) : ''));
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (link && link.protocol === 'file:' && !link.getAttribute('href').startsWith('#') && !e.ctrlKey && !e.metaKey && !link.target) {
        e.preventDefault(); F.go(link.href.split('#')[0]);
      }
    });
  } else F.go = href => location.assign(href);

  const defaults = {cart:[], products:{}, orders:[], emails:[], notices:[], wishlist:[], recent:[], helpful:[], email:'', ribbon:false};
  F.read = key => {
    if (Object.hasOwn(fileState,key)) return fileState[key];
    try {
      const state=JSON.parse(localStorage.getItem('ferrous.state')) || {};
      return state[key] ?? JSON.parse(localStorage.getItem('ferrous.'+key)) ?? structuredClone(defaults[key]);
    } catch { return structuredClone(defaults[key]); }
  };
  F.commit = changes => {
    if(location.protocol==='file:') Object.assign(fileState,changes);
    try {
      const state=JSON.parse(localStorage.getItem('ferrous.state')) || {};
      localStorage.setItem('ferrous.state',JSON.stringify({...state,...changes}));
    } catch (error) { if(location.protocol!=='file:') throw error; }
    if(F.syncFile && Object.keys(changes).some(key=>key!=='products')) F.syncFile();
  };
  F.write = (key,value) => F.commit({[key]:value});
  F.reset = () => {
    localStorage.removeItem('ferrous.state');
    for (const key of Object.keys(defaults)) { delete fileState[key]; localStorage.removeItem('ferrous.'+key); }
    if(F.syncFile) F.syncFile();
  };
  const records = [
    ['no8','No. 8 Skillet','Cast iron',76,4.4,[15,11,3],9,'A compact skillet for two eggs and the toast you said you didn’t want.'],
    ['no10','No. 10 Skillet','Cast iron',98,6.1,[18,13,4],12,'Deep enough for cornbread. Flat enough to earn its place on the stove. Batch 0412 poured on April 12.'],
    ['no12','No. 12 Skillet','Cast iron',124,8.2,[20,15,4],3,'A broad floor for four chops. The helper handle is there for a reason.'],
    ['dutch','5.5 qt Dutch Oven','Cast iron',165,13.6,[15,14,9],6,'A tight, heavy lid holds steam where your bread needs it.'],
    ['wok','Carbon Steel Wok','Carbon steel',118,4.2,[21,16,8],5,'A flat foot for home burners and high walls for a proper toss.'],
    ['steel','Carbon Steel Fry Pan','Carbon steel',89,3.4,[19,12,4],8,'Spun thin at the wall. Heats in time for a weekday lunch.'],
    ['plancha','Double Burner Plancha','Cast iron',138,10.9,[22,12,3],4,'One uninterrupted surface for eight tortillas or a small army of pancakes.'],
    ['braiser','Bone Enamel Braiser','Cast iron',156,10.8,[16,15,8],2,'Sear the thighs, deglaze the fond, and bring the whole thing to the table. Double boxed.'],
    ['knife','Carbon Steel Chef’s Knife','Tools',112,0.6,[14,4,2],7,'An eight-inch blade that takes a keen edge and an honest patina. Wipe it dry.'],
    ['scraper','Pan Scraper Set','Care',12,0.2,[5,4,1],15,'Two corners, four radii. For the stubborn bits at the skillet wall.'],
    ['chainmail','Chainmail Scrubber','Care',19,0.4,[6,6,2],14,'Linked stainless rings lift the crust and leave the seasoning where it belongs.'],
    ['wax','Seasoning Wax Tin','Care',14,0.3,[4,4,2],20,'A thin coat goes a long way. Buff until the pan looks dry.'],
    ['sleeve','Leather Handle Sleeve','Tools',23,0.2,[6,3,2],0,'A stitched leather grip for moving a hot pan off the stove. Remove before heating.'],
    ['trivet','Foundry Trivet','Tools',28,1.8,[9,9,2],9,'A low iron stand that gives a hot pot and your table some breathing room.']
  ];
  F.categories = ['Cast iron','Carbon steel','Tools','Care'];
  F.seed = records.map(([id,title,category,price,weight,dims,stock,description],i) => ({
    id,title,category,description,fragile:id==='braiser',photos:[id],compare:({no10:112,steel:104,scraper:16,wax:18}[id]||0),
    reviews:{rating:[4.7,4.8,4.9,4.8,4.7,4.6,4.8,4.9,4.5,4.7,4.6,4.4,3.9,4.6][i],count:[95,128,71,157,112,87,104,63,85,57,92,47,22,69][i]},
    variants:[{name:['no10','wok','steel'].includes(id)?'Seasoned':'Standard',sku:'FS-'+id.toUpperCase(),price,weight,dims,stock},
      ...(['no10','wok','steel'].includes(id)?[{name:'Raw',sku:'FS-'+id.toUpperCase()+'-R',price:price-8,weight,dims,stock:4}]:[])]
  }));
  F.products = () => Object.values({...Object.fromEntries(F.seed.map(p=>[p.id,p])),...F.read('products')});
  F.product = id => F.products().find(p=>p.id===id);
  F.lines = (cart=F.read('cart')) => cart.flatMap(({id,sku,qty}) => {
    const product=F.product(id), variant=product?.variants.find(v=>v.sku===sku);
    return variant ? [{id,sku,qty,title:product.title,photo:product.photos[0],fragile:product.fragile,...variant}] : [];
  });
  F.subtotal = lines => F.round(lines.reduce((sum,l)=>sum+l.qty*l.price,0));
})();

