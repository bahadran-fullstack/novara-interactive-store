import { chromium } from 'playwright';
const BASE='http://127.0.0.1:4321/novara-interactive-store';
const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport:{width:1280,height:800}, reducedMotion:'reduce' });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(BASE+'/', {waitUntil:'load'});
await p.waitForTimeout(2500);
const info = await p.evaluate(()=>({
  heroCanvas: !!document.querySelector('.hero__gl canvas'),
  titleVisible: getComputedStyle(document.querySelector('.hero__title')).opacity,
  reveals: [...document.querySelectorAll('[data-reveal]')].every(el=>getComputedStyle(el).opacity==='1'),
}));
console.log(info, errs.length? 'ERRORS: '+errs.join(' | ') : 'no console errors');
await p.screenshot({path:'shots/reduced-motion.png'});
await b.close();
