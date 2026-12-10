import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cloudPayload, resolveSync, emptySyncState } from '../src/js/storage.js';

const site = (id, url, name = url) => ({ id, name, url });
const local = {
  version: '1.0',
  topics: [{ id: 'trabalho', title: 'Trabalho', sites: [site('site_1', 'https://a.com/')] }],
  orphans: [],
  settings: { theme: 'light', accent: '#3b7ef0' },
};
const remote = (at, topics = [{ id: 'casa', title: 'Casa', sites: [site('site_9', 'https://b.com/')] }]) => ({
  version: '1.0',
  topics,
  orphans: [],
  updatedAt: at,
});

test('cloudPayload leaves out settings and stamps updatedAt', () => {
  assert.deepEqual(cloudPayload(local, 123), { version: '1.0', topics: local.topics, orphans: [], updatedAt: 123 });
});

test('no cloud file: pushes local data', () => {
  const r = resolveSync({ local, remote: null, state: { ...emptySyncState(), localAt: 50 } });
  assert.equal(r.push, true);
  assert.equal(r.data, local);
});

test('first sync merges local into cloud and keeps local settings', () => {
  const r = resolveSync({ local, remote: remote(100), state: emptySyncState() });
  assert.equal(r.push, true);
  assert.deepEqual(r.data.topics.map((t) => t.title), ['Trabalho', 'Casa']);
  assert.deepEqual(r.data.settings, local.settings);
});

test('cloud unchanged + pending local: pushes local', () => {
  const r = resolveSync({ local, remote: remote(100), state: { ...emptySyncState(), lastRemoteAt: 100, pending: true, localAt: 150 } });
  assert.equal(r.push, true);
  assert.equal(r.data, local);
});

test('cloud changed + nothing pending: adopts cloud with local settings', () => {
  const r = resolveSync({ local, remote: remote(200), state: { ...emptySyncState(), lastRemoteAt: 100, localAt: 90 } });
  assert.equal(r.push, false);
  assert.deepEqual(r.data.topics.map((t) => t.title), ['Casa']);
  assert.deepEqual(r.data.settings, local.settings);
  assert.equal(r.at, 200);
});

test('both changed: merges both sides (newest wins on same URL) and pushes', () => {
  const state = { ...emptySyncState(), lastRemoteAt: 100, pending: true };
  const shared = (name) => [{ id: 'trabalho', title: 'Trabalho', sites: [site('site_1', 'https://a.com/', name)] }];
  const cloud = remote(300, [...shared('nuvem'), { id: 'casa', title: 'Casa', sites: [site('site_9', 'https://b.com/')] }]);
  const mine = { ...local, topics: shared('local') };
  const localNewer = resolveSync({ local: mine, remote: cloud, state: { ...state, localAt: 350 } });
  assert.equal(localNewer.push, true);
  assert.deepEqual(localNewer.data.topics.map((t) => t.title).sort(), ['Casa', 'Trabalho']);
  assert.equal(localNewer.data.topics.find((t) => t.id === 'trabalho').sites[0].name, 'local');
  assert.deepEqual(localNewer.data.settings, local.settings);
  const cloudNewer = resolveSync({ local: mine, remote: cloud, state: { ...state, localAt: 250 } });
  assert.equal(cloudNewer.data.topics.find((t) => t.id === 'trabalho').sites[0].name, 'nuvem');
});

test('nothing changed: no-op', () => {
  const r = resolveSync({ local, remote: remote(100), state: { ...emptySyncState(), lastRemoteAt: 100 } });
  assert.equal(r.push, false);
  assert.equal(r.data, local);
});

test('invalid cloud content is ignored (treated as missing)', () => {
  const r = resolveSync({ local, remote: { nope: true }, state: { ...emptySyncState(), lastRemoteAt: 100 } });
  assert.equal(r.push, true);
  assert.equal(r.data, local);
});
