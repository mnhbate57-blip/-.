'use strict';
// Small JSON-file store. Good for a first launch with a few thousand orders.
// Optional free cloud copy: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN and every save is also kept in Upstash Redis,
// so nothing is lost when a free Render instance sleeps or is redeployed. Pictures and videos still live on the local disk.
const fs = require('fs');
const path = require('path');

const REMOTE_URL = (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const REMOTE_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';
const REMOTE = !!(REMOTE_URL && REMOTE_TOKEN);

function createStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let orders = {};
  try {
    orders = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  let byCard = {};
  function reindex() {
    byCard = {};
    Object.values(orders).forEach((o) => { byCard[o.cardId] = o.id; });
  }
  reindex();

  const key = 'ss:' + path.basename(file);
  let remoteOk = false; // remote writes stay off until the first read worked, so an empty start can never wipe the cloud copy
  const auth = { Authorization: 'Bearer ' + REMOTE_TOKEN };

  async function loadRemote() {
    for (let i = 0; i < 4; i++) {
      try {
        const r = await fetch(REMOTE_URL + '/get/' + encodeURIComponent(key), { headers: auth });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        if (typeof j.result === 'string' && j.result) {
          orders = JSON.parse(j.result);
          reindex();
          fs.promises.writeFile(file, JSON.stringify(orders)).catch(() => {});
          console.log('store', key, 'restored', Object.keys(orders).length, 'records from cloud');
        } else if (Object.keys(orders).length) {
          console.log('store', key, 'cloud copy is empty, uploading local data');
          remoteOk = true;
          await pushRemote();
        }
        remoteOk = true;
        return;
      } catch (e) {
        console.error('store', key, 'cloud load failed (try ' + (i + 1) + '):', e.message);
        await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
      }
    }
    console.error('store', key, 'running WITHOUT cloud copy this time');
  }
  async function pushRemote() {
    if (!remoteOk) return;
    const r = await fetch(REMOTE_URL + '/set/' + encodeURIComponent(key), { method: 'POST', headers: auth, body: JSON.stringify(orders) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
  }

  const ready = REMOTE ? loadRemote() : Promise.resolve();

  let writing = Promise.resolve();
  function persist() {
    writing = writing
      .then(() => {
        const tmp = file + '.tmp';
        return fs.promises.writeFile(tmp, JSON.stringify(orders)).then(() => fs.promises.rename(tmp, file));
      })
      .then(() => (REMOTE ? pushRemote().catch((err) => console.error('cloud write failed:', err.message)) : null))
      .catch((err) => console.error('store write failed:', err.message));
    return writing;
  }

  return {
    ready,
    get: (id) => orders[id] || null,
    getByCard: (cardId) => (byCard[cardId] ? orders[byCard[cardId]] : null),
    all: () => Object.values(orders),
    put(order) {
      orders[order.id] = order;
      byCard[order.cardId] = order.id;
      return persist();
    },
    remove(id) {
      const o = orders[id];
      if (!o) return Promise.resolve();
      delete byCard[o.cardId];
      delete orders[id];
      return persist();
    }
  };
}

module.exports = createStore;
