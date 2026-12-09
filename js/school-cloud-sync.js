/**
 * ENGLISH ADVENTURE ACADEMY — UNIFIED CLOUD PERSISTENCE & CROSS-DEVICE SYNC SERVICE (v2.0)
 * 
 * Authoritative cloud database bridge powered by Supabase PostgreSQL.
 * Provides instant, reliable cross-device data synchronization across PC, iPad, and phones.
 * Fully replaces legacy GitHub Gist storage with unified PostgreSQL persistence.
 */

(function(root) {
  'use strict';

  class SchoolCloudSyncService {
    constructor() {
      this.isSyncing = false;
      this.lastSyncTime = null;
      this.lastSyncStatus = 'idle'; // 'idle' | 'syncing' | 'success' | 'error'
      this.lastError = null;
      this.listeners = [];
      this._autoSyncSetup = false;
      this._activeStore = null;

      // Subscribe to underlying Supabase client status
      if (root.AdventureSupabase && typeof root.AdventureSupabase.subscribe === 'function') {
        root.AdventureSupabase.subscribe((sbStatus) => {
          this.isSyncing = sbStatus.isSyncing;
          this.lastSyncTime = sbStatus.lastSyncTime || this.lastSyncTime;
          this.lastSyncStatus = sbStatus.lastSyncStatus;
          this.lastError = sbStatus.lastError;
          this.notify();
        });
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
      const sbStatus = (root.AdventureSupabase && root.AdventureSupabase.getStatus)
        ? root.AdventureSupabase.getStatus()
        : { isConfigured: false, url: '' };

      return {
        provider: 'Supabase PostgreSQL',
        isConfigured: Boolean(sbStatus.isConfigured),
        isPaused: Boolean(root.__eaa_offline_emergency === true),
        url: sbStatus.url || '',
        endpoint: sbStatus.url || 'Supabase Cloud Database',
        isSyncing: Boolean(this.isSyncing || sbStatus.isSyncing),
        lastSyncTime: this.lastSyncTime || sbStatus.lastSyncTime,
        lastSyncStatus: root.__eaa_offline_emergency === true ? 'paused' : (this.lastSyncStatus || sbStatus.lastSyncStatus || 'idle'),
        lastError: this.lastError || sbStatus.lastError
      };
    }

    _canWriteTeacherCloud() {
      if (root.__eaa_offline_emergency === true) return false;
      if (root.TeacherAuth && typeof root.TeacherAuth.canSyncCloud === 'function') {
        return root.TeacherAuth.canSyncCloud();
      }
      return true;
    }

    // =========================================================================
    // 1. STUDENTS CRUD (Supabase Authoritative Persistence)
    // =========================================================================
    async saveStudent(student) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, error: 'Cloud sync paused until verified online' };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not initialized' };
      return root.AdventureSupabase.saveStudent(student);
    }

    async deleteStudent(studentId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, error: 'Cloud sync paused until verified online' };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not initialized' };
      return root.AdventureSupabase.deleteStudent(studentId);
    }

    async getStudents() {
      if (!this._canWriteTeacherCloud()) return [];
      if (!root.AdventureSupabase) return [];
      return root.AdventureSupabase.getStudents();
    }

    async saveStudentUpdate(studentId, updates) {
      if (!studentId || !updates) return { success: false };
      if (this._activeStore) {
        const student = this._activeStore.getStudent(studentId);
        if (student) {
          Object.assign(student, updates);
          return this.saveStudent(student);
        }
      }
      return { success: true };
    }

    // =========================================================================
    // 2. TEACHER NOTES CRUD (Supabase Authoritative Persistence)
    // =========================================================================
    async saveTeacherNote(note) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.saveTeacherNote(note);
    }

    async deleteTeacherNote(noteId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.deleteTeacherNote(noteId);
    }

    // =========================================================================
    // 3. FOUR-SKILL ASSESSMENTS (Supabase Authoritative Persistence)
    // =========================================================================
    async saveAssessments(submissionsArray) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, count: 0 };
      if (!root.AdventureSupabase) return { success: true, count: 0 };
      return root.AdventureSupabase.saveAssessments(submissionsArray);
    }

    async deleteAssessment(studentId, checkId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.deleteAssessment(studentId, checkId);
    }

    // =========================================================================
    // 4. XP AUDIT LEDGER (Supabase Authoritative Persistence)
    // =========================================================================
    async saveXPTransaction(tx) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.saveXPTransaction(tx);
    }

    async deleteXPTransaction(txId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.deleteXPTransaction(txId);
    }

    // =========================================================================
    // 5. ATTENDANCE (Supabase Authoritative Persistence)
    // =========================================================================
    async saveAttendance(recordsArray) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: true };
      return root.AdventureSupabase.saveAttendance(recordsArray);
    }

    // =========================================================================
    // 5B. CLASSES CRUD (Supabase Authoritative Persistence)
    // =========================================================================
    async saveClass(cls) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.saveClass(cls);
    }

    async getClasses() {
      if (!this._canWriteTeacherCloud()) return [];
      if (!root.AdventureSupabase) return [];
      return root.AdventureSupabase.getClasses();
    }

    async deleteClass(classId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.deleteClass(classId);
    }

    // =========================================================================
    // 5C. EDUCATIONAL RESOURCES & LIBRARY (Supabase Authoritative Persistence)
    // =========================================================================
    async saveResource(resource) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true, error: 'Cloud paused' };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not initialized' };
      return root.AdventureSupabase.saveResource(resource);
    }

    async getResources(includeArchived = false) {
      if (!this._canWriteTeacherCloud()) return [];
      if (!root.AdventureSupabase) return [];
      return root.AdventureSupabase.getResources(includeArchived);
    }

    async deleteResource(resourceId) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false };
      return root.AdventureSupabase.deleteResource(resourceId);
    }

    async migrateLocalResourcesToCloud(store) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not initialized' };
      return root.AdventureSupabase.migrateLocalResourcesToCloud(store);
    }

    // =========================================================================
    // 6. TWO-WAY STORE SYNCHRONIZATION & SAFE ROSTER MIGRATION
    // =========================================================================
    async uploadLocalStudentsToCloud(store) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not loaded' };
      return root.AdventureSupabase.uploadLocalStudentsToCloud(store);
    }

    async migrateLocalRosterToCloud(store) {
      if (!this._canWriteTeacherCloud()) return { success: false, paused: true };
      if (!root.AdventureSupabase) return { success: false, error: 'Supabase client not loaded' };
      return root.AdventureSupabase.migrateLocalRosterToCloud(store);
    }

    async syncWithStore(store) {
      if (!store) return { success: false, reason: 'Invalid store' };
      this._activeStore = store;
      if (!this._canWriteTeacherCloud()) {
        return { success: false, paused: true, reason: 'Cloud sync paused until verified online.' };
      }

      if (!root.AdventureSupabase || !root.AdventureSupabase.isConfigured) {
        return { success: false, reason: 'Supabase is not configured. Please connect in Settings.' };
      }

      return root.AdventureSupabase.syncAllWithStore(store);
    }

    async syncWithCloud(store) {
      const targetStore = store || this._activeStore || (typeof window !== 'undefined' ? (window.store || window.schoolStore) : null);
      return this.syncWithStore(targetStore);
    }

    // =========================================================================
    // 7. CONTINUOUS AUTO-SYNC & CROSS-DEVICE REALTIME LISTENERS
    // =========================================================================
    setupAutoSync(store) {
      if (!store || this._autoSyncSetup) return;
      this._autoSyncSetup = true;
      this._activeStore = store;

      // Enable Supabase Realtime subscriptions
      if (root.AdventureSupabase) {
        root.AdventureSupabase.setupRealtimeSubscriptions(store);
      }

      // Initial immediate fetch & merge on app load
      this.syncWithStore(store).catch(err => {
        console.warn('[SchoolCloudSync] Initial sync note:', err.message);
      });

      // Synchronize on window focus & tab visibility change (iPad wake, PC tab focus)
      // Throttled: focus + visibilitychange fire together, and the poll may overlap.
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

      // 5-minute background polling fallback (Supabase Realtime delivers live updates)
      if (typeof setInterval !== 'undefined') {
        setInterval(throttledSync, 300000);
      }
    }
  }

  root.SchoolCloudSync = new SchoolCloudSyncService();

})(typeof window !== 'undefined' ? window : global);

