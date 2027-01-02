"""Regression test for the canonical, copy-safe demo scaffold."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from playwright.sync_api import sync_playwright
import functools
import http.server
import json
import shutil
import struct
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[2]
TEMPLATE = ROOT / "demos" / "demo-template"

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.assets = []
        self.meta = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and "name" in a:
            self.meta[a["name"]] = a.get("content")
        if tag == "link" and a.get("href"):
            self.assets.append(a["href"])
        if tag == "script" and a.get("src"):
            self.assets.append(a["src"])

def static_contract():
    parser = Head()
    html = (TEMPLATE / "index.html").read_text()
    parser.feed(html)
    build = parser.meta["sod-build"]
    assert parser.meta["sod-app-id"] == "", "Do not propagate an existing ID to copied apps"
    assert f'Build {build}' in html
    worker = (TEMPLATE / "service-worker.js").read_text()
    assert f"const BUILD = '{build}'" in worker
    assert "self.registration.scope" in worker and "/demos/demo-template/" not in worker
    assert "caches.match(" not in worker, "Only search this app's cache"
    assert 'sod-share-floating' not in html
    manifest = json.loads((TEMPLATE / "manifest.webmanifest").read_text())
    assert all(manifest[key] == "./" for key in ["id", "start_url", "scope"])
    for icon in manifest["icons"]:
        assert icon["src"].endswith("?v=" + build)
        file = TEMPLATE / urlsplit(icon["src"]).path
        assert file.is_file()
        if icon["type"] == "image/png":
            size = struct.unpack(">II", file.read_bytes()[16:24])
            assert icon["sizes"] == f"{size[0]}x{size[1]}"
    assert {"192x192", "512x512"} <= {x["sizes"] for x in manifest["icons"]}
    for asset in parser.assets:
        if asset.startswith("./"):
            assert asset.endswith("?v=" + build)
    return parser, manifest

def bounds(locator):
    assert locator.is_visible()
    return locator.bounding_box()

def overlap(a, b):
    return min(a["x"]+a["width"], b["x"]+b["width"]) > max(a["x"], b["x"]) and min(a["y"]+a["height"], b["y"]+b["height"]) > max(a["y"], b["y"])

def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    buttons = page.locator("[data-demo-share]")
    assert buttons.count() == 1
    assert buttons.evaluate("(el) => !!el.closest('.site-header') && getComputedStyle(el).position !== 'fixed'")
    share, install = bounds(buttons), bounds(page.locator("#installApp"))
    assert share["height"] >= 44 and install["height"] >= 44
    assert not overlap(share, install)
    assert not overlap(share, bounds(page.locator(".demo-canvas")))
    doi = page.locator("#doiPill")
    assert doi.evaluate("(el) => getComputedStyle(el).position === 'fixed'")
    bottom = [bounds(doi), bounds(page.locator(".demo-return-pill")), bounds(page.locator(".demo-support-pill"))]
    for i, a in enumerate(bottom):
        for b in bottom[i+1:]:
            assert not overlap(a, b), (a, b)
        assert a["x"] >= 0 and a["x"] + a["width"] <= page.viewport_size["width"]+1
    assert page.locator("[data-demo-return-pill]").count() == 1
    assert page.locator("[data-demo-support-widget]").count() == 1

def native_stub(page):
    page.evaluate("""Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.lastShare=d}});
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});""")

def shared_payload(page, path, id_):
    native_stub(page)
    page.locator("[data-demo-share]").click()
    data = page.evaluate("window.lastShare")
    assert data["url"] == path, data
    assert ("App " + id_) in data["text"], data

def fallback(page, expected):
    page.evaluate("""Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new Error('denied')}});""")
    page.locator("[data-demo-share]").click()
    assert page.locator(".sod-share-dialog[open]").is_visible()
    assert page.locator("#sod-share-url").input_value() == expected
    page.locator("[data-copy-link]").click()
    assert "Select and copy" in page.locator(".sod-share-status").inner_text()
    page.locator("[data-close-share]").click()
    assert page.locator(".sod-share-dialog[open]").count() == 0

def exercise():
    parser, manifest = static_contract()
    with tempfile.TemporaryDirectory() as temp:
        site = Path(temp)
        demos = site / "demos"
        demos.mkdir()
        shutil.copytree(ROOT / "demos" / "shared", demos / "shared")
        shutil.copytree(TEMPLATE, demos / "demo-template")
        for slug, id_, name in [("fixture-alpha", "998", "A long demo title for mobile testing"), ("fixture-beta", "999", "Demo Beta")]:
            target = demos / slug
            shutil.copytree(TEMPLATE, target)
            index = target / "index.html"
            index.write_text(index.read_text().replace('name="sod-app-id" content=""', f'name="sod-app-id" content="{id_}"').replace("Demo Template", name))
            mf = target / "manifest.webmanifest"
            mf.write_text(mf.read_text().replace("Demo Template", name))
        (demos / "other").mkdir()
        (demos / "other" / "index.html").write_text("<h1>Other app</h1>")

        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *args):
                pass
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(site)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}/demos/"
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(args=["--no-sandbox"])
                for width, height in [(320,740), (390,844), (1280,900)]:
                    ctx = browser.new_context(viewport={"width":width,"height":height})
                    ctx.route("https://static.cloudflareinsights.com/**", lambda route: route.abort())
                    # Deterministically exercise the fallback rather than a platform install prompt.
                    ctx.add_init_script("window.addEventListener('beforeinstallprompt', e => {e.preventDefault();e.stopImmediatePropagation()})")
                    page = ctx.new_page()
                    page.goto(base + "fixture-alpha/?experiment=trap&token=private#secret")
                    layout(page)
                    page.locator("#installApp").click()
                    assert page.locator("#installDialog[open]").is_visible()
                    page.locator("#installDialog .primary-button").click()
                    assert not page.locator("#installDialog[open]").count()
                    expected = base + "fixture-alpha/?experiment=trap"
                    shared_payload(page, expected, "998")
                    page.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('cancel','AbortError')}})")
                    page.locator("[data-demo-share]").click()
                    assert not page.locator(".sod-share-dialog[open]").count()
                    fallback(page, expected)
                    page.screenshot(path=f"/tmp/sod-template-{width}.png")
                    print(f"{width}px: long title, first-paint controls, no overlap, install fallback, sharing and sanitisation PASS")
                    ctx.close()

                # Separate installed app identities and caches, even with identical build names.
                ctx = browser.new_context(viewport={"width":390,"height":844})
                ctx.route("https://static.cloudflareinsights.com/**", lambda route: route.abort())
                page = ctx.new_page()
                page.goto(base + "other/")
                page.evaluate("""async () => {
                  await caches.open('salmon-demo-shell:%2Fdemos%2Ffixture-alpha%2F:old');
                  await caches.open('salmon-demo-shell:%2Fdemos%2Ffixture-beta%2F:old');
                  await caches.open('unrelated-app-cache');
                }""")
                for slug in ["fixture-alpha", "fixture-beta", "demo-template"]:
                    page.goto(base + slug + "/")
                    page.wait_for_function("!!navigator.serviceWorker.controller", timeout=20000)
                    assert page.evaluate("navigator.serviceWorker.controller.scriptURL") == base + slug + "/service-worker.js"
                    mf_url = urljoin(page.url, "./manifest.webmanifest")
                    mf = json.loads(page.request.get(mf_url).text())
                    assert urljoin(mf_url, mf["id"]) == base + slug + "/"
                    caches = page.evaluate("caches.keys()")
                    prefix = f"salmon-demo-shell:%2Fdemos%2F{slug}%2F:"
                    own = [key for key in caches if key.startswith(prefix)]
                    assert own == [prefix + parser.meta["sod-build"]], own
                    assert "unrelated-app-cache" in caches
                    if slug == "fixture-alpha":
                        assert "salmon-demo-shell:%2Fdemos%2Ffixture-beta%2F:old" in caches
                    # Every same-origin asset in the HTML and manifest must be in its own cache.
                    expected = {urljoin(page.url, asset) for asset in parser.assets if not asset.startswith("https:")}
                    expected |= {urljoin(mf_url, icon["src"]) for icon in manifest["icons"]}
                    cached_urls = set(page.evaluate("async key => (await (await caches.open(key)).keys()).map(r=>r.url)", own[0]))
                    assert expected <= cached_urls, expected - cached_urls
                    if slug == "fixture-alpha":
                        assert not any("fixture-beta" in url for url in cached_urls)
                ctx.set_offline(True)
                for slug, id_ in [("fixture-alpha", "998"), ("fixture-beta", "999")]:
                    page.goto(base + slug + "/?token=private#secret")
                    assert page.locator("meta[name=sod-app-id]").get_attribute("content") == id_
                    layout(page)
                    fallback(page, base + slug + "/")
                # An unknown nested route must not be replaced with this shell.
                try:
                    page.goto(base + "fixture-alpha/not-a-demo/", timeout=3000)
                except Exception:
                    pass
                else:
                    assert not page.locator("#installApp").count()
                ctx.set_offline(False)
                page.goto(base + "other/")
                assert page.get_by_text("Other app").is_visible()
                ctx.close()
                # Standalone emulation: Share remains available, Install disappears.
                ctx = browser.new_context(viewport={"width":390,"height":844})
                ctx.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
                ctx.route("https://static.cloudflareinsights.com/**", lambda route: route.abort())
                page = ctx.new_page()
                page.goto(base + "fixture-alpha/")
                assert page.locator("#installApp").is_hidden()
                shared_payload(page, base + "fixture-alpha/", "998")
                browser.close()
                print("Independent install IDs and cache isolation, all offline shell assets, offline sharing, standalone mode PASS")
        finally:
            server.shutdown()

if __name__ == "__main__":
    exercise()
