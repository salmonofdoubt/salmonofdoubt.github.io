/* Dependency-free regression tests. Run: node --test demos/tests/catalogue-launcher.test.cjs */
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};this.value='';this.textContent='';this.hidden=false;}
  setAttribute(n,v){this.attrs[n]=String(v);}
  getAttribute(n){return this.attrs[n]??null;}
  addEventListener(n,f){this.listeners[n]=f;}
  fire(n){return this.listeners[n]?.({target:this,preventDefault(){},stopImmediatePropagation(){}});}
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=[...items];}
  querySelector(){return new Element();}
  get innerText(){return this.textContent+this.children.map(c=>typeof c==='string'?c:c.innerText).join('');}
}
function catalogue(url='https://salmonofdoubt.github.io/demos/'){
  const elements=Object.fromEntries(['demoList','empty','search','filter','resultsHeading','resultCount','allApps','featuredApps','shareCatalogue','installApp','installDialog','installInstructions'].map(id=>[id,new Element()]));
  elements.filter.value='all';
  const context={window:{addEventListener(){}},document:{getElementById:id=>elements[id],createElement:tag=>new Element(tag),createTextNode:s=>s},location:new URL(url),history:{replaceState(_a,_b,u){context.location=new URL(u)}},URL,matchMedia:()=>({matches:false}),navigator:{}};
  vm.createContext(context);
  vm.runInContext(read('catalog.js'),context);
  vm.runInContext(read('launcher.js'),context);
  const cards=()=>{const out=[];const walk=e=>{if(typeof e==='string')return;if(e.className==='demo-card')out.push(e);for(const child of e.children)walk(child)};walk(elements.demoList);return out};
  return {elements,context,cards,apps:context.window.DEMOS};
}
test('stable unique three-digit IDs on every catalogue record; page metadata agrees',()=>{
  const {apps}=catalogue();
  assert.equal(new Set(apps.map(d=>d.id)).size,apps.length);
  for(const d of apps){
    assert.match(d.id,/^\d{3}$/);
    if(d.visibility==='public'&&!d.external){
      const html=read(d.path+'index.html');
      assert.ok(html.includes('name="sod-app-id" content="'+d.id+'"'));
      const base = new URL(d.path, 'https://salmonofdoubt.github.io/demos/');
      const assets = [...html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)].map(m=>new URL(m[1], base));
      const share = ['css','js'].map(ext=>assets.find(u=>u.pathname==='/demos/shared/demo-share.'+ext && u.origin===base.origin));
      assert.ok(share.every(u=>u?.searchParams.get('v')), d.path+' must load versioned Share CSS and JS');
      assert.equal(share[0].searchParams.get('v'),share[1].searchParams.get('v'),d.path+' Share asset versions differ');
    }
  }
});
test('all by default, featured selection, collection, exact ID and hidden exclusion',()=>{
  const {elements:e,cards,apps}=catalogue();
  const pub=apps.filter(d=>d.visibility!=='unlisted');
  assert.equal(cards().length,pub.length);
  assert.equal(e.allApps.getAttribute('aria-pressed'),'true');
  e.featuredApps.fire('click');
  assert.equal(cards().length,pub.filter(d=>d.featured).length);
  e.allApps.fire('click');
  e.filter.value='Physics & mathematics';e.filter.fire('change');
  assert.equal(cards().length,pub.filter(d=>d.category===e.filter.value).length);
  e.search.value='017';e.search.fire('input');
  assert.deepEqual(cards().map(c=>c.id),['app-017']);
  assert.equal(cards()[0].children[1].dataset.shareId,'017');
  assert.equal(cards()[0].children[1].dataset.shareUrl,'https://salmonofdoubt.github.io/demos/dark-rivers/');
  e.search.value='#003';e.search.fire('input');
  assert.equal(cards().length,0);assert.equal(e.empty.hidden,false);
  e.search.value='envai';e.search.fire('input');
  assert.equal(cards()[0].id,'app-020');
  e.allApps.fire('click');assert.equal(cards().length,pub.length);
});
test('app-number deep link and catalogue share link',()=>{
  const {elements:e,cards,context}=catalogue('https://salmonofdoubt.github.io/demos/?app=022');
  assert.equal(cards()[0].id,'app-022');assert.equal(cards().length,1);
  assert.equal(e.shareCatalogue.dataset.shareUrl,'https://salmonofdoubt.github.io/demos/');
  e.allApps.fire('click');assert.equal(context.location.search,'');
});
test('launcher SW intercepts only catalogue requests, and cleans only its own caches',async()=>{
  const handlers={};const deleted=[];const stores=new Map();
  const scope='https://salmonofdoubt.github.io/demos/';
  const self={registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>{handlers[name]=fn}};
  const caches={keys:async()=>['salmon-catalogue-old','another-app-cache'],delete:async key=>deleted.push(key),open:async()=>({addAll:async()=>{},put:async(k,v)=>stores.set(k,v),match:async k=>stores.get(k)})};
  const context={self,caches,URL,Response,fetch:async()=>new Response('catalogue')};
  vm.createContext(context);vm.runInContext(read('service-worker.js'),context);
  let activation;handlers.activate({waitUntil:p=>{activation=p}});await activation;
  assert.deepEqual(deleted,['salmon-catalogue-old']);
  let response;const request=url=>({request:{method:'GET',mode:'navigate',url},respondWith:p=>{response=p}});
  handlers.fetch(request(scope+'chess/'));assert.equal(response,undefined);
  handlers.fetch(request(scope+'?app=017'));assert.equal(await (await response).text(),'catalogue');
  context.fetch=async()=>{throw new Error('offline')};
  handlers.fetch(request(scope+'?app=022'));assert.equal(await (await response).text(),'catalogue');
});
test('shared native payload, cancellation, and copy-link fallback',async()=>{
  let click,dialog,shared,appendCount=0;
  const button=new Element('button');button.dataset.shareId='017';button.dataset.shareTitle='Dark Rivers';
  button.dataset.shareUrl='https://salmonofdoubt.github.io/demos/dark-rivers/';
  button.closest=()=>button;
  const input=new Element('input');input.focus=()=>{};input.select=()=>{};
  const description=new Element('p'),status=new Element('p'),copy=new Element('button'),close=new Element('button');
  dialog=new Element('dialog');dialog.open=false;dialog.showModal=()=>{dialog.open=true};dialog.close=()=>{dialog.open=false};
  dialog.querySelector=selector=>({'input':input,'.sod-share-description':description,'[role="status"]':status,'[data-copy-link]':copy,'[data-close-share]':close}[selector]);
  const navigator={share:async data=>{shared=data},canShare:()=>true,clipboard:{writeText:async()=>{throw new Error('denied')}}};
  const document={readyState:'complete',title:'Catalogue',querySelector:selector=>selector==='[data-demo-share]'?button:null,createElement:()=>dialog,body:{append:()=>{appendCount++}},addEventListener:(type,fn)=>{if(type==='click')click=fn}};
  const context={document,navigator,location:new URL('https://salmonofdoubt.github.io/demos/'),URL};
  vm.createContext(context);vm.runInContext(read('shared/demo-share.js'),context);
  const event={target:button,preventDefault(){},stopImmediatePropagation(){}};
  click(event);await new Promise(setImmediate);
  assert.equal(shared.url,button.dataset.shareUrl);assert.match(shared.text,/017/);
  assert.equal(appendCount,0);
  navigator.share=async()=>{throw new DOMException('cancel','AbortError')};
  // DOMException is provided to the mock realm for the browser-equivalent cancellation.
  context.DOMException=DOMException;
  click(event);await new Promise(setImmediate);
  assert.equal(appendCount,0);
  delete navigator.share;
  click(event);await new Promise(setImmediate);
  assert.equal(dialog.open,true);assert.equal(input.value,button.dataset.shareUrl);
  await copy.fire('click');assert.match(status.textContent,/Select and copy/);
  close.fire('click');assert.equal(dialog.open,false);
});

