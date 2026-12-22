/**
 * ENGLISH ADVENTURE ACADEMY — SUPABASE POSTGRESQL DATABASE CLIENT (v2.0)
 * 
 * Direct PostgreSQL client connecting via @supabase/supabase-js.
 * Serves as the single authoritative shared online cloud database for:
 *   - students table (complete student roster & profiles)
 *   - teacher_notes table (notes, feedback & diagnostic evidence)
 *   - assessment_results table (4-skill scores, mastery & comments)
 *   - xp_transactions table (audit ledger & rewards)
 *   - attendance_records table (daily roll calls)
 *   - classes table (cohort metadata)
 */

(function(root) {
  'use strict';

  // Production Supabase Configuration
  // Can be configured here directly, via window.SUPABASE_CONFIG, via URL params, or via UI settings dialog
  const CONFIG = {
    url: (root.SUPABASE_CONFIG && root.SUPABASE_CONFIG.url) || 'https://raraoopavipwypvgpuhe.supabase.co',
    anonKey: (root.SUPABASE_CONFIG && root.SUPABASE_CONFIG.anonKey) || 'sb_publishable_8A_Nu2aZRvySm4fzlcOA_A_L_sFckGO',
    projectId: (root.SUPABASE_CONFIG && root.SUPABASE_CONFIG.projectId) || 'raraoopavipwypvgpuhe'
  };

  const URL_STORAGE_KEY = 'eaa_supabase_url_v1';
  const KEY_STORAGE_KEY = 'eaa_supabase_key_v1';

  function _escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function canWriteTeacherCloud() {
    if (root.__eaa_offline_emergency === true) return false;
    if (root.TeacherAuth && typeof root.TeacherAuth.canSyncCloud === 'function') {
      return root.TeacherAuth.canSyncCloud();
    }
    return true;
  }

  class AdventureSupabaseService {
    constructor() {
      this.client = null;
      this.isConfigured = false;
      this.isSyncing = false;
      this.lastSyncTime = null;
      this.lastSyncStatus = 'idle'; // 'idle' | 'syncing' | 'success' | 'error'
      this.lastError = null;
      this.liveStatus = 'checking'; // 'connected' | 'offline' | 'error' | 'checking' | 'unconfigured'
      this.listeners = [];
      this._realtimeChannel = null;
      this._realtimeSyncTimer = null;
      this._realtimeSyncPending = false;
      this._syncInFlightPromise = null;
      this._activeStore = null;
      // The library is saved in the shared document. The old 'resources' table has other columns and refuses every row, so it is not used.
      this._resourcesTableUnavailable = true;

      // Automatically capture credentials from URL query parameters if provided (e.g. ?supabase_url=...&supabase_key=...)
      this._detectUrlCredentials();
      this.initClient();
      setTimeout(() => { this.checkLiveStatus(); }, 100);
    }

    _detectUrlCredentials() {
      try {
        if (typeof window !== 'undefined' && window.location && window.location.search) {
          const params = new URLSearchParams(window.location.search);
          const urlParam = params.get('supabase_url') || params.get('sb_url');
          const keyParam = params.get('supabase_key') || params.get('sb_key') || params.get('supabase_anon_key');

          if (urlParam && keyParam && urlParam.trim() && keyParam.trim()) {
            const cleanUrl = urlParam.trim();
            const cleanKey = keyParam.trim();
            // Security whitelist: only accept official HTTPS *.supabase.co endpoints
            if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cleanUrl)) {
              console.warn('[AdventureSupabase] Rejected non-Supabase URL parameter.');
              return;
            }
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(URL_STORAGE_KEY, cleanUrl);
              localStorage.setItem(KEY_STORAGE_KEY, cleanKey);
            }
            console.log('[AdventureSupabase] Loaded credentials from URL parameter.');
            // Clean URL query without page reload
            if (window.history && window.history.replaceState) {
              const cleanPath = window.location.pathname + (window.location.hash || '');
              window.history.replaceState({}, document.title, cleanPath);
            }
          }
        }
      } catch (e) {
        console.warn('[AdventureSupabase] URL credentials parse error:', e);
      }
    }

    getStoredCredentials() {
      try {
        if (typeof localStorage !== 'undefined') {
          const url = localStorage.getItem(URL_STORAGE_KEY) || CONFIG.url;
          const anonKey = localStorage.getItem(KEY_STORAGE_KEY) || CONFIG.anonKey;
          if (url && anonKey) return { url: url.trim(), anonKey: anonKey.trim() };
        }
      } catch (e) {}
      return { url: CONFIG.url, anonKey: CONFIG.anonKey };
    }

    setCredentials(url, anonKey) {
      const cleanUrl = (url || '').trim();
      const cleanKey = (anonKey || '').trim();
      try {
        if (typeof localStorage !== 'undefined') {
          if (cleanUrl) localStorage.setItem(URL_STORAGE_KEY, cleanUrl);
          else localStorage.removeItem(URL_STORAGE_KEY);
          if (cleanKey) localStorage.setItem(KEY_STORAGE_KEY, cleanKey);
          else localStorage.removeItem(KEY_STORAGE_KEY);
        }
      } catch (e) {}
      this.initClient(cleanUrl, cleanKey);
      this.notify();
    }

    initClient(customUrl, customKey) {
      const creds = (customUrl && customKey) ? { url: customUrl, anonKey: customKey } : this.getStoredCredentials();
      if (!creds.url || !creds.anonKey) {
        this.isConfigured = false;
        this.client = null;
        return;
      }

      // Check if Supabase JS SDK is loaded (from CDN or bundle)
      const createClientFn = (typeof root.supabase !== 'undefined' && root.supabase.createClient) 
        || (typeof root.createClient === 'function' ? root.createClient : null);

      if (createClientFn) {
        try {
          // Adaptive Auth Storage:
          // - Personal Trusted Device ('eaa_device_trust_v2' === 'trusted'): persists session in localStorage.
          // - Classroom Smartboard (default): isolates session strictly inside sessionStorage and scrubs localStorage.
          const adaptiveAuthStorage = {
            _isTrusted() {
              try { return typeof localStorage !== 'undefined' && localStorage.getItem('eaa_device_trust_v2') === 'trusted'; } catch (e) { return false; }
            },
            getItem(key) {
              try {
                if (this._isTrusted()) {
                  return localStorage.getItem(key) || (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null);
                }
                if (typeof localStorage !== 'undefined' && /^sb-.*-auth-token/i.test(key)) {
                  try { localStorage.removeItem(key); } catch (e) {}
                }
                return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
              } catch (e) { return null; }
            },
            setItem(key, value) {
              try {
                if (this._isTrusted()) {
                  localStorage.setItem(key, value);
                  if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, value);
                } else {
                  if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, value);
                  if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
                }
              } catch (e) {}
            },
            removeItem(key) {
              try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key); } catch (e) {}
              try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch (e) {}
            }
          };

          this.client = createClientFn(creds.url, creds.anonKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: adaptiveAuthStorage._isTrusted(),
              detectSessionInUrl: true,
              storage: adaptiveAuthStorage
            }
          });
          this.isConfigured = true;
          this.lastError = null;
          root.supabaseClient = this.client;
          console.log('[AdventureSupabase] Initialized Supabase client for:', creds.url);
          if (this._activeStore) {
            this.setupRealtimeSubscriptions(this._activeStore);
          }
        } catch (e) {
          console.error('[AdventureSupabase] Failed to initialize Supabase client:', e);
          this.client = null;
          this.isConfigured = false;
          this.lastError = e.message;
        }
      } else {
        console.warn('[AdventureSupabase] @supabase/supabase-js library not yet loaded.');
      }
    }

    subscribe(fn) {
      if (typeof fn === 'function') {
        this.listeners.push(fn);
        try { fn(this.getStatus()); } catch (e) {}
      }
      return () => {
        this.listeners = this.listeners.filter(l => l !== fn);
      };
    }

    notify() {
      const status = this.getStatus();
      this.listeners.forEach(fn => {
        try { fn(status); } catch (e) {}
      });
    }

    getStatus() {
      const creds = this.getStoredCredentials();
      const isPaused = Boolean(root.__eaa_offline_emergency === true);
      return {
        provider: 'Supabase PostgreSQL',
        isConfigured: this.isConfigured,
        isPaused,
        url: creds.url,
        endpoint: creds.url || 'Supabase Cloud Database',
        projectId: CONFIG.projectId || 'raraoopavipwypvgpuhe',
        liveStatus: this.liveStatus || (this.isConfigured ? 'connected' : 'unconfigured'),
        isSyncing: this.isSyncing,
        lastSyncTime: this.lastSyncTime,
        lastSyncStatus: isPaused ? 'paused' : this.lastSyncStatus,
        lastError: this.lastError
      };
    }

    /**
     * Actively pings the remote database to verify connectivity.
     * Updates this.liveStatus and notifies all subscribers.
     */
    async checkLiveStatus() {
      if (!this.isConfigured || !this.client) {
        this.liveStatus = 'unconfigured';
        this.notify();
        return this.liveStatus;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        this.liveStatus = 'offline';
        this.notify();
        return this.liveStatus;
      }

      if (root.__eaa_offline_emergency === true) {
        this.liveStatus = 'paused';
        this.notify();
        return this.liveStatus;
      }

      if (root.TeacherAuth && typeof root.TeacherAuth.canSyncCloud === 'function' && !root.TeacherAuth.canSyncCloud()) {
        this.liveStatus = 'locked';
        this.notify();
        return this.liveStatus;
      }

      try {
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 4000));
        const checkPromise = this.client.from('students').select('id').limit(1);
        const { data, error, status } = await Promise.race([checkPromise, timeoutPromise]);
        if (error || (status && status >= 400)) {
          console.warn('[AdventureSupabase] Live check returned non-critical status, running Local-First:', error ? error.message : status);
          this.liveStatus = 'local';
          this.lastError = error ? error.message : `HTTP ${status}`;
        } else {
          this.liveStatus = 'connected';
          this.lastError = null;
        }
      } catch (err) {
        console.warn('[AdventureSupabase] Live check bypassed, running in Local-First mode:', err.message);
        this.liveStatus = 'local';
        this.lastError = err.message;
      }

      this.notify();
      return this.liveStatus;
    }

    _ensureClient() {
      if (!this.client) this.initClient();
      if (!this.client) {
        throw new Error('Supabase is not configured. Please connect your Supabase database in Settings or provide URL & Public Anon Key.');
      }
      return this.client;
    }

    /**
     * Connection health check utility
     */
    async testConnection(customUrl, customKey) {
      const createClientFn = (typeof root.supabase !== 'undefined' && root.supabase.createClient) 
        || (typeof root.createClient === 'function' ? root.createClient : null);

      if (!createClientFn) {
        return { success: false, error: 'Supabase JS SDK library not loaded' };
      }

      const url = customUrl || this.getStoredCredentials().url;
      const key = customKey || this.getStoredCredentials().anonKey;
      if (!url || !key) {
        return { success: false, error: 'Missing Supabase URL or Anon Key' };
      }

      try {
        const testClient = createClientFn(url, key, { auth: { persistSession: false } });
        const start = Date.now();
        const { data, count, error, status } = await testClient.from('students').select('id', { count: 'exact' }).limit(1);
        const latencyMs = Date.now() - start;

        if (error || (status && status >= 400)) {
          const errCode = error && error.code ? `[${error.code}] ` : '';
          const errMsg = error && error.message ? error.message : `HTTP status ${status}`;
          const errDetails = error && error.details ? ` (${error.details})` : '';
          const errHint = error && error.hint ? ` Hint: ${error.hint}` : '';
          let guidance = '';
          if (error && (error.code === 'PGRST205' || errMsg.includes('schema cache'))) {
            guidance = ' · Table "public.students" does not exist in Supabase. Run sql/supabase_schema.sql in Supabase SQL Editor.';
          } else if (error && (error.code === '42501' || errMsg.includes('permission denied'))) {
            guidance = ' · Permission denied under Row Level Security. Run RLS policies in sql/supabase_schema.sql.';
          }
          return { 
            success: false, 
            error: `${errCode}${errMsg}${errDetails}${errHint}${guidance}`,
            code: error ? error.code : null,
            status 
          };
        }
        return { success: true, latencyMs, count: typeof count === 'number' ? count : (data ? data.length : 0) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    // =========================================================================
    // 1. STUDENTS CRUD (Full student roster & attributes in PostgreSQL)
    // =========================================================================
    _canWriteTeacherCloud() {
      return canWriteTeacherCloud();
    }

    async saveStudent(student) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, error: 'Cloud writes paused until verified online' };
      if (!student || !student.id) return { success: false, error: 'Invalid student' };
      const client = this._ensureClient();
      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      const row = toSupabaseRecord(student);

      // XP SAFETY: a save may only change the cloud's XP in the way the teacher meant it.
      //  - an award or a deduction adds to / takes from the number that is IN THE CLOUD right now,
      //    so a device whose copy is a little behind can no longer save its older number over a newer one;
      //  - typing an exact number (or voiding an award) is a deliberate teacher change and is written as typed;
      //  - any other save (a monster change, a name edit...) never lowers the cloud's XP or shortens its history.
      const intent = _xpIntentOf(student);
      if (!(intent && intent.absolute)) {
        try {
          const cur = await client.from('students').select('xp,extra_data').eq('id', row.id).maybeSingle();
          const c = cur && cur.data;
          if (c && typeof c.xp === 'number') {
            const safe = _resolveXp(student, row.xp, c.xp);
            if (safe !== row.xp) {
              row.xp = safe;
              row.level = _cloudStageFor(Object.assign({}, student, { xp: safe })).curLvl;
            }
            // keep the newer stamp and the longer history, so no other device thinks its older number is the newest
            const cStamp = Date.parse((c.extra_data && c.extra_data.xpUpdatedAt) || '') || 0;
            if (safe === c.xp && cStamp > (Date.parse(row.extra_data.xpUpdatedAt || '') || 0)) row.extra_data.xpUpdatedAt = c.extra_data.xpUpdatedAt;
            const ch = c.extra_data && c.extra_data.xpHistory;
            if (Array.isArray(ch) && ch.length > (row.extra_data.xpHistory || []).length) row.extra_data.xpHistory = ch;
            if (!row.extra_data.avatarUrl && c.extra_data && c.extra_data.avatarUrl) row.extra_data.avatarUrl = c.extra_data.avatarUrl;
            if (!row.extra_data.avatarPoses && c.extra_data && c.extra_data.avatarPoses) row.extra_data.avatarPoses = c.extra_data.avatarPoses;
            _healLocalXp(student, row.xp);
          }
        } catch (e) { /* if the check cannot run, the save below still never uses a stale number silently: see _safeXp */ }
      }

      try {
        const { data, error } = await client
          .from('students')
          .upsert(row, { onConflict: 'id' })
          .select();

        this.isSyncing = false;
        if (error) {
          // If error is caused by missing column in an older table schema, try fallback row
          if (error.message && (error.message.includes('column') || error.message.includes('schema'))) {
            const fallbackRow = {
              id: row.id,
              student_id_number: row.student_id_number,
              first_name: row.first_name,
              last_name: row.last_name,
              class_id: row.class_id,
              xp: row.xp,
              level: row.level,
              streak_days: row.streak_days,
              latest_teacher_note: row.latest_teacher_note,
              manual_cefr_overrides: row.manual_cefr_overrides,
              monster_profile: row.monster_profile,
              updated_at: row.updated_at
            };
            const fallbackRes = await client.from('students').upsert(fallbackRow, { onConflict: 'id' }).select();
            if (fallbackRes.error) throw fallbackRes.error;
          } else {
            throw error;
          }
        }

        this.lastSyncStatus = 'success';
        this.lastSyncTime = new Date().toISOString();
        this.notify();
        return { success: true, student: data && data[0] ? fromSupabaseRecord(data[0]) : student };
      } catch (err) {
        this.isSyncing = false;
        this.lastSyncStatus = 'error';
        const errDetails = err.details ? ` (${err.details})` : '';
        const errHint = err.hint ? ` Hint: ${err.hint}` : '';
        const fullErrMsg = (err.code ? `[${err.code}] ` : '') + (err.message || 'Unknown Supabase error') + errDetails + errHint;
        this.lastError = fullErrMsg;
        this.notify();
        console.error('[AdventureSupabase] saveStudent error:', fullErrMsg, err);
        throw new Error('Supabase saveStudent error: ' + fullErrMsg);
      }
    }

    async getStudents() {
      if (!this._canWriteTeacherCloud()) return [];
      const client = this._ensureClient();
      const { data, error } = await client.from('students').select('*').order('first_name', { ascending: true });
      if (error) {
        const fullErrMsg = (error.code ? `[${error.code}] ` : '') + (error.message || 'Error fetching students');
        throw new Error('Supabase getStudents error: ' + fullErrMsg);
      }

      // Transform rows to match store format
      return (data || []).map(fromSupabaseRecord);
    }

    async deleteStudent(studentId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!studentId) return { success: false };
      const client = this._ensureClient();
      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      try {
        const { error } = await client.from('students').delete().eq('id', String(studentId));
        this.isSyncing = false;
        if (error) throw error;
        this.lastSyncStatus = 'success';
        this.lastSyncTime = new Date().toISOString();
        this.notify();
        return { success: true };
      } catch (err) {
        this.isSyncing = false;
        this.lastSyncStatus = 'error';
        const errDetails = err.details ? ` (${err.details})` : '';
        const errHint = err.hint ? ` Hint: ${err.hint}` : '';
        const fullErrMsg = (err.code ? `[${err.code}] ` : '') + (err.message || 'Unknown Supabase error') + errDetails + errHint;
        this.lastError = fullErrMsg;
        this.notify();
        console.error('[AdventureSupabase] deleteStudent error:', fullErrMsg, err);
        throw new Error('Supabase deleteStudent error: ' + fullErrMsg);
      }
    }

    // =========================================================================
    // 2. TEACHER NOTES TABLE (PostgreSQL)
    // =========================================================================
    async saveTeacherNote(note) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!note || !note.id) return { success: false, error: 'Invalid note payload' };
      const client = this._ensureClient();
      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      const row = {
        id: String(note.id),
        student_id: String(note.studentId),
        text: String(note.text || ''),
        author: note.author || 'Mr. Maysam',
        date: note.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await client
        .from('teacher_notes')
        .upsert(row, { onConflict: 'id' })
        .select();

      this.isSyncing = false;
      if (error) {
        this.lastSyncStatus = 'error';
        this.lastError = error.message;
        this.notify();
        throw new Error('Supabase teacher_notes error: ' + error.message);
      }

      this.lastSyncStatus = 'success';
      this.lastSyncTime = new Date().toISOString();
      this.notify();
      return { success: true, note: data && data[0] ? data[0] : row };
    }

    async getTeacherNotes(studentId = null) {
      const client = this._ensureClient();
      let query = client.from('teacher_notes').select('*').order('updated_at', { ascending: false });
      if (studentId) {
        query = query.eq('student_id', String(studentId));
      }
      const { data, error } = await query;
      if (error) throw new Error('Supabase getTeacherNotes error: ' + error.message);
      return data || [];
    }

    async deleteTeacherNote(noteId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!noteId) return { success: false };
      const client = this._ensureClient();
      const { error } = await client.from('teacher_notes').delete().eq('id', String(noteId));
      if (error) throw new Error('Supabase deleteTeacherNote error: ' + error.message);
      return { success: true };
    }

    // =========================================================================
    // 3. ASSESSMENT RESULTS TABLE (PostgreSQL)
    // =========================================================================
    async saveAssessments(submissionsArray) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, count: 0 };
      if (!Array.isArray(submissionsArray) || submissionsArray.length === 0) return { success: true, count: 0 };
      const client = this._ensureClient();
      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      const rows = submissionsArray.map(sub => {
        const id = sub.id || (sub.studentId + '_' + sub.progressCheckId);
        const scores = sub.scores || {};
        const rScore = (scores.reading && scores.reading.correct !== undefined) ? scores.reading.correct : 0;
        const lScore = (scores.listening && scores.listening.correct !== undefined) ? scores.listening.correct : 0;
        const wScore = (scores.writing && scores.writing.correct !== undefined) ? scores.writing.correct : 0;
        const sScore = (scores.speaking && scores.speaking.correct !== undefined) ? scores.speaking.correct : 0;
        const rawTotal = (sub.rawTotal !== undefined) ? sub.rawTotal : (rScore + lScore + wScore + sScore);

        return {
          id: id,
          student_id: String(sub.studentId),
          class_id: String(sub.classId || 'class-4a'),
          book_id: sub.bookId || 'book-global-readings-3',
          unit_id: sub.unitId || 'unit-gr3-1',
          assessment_id: sub.progressCheckId || 'progress-check-gr3-u1',
          reading_score: rScore,
          listening_score: lScore,
          writing_score: wScore,
          speaking_score: sScore,
          total_score: rawTotal,
          max_score: sub.maxRawTotal || 40,
          mastery: sub.mastery || (rawTotal >= 34 ? 'Strong' : rawTotal >= 28 ? 'Secure' : rawTotal >= 20 ? 'Developing' : 'Needs Support'),
          xp_earned: Math.round(rawTotal * 10),
          teacher_note: sub.notes || sub.teacherComment || '',
          date: sub.date || new Date().toISOString().split('T')[0],
          display_date: sub.displayDate || 'September 2026',
          updated_at: new Date().toISOString()
        };
      });

      const { data, error } = await client
        .from('assessment_results')
        .upsert(rows, { onConflict: 'id' })
        .select();

      this.isSyncing = false;
      if (error) {
        this.lastSyncStatus = 'error';
        this.lastError = error.message;
        this.notify();
        throw new Error('Supabase assessment_results error: ' + error.message);
      }

      this.lastSyncStatus = 'success';
      this.lastSyncTime = new Date().toISOString();
      this.notify();
      return { success: true, count: rows.length, data };
    }

    async getAssessments(assessmentId = null, studentId = null) {
      const client = this._ensureClient();
      let query = client.from('assessment_results').select('*').order('updated_at', { ascending: false });
      if (assessmentId) query = query.eq('assessment_id', assessmentId);
      if (studentId) query = query.eq('student_id', String(studentId));
      const { data, error } = await query;
      if (error) throw new Error('Supabase getAssessments error: ' + error.message);
      return data || [];
    }

    async deleteAssessment(studentId, checkId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      const client = this._ensureClient();
      const id = studentId + '_' + checkId;
      const { error } = await client.from('assessment_results').delete().eq('id', id);
      if (error) throw new Error('Supabase deleteAssessment error: ' + error.message);
      return { success: true };
    }

    // =========================================================================
    // 4. XP AUDIT LEDGER (PostgreSQL)
    // =========================================================================
    async saveXPTransaction(tx) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!tx || !tx.id || !tx.studentId) return { success: false };
      const client = this._ensureClient();
      const row = {
        id: String(tx.id),
        student_id: String(tx.studentId),
        amount: parseInt(tx.amount, 10) || 0,
        reason: tx.reason || 'Classroom award',
        category: tx.category || 'positive',
        icon: tx.icon || '⭐',
        date: tx.date || 'September 2026',
        timestamp: tx.timestamp || new Date().toISOString(),
        source: tx.source || 'manual',
        source_id: tx.sourceId || null,
        class_id: tx.classId || null,
        status: tx.status || 'active'
      };

      const { data, error } = await client
        .from('xp_transactions')
        .upsert(row, { onConflict: 'id' });

      if (error) throw new Error('Supabase xp_transactions error: ' + error.message);
      return { success: true, transaction: row };
    }

    async getXPTransactions(studentId = null, limit = null) {
      const client = this._ensureClient();
      // Paginated fetch in 500-row chunks so >500 ledger rows are never silently truncated.
      const pageSize = 500;
      const maxRows = (typeof limit === 'number' && limit > 0) ? limit : 20000;
      const all = [];
      for (let offset = 0; offset < maxRows; offset += pageSize) {
        const end = Math.min(offset + pageSize - 1, maxRows - 1);
        let query = client
          .from('xp_transactions')
          .select('*')
          .order('timestamp', { ascending: false })
          .order('id', { ascending: true })
          .range(offset, end);
        if (studentId) query = query.eq('student_id', String(studentId));
        const { data, error } = await query;
        if (error) throw new Error('Supabase getXPTransactions error: ' + error.message);
        const batch = data || [];
        all.push(...batch);
        if (batch.length < (end - offset + 1)) break;
      }
      return all;
    }

    async getAttendanceRecords(limit = null) {
      const client = this._ensureClient();
      const pageSize = 1000;
      const maxRows = (typeof limit === 'number' && limit > 0) ? limit : 20000;
      const all = [];
      for (let offset = 0; offset < maxRows; offset += pageSize) {
        const end = Math.min(offset + pageSize - 1, maxRows - 1);
        const { data, error } = await client
          .from('attendance_records')
          .select('*')
          .order('date', { ascending: false })
          .order('id', { ascending: true })
          .range(offset, end);
        if (error) throw new Error('Supabase getAttendanceRecords error: ' + error.message);
        const batch = data || [];
        all.push(...batch);
        if (batch.length < (end - offset + 1)) break;
      }
      return all;
    }

    async deleteXPTransaction(txId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!txId) return { success: false };
      const client = this._ensureClient();
      const { error } = await client.from('xp_transactions').delete().eq('id', String(txId));
      if (error) throw new Error('Supabase deleteXPTransaction error: ' + error.message);
      return { success: true };
    }

    async saveXPTransactions(transactionsArray) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, count: 0 };
      if (!Array.isArray(transactionsArray) || transactionsArray.length === 0) return { success: true, count: 0 };
      const client = this._ensureClient();
      const rows = transactionsArray.map(tx => ({
        id: String(tx.id),
        student_id: String(tx.studentId),
        amount: parseInt(tx.amount || tx.points || tx.xp, 10) || 0,
        reason: tx.reason || 'Classroom award',
        category: tx.category || 'positive',
        icon: tx.icon || '⭐',
        date: tx.date || 'September 2026',
        timestamp: tx.timestamp || new Date().toISOString(),
        source: tx.source || 'manual',
        source_id: tx.sourceId || null,
        class_id: tx.classId || null,
        status: tx.status || 'active'
      }));
      const { error } = await client.from('xp_transactions').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error('Supabase xp_transactions error: ' + error.message);
      return { success: true, count: rows.length };
    }

    // =========================================================================
    // 5. ATTENDANCE (PostgreSQL)
    // =========================================================================
    async saveAttendance(recordsArray) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!Array.isArray(recordsArray) || recordsArray.length === 0) return { success: true };
      const client = this._ensureClient();
      const rows = recordsArray.map(rec => ({
        id: rec.id || ('att-' + rec.studentId + '-' + rec.date),
        student_id: String(rec.studentId),
        class_id: String(rec.classId || ''),
        date: String(rec.date),
        status: String(rec.status || 'present'),
        created_at: new Date().toISOString()
      }));

      const { error } = await client.from('attendance_records').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error('Supabase attendance error: ' + error.message);
      return { success: true, count: rows.length };
    }

    // =========================================================================
    // 5B. CLASSES COHORT TABLE (PostgreSQL)
    // =========================================================================
    async saveClass(cls) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!cls || !cls.id) return { success: false, error: 'Invalid class' };
      const client = this._ensureClient();
      const row = {
        id: String(cls.id),
        name: String(cls.name || 'Class'),
        grade: String(cls.grade || 'Grade 3'),
        teacher: String(cls.teacher || 'Mr. Maysam'),
        primary_book_id: String(cls.primaryBookId || ''),
        academic_year: String(cls.academicYear || '2026–2027'),
        cefr_target: String(cls.cefrTarget || 'A1'),
        room: String(cls.room || ''),
        schedule: String(cls.schedule || ''),
        description: String(cls.description || ''),
        archived: Boolean(cls.archived),
        updated_at: new Date().toISOString()
      };
      const { data, error } = await client.from('classes').upsert(row, { onConflict: 'id' }).select();
      if (error) {
        const fullErrMsg = (error.code ? `[${error.code}] ` : '') + (error.message || 'Error saving class');
        throw new Error('Supabase saveClass error: ' + fullErrMsg);
      }
      return { success: true, class: data && data[0] ? data[0] : row };
    }

    async getClasses() {
      if (!this._canWriteTeacherCloud()) return [];
      const client = this._ensureClient();
      const { data, error } = await client.from('classes').select('*').not('grade', 'in', '(System,Sync)').order('name', { ascending: true });   // hidden sync rows (avatars, faces, stores) are not classes and can be large
      if (error) throw new Error('Supabase getClasses error: ' + error.message);
      return (data || []).map(row => ({
        id: row.id,
        name: row.name,
        grade: row.grade,
        teacher: row.teacher,
        primaryBookId: row.primary_book_id,
        academicYear: row.academic_year,
        cefrTarget: row.cefr_target,
        room: row.room,
        schedule: row.schedule,
        description: row.description,
        archived: Boolean(row.archived)
      }));
    }

    async deleteClass(classId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!classId) return { success: false };
      const client = this._ensureClient();
      const { error } = await client.from('classes').delete().eq('id', String(classId));
      if (error) throw new Error('Supabase deleteClass error: ' + error.message);
      return { success: true };
    }

    // =========================================================================
    // 6. EDUCATIONAL RESOURCES & LIBRARY (PostgreSQL / Supabase)
    // =========================================================================
    _formatResourceRow(resource) {
      if (!resource) return null;
      const stableId = resource.id || ('res-' + Date.now());
      return {
        id: String(stableId),
        title: String(resource.title || 'Untitled Resource'),
        type: String(resource.type || 'game'),
        category: String(resource.category || 'Classroom Game'),
        description: String(resource.description || ''),
        cefr_level: String(resource.cefr_level || resource.cefrLevel || resource.level || 'A1'),
        target_age: String(resource.target_age || resource.age || resource.ages || '7–9'),
        grade: String(resource.grade || (Array.isArray(resource.grades) ? resource.grades[0] : '') || 'Grade 3'),
        duration: parseInt(resource.duration || resource.estimatedMinutes, 10) || 30,
        topic: String(resource.topic || (Array.isArray(resource.topics) && resource.topics[0]) || ''),
        topics: Array.isArray(resource.topics) ? resource.topics : (resource.topic ? [resource.topic] : []),
        route: String(resource.route || ''),
        skills: Array.isArray(resource.skills) ? resource.skills : ['Speaking', 'Vocabulary'],
        objectives: Array.isArray(resource.objectives) ? resource.objectives : (resource.learningObjectives || ['Communicative practice']),
        thumbnail: resource.thumbnail || null,
        worksheet: resource.worksheet || resource.worksheetRoute || null,
        teacher_guide: Boolean(resource.teacherGuide || resource.teacher_guide),
        featured: Boolean(resource.featured),
        archived: Boolean(resource.archived),
        created_at: resource.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: resource.created_by || 'teacher',
        status: resource.status || 'active',
        extra_data: resource.extra_data || {}
      };
    }

    async saveResource(resource) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!resource) return { success: false, error: 'Invalid resource' };
      const client = this._ensureClient();
      const row = this._formatResourceRow(resource);
      const timestamp = new Date().toISOString();

      // 1. Attempt writing to dedicated public.resources table
      if (!this._resourcesTableUnavailable) {
        try {
          const { data, error } = await client.from('resources').upsert(row, { onConflict: 'id' }).select();
          if (!error) {
            console.log('[AdventureSupabase] Successfully saved resource to public.resources:', row.id);
            await this._saveResourceToSharedCohort(row).catch(() => {});
            resource.cloudStatus = 'saved';
            resource.cloudSyncedAt = timestamp;
            resource.cloudSynced = true;
            return { success: true, resource: row, table: 'resources' };
          }
          if (error.code === 'PGRST116' || error.code === '404' || error.code === 'PGRST205' || error.status === 404 || error.message?.includes('not found') || error.message?.includes('schema cache')) {
            this._resourcesTableUnavailable = true;
          } else {
            console.warn('[AdventureSupabase] saveResource warning:', error.message);
          }
        } catch (err) {
          this._resourcesTableUnavailable = true;
        }
      }

      // 2. Resilient fallback adapter: save to shared cloud cohort so cross-device sync works immediately
      await this._saveResourceToSharedCohort(row);
      resource.cloudStatus = 'saved';
      resource.cloudSyncedAt = timestamp;
      resource.cloudSynced = true;
      return { success: true, resource: row, table: 'shared_cohort_fallback', fallback: true };
    }

    async _saveResourceToSharedCohort(row) {
      const SYNC_ID = 'class-cloud-library-sync';
      const docs = (typeof window !== 'undefined' && window.cloudDocuments) || null;
      if (docs && typeof docs.mergeAndSave === 'function') {
        const res = await docs.mergeAndSave(SYNC_ID, (remote) => {
          const list = Array.isArray(remote) ? remote.slice() : [];
          const idx = list.findIndex(r => r.id === row.id);
          if (idx !== -1) list[idx] = row;
          else list.unshift(row);
          return list;
        }, { name: 'Cloud Library Shared Store' });
        if (!res || !res.saved) {
          throw new Error('Fallback cloud cohort save failed: ' + ((res && res.error) || 'paused'));
        }
        return { success: true };
      }
      const client = this._ensureClient();
      let existingResources = [];
      try {
        const { data } = await client.from('classes').select('description').eq('id', SYNC_ID).maybeSingle();
        if (data && data.description) {
          existingResources = JSON.parse(data.description);
          if (!Array.isArray(existingResources)) existingResources = [];
        }
      } catch (e) {
        existingResources = [];
      }

      const idx = existingResources.findIndex(r => r.id === row.id);
      if (idx !== -1) {
        existingResources[idx] = row;
      } else {
        existingResources.unshift(row);
      }

      const syncRow = {
        id: SYNC_ID,
        name: 'Cloud Library Shared Store',
        grade: 'System',
        teacher: 'System',
        description: JSON.stringify(existingResources),
        archived: true,
        updated_at: new Date().toISOString()
      };

      const { error } = await client.from('classes').upsert(syncRow, { onConflict: 'id' });
      if (error) {
        throw new Error('Fallback cloud cohort save failed: ' + error.message);
      }
      return { success: true };
    }

    async getResources(includeArchived = false) {
      if (!this._canWriteTeacherCloud()) return [];
      if (this._resourcesTableUnavailable) {
        return this._getResourcesFromSharedCohort(includeArchived);
      }
      const client = (typeof window !== 'undefined' && window.supabaseClient) || this._ensureClient();
      try {
        let query = client.from('resources').select('*');
        if (!includeArchived) query = query.eq('archived', false);
        const { data: resources, error: resErr } = await query;

        if (resErr) {
          if (resErr.code === 'PGRST116' || resErr.code === '404' || resErr.code === 'PGRST205' || resErr.status === 404 || resErr.message?.includes('not found') || resErr.message?.includes('schema cache')) {
            if (!this._resourcesTableUnavailable) {
              console.warn("[AdventureSupabase] 'resources' table not active in cloud. Skipping resource sync.");
            }
            this._resourcesTableUnavailable = true;
          } else {
            console.warn("[AdventureSupabase] Resource sync warning:", resErr.message);
          }
        } else if (Array.isArray(resources) && resources.length > 0) {
          return resources;
        }
      } catch (err) {
        if (!this._resourcesTableUnavailable) {
          console.warn("[AdventureSupabase] 'resources' table not active in cloud. Skipping resource sync.");
        }
        this._resourcesTableUnavailable = true;
      }

      // Fallback adapter
      return this._getResourcesFromSharedCohort(includeArchived);
    }

    async _getResourcesFromSharedCohort(includeArchived = false) {
      const SYNC_ID = 'class-cloud-library-sync';
      const docs = (typeof window !== 'undefined' && window.cloudDocuments) || null;
      try {
        let items = null;
        if (docs && typeof docs.load === 'function') {
          items = await docs.load(SYNC_ID);
        } else {
          const client = this._ensureClient();
          const { data, error } = await client.from('classes').select('description').eq('id', SYNC_ID).maybeSingle();
          if (error || !data || !data.description) return [];
          items = JSON.parse(data.description);
        }
        if (!Array.isArray(items)) return [];
        return includeArchived ? items : items.filter(r => !r.archived);
      } catch (e) {
        return [];
      }
    }

    async deleteResource(id) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!id) return { success: false };
      const client = this._ensureClient();
      if (!this._resourcesTableUnavailable) {
        try {
          await client.from('resources').delete().eq('id', String(id));
        } catch (e) {}
      }
      // Also update fallback cohort if present
      try {
        const SYNC_ID = 'class-cloud-library-sync';
        const docs = (typeof window !== 'undefined' && window.cloudDocuments) || null;
        if (docs && typeof docs.mergeAndSave === 'function') {
          await docs.mergeAndSave(SYNC_ID, (remote) => {
            if (!Array.isArray(remote)) return false;
            return remote.filter(r => r.id !== String(id));
          }, { name: 'Cloud Library Shared Store' });
        } else {
          const { data } = await client.from('classes').select('description').eq('id', SYNC_ID).maybeSingle();
          if (data && data.description) {
            let items = JSON.parse(data.description);
            if (Array.isArray(items)) {
              items = items.filter(r => r.id !== String(id));
              await client.from('classes').upsert({
                id: SYNC_ID,
                name: 'Cloud Library Shared Store',
                grade: 'System',
                teacher: 'System',
                description: JSON.stringify(items),
                archived: true,
                updated_at: new Date().toISOString()
              }, { onConflict: 'id' });
            }
          }
        }
      } catch (e) {}
      return { success: true };
    }

    async archiveResource(id) {
      return this.saveResource({ id, archived: true });
    }

    async migrateLocalResourcesToCloud(store) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      const targetStore = store || this._activeStore || (typeof window !== 'undefined' ? (window.store || window.schoolStore) : null);
      if (!targetStore) return { success: false, reason: 'no_store' };

      const client = this._ensureClient();
      const localResources = targetStore.getResources ? targetStore.getResources(true) : ((targetStore.state && targetStore.state.resources) || []);
      
      let existingCloud = [];
      try {
        existingCloud = await this.getResources(true);
      } catch (e) {
        existingCloud = [];
      }

      const mergedMap = new Map();
      (existingCloud || []).forEach(r => {
        if (r && r.id) mergedMap.set(r.id, r);
      });

      const formattedRows = [];
      const timestamp = new Date().toISOString();

      localResources.forEach(res => {
        const row = this._formatResourceRow(res);
        if (row) {
          formattedRows.push(row);
          mergedMap.set(row.id, row);
          res.cloudStatus = 'saved';
          res.cloudSyncedAt = timestamp;
          res.cloudSynced = true;
        }
      });

      const allMerged = Array.from(mergedMap.values());
      const SYNC_ID = 'class-cloud-library-sync';

      // 1. Save atomic batch to shared cloud cohort
      const docs = (typeof window !== 'undefined' && window.cloudDocuments) || null;
      if (docs && typeof docs.save === 'function') {
        const batchRes = await docs.save(SYNC_ID, allMerged, { name: 'Cloud Library Shared Store' });
        if (!batchRes || !batchRes.saved) {
          console.error('[AdventureSupabase] Batch cloud sync failed:', batchRes && batchRes.error);
          return { success: false, error: (batchRes && batchRes.error) || 'paused' };
        }
      } else {
        const syncRow = {
          id: SYNC_ID,
          name: 'Cloud Library Shared Store',
          grade: 'System',
          teacher: 'System',
          description: JSON.stringify(allMerged),
          archived: true,
          updated_at: timestamp
        };

        const { error: batchError } = await client.from('classes').upsert(syncRow, { onConflict: 'id' });
        if (batchError) {
          console.error('[AdventureSupabase] Batch cloud sync failed:', batchError);
          return { success: false, error: batchError.message };
        }
      }

      // 2. Best-effort push to public.resources table if available
      if (!this._resourcesTableUnavailable) {
        try {
          const { error: upsertErr } = await client.from('resources').upsert(formattedRows, { onConflict: 'id' });
          if (upsertErr && (upsertErr.code === 'PGRST116' || upsertErr.code === '404' || upsertErr.code === 'PGRST205' || upsertErr.status === 404 || upsertErr.message?.includes('not found') || upsertErr.message?.includes('schema cache'))) {
            this._resourcesTableUnavailable = true;
          }
        } catch (e) {
          this._resourcesTableUnavailable = true;
        }
      }

      // 3. Persist local store
      if (typeof targetStore.saveState === 'function') {
        targetStore.saveState();
      }

      console.log(`[AdventureSupabase] Cloud sync complete: ${allMerged.length} total online games/resources.`);
      return {
        success: true,
        found: localResources.length,
        newUploads: formattedRows.length,
        alreadyOnline: allMerged.length,
        updated: formattedRows.length,
        failed: 0,
        totalCloud: allMerged.length,
        errors: []
      };
    }

    // =========================================================================
    // 7. REALTIME MULTI-DEVICE SUBSCRIPTIONS
    // =========================================================================
    setupRealtimeSubscriptions(store) {
      if (!store) return;
      this._activeStore = store;
      if (!this.client || !this.isConfigured) return;

      // Clean up previous subscription & pending debounce timer if any
      if (this._realtimeSyncTimer) {
        clearTimeout(this._realtimeSyncTimer);
        this._realtimeSyncTimer = null;
      }
      this._realtimeSyncPending = false;
      if (this._realtimeChannel) {
        try { this.client.removeChannel(this._realtimeChannel); } catch (e) {}
        this._realtimeChannel = null;
      }

      const scheduleRealtimeSync = () => {
        if (this.isSyncing) {
          this._realtimeSyncPending = true;
          return;
        }
        if (this._realtimeSyncTimer) clearTimeout(this._realtimeSyncTimer);
        this._realtimeSyncTimer = setTimeout(() => {
          this._realtimeSyncTimer = null;
          this.syncAllWithStore(store).catch(err => {
            console.warn('[AdventureSupabase] Realtime sync-back error:', err);
          });
        }, 2000);
      };

      try {
        const channel = this.client.channel('adventure-realtime-all');

        // Listen to all public schema table changes including resources (if available)
        const tables = ['classes', 'students', 'teacher_notes', 'assessment_results', 'xp_transactions', 'attendance_records'];
        if (!this._resourcesTableUnavailable) tables.push('resources');
        tables.forEach(tableName => {
          channel.on('postgres_changes', { event: '*', schema: 'public', table: tableName }, payload => {
            // Suppress full 7-table Realtime sync storms caused by non-cohort CloudDocument KV rows in public.classes
            if (tableName === 'classes') {
              const isSys = (root.CloudDocument && typeof root.CloudDocument.isSystemDocumentRow === 'function')
                ? root.CloudDocument.isSystemDocumentRow(payload)
                : Boolean(payload && ((payload.new && (payload.new.grade === 'System' || payload.new.grade === 'Sync')) || (payload.old && (payload.old.grade === 'System' || payload.old.grade === 'Sync'))));
              if (isSys) return;
            }
            console.log(`[AdventureSupabase:Realtime] ${tableName} event:`, payload.eventType);
            // Debounce store sync so batch XP/attendance writes trigger 1 sync instead of N parallel full downloads
            scheduleRealtimeSync();
          });
        });

        channel.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log('[AdventureSupabase] Realtime subscriptions active for all tables.');
          }
        });

        this._realtimeChannel = channel;
      } catch (e) {
        console.warn('[AdventureSupabase] Realtime subscription error:', e);
      }
    }

    // =========================================================================
    // 7. TWO-WAY STORE SYNCHRONIZATION (Authoritative Supabase -> Store)
    // =========================================================================
    async syncAllWithStore(store) {
      if (!this.isConfigured) return { success: false, reason: 'not_configured' };
      if (!store) return { success: false, reason: 'no_store' };
      // No teacher session or offline emergency mode: pause cloud sync completely.
      if (root.__eaa_offline_emergency === true) return { success: false, reason: 'offline_emergency_paused' };
      if (root.TeacherAuth && root.TeacherAuth.required() && (!root.TeacherAuth.signedIn() || (root.TeacherAuth.canSyncCloud && !root.TeacherAuth.canSyncCloud()))) return { success: false, reason: 'signed_out' };

      if (this._syncInFlightPromise) {
        return this._syncInFlightPromise;
      }

      this._activeStore = store;
      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      this._syncInFlightPromise = (async () => {
      try {
        const [classes, students, notes, assessments, xpTxs, attendance, cloudResources] = await Promise.all([
          this.getClasses().catch(() => []),
          this.getStudents(),
          this.getTeacherNotes(),
          this.getAssessments(),
          this.getXPTransactions(),
          this.getAttendanceRecords().catch(() => []),
          this.getResources(false).catch(() => [])
        ]);

        if (students.length === 0 && root.SUPABASE_CONFIG && root.SUPABASE_CONFIG.cloudLocked) {
          this.isSyncing = false;
          this.lastSyncStatus = 'idle';
          this.notify();
          return { success: false, reason: 'empty_read' };
        }

        // SAFE IDEMPOTENT SEEDING / MIGRATION:
        // If Supabase has zero students, but local store has students, upload local roster to Supabase!
        if (students.length === 0 && store.state && Array.isArray(store.state.students) && store.state.students.length > 0) {
          console.log('[AdventureSupabase] Supabase is empty. Performing initial migration of local students to cloud...');
          return this.migrateLocalRosterToCloud(store);
        }

        // Transform Supabase notes to Store format
        const transformedNotes = (notes || []).map(n => ({
          id: n.id,
          studentId: n.student_id,
          text: n.text,
          author: n.author,
          date: n.date,
          updatedAt: n.updated_at
        }));

        // Transform Supabase assessment results to Store format
        const transformedSubs = (assessments || []).map(a => ({
          id: a.id,
          studentId: a.student_id,
          classId: a.class_id,
          bookId: a.book_id,
          unitId: a.unit_id,
          progressCheckId: a.assessment_id,
          rawTotal: a.total_score,
          maxRawTotal: a.max_score,
          mastery: a.mastery,
          xpEarned: a.xp_earned,
          notes: a.teacher_note,
          teacherComment: a.teacher_note,
          scores: {
            reading: { correct: a.reading_score, total: 10 },
            listening: { correct: a.listening_score, total: 10 },
            writing: { correct: a.writing_score, total: 10 },
            speaking: { correct: a.speaking_score, total: 10 }
          },
          date: a.date,
          displayDate: a.display_date,
          updatedAt: a.updated_at
        }));

        // Transform Supabase XP ledger to Store format
        const transformedXP = (xpTxs || []).map(x => ({
          id: x.id,
          studentId: x.student_id,
          amount: x.amount,
          points: x.amount,
          xpAmount: x.amount,
          xp: x.amount,
          reason: x.reason,
          category: x.category,
          icon: x.icon,
          date: x.date,
          timestamp: x.timestamp,
          source: x.source,
          sourceId: x.source_id,
          classId: x.class_id,
          status: x.status
        }));

        // Transform Supabase attendance records to Store format
        const transformedAtt = (attendance || []).map(att => ({
          id: att.id,
          studentId: att.student_id,
          classId: att.class_id,
          date: att.date,
          status: att.status
        }));

        // Transform Supabase resources to Store format
        const transformedResources = (cloudResources || []).map(r => ({
          id: r.id,
          title: r.title,
          type: r.type || 'game',
          category: r.category || 'Classroom Game',
          description: r.description || '',
          level: r.cefr_level || 'A1',
          cefr_level: r.cefr_level || 'A1',
          age: r.target_age || '7–9',
          target_age: r.target_age || '7–9',
          grade: r.grade || 'Grade 3',
          duration: r.duration || 30,
          topic: r.topic || '',
          topics: Array.isArray(r.topics) ? r.topics : (r.topic ? [r.topic] : []),
          route: r.route || '',
          skills: Array.isArray(r.skills) ? r.skills : ['Speaking', 'Vocabulary'],
          objectives: Array.isArray(r.objectives) ? r.objectives : ['Communicative practice'],
          thumbnail: r.thumbnail || null,
          worksheet: r.worksheet || null,
          teacherGuide: Boolean(r.teacher_guide),
          featured: Boolean(r.featured),
          archived: Boolean(r.archived),
          created_at: r.created_at,
          updated_at: r.updated_at,
          cloudStatus: 'saved',
          cloudSyncedAt: r.updated_at
        }));

        // Ingest into store with authoritative student, class & resource lists
        if (typeof store.mergeCloudState === 'function') {
          store.mergeCloudState({
            classes: classes,
            students: students,
            isAuthoritativeList: true,
            teacherNotes: transformedNotes,
            progressCheckSubmissions: transformedSubs,
            xpTransactions: transformedXP,
            attendanceRecords: transformedAtt,
            resources: transformedResources
          });
        }

        // Self-heal: push any student whose local XP is HIGHER than the cloud's (cloud pushes used to fail silently).
        // Never lowers cloud XP, so a stale or brand-new device can't wipe out points.
        try {
          const localList = (store.state && Array.isArray(store.state.students)) ? store.state.students : [];
          const cloudById = new Map(students.map(c => [String(c.id), c]));
          const stale = localList.filter(l => {
            const c = cloudById.get(String(l.id));
            if (!c) return false;
            const total = Math.max(0, Number(l.xp) || 0) + Math.max(0, Number(l.archivedXP ?? l.archived_xp ?? 0) || 0);
            return total > (Number(c.xp) || 0);
          });
          if (stale.length) {
            const pushed = await pushStudentXPBatch(this._ensureClient(), stale);
            console.log('[AdventureSupabase] Cloud XP repaired for ' + stale.length + ' student(s):', pushed.ok ? 'ok' : pushed.error);
          }
        } catch (healErr) {
          console.warn('[AdventureSupabase] XP self-heal skipped:', healErr && healErr.message);
        }

        this.isSyncing = false;
        this.lastSyncStatus = 'success';
        this.lastSyncTime = new Date().toISOString();
        this.notify();

        // Pupils' private data (survey answers, parent comments, birthdays) is encrypted in the public site; the key only reaches a signed-in teacher.
        try { if (root.EAAPrivate && root.EAAPrivate.load) root.EAAPrivate.load(); } catch (e) { /* optional */ }

        return {
          success: true,
          classCount: classes.length,
          studentCount: students.length,
          notesCount: transformedNotes.length,
          assessmentsCount: transformedSubs.length,
          xpCount: transformedXP.length,
          attendanceCount: transformedAtt.length
        };
      } catch (err) {
        this.isSyncing = false;
        this.lastSyncStatus = 'error';
        const errDetails = err.details ? ` (${err.details})` : '';
        const fullErrMsg = (err.code ? `[${err.code}] ` : '') + (err.message || 'Unknown Supabase error') + errDetails;
        this.lastError = fullErrMsg;
        this.notify();
        console.error('[AdventureSupabase] syncAllWithStore error:', fullErrMsg, err);
        return { success: false, error: fullErrMsg };
      } finally {
        this._syncInFlightPromise = null;
        if (this._realtimeSyncPending) {
          this._realtimeSyncPending = false;
          if (this._realtimeSyncTimer) clearTimeout(this._realtimeSyncTimer);
          this._realtimeSyncTimer = setTimeout(() => {
            this._realtimeSyncTimer = null;
            if (this._activeStore) {
              this.syncAllWithStore(this._activeStore).catch(() => {});
            }
          }, 2000);
        }
      }
      })();
      return this._syncInFlightPromise;
    }

    async uploadLocalStudentsToCloud(store) {
      return this.migrateLocalRosterToCloud(store);
    }

    async migrateLocalRosterToCloud(store) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      const targetStore = store || this._activeStore || (typeof window !== 'undefined' ? (window.store || window.schoolStore) : null);
      if (!targetStore || !targetStore.state) throw new Error('School store is not available.');

      this.isSyncing = true;
      this.lastSyncStatus = 'syncing';
      this.notify();

      const results = {
        classesCount: 0,
        studentsCount: 0,
        notesCount: 0,
        assessmentsCount: 0,
        xpCount: 0,
        attendanceCount: 0,
        errors: []
      };

      try {
        // 1. Upload Classes first
        if (Array.isArray(targetStore.state.classes) && targetStore.state.classes.length > 0) {
          for (const c of targetStore.state.classes) {
            try {
              await this.saveClass(c);
              results.classesCount++;
            } catch (e) {
              console.warn('[AdventureSupabase] upload class error:', c.id, e);
              results.errors.push(`Class ${c.id}: ${e.message}`);
            }
          }
        }

        // 2. Upload Students (idempotent upsert - NEVER deletes or alters local state)
        if (Array.isArray(targetStore.state.students) && targetStore.state.students.length > 0) {
          for (const s of targetStore.state.students) {
            try {
              await this.saveStudent(s);
              results.studentsCount++;
            } catch (e) {
              console.warn('[AdventureSupabase] upload student error:', s.id, e);
              results.errors.push(`Student ${s.id}: ${e.message}`);
            }
          }
        }

        // 3. Upload Teacher Notes
        if (Array.isArray(targetStore.state.teacherNotes) && targetStore.state.teacherNotes.length > 0) {
          for (const n of targetStore.state.teacherNotes) {
            try {
              await this.saveTeacherNote(n);
              results.notesCount++;
            } catch (e) {
              results.errors.push(`Note ${n.id}: ${e.message}`);
            }
          }
        }

        // 4. Upload Assessments
        if (Array.isArray(targetStore.state.progressCheckSubmissions) && targetStore.state.progressCheckSubmissions.length > 0) {
          try {
            await this.saveAssessments(targetStore.state.progressCheckSubmissions);
            results.assessmentsCount += targetStore.state.progressCheckSubmissions.length;
          } catch (e) {
            results.errors.push(`Assessments: ${e.message}`);
          }
        }

        // 5. Upload XP Transactions
        if (Array.isArray(targetStore.state.xpTransactions) && targetStore.state.xpTransactions.length > 0) {
          try {
            await this.saveXPTransactions(targetStore.state.xpTransactions);
            results.xpCount += targetStore.state.xpTransactions.length;
          } catch (e) {
            results.errors.push(`XP: ${e.message}`);
          }
        }

        // 6. Upload Attendance
        if (Array.isArray(targetStore.state.attendanceRecords) && targetStore.state.attendanceRecords.length > 0) {
          try {
            await this.saveAttendance(targetStore.state.attendanceRecords);
            results.attendanceCount += targetStore.state.attendanceRecords.length;
          } catch (e) {
            results.errors.push(`Attendance: ${e.message}`);
          }
        }

        // 7. Upload Custom Library Resources
        try {
          const migrationRes = await this.migrateLocalResourcesToCloud(targetStore);
          results.resourcesCount = migrationRes.newUploads || 0;
          if (migrationRes.errors && migrationRes.errors.length) {
            results.errors.push(...migrationRes.errors);
          }
        } catch (e) {
          results.errors.push(`Resources: ${e.message}`);
        }

        this.isSyncing = false;
        this.lastSyncStatus = 'success';
        this.lastSyncTime = new Date().toISOString();
        this.notify();

        return {
          success: results.errors.length === 0,
          ...results
        };
      } catch (err) {
        this.isSyncing = false;
        this.lastSyncStatus = 'error';
        this.lastError = err.message;
        this.notify();
        throw err;
      }
    }

    async syncWithStore(store) {
      if (!store) return { success: false, reason: 'Invalid store' };
      this._activeStore = store;
      if (!this._canWriteTeacherCloud()) {
        return { success: false, paused: true, reason: 'Cloud sync paused until verified online.' };
      }
      if (!this.isConfigured) {
        return { success: false, reason: 'Supabase is not configured. Please connect in Settings.' };
      }
      return this.syncAllWithStore(store);
    }

    async syncWithCloud(store) {
      const targetStore = store || this._activeStore || (typeof window !== 'undefined' ? (window.store || window.schoolStore) : null);
      return this.syncWithStore(targetStore);
    }

    async saveStudentUpdate(studentId, updates) {
      if (!studentId || !updates) return { success: false };
      const st = this._activeStore || (typeof window !== 'undefined' ? (window.schoolStore || window.store) : null);
      if (st && typeof st.getStudent === 'function') {
        const student = st.getStudent(studentId);
        if (student) {
          Object.assign(student, updates);
          if (typeof st.saveState === 'function') st.saveState();
          if (typeof st.notify === 'function') st.notify('students', st.state && st.state.students);
          return this.saveStudent(student);
        }
      }
      return { success: false, error: 'Student not found' };
    }

    setupAutoSync(store) {
      if (!store || this._autoSyncSetup) return;
      this._autoSyncSetup = true;
      this._activeStore = store;
      this.setupRealtimeSubscriptions(store);
      this.syncWithStore(store).catch(err => {
        console.warn('[AdventureSupabase] Initial sync note:', err && err.message);
      });

      const MIN_SYNC_GAP_MS = 60000;
      let lastTriggeredAt = Date.now();
      const throttledSync = () => {
        if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
        if (this.isSyncing) return;
        const now = Date.now();
        if (now - lastTriggeredAt < MIN_SYNC_GAP_MS) return;
        lastTriggeredAt = now;
        this.syncWithStore(store).catch(() => {});
      };

      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('focus', throttledSync);
        if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
          document.addEventListener('visibilitychange', throttledSync);
        }
      }
      if (typeof setInterval !== 'undefined') {
        setInterval(throttledSync, 300000);
      }
    }
  }

  function toSupabaseRecord(student) {
    if (!student) return {};
    const avatarConfig = student.avatarConfig || student.avatar_config || {};
    const firstName = student.firstName || (student.name ? student.name.split(' ')[0] : 'Student');
    const lastName = student.lastName !== undefined ? student.lastName : (student.name ? student.name.split(' ').slice(1).join(' ') : '');
    const activeIcon = student.customIcon || student.custom_icon || avatarConfig.customIcon || null;
    const activeXP = Number(student.xp) || 0;
    const archivedXP = Number(student.archivedXP ?? student.archived_xp ?? 0);

    return {
      id: String(student.id),
      first_name: firstName,
      last_name: lastName,
      student_id_number: student.studentIdNumber ? String(student.studentIdNumber) : String(student.id),
      class_id: String(student.classId || 'class-4a'),
      age: parseInt(student.age, 10) || 9,
      grade: student.grade || '4A',
      overall_cefr: String(student.overallCefr || 'A1'),
      avatar: student.avatar || { hair: 'girl', outfit: 'explorer', accessory: 'none' },
      parent_name: String(student.parentName || ''),
      parent_contact: String(student.parentContact || ''),
      parent_email: String(student.parentEmail || ''),
      xp: activeXP + archivedXP,
      level: _cloudStageFor(Object.assign({}, student, { xp: activeXP + archivedXP })).curLvl,
      streak_days: parseInt(student.streakDays, 10) || 0,
      equipped_monster: String(student.equippedMonster || 'Mystery Egg'),
      archived: Boolean(student.archived),
      latest_teacher_note: String(student.latestTeacherNote || ''),
      manual_cefr_overrides: student.manualCefrOverrides || {},
      monster_profile: _slimProfile(student.monsterProfile),
      // The cloud table has no columns for these, so they ride along in extra_data.
      extra_data: {
        lastActive: student.lastActive || null,
        parentNotes: student.parentNotes || '',
        stageName: student.stageName || student.levelName || null,
        aliceCharacter: student.aliceCharacter || student.alice_character || null,
        koreanRole: student.koreanRole || student.korean_role || null,
        avatarUrl: student.avatarUrl || (student.extraData && student.extraData.avatarUrl) || null,
        avatarPoses: student.avatarPoses || (student.extraData && student.extraData.avatarPoses) || null,
        customIcon: activeIcon,
        avatarConfig: { ...avatarConfig, customIcon: activeIcon },
        xpHistory: student.xpHistory || student.xp_history || [],
        xpUpdatedAt: student.xpUpdatedAt || null
      },
      updated_at: new Date().toISOString()
    };
  }

  function fromSupabaseRecord(row) {
    if (!row) return {};
    const extra = row.extra_data || {};
    const config = row.avatar_config || extra.avatarConfig || {};
    const activeIcon = row.custom_icon || extra.customIcon || config.customIcon || null;
    const firstName = row.first_name || (row.name ? row.name.split(' ')[0] : 'Student');
    const lastName = row.last_name !== undefined ? row.last_name : (row.name ? row.name.split(' ').slice(1).join(' ') : '');
    const levelNum = Number(row.level) || 1;

    const strId = String(row.id);
    let resolvedClassId = row.class_id || (row.grade && row.grade.toLowerCase().includes('3') ? 'class-3a' : 'class-4a');
    if (strId === 'student-4b-208') resolvedClassId = 'class-4b';
    else if (strId === 'student-4a-319') resolvedClassId = 'class-4a';

    return {
      id: strId,
      studentIdNumber: row.student_id_number || row.id,
      name: row.name || (firstName + ' ' + lastName).trim(),
      firstName: firstName,
      lastName: lastName,
      classId: resolvedClassId,
      age: row.age !== undefined ? row.age : 9,
      grade: row.grade || '4A',
      overallCefr: row.overall_cefr || 'A1',
      avatar: row.avatar || { hair: 'girl', outfit: 'explorer', accessory: 'none' },
      avatarUrl: extra.avatarUrl || row.avatar_url || null,
      avatarPoses: extra.avatarPoses || null,
      parentName: row.parent_name || '',
      parentContact: row.parent_contact || '',
      parentEmail: row.parent_email || '',
      xp: Number(row.xp) || 0,
      archivedXP: 0,
      level: levelNum,
      stageName: extra.stageName || row.stage_name || ('Level ' + levelNum),
      levelName: extra.stageName || row.stage_name || ('Level ' + levelNum),
      aliceCharacter: row.alice_character || extra.aliceCharacter || null,
      koreanRole: row.korean_role || extra.koreanRole || null,
      customIcon: activeIcon,
      custom_icon: activeIcon,
      avatarConfig: { ...config, customIcon: activeIcon },
      xpHistory: Array.isArray(row.xp_history) ? row.xp_history : (Array.isArray(extra.xpHistory) ? extra.xpHistory : []),
      xp_history: Array.isArray(row.xp_history) ? row.xp_history : (Array.isArray(extra.xpHistory) ? extra.xpHistory : []),
      streakDays: row.streak_days !== undefined ? row.streak_days : 0,
      equippedMonster: row.equipped_monster || 'Baby Monster',
      archived: Boolean(row.archived),
      latestTeacherNote: row.latest_teacher_note || '',
      manualCefrOverrides: row.manual_cefr_overrides || {},
      monsterProfile: _slimProfile(row.monster_profile),
      extraData: row.extra_data || {},
      xpUpdatedAt: extra.xpUpdatedAt || null,
      isEgg: false,
      isHatched: true,
      updatedAt: row.updated_at
    };
  }

  async function syncWithSupabaseCloud() {
    const syncStatusEl = document.getElementById('supabase-sync-status') || document.getElementById('global-sync-text') || (typeof document !== 'undefined' && document.querySelector('.cloud-status'));
    const syncIconEl = document.getElementById('global-sync-icon');
    const syncBtn = document.getElementById('global-cloud-sync-btn');

    if (!canWriteTeacherCloud()) {
      if (syncStatusEl) syncStatusEl.innerText = "⏸️ Cloud Paused";
      if (syncIconEl) syncIconEl.innerText = "🛡️";
      return { success: false, paused: true, error: 'Cloud writes paused until teacher is verified online' };
    }

    if (syncStatusEl) syncStatusEl.innerText = "⏳ Syncing...";
    if (syncIconEl) syncIconEl.innerText = "⏳";
    if (syncBtn) {
      syncBtn.style.background = '#eff6ff';
      syncBtn.style.color = '#1e40af';
      syncBtn.style.borderColor = '#bfdbfe';
    }

    const client = root.supabaseClient || (root.AdventureSupabase && root.AdventureSupabase.client);
    if (!client) {
      console.warn("Supabase client is not initialized. Using local storage.");
      if (syncStatusEl) syncStatusEl.innerText = "⚪ Local Only";
      return;
    }

    try {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 5000));

      const syncOperation = (async () => {
        const localStudents = JSON.parse(localStorage.getItem('adventure_students') || '[]');

        if (localStudents.length > 0) {
          // Always route through XP-protected pushStudentXPBatch so stale local copies can never lower cloud XP.
          const pushed = await pushStudentXPBatch(client, localStudents);
          if (!pushed.ok) throw new Error(pushed.error || 'XP push failed');
        } else {
          const { data: remoteStudents, error: pullErr } = await client
            .from('students')
            .select('*');
          if (pullErr) throw pullErr;
          if (remoteStudents && remoteStudents.length > 0) {
            const hydrated = remoteStudents.map(fromSupabaseRecord);
            localStorage.setItem('adventure_students', JSON.stringify(hydrated));
            if (root.AdventureAcademy) root.AdventureAcademy.students = hydrated;
            if (root.schoolStore && root.schoolStore.state) {
              root.schoolStore.state.students = hydrated;
              root.schoolStore.saveState();
            }
          }
        }
        return true;
      })();

      await Promise.race([syncOperation, timeoutPromise]);

      if (syncStatusEl) syncStatusEl.innerText = "🟢 Synced";
      if (syncIconEl) syncIconEl.innerText = "☁️✓";
      if (syncBtn) {
        syncBtn.style.background = '#ecfdf5';
        syncBtn.style.color = '#065f46';
        syncBtn.style.borderColor = '#a7f3d0';
      }
      console.log("Supabase sync successful.");
    } catch (err) {
      console.warn("Supabase background sync bypassed:", err.message);
      if (syncStatusEl) syncStatusEl.innerText = "🟡 Saved Locally";
      if (syncIconEl) syncIconEl.innerText = "💾";
      if (syncBtn) {
        syncBtn.style.background = '#fef9c3';
        syncBtn.style.color = '#854d0e';
        syncBtn.style.borderColor = '#fde047';
      }
    }
  }

  async function forcePushToSupabase(studentsList) {
    const syncStatusEl = document.getElementById('supabase-sync-status') || document.getElementById('global-sync-text');
    if (!canWriteTeacherCloud()) {
      if (syncStatusEl) syncStatusEl.innerText = "⏸️ Cloud Paused";
      return { success: false, paused: true, error: 'Cloud writes paused until teacher is verified online' };
    }
    if (syncStatusEl) syncStatusEl.innerText = "⏳ Pushing...";

    const client = root.supabaseClient || (root.AdventureSupabase && root.AdventureSupabase.client);
    if (!client) {
      console.warn("[AdventureSupabase] Supabase client not initialized. Cannot force push.");
      if (syncStatusEl) syncStatusEl.innerText = "⚪ Local Only";
      return { success: false, error: 'Client not initialized' };
    }

    const list = (Array.isArray(studentsList) && studentsList.length > 0)
      ? studentsList
      : (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('adventure_students') || '[]') : []);

    if (!list.length) {
      if (syncStatusEl) syncStatusEl.innerText = "🟢 Synced";
      return { success: true, count: 0 };
    }

    const payload = list.map(toSupabaseRecord);

    // XP safety: this bulk save may never lower what the cloud has (a device that is a little behind would
    // otherwise save every pupil's older number over the newer one). Same rule as every other save.
    try {
      const cur = await client.from('students').select('id,xp,extra_data').in('id', payload.map(r => r.id));
      const byId = {}; ((cur && cur.data) || []).forEach(c => { byId[c.id] = c; });
      payload.forEach(r => {
        const c = byId[r.id]; if (!c || typeof c.xp !== 'number') return;
        const s = list.find(x => String(x.id) === String(r.id));
        const safe = _resolveXp(s, r.xp, c.xp);
        if (safe !== r.xp) { r.xp = safe; r.level = _cloudStageFor(Object.assign({}, s, { xp: safe })).curLvl; _healLocalXp(s, safe); }
        const ch = c.extra_data && c.extra_data.xpHistory;
        if (Array.isArray(ch) && ch.length > ((r.extra_data && r.extra_data.xpHistory) || []).length) r.extra_data.xpHistory = ch;
        const cStamp = Date.parse((c.extra_data && c.extra_data.xpUpdatedAt) || '') || 0;
        if (safe === c.xp && cStamp > (Date.parse((r.extra_data && r.extra_data.xpUpdatedAt) || '') || 0)) r.extra_data.xpUpdatedAt = c.extra_data.xpUpdatedAt;
        if (r.extra_data && !r.extra_data.avatarUrl && c.extra_data && c.extra_data.avatarUrl) r.extra_data.avatarUrl = c.extra_data.avatarUrl;
        if (r.extra_data && !r.extra_data.avatarPoses && c.extra_data && c.extra_data.avatarPoses) r.extra_data.avatarPoses = c.extra_data.avatarPoses;
      });
    } catch (e) { console.warn('[AdventureSupabase] XP check before the bulk save could not run:', e && e.message); }

    try {
      const { data, error } = await client
        .from('students')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.warn("[AdventureSupabase] Batch upsert warning, retrying with schema-safe fallback:", error.message);
        const pushed = await pushStudentXPBatch(client, list);
        if (!pushed.ok) throw new Error(pushed.error);
      }

      console.log(`[AdventureSupabase] forcePushToSupabase: Successfully synced ${payload.length} students to Supabase cloud.`);
      if (syncStatusEl) syncStatusEl.innerText = "🟢 Synced";
      const syncBtn = document.getElementById('global-cloud-sync-btn');
      if (syncBtn) {
        syncBtn.style.background = '#ecfdf5';
        syncBtn.style.color = '#065f46';
        syncBtn.style.borderColor = '#a7f3d0';
      }
      return { success: true, count: payload.length };
    } catch (err) {
      console.error("[AdventureSupabase] forcePushToSupabase Error:", err.message);
      if (syncStatusEl) syncStatusEl.innerText = "🔴 Sync Error";
      return { success: false, error: err.message };
    }
  }

  AdventureSupabaseService.prototype.forcePushToSupabase = forcePushToSupabase;

  async function safeSyncStudentToSupabase(student) {
    if (!student) return;
    if (!canWriteTeacherCloud()) {
      const syncStatusEl = document.getElementById('supabase-sync-status') || document.getElementById('global-sync-text') || (typeof document !== 'undefined' && document.querySelector('.cloud-status'));
      if (syncStatusEl) syncStatusEl.innerText = "⏸️ Cloud Paused";
      return { success: false, paused: true };
    }

    const syncStatusEl = document.getElementById('supabase-sync-status') || document.getElementById('global-sync-text') || (typeof document !== 'undefined' && document.querySelector('.cloud-status'));
    const syncIconEl = document.getElementById('global-sync-icon');
    const syncBtn = document.getElementById('global-cloud-sync-btn');
    if (syncStatusEl) syncStatusEl.innerText = "⏳ Saving...";
    if (syncIconEl) syncIconEl.innerText = "⏳";
    if (syncBtn) {
      syncBtn.style.background = '#eff6ff';
      syncBtn.style.color = '#1e40af';
      syncBtn.style.borderColor = '#bfdbfe';
    }

    const client = root.supabaseClient || (root.AdventureSupabase && root.AdventureSupabase.client) || (typeof window !== 'undefined' ? window.supabaseClient : null);

    if (!client) {
      if (syncStatusEl) syncStatusEl.innerText = "⚪ Local Only";
      return;
    }

    try {
      const pushed = await pushStudentXPBatch(client, [student]);
      if (!pushed.ok) throw new Error(pushed.error);

      if (syncStatusEl) syncStatusEl.innerText = "🟢 Synced";
      if (syncIconEl) syncIconEl.innerText = "☁️✓";
      if (syncBtn) {
        syncBtn.style.background = '#ecfdf5';
        syncBtn.style.color = '#065f46';
        syncBtn.style.borderColor = '#a7f3d0';
      }
    } catch (err) {
      console.warn("Supabase background sync bypassed:", err.message);
      if (syncStatusEl) syncStatusEl.innerText = "🟡 Saved Locally";
      if (syncIconEl) syncIconEl.innerText = "💾";
      if (syncBtn) {
        syncBtn.style.background = '#fef9c3';
        syncBtn.style.color = '#854d0e';
        syncBtn.style.borderColor = '#fde047';
      }
    }
  }

  // Safe background push that never throws or blocks UI (Strict Local-First & Push-Only)
  async function safeBackgroundSupabaseSync(studentsList) {
    const statusEl = document.getElementById('supabase-sync-status') || document.getElementById('global-sync-text') || (typeof document !== 'undefined' && document.querySelector('.cloud-status'));
    const syncIconEl = document.getElementById('global-sync-icon');
    const syncBtn = document.getElementById('global-cloud-sync-btn');
    if (!canWriteTeacherCloud()) {
      if (statusEl) statusEl.innerHTML = `<span style="color:#b45309;">⏸️ Cloud Paused</span>`;
      if (syncIconEl) syncIconEl.innerText = "🛡️";
      return { success: false, paused: true };
    }
    if (statusEl) statusEl.innerHTML = `<span style="color:#38bdf8;">⏳ Syncing...</span>`;
    if (syncIconEl) syncIconEl.innerText = "⏳";

    const client = (typeof window !== 'undefined' ? (window.supabaseClient || (window.AdventureSupabase && window.AdventureSupabase.client)) : null) || root.supabaseClient;

    if (!client) {
      if (statusEl) statusEl.innerHTML = `<span style="color:#94a3b8;">⚪ Local Mode</span>`;
      if (syncIconEl) syncIconEl.innerText = "⚪";
      return;
    }

    try {
      const students = studentsList || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('adventure_students') || '[]') : []);
      if (!Array.isArray(students) || students.length === 0) return;
      
      const pushed = await pushStudentXPBatch(client, students);
      if (!pushed.ok) throw new Error(pushed.error);

      if (statusEl) statusEl.innerHTML = `<span style="color:#10b981;">🟢 Cloud Synced</span>`;
      if (syncIconEl) syncIconEl.innerText = "☁️✓";
      if (syncBtn) {
        syncBtn.style.background = '#ecfdf5';
        syncBtn.style.color = '#065f46';
        syncBtn.style.borderColor = '#a7f3d0';
      }
    } catch (err) {
      console.warn("Supabase background sync failed, running in Local-First mode:", err.message);
      // Do NOT throw error — update status gracefully, NEVER overwrite local state
      if (statusEl) statusEl.innerHTML = `<span style="color:#f59e0b;" title="${_escHtml(err && err.message || '')}">🟡 Saved Locally</span>`;
      if (syncIconEl) syncIconEl.innerText = "💾";
      if (syncBtn) {
        syncBtn.style.background = '#fef9c3';
        syncBtn.style.color = '#854d0e';
        syncBtn.style.borderColor = '#fde047';
      }
    }
  }

  // THE one way local XP reaches the cloud.
  // Only touches columns that really exist on public.students (xp, level, updated_at) and
  // uses UPDATE per student, so it can never fail on a missing column or clobber other fields.
  // Cloud XP = active XP + any legacy archived XP (Term 2 reset cancelled).
  async function pushStudentXPBatch(client, students) {
    if (!client) return { ok: false, error: 'no client' };
    const list = (students || []).filter(s => s && s.id);
    const now = new Date().toISOString();
    let failed = 0, lastErr = '';
    for (let i = 0; i < list.length; i += 8) {
      const chunk = list.slice(i, i + 8);
      const results = await Promise.all(chunk.map(s => {
        const total = Math.max(0, Number(s.xp) || 0) + Math.max(0, Number(s.archivedXP ?? s.archived_xp ?? 0) || 0);
        const intent = _xpIntentOf(s);
        const send = async () => {
          let value = total;
          if (intent && !intent.absolute) {
            // an award or deduction: add to the number the cloud has right now, not to this device's older copy
            const cur = await client.from('students').select('xp').eq('id', String(s.id)).maybeSingle();
            if (cur && cur.data && typeof cur.data.xp === 'number') { value = _resolveXp(s, total, cur.data.xp); _healLocalXp(s, value); }
          }
          const level = _cloudStageFor(Object.assign({}, s, { xp: value })).curLvl;
          let q = client.from('students').update({ xp: value, level: level, updated_at: now }).eq('id', String(s.id));
          // Never lower the cloud's XP, unless the teacher typed an exact number or took points away on purpose.
          if (!(intent && (intent.absolute || intent.delta < 0))) q = q.lte('xp', value);
          return await q;
        };
        return Promise.race([
          send(),
          new Promise(resolve => setTimeout(() => resolve({ error: { message: 'timeout' } }), 8000))
        ]).catch(e => ({ error: e }));
      }));
      results.forEach(r => { if (r && r.error) { failed++; lastErr = r.error.message || String(r.error); } });
    }
    return failed ? { ok: false, error: failed + '/' + list.length + ' failed: ' + lastErr } : { ok: true, count: list.length };
  }
  root.pushStudentXPBatch = pushStudentXPBatch;

  // ---- XP safety (single source of truth in js/xp-ledger.js) -----------------------------------------------------
  const _localIntentTracker = (root && root.EAAXpIntents)
    ? null
    : (root && root.EAAXpLedger ? root.EAAXpLedger.createIntentTracker() : null);
  function _sharedIntentTracker() {
    return (root && root.EAAXpIntents) || _localIntentTracker;
  }
  function markXpIntent(student, intent) {
    const shared = _sharedIntentTracker();
    if (shared) return shared.markIntent(student, intent);
  }
  function _xpIntentOf(s) {
    const shared = _sharedIntentTracker();
    return shared ? shared.getIntent(s) : null;
  }
  function _resolveXp(student, local, cloud) {
    const shared = _sharedIntentTracker();
    if (shared) return shared.reconcileCloudXp(student, local, cloud);
    return Math.max(Math.max(0, Number(local) || 0), Math.max(0, Number(cloud) || 0));
  }
  // When the cloud's number was ahead, bring this device's copy up to it, so it stops being the stale one.
  function _healLocalXp(student, xp) {
    if (!student || (Number(student.xp) || 0) === xp) return;
    student.xp = xp; student.totalXP = xp;
    try { if (root.schoolStore && root.schoolStore.saveState) root.schoolStore.saveState(); } catch (e) { /* ignore */ }
  }
  if (!root.markXpIntent) root.markXpIntent = markXpIntent;

  // The app draws the monster picture itself, every time. Saving it (about 46 KB per pupil) only made the data heavy.
  function _slimProfile(p) {
    if (!p || typeof p !== 'object') return {};
    const u = p.custom_avatar_url;
    if (typeof u === 'string' && u.length > 500 && u.indexOf('eaa-monster-svg') !== -1) { const c = Object.assign({}, p); delete c.custom_avatar_url; return c; }
    return p;
  }

  // Derive level/stage from real XP (no artificial Level 3 floor)
  function _cloudStageFor(s) {
    try {
      const fn = (typeof root.getStudentStage === 'function') ? root.getStudentStage : null;
      if (fn && s) {
        const st = fn(s);
        return { curLvl: st.level, stage: st.stageName };
      }
    } catch (e) {}
    const curLvl = Math.max(1, Number(s && s.level) || 1);
    return { curLvl, stage: (s && s.stageName) || ('Level ' + curLvl) };
  }

  // Term 2 reset is cancelled; this legacy name now just pushes current XP safely.
  async function forcePushTerm2ResetToCloud() {
    const client = (typeof window !== 'undefined' ? (window.supabaseClient || (window.AdventureSupabase && window.AdventureSupabase.client)) : null) || root.supabaseClient;
    if (!client) return;
    const students = (typeof window !== 'undefined' && window.AdventureAcademy?.students) ||
      (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('adventure_students') || '[]') : []);
    if (!students || students.length === 0) return;
    const pushed = await pushStudentXPBatch(client, students);
    if (!pushed.ok) console.warn("[AdventureSupabase] Cloud sync bypassed:", pushed.error);
  }

  // 2. Safe awardXP sync: ONLY pushes the incremented student, NEVER pulls the entire table
  async function syncSingleStudentXP(student) {
    const client = (typeof window !== 'undefined' ? (window.supabaseClient || (window.AdventureSupabase && window.AdventureSupabase.client)) : null) || root.supabaseClient;
    if (!client || !student) return;
    const pushed = await pushStudentXPBatch(client, [student]);
    if (!pushed.ok) console.warn("[AdventureSupabase] Single student background update skipped:", pushed.error);
  }

  AdventureSupabaseService.prototype.safeSyncStudentToSupabase = safeSyncStudentToSupabase;
  AdventureSupabaseService.prototype.safeBackgroundSupabaseSync = safeBackgroundSupabaseSync;
  AdventureSupabaseService.prototype.forcePushTerm2ResetToCloud = forcePushTerm2ResetToCloud;
  AdventureSupabaseService.prototype.syncSingleStudentXP = syncSingleStudentXP;

  root.AdventureSupabase = new AdventureSupabaseService();
  root.toSupabaseRecord = toSupabaseRecord;
  root.fromSupabaseRecord = fromSupabaseRecord;
  root.syncWithSupabaseCloud = syncWithSupabaseCloud;
  root.forcePushToSupabase = forcePushToSupabase;
  root.forcePushTerm2ResetToCloud = forcePushTerm2ResetToCloud;
  root.syncSingleStudentXP = syncSingleStudentXP;
  root.safeSyncStudentToSupabase = safeSyncStudentToSupabase;
  root.safeBackgroundSupabaseSync = safeBackgroundSupabaseSync;
  if (typeof window !== 'undefined') {
    window.forcePushTerm2ResetToCloud = forcePushTerm2ResetToCloud;
    window.syncSingleStudentXP = syncSingleStudentXP;
    window.safeSyncStudentToSupabase = safeSyncStudentToSupabase;
    window.safeBackgroundSupabaseSync = safeBackgroundSupabaseSync;
  }

})(typeof window !== 'undefined' ? window : global);



