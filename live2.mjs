import { chromium } from 'playwright';
const BASE='https://bahadran-fullstack.github.io/novara-interactive-store';
const routes=['/','/shop','/search','/product/lumen-arc-table-lamp','/cart','/wishlist','/compare','/checkout','/login','/account','/about','/contact','/faq','/legal','/journal','/journal/the-case-for-fewer-objects','/404.html'];
const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({viewport:{width:1440,height:900}});
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
let bad=0;
for (const r of routes){
  const res = await p.goto(BASE+r, {waitUntil:'domcontentloaded', timeout:60000});
  await p.waitForTimeout(400);
  const info = await p.evaluate(()=>({dir:document.documentElement.dir, lang:document.documentElement.lang, h1:document.querySelector('h1')?.textContent?.slice(0,40)||''}));
  const okStatus = res && res.status()===200;
  const okLang = info.dir==='rtl' && info.lang==='fa';
  if(!okStatus||!okLang) bad++;
  console.log(`${okStatus&&okLang?'PASS':'FAIL'} ${String(res?.status()).padEnd(4)} ${r.padEnd(40)} ${info.h1.replace(/\s+/g,' ')}`);
}
// 3D + interaction on the live home
await p.goto(BASE+'/', {waitUntil:'domcontentloaded'});
await p.evaluate(()=>sessionStorage.setItem('novara:seen','1'));
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('.gallery3d').scrollIntoView({block:'center'}));
await p.waitForTimeout(1800);
const canv = await p.evaluate(()=>[...document.querySelectorAll('canvas')].filter(c=>c.width>0).length);
console.log(canv>=3?'PASS':'FAIL', 'live home has', canv, 'live 3D canvases');
const name1 = await p.textContent('[data-carousel-name]');
await p.evaluate(()=>document.querySelector('[data-carousel-next]').click());
await p.waitForTimeout(1000);
const name2 = await p.textContent('[data-carousel-name]');
console.log(name1!==name2?'PASS':'FAIL', 'live carousel advances:', name1, '→', name2);
await p.evaluate(()=>{const b2=document.querySelector('.pcard [data-add-to-cart]'); b2.scrollIntoView(); b2.click();});
await p.waitForTimeout(700);
const cart = await p.evaluate(()=>localStorage.getItem('novara:cart:v1'));
console.log(cart?'PASS':'FAIL', 'live add-to-cart persists');
console.log('bad routes:', bad, '| console errors:', errs.length? [...new Set(errs)].slice(0,4).join(' | ') : 'none');
await b.close();
