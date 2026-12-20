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
    var rows = Object.create(null);

    return {
      isReady: function () { return true; },
      canWrite: canWriteFn,
      readRaw: async function (docId) {
        return Object.prototype.hasOwnProperty.call(rows, docId) ? rows[docId] : null;
      },
      writeRaw: async function (docId, rawJson) {
        if (!canWriteFn()) return { ok: false, paused: true };
        rows[docId] = rawJson;
        return { ok: true };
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
      writeRaw: async function (docId, rawJson, meta) {
        if (!canWrite()) return { ok: false, paused: true };
        var c = getClient();
        if (!c) return { ok: false, error: 'not connected to the cloud' };
        var m = meta || {};
        var up = await c.from('classes').upsert({
          id: docId,
          name: m.name || docId,
          grade: 'System',
          teacher: 'System',
          description: rawJson,
          archived: true,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });
        if (up && up.error) throw up.error;
        return { ok: true };
      }
    };
  }

  function createDocumentStore(deps) {
    var adapter = deps && deps.adapter;

    function isAvailable() {
      return !!(adapter && adapter.isReady() && (!adapter.canWrite || adapter.canWrite()));
    }

    async function load(docId) {
      if (!adapter || !docId) return null;
      var raw = await adapter.readRaw(docId);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    }

    async function save(docId, data, meta) {
      if (!adapter || !docId) return { saved: false, error: 'no adapter' };
      if (adapter.canWrite && !adapter.canWrite()) return { saved: false, paused: true };
      var res = await adapter.writeRaw(docId, JSON.stringify(data), meta);
      if (!res || !res.ok) return { saved: false, paused: !!(res && res.paused), error: res && res.error };
      return { saved: true, data: data };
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
      load: load,
      save: save,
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
