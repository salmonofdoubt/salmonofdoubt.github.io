/* Copy-safe worker tests: no browser dependencies. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.resolve(__dirname, '../demo-template/service-worker.js'), 'utf8');

function worker(scope, stores, network) {
  const handlers = {};
  const self = {registration: {scope}, clients: {claim: async () => {}},
    skipWaiting: async () => {}, addEventListener: (event, fn) => {handlers[event] = fn;}};
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    open: async key => {
      if (!stores.has(key)) stores.set(key, new Map());
      const store = stores.get(key);
      return {
        addAll: async requests => {
          for (const request of requests) store.set(request.url, await network(request));
        },
        match: async key => store.get(key)?.clone(),
      };
    }
  };
  const ctx = {self, caches, URL, Request, Response, encodeURIComponent, fetch: network};
  vm.createContext(ctx);
  vm.runInContext(source, ctx);
  async function lifecycle(name) {
    let promise;
    handlers[name]({waitUntil(value) {promise = value;}});
    await promise;
  }
  async function fetch(url, mode = 'navigate', method = 'GET') {
    let promise;
    handlers.fetch({request: {url, mode, method}, respondWith(value) {promise = value;}});
    return promise;
  }
  return {lifecycle, fetch};
}

test('two literal copies derive separate cache namespaces and never purge each other', async () => {
  const base = 'https://salmonofdoubt.github.io/demos/';
  const stores = new Map([
    ['salmon-demo-shell:%2Fdemos%2Falpha%2F:previous', new Map()],
    ['salmon-demo-shell:%2Fdemos%2Fbeta%2F:previous', new Map()],
    ['salmon-demo-template-v1-share1', new Map()],
    ['salmon-catalogue-v20270102-1', new Map()],
    ['unrelated-app', new Map()]
  ]);
  let online = true;
  const network = async request => {
    if (!online) throw new Error('offline');
    return new Response(request.url);
  };
  const a = worker(base+'alpha/', stores, network);
  const b = worker(base+'beta/', stores, network);
  await a.lifecycle('install');
  await a.lifecycle('activate');
  assert.equal(stores.has('salmon-demo-shell:%2Fdemos%2Falpha%2F:previous'), false);
  assert.equal(stores.has('salmon-demo-shell:%2Fdemos%2Fbeta%2F:previous'), true);
  await b.lifecycle('install');
  await b.lifecycle('activate');
  assert.equal(stores.has('salmon-demo-shell:%2Fdemos%2Fbeta%2F:previous'), false);
  assert.equal(stores.size, 5);
  for (const key of ['salmon-demo-template-v1-share1','salmon-catalogue-v20270102-1','unrelated-app']) assert.ok(stores.has(key));
  const copy = [...stores].find(([key]) => key.startsWith('salmon-demo-shell:%2Fdemos%2Falpha%2F:'))[1];
  assert.ok(copy.has(base+'shared/demo-share.js?v=20270102-1'));
  assert.ok(copy.has(base+'shared/demo-support.js'));
  assert.ok(copy.has(base+'shared/demo-return.css'));
  assert.ok(![...copy.keys()].some(url=>url.includes('/beta/')));
  assert.equal(await (await a.fetch(base+'alpha/?token=online')).text(), base+'alpha/?token=online');
  online = false;
  assert.equal(await (await a.fetch(base+'alpha/?token=private')).text(),base+'alpha/');
  assert.equal(await (await b.fetch(base+'beta/index.html?experiment=1')).text(),base+'beta/');
  assert.equal(await (await a.fetch(base+'shared/demo-share.js?v=20270102-1','script')).text(),base+'shared/demo-share.js?v=20270102-1');
  for (const url of [base+'beta/',base+'alpha/private.json',base+'alpha/unknown/',base+'shared/demo-share.js?v=other','https://example.com/']) {
    assert.equal(await a.fetch(url),undefined);
  }
  assert.equal(await a.fetch(base+'alpha/','navigate','POST'),undefined);
  assert.ok(![...copy.keys()].some(url=>url.includes('token=')));
});
