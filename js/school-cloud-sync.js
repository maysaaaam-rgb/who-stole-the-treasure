/**
 * ENGLISH ADVENTURE ACADEMY — CLOUD SYNC COMPATIBILITY ALIAS (js/school-cloud-sync.js)
 *
 * The shallow pass-through facade was collapsed directly into `window.AdventureSupabase`
 * (`js/supabase-client.js`). This file preserves `window.SchoolCloudSync` as a direct
 * alias to `window.AdventureSupabase` so existing callers keep working without indirection.
 */
(function (root) {
  'use strict';
  if (root && root.AdventureSupabase) {
    root.SchoolCloudSync = root.AdventureSupabase;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
