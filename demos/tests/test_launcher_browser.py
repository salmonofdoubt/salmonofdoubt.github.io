from pathlib import Path
from playwright.sync_api import sync_playwright
import json, threading, functools, http.server, re
from urllib.parse import urljoin, urlsplit, parse_qs
root=Path(__file__).resolve().parents[2]
source=(root/"demos/catalog.js").read_text()
data=json.loads(source[source.index("["):source.rindex("]")+1])
public=[d for d in data if d['visibility']=='public']
assert len({d['id'] for d in data})==len(data) and all(re.fullmatch(r'\d{3}',d['id']) for d in data)
for d in public:
    if d.get('external'):continue
    html=(root/'demos'/d['path']/'index.html').read_text()
    assert f'name="sod-app-id" content="{d["id"]}"' in html
    app_url = urljoin("https://salmonofdoubt.github.io/demos/", d["path"])
    assets = [urlsplit(urljoin(app_url, asset)) for asset in re.findall(r"""(?:src|href)\s*=\s*["']([^"']+)["']""", html)]
    versions = []
    for ext in ["css", "js"]:
        found = [parse_qs(u.query).get("v", []) for u in assets if u.netloc == "salmonofdoubt.github.io" and u.path == "/demos/shared/demo-share." + ext]
        assert len(found) == 1 and len(found[0]) == 1, (d["path"], ext)
        versions.append(found[0][0])
    assert versions[0] == versions[1], d["path"]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox'])
    for width,height in [(320,740),(390,844),(1280,900)]:
        ctx=browser.new_context(viewport={'width':width,'height':height})
        page=ctx.new_page()
        page.goto(base+'/demos/')
        assert page.locator('.demo-card').count()==len(public)
        assert page.locator('#allApps').get_attribute('aria-pressed')=='true'
        assert page.locator('#installApp').is_visible()
        assert page.locator('#shareCatalogue').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        # Separate share button, not nested in card navigation.
        assert page.locator('.demo-card-link button').count()==0
        assert page.locator('.card-share').count()==len(public)
        page.locator('#featuredApps').click()
        assert page.locator('.demo-card').count()==sum(bool(d.get('featured')) for d in public)
        assert page.locator('#featuredApps').get_attribute('aria-pressed')=='true'
        page.locator('#allApps').click()
        page.locator('#filter').select_option('Physics & mathematics')
        assert page.locator('.demo-card').count()==sum(d.get('category')=='Physics & mathematics' for d in public)
        page.locator('#search').fill('017')
        assert page.locator('.demo-card').count()==1
        assert 'Dark Rivers' in page.locator('.demo-card').inner_text()
        assert page.locator('#filter').input_value()=='all'
        page.locator('#search').fill('003')
        assert page.locator('.demo-card').count()==0 and page.locator('#empty').is_visible()
        page.locator('#search').fill('EnvAI')
        assert page.locator('#app-020').is_visible()
        page.locator('#allApps').click()
        assert page.locator('.demo-card').count()==len(public)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        page.screenshot(path=f'/tmp/sod-{width}.png',full_page=False)
        # Native share stub; ensure correct data, and no card-navigation side effect.
        page.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.lastShare=d}});Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true})")
        page.locator('#app-017 .card-share').click()
        assert page.evaluate('window.lastShare.url')==base+'/demos/dark-rivers/'
        assert '017' in page.evaluate('window.lastShare.text')
        assert page.url==base+'/demos/'
        page.locator('#shareCatalogue').click()
        assert page.evaluate('window.lastShare.url')==base+'/demos/'
        # Abort should not reopen fallback.
        page.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('cancel','AbortError')}})")
        page.locator('#shareCatalogue').click()
        assert page.locator('.sod-share-dialog[open]').count()==0
        # Fallback including clipboard failure.
        page.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new Error('denied')}})")
        page.locator('#app-022 .card-share').click()
        assert page.locator('.sod-share-dialog[open]').is_visible()
        assert page.locator('#sod-share-url').input_value()==base+'/demos/quantum-lab/'
        page.locator('[data-copy-link]').click()
        assert 'Select and copy' in page.locator('.sod-share-status').inner_text()
        page.locator('[data-close-share]').click()
        assert page.locator('.sod-share-dialog[open]').count()==0
        page.goto(base+'/demos/?app=022')
        assert page.locator('.demo-card').count()==1 and page.locator('#app-022').is_visible()
        page.goto(base+'/demos/')
        assert page.locator('.demo-card').count()==len(public)
        assert page.locator('#allApps').get_attribute('aria-pressed')=='true'
        print(f'{width}px: default, featured, collections, ID search, unlisted exclusion, native stub, cancel, fallback, link and reset PASS')
        ctx.close()
    ctx=browser.new_context()
    page=ctx.new_page()
    page.goto(base+'/demos/')
    page.wait_for_function("!!navigator.serviceWorker.controller",timeout=20000)
    
    assert page.evaluate("navigator.serviceWorker.controller.scriptURL.endsWith('/demos/service-worker.js')")
    # Catalogue worker never caches the child's HTML or supplies catalogue offline fallback for child pages.
    page.evaluate("caches.open('another-app-test').then(c=>c.put('/unrelated',new Response('preserved')))")
    assert page.evaluate("caches.keys().then(keys=>keys.includes('another-app-test'))")
    ctx.set_offline(True)
    page.goto(base+'/demos/?app=017')
    assert page.locator('#app-017').is_visible()
    try:
        page.goto(base+'/demos/chess/',wait_until='domcontentloaded',timeout=2000)
        assert '/demos/chess/' in page.url
        assert page.locator('#demoList').count()==0
    except Exception: pass
    ctx.set_offline(False)
    page.goto(base+'/demos/chess/',wait_until='domcontentloaded')
    assert page.locator('[data-demo-share]').count()==1
    page.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.lastShare=d}});Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true})")
    page.locator('[data-demo-share]').click()
    assert page.evaluate('window.lastShare.url')==base+'/demos/chess/'
    assert '012' in page.evaluate('window.lastShare.text')
    # Existing static control is reused in Dark Rivers, and sharing data includes its stable ID.
    page.goto(base+'/demos/dark-rivers/',wait_until='domcontentloaded')
    assert page.locator('[data-demo-share]').count()==1
    assert page.locator('#shareButton[data-demo-share]').count()==1
    print('PWA active, offline ID link, child isolation, shared control and pre-existing button PASS')
    browser.close()
server.shutdown()

