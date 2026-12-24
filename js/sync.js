// =========================================================================
// MÓDULO: SINCRONIZAÇÃO EM NUVEM (FIREBASE RTDB, FILA, MERGE E DRIVE BACKUP)
// =========================================================================
const FIREBASE_RTDB_BASE = 'https://sigabm-abm-default-rtdb.firebaseio.com/sigabm_v1';
let isCloudPushInFlight = false;
let activeCloudPushPromise = null;
let lastCloudPullMs = 0;
let lastLocalPushMs = 0;
let hasPushedTfm2CleanupThisSession = false;
let firebaseEventSource = null;
let syncingPillDelayTimer = null;
let currentCloudPillKind = '';

function startFirebaseRealtimeListener() {
  if (typeof EventSource === 'undefined') return;
  if (firebaseEventSource && firebaseEventSource.readyState !== 2) return;
  try {
    const initEventSource = async () => {
      if (firebaseEventSource && firebaseEventSource.readyState !== 2) return;
      const streamUrl = window.SIGABM_Auth
        ? await window.SIGABM_Auth.appendAuthQuery(`${FIREBASE_RTDB_BASE}.json`)
        : `${FIREBASE_RTDB_BASE}.json`;
      if (streamUrl.endsWith('.json')) return; // wait until authenticated session
      const es = new EventSource(streamUrl);
    const handleStreamEvent = (ev) => {
      if (isCloudPushInFlight || (Date.now() - lastLocalPushMs < 1500)) return;
      try {
        const msg = JSON.parse(ev.data || '{}');
        if (!msg || msg.data === null || msg.data === undefined) return;
        const path = String(msg.path || '/');
        if (path === '/') {
          if (typeof msg.data === 'object') applyCloudJsonToLocal(msg.data, true);
        } else {
          const segs = path.replace(/^\/+/, '').split('/');
          if (segs.length === 1 && segs[0]) {
            applyCloudJsonToLocal({ [segs[0]]: msg.data }, true);
          } else {
            syncPullFromCloud(true);
          }
        }
        lastCloudPullMs = Date.now();
        setCloudSyncPillUI('synced', 'Tempo real ativo');
      } catch (e) {}
    };
    es.addEventListener('put', handleStreamEvent);
    es.addEventListener('patch', handleStreamEvent);
    es.onerror = () => {
      try { es.close(); } catch (e) {}
      firebaseEventSource = null;
      setTimeout(() => {
        if (document.visibilityState === 'visible') startFirebaseRealtimeListener();
      }, 4000);
    };
    firebaseEventSource = es;
    }; initEventSource();
  } catch (e) {}
}

async function syncSafeMergeAndPush(targetModules = null) {
  if (!state.currentUser) return false;
  const mods = Array.isArray(targetModules) && targetModules.length > 0 ? targetModules : ['all'];
  const run = async () => {
    isCloudPushInFlight = true;
    try {
      // Surgical fast GET only for the target module (~80ms) to guarantee zero concurrent overwrites
      if (mods.length === 1 && mods[0] === 'deslocamento' && window.SIGABM_GerenteDeslocamento) {
        try {
          const dUrl = window.SIGABM_Auth ? await window.SIGABM_Auth.appendAuthQuery(`${FIREBASE_RTDB_BASE}/deslocamentoPeriods.json`) : `${FIREBASE_RTDB_BASE}/deslocamentoPeriods.json`;
          const r = await fetch(dUrl, { cache: 'no-store' });
          if (r.ok) {
            const remotePeriods = await r.json();
            if (Array.isArray(remotePeriods)) window.SIGABM_GerenteDeslocamento.mergePeriodsFromCloud(remotePeriods);
          }
        } catch (e) {}
      } else if (mods.length === 1 && mods[0] === 'rancho' && window.SIGABM_GerenteRancho) {
        try {
          const rUrl = window.SIGABM_Auth ? await window.SIGABM_Auth.appendAuthQuery(`${FIREBASE_RTDB_BASE}/ranchoWeeks.json`) : `${FIREBASE_RTDB_BASE}/ranchoWeeks.json`;
          const r = await fetch(rUrl, { cache: 'no-store' });
          if (r.ok) {
            const remoteWeeks = await r.json();
            if (Array.isArray(remoteWeeks)) window.SIGABM_GerenteRancho.mergeWeeksFromCloud(remoteWeeks);
          }
        } catch (e) {}
      }
      return await syncPushToCloud(true, false, mods);
    } finally {
      isCloudPushInFlight = false;
    }
  };
  activeCloudPushPromise = run();
  try { return await activeCloudPushPromise; } finally { activeCloudPushPromise = null; }
}

async function syncPullFromCloud(silent = false, bypassFlightGuard = false) {
  if (isCloudPushInFlight && !bypassFlightGuard) return;
  try {
    if (!silent) showToast('Sincronizando com a nuvem...');
    let json = null;
    try {
      const pBase = window.SIGABM_Auth ? await window.SIGABM_Auth.appendAuthQuery(`${FIREBASE_RTDB_BASE}.json`) : `${FIREBASE_RTDB_BASE}.json`;
      const pSep = pBase.includes('?') ? '&' : '?';
      const fbRes = await fetch(`${pBase}${pSep}t=${Date.now()}`, { cache: 'no-store' });
      if (fbRes.ok) json = await fbRes.json();
    } catch (e) {}

    // First-time seamless migration: if Firebase is still empty, pull from legacy Sheets and seed Firebase
    if ((!json || !Array.isArray(json.subjects) || json.subjects.length === 0) && state.cloudWebhookUrl) {
      const sep = state.cloudWebhookUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${state.cloudWebhookUrl}${sep}t=${Date.now()}`, { cache: 'no-store' });
      const legacyJson = await res.json();
      if (legacyJson && Array.isArray(legacyJson.subjects) && legacyJson.subjects.length > 0) {
        json = legacyJson;
        applyCloudJsonToLocal(json, silent);
        setTimeout(() => { syncPushToCloud(true, true, ['all']); }, 400);
        startFirebaseRealtimeListener();
        return true;
      }
    }

    if (json && typeof json === 'object' && Object.keys(json).length > 0) {
      applyCloudJsonToLocal(json, silent);
      startFirebaseRealtimeListener();
      if (!silent) showToast('Dados sincronizados em tempo real.');
    } else if (!silent) {
      showToast('Conectado à nuvem (base atual em dia).');
    }
    return true;
  } catch (err) {
    if (!silent) showToast('Falha de conexão com a nuvem.');
    return false;
  }
}

function applyCloudJsonToLocal(json, silent = true) {
  if (!json || typeof json !== 'object') return;
  const hasAcademic = Array.isArray(json.subjects) && json.subjects.length > 0;
  if (hasAcademic) {
    state.data.subjects = json.subjects;
  }
  {
      if (Array.isArray(json.subjects_y2)) state.data.subjects_y2 = mergeYearSubjectsPreservingDefaults(INITIAL_DATA.subjects_y2, json.subjects_y2);
      if (Array.isArray(json.subjects_y3)) state.data.subjects_y3 = json.subjects_y3;
      if (json.lastAuditLog) state.lastAuditLog = json.lastAuditLog;
      if (json.adminAccounts) { Object.keys(json.adminAccounts).forEach(k => { if (state.adminAccounts[k] && json.adminAccounts[k].pass) state.adminAccounts[k].pass = json.adminAccounts[k].pass; }); saveAdminAccounts(); }
      if (json.tafCheckinsByCadet) restoreAllTafCheckins(json.tafCheckinsByCadet);
      if (Array.isArray(json.sharedPlatoonFeed) && json.sharedPlatoonFeed.length > 0) {
        try { localStorage.setItem('sigabm_shared_platoon_feed_v1', JSON.stringify(json.sharedPlatoonFeed)); } catch (e) {}
      }
      if (Array.isArray(json.deletedLibraryDocIds)) {
        const localDel = getDeletedLibraryDocIds();
        json.deletedLibraryDocIds.forEach(id => localDel.add(id));
        saveDeletedLibraryDocIds(localDel);
      }
      if (Array.isArray(json.libraryDocs) && json.libraryDocs.length > 0) {
        saveAbmLibraryDocs(json.libraryDocs);
      }
      // Apply local override & purge accidental TFM 2 grades/pauta AFTER libraryDocs so doc-pauta-sub-28 is also removed!
      const cloudHadTfm2Dirty = ensureAccidentalTfm2ResetOnce();
      loadSavedCustomSubjectPautas();
      if (cloudHadTfm2Dirty && !hasPushedTfm2CleanupThisSession) {
        hasPushedTfm2CleanupThisSession = true;
        setTimeout(() => { syncPushToCloud(true, true); }, 300);
      }
      if (json.cadetRoles && typeof json.cadetRoles === 'object') {
        try { localStorage.setItem('sigabm_cadet_roles_v1', JSON.stringify(json.cadetRoles)); } catch (e) {}
      }
      if (Array.isArray(json.staffAccounts) && json.staffAccounts.length > 0) {
        saveAbmStaffAccounts(json.staffAccounts);
        loadSavedAdminAccounts();
        if (typeof populatePortalAndAdminSelects === 'function') populatePortalAndAdminSelects();
      }
      if (Array.isArray(json.deletedCoordOrderIds)) {
        const localDelC = getDeletedCoordOrderIds();
        json.deletedCoordOrderIds.forEach(id => localDelC.add(id));
        saveDeletedCoordOrderIds(localDelC);
      }
      if (Array.isArray(json.coordOrders)) {
        saveCoordOfficialOrders(json.coordOrders);
      }
      if (typeof json.xerifeSemana === 'string') {
        saveXerifeSemana(json.xerifeSemana);
      }
      if (json.xerifeEfetivo && typeof json.xerifeEfetivo === 'object') {
        saveXerifeEfetivoMap(json.xerifeEfetivo);
      }
      if (json.xerifeSaidas && typeof json.xerifeSaidas === 'object') {
        saveXerifeSaidasMap(json.xerifeSaidas);
      }
      if (window.SIGABM_GerenteRancho) {
        if (json.ranchoRotationAnchor && typeof json.ranchoRotationAnchor === 'object') {
          window.SIGABM_GerenteRancho.saveRotationAnchorLocal(json.ranchoRotationAnchor);
        }
        if (json.ranchoManualOverride !== undefined) {
          window.SIGABM_GerenteRancho.saveManualOverrideLocal(json.ranchoManualOverride);
        }
        if (typeof json.gerenteRancho === 'string') {
          window.SIGABM_GerenteRancho.saveGerenteLocal(json.gerenteRancho);
        }
        if (Array.isArray(json.deletedRanchoWeekIds)) {
          const delRn = window.SIGABM_GerenteRancho.getDeletedWeekIds();
          json.deletedRanchoWeekIds.forEach(id => delRn.add(id));
          window.SIGABM_GerenteRancho.saveDeletedWeekIds(delRn);
        }
        if (Array.isArray(json.ranchoWeeks)) {
          window.SIGABM_GerenteRancho.mergeWeeksFromCloud(json.ranchoWeeks);
        }
        if (state.activeTab === 'rancho' || (state.activeTab === 'servico' && state.srvSubMode === 'rancho')) {
          window.SIGABM_GerenteRancho.render();
        }
        window.SIGABM_GerenteRancho.updateRanchoSidebarBadge();
      }
      if (window.SIGABM_Turmas && json.turmasRegistry) {
        window.SIGABM_Turmas.mergeFromCloud(json.turmasRegistry);
      }
      if (window.SIGABM_Comunicacoes && (json.comunicacoesList || json.foPlusList)) {
        window.SIGABM_Comunicacoes.mergeFromCloud(json);
      }
      if (window.SIGABM_EscalaServico && json.escalaServico) {
        window.SIGABM_EscalaServico.mergeFromCloud(json.escalaServico);
      }
      if (window.SIGABM_GestaoCD && (json.cdSolicitacoes || json.cdAtestados || json.cdFaltas)) {
        window.SIGABM_GestaoCD.mergeFromCloud(json);
      }
      if (window.SIGABM_GerenteDeslocamento) {
        if (json.deslocamentoAnchor && typeof json.deslocamentoAnchor === 'object') {
          window.SIGABM_GerenteDeslocamento.saveAnchorLocal(json.deslocamentoAnchor);
        }
        if (json.deslocamentoOverride !== undefined) {
          window.SIGABM_GerenteDeslocamento.saveOverrideLocal(json.deslocamentoOverride);
        }
        if (Array.isArray(json.deletedDeslocamentoPeriodIds)) {
          const delDs = window.SIGABM_GerenteDeslocamento.getDeletedPeriodIds();
          json.deletedDeslocamentoPeriodIds.forEach(id => delDs.add(id));
          window.SIGABM_GerenteDeslocamento.saveDeletedPeriodIds(delDs);
        }
        if (Array.isArray(json.deslocamentoPeriods)) {
          window.SIGABM_GerenteDeslocamento.mergePeriodsFromCloud(json.deslocamentoPeriods);
        }
        if (state.activeTab === 'deslocamento' || (state.activeTab === 'servico' && state.srvSubMode === 'deslocamento')) {
          window.SIGABM_GerenteDeslocamento.render();
        }
      }
      lastCloudPullMs = Date.now();
      // Mapa de Força é isolado por conta (armazenamento local por usuário)
      if (Array.isArray(json.deletedCdfIds)) {
        const localDelCdf = getDeletedCdfIds();
        json.deletedCdfIds.forEach(id => localDelCdf.add(id));
        saveDeletedCdfIds(localDelCdf);
      }
      if (Array.isArray(json.cdfLogs)) {
        saveCdfLogs(json.cdfLogs);
      }
      if (Array.isArray(json.deletedGazetaIds)) {
        json.deletedGazetaIds.forEach(did => markGazetaNoticeDeleted(did));
      }
      if (Array.isArray(json.muralNotices) && json.muralNotices.length > 0) {
        try {
          // Re-hydrate embedded default images if cloud stripped base64
          const localDefaults = getMuralNotices();
          const defById = {};
          localDefaults.forEach(n => { if (n && n.id) defById[n.id] = n; });
          const rehydrated = json.muralNotices.map(n => {
            if (n && defById[n.id] && Array.isArray(defById[n.id].images)) {
              const mergedImgs = (Array.isArray(n.images) && n.images.length > 0 ? n.images : defById[n.id].images).map((im, i) => ({
                ...im,
                src: (im && im.src) ? im.src : (defById[n.id].images[i]?.src || '')
              }));
              return { ...n, images: mergedImgs };
            }
            return n;
          });
          localStorage.setItem('sigabm_mural_notices_v1', JSON.stringify(rehydrated));
        } catch (e) {}
      }
      if (json.seenNotifsByUser && typeof json.seenNotifsByUser === 'object') {
        restoreAllSeenNotifsByUser(json.seenNotifsByUser);
      }
      if (json.deletedNotifsByUser && typeof json.deletedNotifsByUser === 'object') {
        restoreAllDeletedNotifsByUser(json.deletedNotifsByUser);
      }
      if (Array.isArray(json.customNotifications) && json.customNotifications.length > 0) {
        try {
          const localCustom = getCustomSystemNotifications();
          const mergedMap = new Map();
          [...localCustom, ...json.customNotifications].forEach(n => {
            if (n && n.id && !mergedMap.has(n.id)) mergedMap.set(n.id, n);
          });
          localStorage.setItem('sigabm_custom_sys_notifs_v1', JSON.stringify(Array.from(mergedMap.values()).slice(0, 30)));
        } catch (e) {}
      }
      // Ensure every cadet has a key in grades (in case cloud compacted nulls)
      [...state.data.subjects, ...state.data.subjects_y2, ...state.data.subjects_y3].forEach(s => {
        if (!s.grades) s.grades = {};
        state.data.cadets.forEach(c => {
          if (s.grades[c] === undefined) s.grades[c] = null;
        });
      });
      if (state.activeTab !== 'lancamento') initSmartEntry();
      initHistoryStepSelector();
      populateReverseCalcDropdowns();
      renderFullRanking();
      renderStatsTab();
      renderServicoTab();
      renderCoordenacaoTab();
      renderIndividualSimulatorTab();
      updateAdminUI();
      updateGazetaNotificationsUI();
  }
  lastCloudPullMs = Date.now();
}

const SIGABM_PENDING_QUEUE_KEY = 'sigabm_cloud_pending_modules_v1';
const SIGABM_LAST_CLOUD_SYNC_KEY = 'sigabm_cloud_last_sync_at_v1';

function setCloudSyncPillUI(statusKind, customText) {
  const pill = document.getElementById('cloudSyncStatusPill');
  if (!pill) return;
  const applyNow = (kind, text) => {
    const fullTitle = text || 'Status da nuvem';
    pill.title = fullTitle;
    const baseCls = 'inline-flex items-center gap-1 px-1.5 py-1 sm:px-2 sm:py-1 rounded-md font-bold text-[9.5px] sm:text-[10.5px] whitespace-nowrap mono-num transition';
    if (kind === 'syncing') {
      if (currentCloudPillKind === 'syncing') return;
      currentCloudPillKind = 'syncing';
      pill.className = `${baseCls} bg-amber-50 border border-amber-400 text-amber-950`;
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0"></span><span>Salvando</span>`;
    } else if (kind === 'synced') {
      currentCloudPillKind = 'synced';
      pill.className = `${baseCls} bg-emerald-50 border border-emerald-400 text-emerald-900`;
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span><span>Nuvem OK</span>`;
    } else if (kind === 'queued') {
      currentCloudPillKind = 'queued';
      pill.className = `${baseCls} bg-red-50 border border-red-400 text-[#DA291C]`;
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#DA291C] shrink-0"></span><span>Pendente</span>`;
    } else {
      currentCloudPillKind = 'idle';
      pill.className = `${baseCls} bg-slate-100 border border-slate-300 text-slate-700`;
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></span><span>Nuvem</span>`;
    }
  };

  if (statusKind === 'syncing') {
    clearTimeout(syncingPillDelayTimer);
    syncingPillDelayTimer = setTimeout(() => applyNow('syncing', customText), 900);
  } else {
    clearTimeout(syncingPillDelayTimer);
    syncingPillDelayTimer = null;
    applyNow(statusKind, customText);
  }
}

function getPendingCloudModules() {
  try {
    const raw = localStorage.getItem(SIGABM_PENDING_QUEUE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function enqueueCloudModules(modules) {
  const valid = Array.isArray(modules) && modules.length > 0 ? modules : ['all'];
  const curr = new Set(getPendingCloudModules());
  if (curr.has('all') && !valid.includes('all')) {
    // Keep 'all'
  } else if (valid.includes('all')) {
    curr.clear();
    curr.add('all');
  } else {
    valid.forEach(m => curr.add(m));
  }
  const nextArr = Array.from(curr);
  try {
    localStorage.setItem(SIGABM_PENDING_QUEUE_KEY, JSON.stringify(nextArr));
  } catch (e) {}
  // Não pisca 'Pendente' antes de tentar o envio imediato no Firebase
}

function clearPendingCloudModules() {
  try {
    localStorage.removeItem(SIGABM_PENDING_QUEUE_KEY);
    localStorage.setItem(SIGABM_LAST_CLOUD_SYNC_KEY, new Date().toISOString());
  } catch (e) {}
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  setCloudSyncPillUI('synced', `Nuvem: OK ${hh}:${mm}`);
}

async function flushPendingCloudQueue() {
  if (!state.cloudWebhookUrl) return;
  const pending = getPendingCloudModules();
  if (pending.length > 0) {
    await syncPushToCloud(true, true, pending);
  }
}

// Modular & resilient cloud push: records pending state first so nothing is lost on network hiccups,
// supports module targeting, and automatically retries pending updates.
async function syncPushToCloud(silent = false, allowSystemCleanup = false, targetModules = null) {
  if (!state.currentUser && !allowSystemCleanup) return false;
  const requestedMods = Array.isArray(targetModules) && targetModules.length > 0
    ? targetModules
    : ['all'];
  enqueueCloudModules(requestedMods);
  setCloudSyncPillUI('syncing', silent ? 'Nuvem: Gravando...' : 'Gravando na nuvem...');
  try {
    if (!silent) showToast('Gravando na nuvem...');
    // CRITICAL: Google Sheets cells have a strict 50,000-character limit!
    // Recursively strip ANY data:image/ or data:application/ base64 string AND compact null grades so the payload NEVER exceeds 50,000 chars.
    const stripBase64Deep = (val) => {
      if (typeof val === 'string') {
        return (val.startsWith('data:image/') || val.startsWith('data:application/')) ? '' : val;
      }
      if (Array.isArray(val)) return val.map(stripBase64Deep);
      if (val && typeof val === 'object') {
        const out = {};
        Object.keys(val).forEach(k => {
          out[k] = stripBase64Deep(val[k]);
        });
        return out;
      }
      return val;
    };

    const sanitizeSubjectsForCloud = (arr) => (arr || []).map(s => {
      const compactGrades = {};
      if (s.grades && typeof s.grades === 'object') {
        Object.keys(s.grades).forEach(c => {
          const g = s.grades[c];
          if (g !== null && g !== undefined && g !== '') compactGrades[c] = g;
        });
      }
      const cleanPauta = (s.pauta_url && String(s.pauta_url).startsWith('data:image/'))
        ? (KNOWN_DRIVE_PAUTA_URLS[s.id] || '')
        : (s.pauta_url || KNOWN_DRIVE_PAUTA_URLS[s.id] || '');
      return {
        id: s.id,
        year: s.year || 1,
        name: s.name,
        credits: s.credits,
        completed: !!s.completed,
        date: s.date || '',
        area: s.area || '',
        modality: s.modality || 'sala',
        pauta_url: cleanPauta,
        grades: compactGrades
      };
    });
    const sanitizeDocsForCloud = (docs) => (docs || [])
      .filter(d => !String(d.url || '').startsWith('data:image/'))
      .slice(0, 35);
    const sanitizeNoticesForCloud = (notices) => (notices || []).slice(0, 20).map(n => ({
      ...n,
      photoDataUrl: (n.photoDataUrl && String(n.photoDataUrl).startsWith('data:image/')) ? '' : (n.photoDataUrl || ''),
      images: Array.isArray(n.images)
        ? n.images.map(im => ({
            ...im,
            src: (im && String(im.src || '').startsWith('data:image/')) ? '' : (im?.src || '')
          }))
        : []
    }));

    const rawPayload = {
      subjects: sanitizeSubjectsForCloud(state.data.subjects),
      subjects_y2: sanitizeSubjectsForCloud(state.data.subjects_y2),
      subjects_y3: sanitizeSubjectsForCloud(state.data.subjects_y3),
      adminAccounts: state.adminAccounts,
      tafCheckinsByCadet: collectAllTafCheckins(),
      sharedPlatoonFeed: getSharedPlatoonFeed().slice(0, 20),
      libraryDocs: sanitizeDocsForCloud(getAbmLibraryDocs()),
      deletedLibraryDocIds: Array.from(getDeletedLibraryDocIds()),
      staffAccounts: getAbmStaffAccounts(),
      coordOrders: getCoordOfficialOrders().slice(0, 30),
      deletedCoordOrderIds: Array.from(getDeletedCoordOrderIds()),
      xerifeSemana: getXerifeSemana(),
      xerifeEfetivo: getXerifeEfetivoMap(),
      xerifeSaidas: getXerifeSaidasMap(),
      ...(window.SIGABM_GerenteRancho ? window.SIGABM_GerenteRancho.getCloudPayloadData() : {}),
      ...(window.SIGABM_GerenteDeslocamento ? window.SIGABM_GerenteDeslocamento.getCloudPayloadData() : {}),
      ...(window.SIGABM_Turmas ? window.SIGABM_Turmas.getCloudPayloadData() : {}),
      ...(window.SIGABM_Comunicacoes ? window.SIGABM_Comunicacoes.getCloudPayloadData() : {}),
      ...(window.SIGABM_EscalaServico ? window.SIGABM_EscalaServico.getCloudPayloadData() : {}),
      ...(window.SIGABM_GestaoCD ? window.SIGABM_GestaoCD.getCloudPayloadData() : {}),
      // mapaForca mantido isolado localmente por conta
      cdfLogs: getCdfLogs().slice(0, 60),
      deletedCdfIds: Array.from(getDeletedCdfIds()),
      cadetRoles: getAllCadetRoles(),
      muralNotices: sanitizeNoticesForCloud(getMuralNotices()),
      deletedGazetaIds: getDeletedGazetaIds(),
      seenNotifsByUser: collectAllSeenNotifsByUser(),
      deletedNotifsByUser: collectAllDeletedNotifsByUser(),
      customNotifications: getCustomSystemNotifications().slice(0, 20),
      lastAuditLog: state.lastAuditLog,
      updatedBy: state.currentUser || 'SISTEMA_AUTO_SYNC',
      updatedAt: new Date().toISOString()
    };

    const payload = stripBase64Deep(rawPayload);
    let bodyStr = JSON.stringify(payload);
    // Safety guard: if payload ever approaches Google Sheets 50k cell limit, trim non-essential history first
    if (bodyStr.length > 46000) {
      payload.muralNotices = payload.muralNotices.slice(0, 8);
      payload.sharedPlatoonFeed = payload.sharedPlatoonFeed.slice(0, 8);
      payload.customNotifications = payload.customNotifications.slice(0, 10);
      bodyStr = JSON.stringify(payload);
    }
    if (bodyStr.length > 48000) {
      payload.muralNotices = [];
      payload.libraryDocs = payload.libraryDocs.slice(0, 15);
      bodyStr = JSON.stringify(payload);
    }

    const envelope = JSON.parse(bodyStr);
    envelope.syncModules = requestedMods;

    // Modular fast PATCH to Firebase RTDB (~150ms): only send the changed module!
    let fbPatchPayload = envelope;
    if (requestedMods.length === 1 && requestedMods[0] === 'deslocamento') {
      fbPatchPayload = {
        ...(window.SIGABM_GerenteDeslocamento ? window.SIGABM_GerenteDeslocamento.getCloudPayloadData() : {}),
        updatedBy: envelope.updatedBy,
        updatedAt: envelope.updatedAt
      };
    } else if (requestedMods.length === 1 && requestedMods[0] === 'turmas') {
      fbPatchPayload = {
        ...(window.SIGABM_Turmas ? window.SIGABM_Turmas.getCloudPayloadData() : {}),
        adminAccounts: envelope.adminAccounts,
        updatedBy: envelope.updatedBy,
        updatedAt: envelope.updatedAt
      };
    } else if (requestedMods.length === 1 && requestedMods[0] === 'rancho') {
      fbPatchPayload = {
        ...(window.SIGABM_GerenteRancho ? window.SIGABM_GerenteRancho.getCloudPayloadData() : {}),
        updatedBy: envelope.updatedBy,
        updatedAt: envelope.updatedAt
      };
    }

    lastLocalPushMs = Date.now();
    const patchUrl = window.SIGABM_Auth ? await window.SIGABM_Auth.appendAuthQuery(`${FIREBASE_RTDB_BASE}.json`) : `${FIREBASE_RTDB_BASE}.json`;
    const fbRes = await fetch(patchUrl, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json;charset=utf-8' },
      body: JSON.stringify(fbPatchPayload)
    });
    if (!fbRes.ok) throw new Error('Firebase HTTP ' + fbRes.status);
    clearPendingCloudModules();

    // Optional background backup to legacy Google Sheets/Drive only on explicit manual admin save
    if (state.isAdminUnlocked && !silent && state.cloudWebhookUrl) {
      fetch(state.cloudWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(envelope)
      }).catch(() => {});
      triggerDriveJsonBackup(envelope);
    }
    if (!silent) showToast('Gravado na nuvem em tempo real.');
    return true;
  } catch (err) {
    setCloudSyncPillUI('queued', 'Nuvem: Aguardando envio');
    if (!silent) showToast('Salvo no aparelho; será reenviado automaticamente para a nuvem.');
    return false;
  }
}


function lerArquivoComoBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

async function uploadArquivoToSigabmDrive({ caminhoPastas = [], nomeArquivo = 'arquivo_sigabm', base64DataUrl = '', mimeType = '' }) {
  if (!state.cloudWebhookUrl || !base64DataUrl) return null;
  try {
    setCloudSyncPillUI('syncing', 'Drive: Enviando...');
    const mimeMatch = String(base64DataUrl).match(/^data:([^;]+);base64,/);
    const resolvedMime = mimeType || (mimeMatch ? mimeMatch[1] : 'application/octet-stream');
    const res = await fetch(state.cloudWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'uploadArquivo',
        caminhoPastas: Array.isArray(caminhoPastas) ? caminhoPastas.filter(Boolean) : [String(caminhoPastas || 'Outros')],
        nomeArquivo: nomeArquivo,
        base64: base64DataUrl,
        mimeType: resolvedMime
      })
    });
    const json = await res.json();
    if (json && (json.ok || json.status === 'ok') && json.url) {
      setCloudSyncPillUI('synced', 'Drive: Salvo');
      return {
        url: json.url,
        directImageUrl: json.directImageUrl || json.url,
        fileId: json.fileId || ''
      };
    }
  } catch (err) {
    console.warn('Falha ao enviar arquivo para o Drive:', err);
    setCloudSyncPillUI('queued', 'Drive: Pendente');
  }
  return null;
}

async function uploadAtaToGoogleDrive(nomeArquivo, base64DataUrl) {
  const res = await uploadArquivoToSigabmDrive({
    caminhoPastas: ['03_Atas_e_Pautas_Oficiais_CFO'],
    nomeArquivo,
    base64DataUrl
  });
  return res ? res.url : '';
}

async function triggerDriveJsonBackup(payloadObj) {
  if (!state.cloudWebhookUrl) return;
  try {
    await fetch(state.cloudWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'backupJson', data: payloadObj })
    });
  } catch (err) {}
}

window.SIGABM_Drive = {
  lerBase64: lerArquivoComoBase64,
  uploadArquivo: uploadArquivoToSigabmDrive,
  async uploadFileInput(file, caminhoPastas, prefixoNome = '') {
    if (!file) return null;
    const b64 = await lerArquivoComoBase64(file);
    const safeName = (prefixoNome ? prefixoNome + '_' : '') + file.name.replace(/[^a-zA-Z0-9._-]+/g, '_');
    return uploadArquivoToSigabmDrive({
      caminhoPastas,
      nomeArquivo: safeName,
      base64DataUrl: b64,
      mimeType: file.type || 'application/octet-stream'
    });
  }
};
