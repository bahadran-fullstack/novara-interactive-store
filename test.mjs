import { chromium } from 'playwright';
const BASE='http://127.0.0.1:4321/novara-interactive-store';
const browser = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport:{width:1440,height:900} });
const page = await ctx.newPage();
const errs=[]; page.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
const ok=(n,c)=>console.log(`${c?'PASS':'FAIL'} — ${n}`);
const clickSel = async (sel) => { await page.evaluate((s)=>{ const el=document.querySelector(s); el && el.click(); }, sel); };

// home: add to bag from a card
await page.goto(BASE+'/', {waitUntil:'domcontentloaded'});
await page.evaluate(()=>sessionStorage.setItem('novara:seen','1'));
await page.reload({waitUntil:'domcontentloaded'});
await page.waitForTimeout(1200);
await page.evaluate(()=>{const b=document.querySelector('.pcard [data-add-to-cart]'); b.scrollIntoView(); b.click();});
await page.waitForTimeout(700);
if (await page.isVisible('.drawer.is-open')) { await clickSel('[data-drawer-close]'); await page.waitForTimeout(600); }
let count = await page.evaluate(()=>localStorage.getItem('novara:cart:v1'));
ok('add to cart persists to localStorage', !!count && JSON.parse(count).length===1);
const badge = await page.textContent('[data-cart-count]');
ok('header badge updates', badge.trim()==='۱');

// drawer
await clickSel('[data-drawer-open]');
await page.waitForTimeout(700);
ok('drawer opens with a line item', await page.isVisible('.drawer.is-open .line-item'));
await clickSel('[data-drawer-close]');
await page.waitForTimeout(500);

// wishlist
await clickSel('.pcard__fav');
await page.waitForTimeout(400);
ok('wishlist saved', (await page.evaluate(()=>localStorage.getItem('novara:wishlist:v1')))?.includes('nv-'));
await page.goto(BASE+'/wishlist', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
ok('wishlist page lists the card', (await page.locator('[data-wish-grid] .pcard').count())>0);

// shop filters
await page.goto(BASE+'/shop?category=textiles', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(1000);
const visible = await page.evaluate(()=>[...document.querySelectorAll('[data-shop-grid] .pcard')].filter(c=>c.style.display!=='none').length);
ok('category deep-link filters to 2 textiles', visible===2);
await page.selectOption('[data-sort]','price-asc');
await page.waitForTimeout(400);
const order = await page.evaluate(()=>[...document.querySelectorAll('[data-shop-grid] .pcard')].filter(c=>c.style.display!=='none').map(c=>Number(c.dataset.price)));
ok('price sort ascending', order[0]<=order[1]);

// search
await page.goto(BASE+'/search', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
await page.fill('[data-search-input]','برنج');
await page.waitForTimeout(500);
const results = await page.locator('[data-search-grid] .pcard').count();
ok('search for «برنج» returns results', results>0);
await page.fill('[data-search-input]','zzzz');
await page.waitForTimeout(400);
ok('empty state shows', await page.isVisible('[data-search-empty]'));

// compare
await page.goto(BASE+'/shop', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
await page.evaluate(()=>{
  const ids=['nv-01','nv-03','nv-08'];
  ids.forEach(id=>{
    const b=document.createElement('button'); b.setAttribute('data-compare',id); document.body.appendChild(b); b.click(); b.remove();
  });
});
await page.goto(BASE+'/compare', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
ok('compare table renders 3 columns', (await page.locator('.compare-table > div').count())===4);

// cart maths + coupon
await page.goto(BASE+'/cart', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
const subtotal = await page.textContent('[data-sum-subtotal]');
await page.fill('[data-coupon-form] input[name="code"]','NOVARA10');
await clickSel('[data-coupon-form] button[type="submit"]');
await page.waitForTimeout(500);
const total = await page.textContent('[data-sum-total]');
const couponNote = await page.textContent('[data-coupon-note]');
ok('coupon applies and total drops', /اعمال/.test(couponNote) && total!==subtotal);

// checkout flow
await page.goto(BASE+'/checkout', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(900);
await page.fill('#email','ada@example.com');
await clickSel('[data-step-next]');
await page.waitForTimeout(400);
await page.fill('#first','Ada'); await page.fill('#last','Lovelace'); await page.fill('#address','Rua 1'); await page.fill('#city','Lisbon'); await page.fill('#zip','1200');
await clickSel('[data-step-next]');
await page.waitForTimeout(400);
await page.evaluate(()=>{ const f=document.querySelector('[data-checkout-form]'); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true})); });
await page.waitForTimeout(900);
ok('demo order success shown', await page.isVisible('[data-order-success]'));
const cleared = await page.evaluate(()=>JSON.parse(localStorage.getItem('novara:cart:v1')||'[]').length);
ok('cart cleared after demo order', cleared===0);


// ---- 3D persistence down the page + RTL sanity ----
await page.goto(BASE+'/', {waitUntil:'domcontentloaded'});
await page.waitForTimeout(1600);
const belowFoldFirst = await page.evaluate(()=>{
  const g=document.querySelector('.gallery3d__stage canvas');
  if(!g) return false;
  return g.getBoundingClientRect().top > window.innerHeight*0.5 && g.width>0;
});
await page.evaluate(()=>document.querySelector('.gallery3d').scrollIntoView({block:'center'}));
await page.waitForTimeout(1600);
const canvases = await page.evaluate(()=>[...document.querySelectorAll('canvas')].filter(c=>c.width>0).length);
ok('three 3D canvases live on the home page (hero + gallery + orb)', canvases>=3);
const belowFold = await page.evaluate(()=>{
  const g=document.querySelector('.gallery3d__stage canvas');
  if(!g) return false;
  const r=g.getBoundingClientRect();
  return r.top > window.innerHeight*0.5 && g.width>0;
});
ok('gallery 3D canvas sits far below the hero', belowFoldFirst);
const dir = await page.evaluate(()=>document.documentElement.getAttribute('dir'));
ok('document is RTL Persian', dir==='rtl' && (await page.evaluate(()=>document.documentElement.lang))==='fa');
const caption = await page.textContent('[data-carousel-name]').catch(()=>null);
ok('3D carousel caption shows a Persian product name', !!caption && /[\u0600-\u06FF]/.test(caption));
const names = new Set([caption]);
for (let i=0;i<3;i++){
  await page.evaluate(()=>document.querySelector('[data-carousel-next]').click());
  await page.waitForTimeout(900);
  names.add(await page.textContent('[data-carousel-name]'));
}
ok('carousel next button advances through objects', names.size>1);

// mobile nav
await page.close();
const m = await ctx.newPage(); await m.setViewportSize({width:390,height:844});
await m.goto(BASE+'/', {waitUntil:'domcontentloaded', timeout:60000});
await m.waitForTimeout(900);
await m.evaluate(()=>document.querySelector('[data-menu-toggle]').click());
await m.waitForTimeout(700);
ok('mobile nav opens', await m.isVisible('.mobile-nav.is-open'));
const overflow = await m.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+2);
ok('no horizontal overflow at 390px', overflow);

console.log(errs.length? 'CONSOLE ERRORS: '+[...new Set(errs)].slice(0,8).join(' | ') : 'no console errors');
await browser.close();
