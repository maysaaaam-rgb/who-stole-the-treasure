/**
 * ENGLISH ADVENTURE ACADEMY — DEEP CLOUD DOCUMENT ADAPTER (js/cloud-document.js)
 *
 * Isolates non-cohort JSON document persistence behind one testable seam with two adapters:
 *   1. `createSupabaseClassesAdapter(getSupabase)` — production adapter using existing
 *      `public.classes` system rows (zero DB schema migration required; swapping to a
 *      dedicated table later is a 1-adapter change).
 *   2. `createMemoryAdapter()` — deterministic in-memory adapter for Node tests.
 *
 * Also exposes `isSystemDocumentRow(payload)` so Supabase Realtime ignores System/Sync
 * document updates instead of firing 7-table full sync storms on every shop/avatar change.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CloudDocument = api;
    root.cloudDocuments = api.createDocumentStore({
      adapter: api.createSupabaseClassesAdapter(function () {
        return root.AdventureSupabase || null;
      })
    });
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  function isSystemDocumentRow(payload) {
    if (!payload || typeof payload !== 'object') return false;
    var row = payload.new || payload.old || payload;
    if (!row || typeof row !== 'object') return false;
    var g = String(row.grade || '').toLowerCase();
    if (g === 'system' || g === 'sync') return true;
    var id = String(row.id || '');
    if (/^(?:class-(?:classroom-store|store|pupil-avatar|island|cloud-library|parent-reports|weekly|revision|journey|season)|island-)/i.test(id)) return true;
    return false;
  }

  function createMemoryAdapter(opts) {
    var o = opts || {};
    var canWriteFn = typeof o.canWrite === 'function' ? o.canWrite : function () { return true; };
    var rows = Object.create(null); // id -> { raw, updatedAt }
    var seq = 0;

    function nextStamp() {
      seq++;
      return new Date(Date.now() + seq).toISOString();
    }

    return {
      isReady: function () { return true; },
      canWrite: canWriteFn,
      readRaw: async function (docId) {
        return Object.prototype.hasOwnProperty.call(rows, docId) ? rows[docId].raw : null;
      },
      readWithMeta: async function (docId) {
        if (!Object.prototype.hasOwnProperty.call(rows, docId)) return { raw: null, updatedAt: null };
        return { raw: rows[docId].raw, updatedAt: rows[docId].updatedAt };
      },
      readRawBatch: async function (ids) {
        var out = {};
        (ids || []).forEach(function (id) {
          if (Object.prototype.hasOwnProperty.call(rows, id)) out[id] = rows[id].raw;
        });
        return out;
      },
      listByPrefix: async function (prefix) {
        var pre = String(prefix || '');
        return Object.keys(rows).filter(function (id) {
          return id.indexOf(pre) === 0;
        }).map(function (id) {
          return { id: id, raw: rows[id].raw, updatedAt: rows[id].updatedAt };
        });
      },
      writeRaw: async function (docId, rawJson) {
        if (!canWriteFn()) return { ok: false, paused: true };
        var stamp = nextStamp();
        rows[docId] = { raw: rawJson, updatedAt: stamp };
        return { ok: true, updatedAt: stamp };
      },
      writeRawBatch: async function (entries) {
        if (!canWriteFn()) return { ok: false, paused: true };
        var stamp = nextStamp();
        (entries || []).forEach(function (e) {
          if (e && e.id) rows[e.id] = { raw: e.raw, updatedAt: stamp };
        });
        return { ok: true, count: (entries || []).length };
      },
      compareAndWriteRaw: async function (docId, rawJson, expectedUpdatedAt) {
        if (!canWriteFn()) return { ok: false, paused: true };
        var existing = Object.prototype.hasOwnProperty.call(rows, docId) ? rows[docId] : null;
        if (expectedUpdatedAt) {
          if (!existing || existing.updatedAt !== expectedUpdatedAt) {
            return { ok: false, conflict: true };
          }
        } else if (existing) {
          return { ok: false, conflict: true };
        }
        var stamp = nextStamp();
        rows[docId] = { raw: rawJson, updatedAt: stamp };
        return { ok: true, updatedAt: stamp };
      }
    };
  }

  function createSupabaseClassesAdapter(getSupabaseFn) {
    function getService() {
      return typeof getSupabaseFn === 'function' ? getSupabaseFn() : null;
    }
    function getClient() {
      var svc = getService();
      if (!svc || !svc.isConfigured) return null;
      try { return svc.client || (svc._ensureClient && svc._ensureClient()) || null; } catch (e) { return null; }
    }
    function canWrite() {
      var svc = getService();
      if (!svc || !svc.isConfigured) return false;
      if (typeof svc._canWriteTeacherCloud === 'function') return svc._canWriteTeacherCloud();
      return true;
    }

    return {
      isReady: function () { return !!getClient(); },
      canWrite: canWrite,
      readRaw: async function (docId) {
        var c = getClient();
        if (!c || !canWrite()) return null;
        var res = await c.from('classes').select('description').eq('id', docId).maybeSingle();
        if (res && res.error) throw res.error;
        return res && res.data && res.data.description ? res.data.description : null;
      },
      readWithMeta: async function (docId) {
        var c = getClient();
        if (!c || !canWrite()) return { raw: null, updatedAt: null };
        var res = await c.from('classes').select('id,description,updated_at').eq('id', docId).maybeSingle();
        if (res && res.error) throw res.error;
        return {
          raw: res && res.data && res.data.description ? res.data.description : null,
          updatedAt: res && res.data ? (res.data.updated_at || null) : null
        };
      },
      readRawBatch: async function (ids) {
        var c = getClient();
        var list = Array.isArray(ids) ? ids.filter(Boolean) : [];
        if (!c || !canWrite() || !list.length) return {};
        var res = await c.from('classes').select('id,description').in('id', list);
        if (res && res.error) throw res.error;
        var out = {};
        (res && res.data || []).forEach(function (row) {
          if (row && row.id && row.description) out[row.id] = row.description;
        });
        return out;
      },
      listByPrefix: async function (prefix) {
        var c = getClient();
        if (!c || !canWrite() || !prefix) return [];
        var res = await c.from('classes').select('id,description,updated_at').like('id', String(prefix) + '%');
        if (res && res.error) throw res.error;
        return (res && Array.isArray(res.data) ? res.data : []).map(function (row) {
          return { id: row.id, raw: row.description || null, updatedAt: row.updated_at || null };
        });
      },
      writeRaw: async function (docId, rawJson, meta) {
        if (!canWrite()) return { ok: false, paused: true };
        var c = getClient();
        if (!c) return { ok: false, error: 'not connected to the cloud' };
        var m = meta || {};
        var nowIso = new Date().toISOString();
        var up = await c.from('classes').upsert({
          id: docId,
          name: m.name || docId,
          grade: 'System',
          teacher: 'System',
          description: rawJson,
          archived: true,
          updated_at: nowIso
        }, { onConflict: 'id' });
        if (up && up.error) throw up.error;
        return { ok: true, updatedAt: nowIso };
      },
      writeRawBatch: async function (entries) {
        if (!canWrite()) return { ok: false, paused: true };
        var c = getClient();
        if (!c) return { ok: false, error: 'not connected to the cloud' };
        var nowIso = new Date().toISOString();
        var rows = (entries || []).filter(function (e) { return e && e.id; }).map(function (e) {
          return {
            id: e.id,
            name: e.name || e.id,
            grade: 'System',
            teacher: 'System',
            description: e.raw,
            archived: true,
            updated_at: nowIso
          };
        });
        if (!rows.length) return { ok: true, count: 0 };
        var up = await c.from('classes').upsert(rows, { onConflict: 'id' });
        if (up && up.error) throw up.error;
        return { ok: true, count: rows.length };
      },
      compareAndWriteRaw: async function (docId, rawJson, expectedUpdatedAt, meta) {
        if (!canWrite()) return { ok: false, paused: true };
        var c = getClient();
        if (!c) return { ok: false, error: 'not connected to the cloud' };
        var m = meta || {};
        var nowIso = new Date().toISOString();
        var row = { description: rawJson, updated_at: nowIso };
        var upRes = expectedUpdatedAt
          ? await c.from('classes').update(row).eq('id', docId).eq('updated_at', expectedUpdatedAt).select('id')
          : await c.from('classes').insert(Object.assign({
              id: docId,
              name: m.name || docId,
              grade: 'System',
              teacher: 'System',
              archived: true
            }, row)).select('id');
        if (!upRes || upRes.error || !Array.isArray(upRes.data) || !upRes.data.length) {
          return { ok: false, conflict: true, error: (upRes && upRes.error) || null };
        }
        return { ok: true, updatedAt: nowIso };
      }
    };
  }

  function createDocumentStore(deps) {
    var adapter = deps && deps.adapter;

    function isAvailable() {
      return !!(adapter && adapter.isReady() && (!adapter.canWrite || adapter.canWrite()));
    }

    async function loadRaw(docId) {
      if (!adapter || !docId) return null;
      return adapter.readRaw(docId);
    }

    async function loadRawBatch(ids) {
      if (!adapter || typeof adapter.readRawBatch !== 'function') return {};
      return adapter.readRawBatch(ids);
    }

    async function saveRawBatch(entries) {
      if (!adapter || typeof adapter.writeRawBatch !== 'function') return { saved: false, error: 'no batch adapter' };
      if (adapter.canWrite && !adapter.canWrite()) return { saved: false, paused: true };
      var res = await adapter.writeRawBatch(entries);
      if (!res || !res.ok) return { saved: false, paused: !!(res && res.paused), error: res && res.error };
      return { saved: true, count: res.count || 0 };
    }

    async function load(docId) {
      var raw = await loadRaw(docId);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    }

    async function loadWithMeta(docId) {
      if (!adapter || !docId) return { data: null, updatedAt: null, raw: null };
      if (typeof adapter.readWithMeta === 'function') {
        var r = await adapter.readWithMeta(docId);
        var parsed = null;
        if (r && r.raw) { try { parsed = JSON.parse(r.raw); } catch (e) { parsed = null; } }
        return { data: parsed, updatedAt: (r && r.updatedAt) || null, raw: (r && r.raw) || null };
      }
      var raw = await loadRaw(docId);
      var p = null;
      if (raw) { try { p = JSON.parse(raw); } catch (e2) { p = null; } }
      return { data: p, updatedAt: null, raw: raw };
    }

    async function listByPrefix(prefix) {
      if (!adapter || typeof adapter.listByPrefix !== 'function' || !prefix) return [];
      var list = await adapter.listByPrefix(prefix);
      return (list || []).map(function (row) {
        var parsed = null;
        if (row && row.raw) { try { parsed = JSON.parse(row.raw); } catch (e) { parsed = null; } }
        return { id: row.id, data: parsed, raw: row.raw || null, updatedAt: row.updatedAt || null };
      });
    }

    async function save(docId, data, meta) {
      if (!adapter || !docId) return { saved: false, error: 'no adapter' };
      if (adapter.canWrite && !adapter.canWrite()) return { saved: false, paused: true };
      var res = await adapter.writeRaw(docId, JSON.stringify(data), meta);
      if (!res || !res.ok) return { saved: false, paused: !!(res && res.paused), error: res && res.error };
      return { saved: true, data: data, updatedAt: res.updatedAt || null };
    }

    async function compareAndSave(docId, data, expectedUpdatedAt, meta) {
      if (!adapter || !docId || typeof adapter.compareAndWriteRaw !== 'function') {
        return { saved: false, error: 'no cas adapter' };
      }
      if (adapter.canWrite && !adapter.canWrite()) return { saved: false, paused: true };
      var res = await adapter.compareAndWriteRaw(docId, JSON.stringify(data), expectedUpdatedAt, meta);
      if (!res || !res.ok) {
        return { saved: false, paused: !!(res && res.paused), conflict: !!(res && res.conflict), error: res && res.error };
      }
      return { saved: true, data: data, updatedAt: res.updatedAt || null };
    }

    async function mergeAndSave(docId, mergeFn, meta) {
      if (!adapter || !docId || typeof mergeFn !== 'function') return { saved: false, error: 'invalid args' };
      if (adapter.canWrite && !adapter.canWrite()) return { saved: false, paused: true };
      var remote = await load(docId);
      var merged = mergeFn(remote);
      if (merged === false || merged === undefined) {
        return { saved: false, skipped: true, remote: remote };
      }
      var res = await save(docId, merged, meta);
      return Object.assign({ remote: remote, data: merged }, res);
    }

    return {
      isAvailable: isAvailable,
      loadRaw: loadRaw,
      loadRawBatch: loadRawBatch,
      saveRawBatch: saveRawBatch,
      load: load,
      loadWithMeta: loadWithMeta,
      listByPrefix: listByPrefix,
      save: save,
      compareAndSave: compareAndSave,
      mergeAndSave: mergeAndSave
    };
  }

  return {
    isSystemDocumentRow: isSystemDocumentRow,
    createMemoryAdapter: createMemoryAdapter,
    createSupabaseClassesAdapter: createSupabaseClassesAdapter,
    createDocumentStore: createDocumentStore
  };
});
