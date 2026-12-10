import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDriveClient } from '../src/js/sync.js';

// fetch falso: routes = [{ match(url, init) → bool, status, body }]; grava as chamadas.
function fakeFetch(routes) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? 'GET', init });
    const route = routes.find((r) => r.match(String(url), init));
    if (!route) throw new TypeError('Failed to fetch');
    return new Response(typeof route.body === 'string' ? route.body : JSON.stringify(route.body), { status: route.status ?? 200 });
  };
  return { fetch, calls };
}
const isList = (url) => url.includes('/drive/v3/files?');
const isMedia = (url) => url.includes('/drive/v3/files/abc?alt=media');
const client = (fetch) => createDriveClient({ fetch, getToken: async () => 'tok' });

test('read: no file → null', async () => {
  const { fetch } = fakeFetch([{ match: isList, body: { files: [] } }]);
  assert.equal(await client(fetch).read(), null);
});

test('read: returns parsed data and sends the bearer token', async () => {
  const { fetch, calls } = fakeFetch([
    { match: isList, body: { files: [{ id: 'abc' }] } },
    { match: isMedia, body: { version: '1.0', topics: [], orphans: [], updatedAt: 5 } },
  ]);
  const r = await client(fetch).read();
  assert.equal(r.id, 'abc');
  assert.equal(r.data.updatedAt, 5);
  assert.equal(calls[0].init.headers.Authorization, 'Bearer tok');
  assert.match(calls[0].url, /spaces=appDataFolder/);
  assert.match(calls[0].url, /orderBy=createdTime/); // todos os dispositivos escolhem o mesmo arquivo
});

test('read: invalid JSON in the cloud file → data null, keeps id', async () => {
  const { fetch } = fakeFetch([
    { match: isList, body: { files: [{ id: 'abc' }] } },
    { match: isMedia, body: 'not json{' },
  ]);
  assert.deepEqual(await client(fetch).read(), { data: null, id: 'abc' });
});

test('write: creates the file in appDataFolder when missing', async () => {
  const { fetch, calls } = fakeFetch([
    { match: isList, body: { files: [] } },
    { match: (url, init) => init.method === 'POST', body: { id: 'new' } },
  ]);
  await client(fetch).write({ topics: [], updatedAt: 1 });
  const post = calls.find((c) => c.method === 'POST');
  assert.match(post.url, /upload\/drive\/v3\/files\?uploadType=multipart/);
  assert.match(post.init.body, /"parents":\["appDataFolder"\]/);
  assert.match(post.init.body, /"updatedAt":1/);
});

test('write: updates the existing file found by read', async () => {
  const { fetch, calls } = fakeFetch([
    { match: isList, body: { files: [{ id: 'abc' }] } },
    { match: isMedia, body: { topics: [] } },
    { match: (url, init) => init.method === 'PATCH', body: { id: 'abc' } },
  ]);
  const drive = client(fetch);
  await drive.read();
  await drive.write({ topics: [], updatedAt: 2 });
  const patch = calls.find((c) => c.method === 'PATCH');
  assert.match(patch.url, /upload\/drive\/v3\/files\/abc\?uploadType=media/);
  assert.equal(calls.filter((c) => isList(c.url)).length, 1);
});

test('errors carry a code: auth, http, network', async () => {
  const codeOf = (p) => p.then(() => null, (e) => e.code);
  assert.equal(await codeOf(client(fakeFetch([{ match: isList, status: 401, body: {} }]).fetch).read()), 'auth');
  assert.equal(await codeOf(client(fakeFetch([{ match: isList, status: 500, body: {} }]).fetch).read()), 'http');
  assert.equal(await codeOf(client(fakeFetch([]).fetch).read()), 'network');
});

test('non-JSON API response → http error', async () => {
  const { fetch } = fakeFetch([{ match: isList, body: '<html>portal</html>' }]);
  assert.equal(await client(fetch).read().then(() => null, (e) => e.code), 'http');
});
