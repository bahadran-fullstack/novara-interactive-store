import { chromium } from 'playwright';
const BASE='http://127.0.0.1:4321/novara-interactive-store';
const routes=['/','/shop','/search','/product/lumen-arc-table-lamp','/cart','/wishlist','/compare','/checkout','/login','/account','/about','/contact','/faq','/legal','/journal','/journal/the-case-for-fewer-objects','/nope-404'];
const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({viewport:{width:1280,height:900}});
const p = await ctx.newPage();
const allow = /^(NOVARA|studio@novara\.studio|CVC|NOVARA10|STUDIO25|SHIP50|IG|OK|WCAG|AA|Astro|TypeScript|three\.js|GSAP|CSS|HTML|JS|E|N|W|S)$/i;
let total=0;
for (const r of routes){
  await p.goto(BASE+r, {waitUntil:'domcontentloaded', timeout:60000});
  await p.waitForTimeout(700);
  const words = await p.evaluate(()=>{
    const skip = new Set(['SCRIPT','STYLE','NOSCRIPT']);
    let text='';
    const walk = (n)=>{ for (const c of n.childNodes){ if(c.nodeType===3) text+=' '+c.nodeValue; else if(c.nodeType===1 && !skip.has(c.tagName)) walk(c);} };
    walk(document.body);
    return text;
  });
  const latin = [...new Set((words.match(/[A-Za-z][A-Za-z'’.-]{1,}/g)||[]).filter(w=>!allow.test(w)))];
  total += latin.length;
  console.log(r.padEnd(42), latin.length? 'EN: '+latin.slice(0,12).join(', ') : 'ok');
}
console.log('--- total latin tokens:', total);
await b.close();
