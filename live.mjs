import { chromium } from 'playwright';
const BASE='https://bahadran-fullstack.github.io/novara-interactive-store';
const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport:{width:1440,height:900} });
const page = await ctx.newPage();
const errs=[]; const bad=[];
page.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
page.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
page.on('response',r=>{ if(r.status()>=400) bad.push(`${r.status()} ${r.url()}`); });
const ok=(n,c)=>console.log(`${c?'PASS':'FAIL'} — ${n}`);

await page.goto(BASE+'/', {waitUntil:'load'});
await page.waitForTimeout(2500);
ok('home loads', (await page.title()).includes('NOVARA'));
const fonts = await page.evaluate(async ()=>{ await document.fonts.ready; return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).join(','); });
ok('self-hosted fonts loaded', /Instrument Serif/.test(fonts) && /Inter Tight/.test(fonts));
const imgs = await page.evaluate(()=>[...document.images].map(i=>({s:i.currentSrc,w:i.naturalWidth})).filter(i=>i.s.includes('/images/')).slice(0,8));
ok('local images resolve', imgs.length>0 && imgs.every(i=>i.w>0));
const canvas = await page.evaluate(()=>{const c=document.querySelector('.hero__gl canvas'); return c? c.width>0 : false;});
ok('webgl hero canvas present', canvas);
await page.screenshot({ path:'shots/live-home.png' });

for (const p of ['/shop/','/product/lumen-arc-table-lamp/','/journal/','/journal/light-after-dark/','/cart/','/checkout/','/search/','/wishlist/','/compare/','/about/','/contact/','/faq/','/legal/','/login/','/account/']) {
  const res = await page.goto(BASE+p, {waitUntil:'domcontentloaded'});
  await page.waitForTimeout(400);
  ok(`page ${p} → ${res.status()}`, res.status()===200);
}
// 404
const r404 = await page.goto(BASE+'/nope/', {waitUntil:'domcontentloaded'});
ok('404 page served', r404.status()===404);
// interaction on live
await page.goto(BASE+'/shop/', {waitUntil:'load'});
await page.waitForTimeout(1200);
await page.evaluate(()=>document.querySelector('.pcard [data-add-to-cart]').click());
await page.waitForTimeout(700);
ok('add to bag works live', (await page.evaluate(()=>localStorage.getItem('novara:cart:v1'))) !== null);
console.log(errs.length? 'CONSOLE ERRORS: '+[...new Set(errs)].slice(0,6).join(' | ') : 'no console errors');
console.log(bad.length? 'BAD REQUESTS: '+[...new Set(bad)].slice(0,6).join(' | ') : 'no failed requests');
await b.close();
