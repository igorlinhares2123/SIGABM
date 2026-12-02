// =========================================================================
// MODULO: GESTAO MULTI-TURMA E EFETIVO INSTITUCIONAL (ABM / CBMBA)
// =========================================================================
window.SIGABM_Turmas = (() => {
  const STORAGE_KEY = 'sigabm_turmas_registry_v1';
  const ACTIVE_TURMA_KEY = 'sigabm_active_turma_id_v1';
  const ETERNAL_MODS = ['LINHARES'];

  function normKey(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function slugify(s) {
    return normKey(s).replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || ('TURMA_' + Date.now());
  }

  function getDefaultRegistry() {
    const defaultCadets = (typeof INITIAL_DATA !== 'undefined' && Array.isArray(INITIAL_DATA.cadets))
      ? INITIAL_DATA.cadets.map((war, idx) => ({
          num: DEFAULT_ESPADARTES_NUMS[normKey(war)] || String(idx + 1).padStart(2, '0'),
          warName: war,
          fullName: war,
          mat: '',
          gender: (typeof FEMALE_CADETS_SET !== 'undefined' && FEMALE_CADETS_SET.has(war)) ? 'F' : 'M',
          photoUrl: (INITIAL_DATA.fotos && (INITIAL_DATA.fotos[war] || INITIAL_DATA.fotos[normKey(war)])) || ''
        }))
      : [];

    return {
      updatedAt: 0,
      turmas: [
        {
          id: 'cfo_2025_espadartes',
          nome: 'CFO 2025 - Espadartes',
          anoInicio: 2025,
          status: 'ativa',
          driveFolder: 'CFO_2025_Espadartes',
          isLegacyRoot: true,
          cadetes: defaultCadets,
          updatedAt: 0
        }
      ]
    };
  }


  function enforceOfficialEspadartesNums(reg) {
    if (!reg || !Array.isArray(reg.turmas)) return reg;
    const esp = reg.turmas.find(t => t && t.id === 'cfo_2025_espadartes');
    if (esp && Array.isArray(esp.cadetes)) {
      let changed = false;
      esp.cadetes.forEach(c => {
        const nk = normKey(c.warName);
        if (DEFAULT_ESPADARTES_NUMS[nk] && c.num !== DEFAULT_ESPADARTES_NUMS[nk]) {
          c.num = DEFAULT_ESPADARTES_NUMS[nk];
          changed = true;
        }
      });
      if (changed) esp.updatedAt = Date.now();
    }
    return reg;
  }

  function loadRegistry() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.turmas) && parsed.turmas.length > 0) {
          enforceOfficialEspadartesNums(parsed);
          return parsed;
        }
      }
    } catch (e) {}
    const def = getDefaultRegistry();
    saveRegistry(def);
    return def;
  }

  function saveRegistry(reg) {
    try {
      reg.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reg));
    } catch (e) {}
  }

  function getActiveTurmaId() {
    try {
      const saved = localStorage.getItem(ACTIVE_TURMA_KEY);
      if (saved) return saved;
    } catch (e) {}
    return 'cfo_2025_espadartes';
  }

  function setActiveTurmaId(id) {
    try { localStorage.setItem(ACTIVE_TURMA_KEY, id || 'cfo_2025_espadartes'); } catch (e) {}
  }

  function getActiveTurma() {
    const reg = loadRegistry();
    const id = getActiveTurmaId();
    return reg.turmas.find(t => t.id === id) || reg.turmas[0];
  }

  function isEternalModerator(userKey) {
    return ETERNAL_MODS.includes(normKey(userKey));
  }

  function canManageTurmas() {
    if (typeof state === 'undefined' || !state.currentUser) return false;
    if (isEternalModerator(state.currentUser)) return true;
    if (typeof isCurrentUserModerator === 'function' && isCurrentUserModerator()) return true;
    if (typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser)) return true;
    return false;
  }

  function findUserTurma(userKey) {
    const nk = normKey(userKey);
    if (!nk) return getActiveTurma();
    const reg = loadRegistry();
    for (const t of reg.turmas) {
      if ((t.cadetes || []).some(c => normKey(c.warName) === nk)) return t;
    }
    return reg.turmas[0];
  }

  function isUserInGraduatedClass(userKey) {
    if (!userKey) return false;
    if (isEternalModerator(userKey)) return false;
    if (typeof isStaffAccount === 'function' && isStaffAccount(userKey)) return false;
    const t = findUserTurma(userKey);
    return !!(t && t.status === 'formada');
  }

  function getDrivePath(subFolder, turmaIdOpt) {
    const reg = loadRegistry();
    const t = turmaIdOpt ? (reg.turmas.find(x => x.id === turmaIdOpt) || getActiveTurma()) : getActiveTurma();
    if (!t || t.isLegacyRoot) {
      return [subFolder];
    }
    return ['Turmas', t.driveFolder || slugify(t.nome), subFolder];
  }

  function getCloudPayloadData() {
    return {
      turmasRegistry: loadRegistry()
    };
  }

  function mergeFromCloud(remoteReg) {
    if (!remoteReg || !Array.isArray(remoteReg.turmas) || remoteReg.turmas.length === 0) return;
    const local = loadRegistry();
    const byId = {};
    local.turmas.forEach(t => { if (t && t.id) byId[t.id] = t; });
    remoteReg.turmas.forEach(rt => {
      if (!rt || !rt.id) return;
      const lt = byId[rt.id];
      if (!lt || Number(rt.updatedAt || 0) >= Number(lt.updatedAt || 0)) {
        byId[rt.id] = rt;
      }
    });
    const merged = {
      updatedAt: Math.max(Number(local.updatedAt || 0), Number(remoteReg.updatedAt || 0)),
      turmas: Object.values(byId)
    };
    enforceOfficialEspadartesNums(merged);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
    renderManagerPanel();
    if (typeof updateNavigationVisibility === 'function') updateNavigationVisibility();
  }

  function togglePanel(forceOpen) {
    const box = document.getElementById('turmasManagerFormBox');
    if (!box) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : box.classList.contains('hidden');
    box.classList.toggle('hidden', !willOpen);
    if (willOpen) renderManagerPanel();
  }

  function createTurma() {
    if (!canManageTurmas()) return;
    const nome = (document.getElementById('newTurmaNameInput')?.value || '').trim();
    const ano = parseInt(document.getElementById('newTurmaYearInput')?.value || String(new Date().getFullYear()), 10);
    if (!nome) {
      if (typeof showToast === 'function') showToast('Informe o nome da turma.');
      return;
    }
    const reg = loadRegistry();
    const id = 'cfo_' + ano + '_' + slugify(nome).toLowerCase();
    if (reg.turmas.some(t => t.id === id)) {
      if (typeof showToast === 'function') showToast('Ja existe uma turma com este nome.');
      return;
    }
    reg.turmas.push({
      id,
      nome,
      anoInicio: ano,
      status: 'ativa',
      driveFolder: slugify(nome),
      isLegacyRoot: false,
      cadetes: [],
      updatedAt: Date.now()
    });
    saveRegistry(reg);
    setActiveTurmaId(id);
    const inp = document.getElementById('newTurmaNameInput');
    if (inp) inp.value = '';
    renderManagerPanel();
    if (typeof syncSafeMergeAndPush === 'function') syncSafeMergeAndPush(['turmas']);
    if (typeof showToast === 'function') showToast(`Turma "${nome}" criada.`);
  }

  function toggleTurmaStatus(turmaId) {
    if (!canManageTurmas()) return;
    const reg = loadRegistry();
    const t = reg.turmas.find(x => x.id === turmaId);
    if (!t) return;
    t.status = t.status === 'formada' ? 'ativa' : 'formada';
    t.updatedAt = Date.now();
    saveRegistry(reg);
    renderManagerPanel();
    if (typeof updateNavigationVisibility === 'function') updateNavigationVisibility();
    if (typeof syncSafeMergeAndPush === 'function') syncSafeMergeAndPush(['turmas']);
    if (typeof showToast === 'function') {
      showToast(t.status === 'formada' ? `${t.nome}: marcada como Formada (Arquivo Historico).` : `${t.nome}: reativada na rotina ABM.`);
    }
  }

  function importBatchCadets() {
    if (!canManageTurmas()) return;
    const turmaId = document.getElementById('turmaCadetTargetSelect')?.value || getActiveTurmaId();
    const raw = (document.getElementById('turmaBatchCadetsInput')?.value || '').trim();
    if (!raw) {
      if (typeof showToast === 'function') showToast('Cole a lista de cadetes para importar.');
      return;
    }
    const reg = loadRegistry();
    const t = reg.turmas.find(x => x.id === turmaId);
    if (!t) return;
    t.cadetes = t.cadetes || [];

    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let added = 0;
    lines.forEach(line => {
      const parts = line.split(/[|;\t]+/).map(p => p.trim());
      if (parts.length < 2) return;
      const num = String(parts[0] || '').padStart(2, '0');
      const mat = parts.length >= 4 ? parts[1] : '';
      const fullName = parts.length >= 4 ? parts[2].toUpperCase() : parts[1].toUpperCase();
      const warName = (parts.length >= 4 ? parts[3] : (parts[2] || parts[1])).toUpperCase();
      const gender = normKey(parts[4] || 'M').startsWith('F') ? 'F' : 'M';
      if (!warName) return;
      const exists = t.cadetes.find(c => normKey(c.warName) === normKey(warName));
      if (exists) {
        exists.num = num;
        if (mat) exists.mat = mat;
        if (fullName) exists.fullName = fullName;
        exists.gender = gender;
      } else {
        t.cadetes.push({ num, mat, fullName, warName, gender, photoUrl: '' });
        added++;
      }
      // Register default login account if not present
      if (typeof state !== 'undefined' && state.adminAccounts && !state.adminAccounts[warName]) {
        state.adminAccounts[warName] = { pass: 'espadartes', role: 'cadet', turmaId: t.id };
      }
    });

    t.updatedAt = Date.now();
    saveRegistry(reg);
    if (typeof saveAdminAccounts === 'function') saveAdminAccounts();
    const ta = document.getElementById('turmaBatchCadetsInput');
    if (ta) ta.value = '';
    renderManagerPanel();
    if (typeof syncSafeMergeAndPush === 'function') syncSafeMergeAndPush(['turmas']);
    if (typeof showToast === 'function') showToast(`${added} cadete(s) importado(s) em ${t.nome}.`);
  }

  async function uploadCadetPhoto(turmaId, warName, fileInput) {
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    if (!file || !window.SIGABM_Drive) return;
    if (typeof showToast === 'function') showToast(`Enviando foto de ${warName}...`);
    const pathArr = getDrivePath('01_Fotos_Cadetes', turmaId);
    const up = await window.SIGABM_Drive.uploadFileInput(file, pathArr, slugify(warName));
    if (up && up.url) {
      const reg = loadRegistry();
      const t = reg.turmas.find(x => x.id === turmaId);
      const c = t && (t.cadetes || []).find(x => normKey(x.warName) === normKey(warName));
      if (c) {
        c.photoUrl = up.url;
        t.updatedAt = Date.now();
        saveRegistry(reg);
        if (typeof syncSafeMergeAndPush === 'function') syncSafeMergeAndPush(['turmas']);
        if (typeof showToast === 'function') showToast(`Foto de ${warName} salva no Drive.`);
        renderManagerPanel();
      }
    }
  }

  function renderManagerPanel() {
    const btn = document.getElementById('btnToggleTurmasManagerForm');
    if (btn) btn.classList.toggle('hidden', !canManageTurmas());

    const listEl = document.getElementById('turmasRegisteredList');
    const selEl = document.getElementById('turmaCadetTargetSelect');
    if (!listEl) return;

    const reg = loadRegistry();
    const activeId = getActiveTurmaId();

    if (selEl) {
      selEl.innerHTML = reg.turmas.map(t =>
        `<option value="${escHtml(t.id)}" ${t.id === activeId ? 'selected' : ''}>${escHtml(t.nome)} (${(t.cadetes || []).length} cadetes)</option>`
      ).join('');
    }

    listEl.innerHTML = reg.turmas.map(t => {
      const isFormada = t.status === 'formada';
      const badgeCls = isFormada
        ? 'px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold text-[10px] uppercase'
        : 'px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px] uppercase';
      return `
        <div class="p-3 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <strong class="text-xs font-extrabold text-slate-950">${escHtml(t.nome)}</strong>
              <span class="${badgeCls}">${isFormada ? 'Formada (Historico)' : 'Ativa na ABM'}</span>
            </div>
            <div class="text-[11px] text-slate-600 mt-0.5">
              Efetivo: <strong class="mono-num">${(t.cadetes || []).length}</strong> | Pasta Drive: <span class="mono-num">${escHtml(t.driveFolder)}</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="window.SIGABM_Turmas.syncNumbersFromRanking()" class="btn-tactile px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer">
              Atualizar Numeracao (Ranking)
            </button>
            <button type="button" onclick="window.SIGABM_Turmas.toggleTurmaStatus('${escHtml(t.id)}')" class="btn-tactile px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer">
              ${isFormada ? 'Reativar Rotina' : 'Marcar Formada'}
            </button>
          </div>
        </div>
      `;
    }).join('');
  }


  const DEFAULT_ESPADARTES_NUMS = {"BEATRIZ": "01", "PORTO": "02", "LINHARES": "03", "FRANCLIN": "04", "RANIERY": "05", "FALCAO": "06", "BRENO": "07", "ALBUQUERQUE": "08", "PATRICIA": "09", "REGINALDO": "10", "CAIQUE": "11", "RIEPER": "12", "FERNANDA": "13", "VAZ": "14", "LAVINIA": "15", "GABRIEL": "16", "RUBEM": "17", "EDUARDO": "18", "SILVA E SILVA": "19", "LOPES": "20", "EMILY": "21", "GESSE": "22", "JULIANA": "23", "JULIO CESAR": "24", "GABRIELA": "25", "SATURNINO": "26", "ESDRAS": "27", "ADRIELE": "28", "CRISTIANE": "29"};

  function getCadetNumber(warNameOrIdx) {
    let war = '';
    if (typeof warNameOrIdx === 'number' && typeof state !== 'undefined' && state.data && Array.isArray(state.data.cadets)) {
      war = state.data.cadets[warNameOrIdx] || '';
    } else {
      war = String(warNameOrIdx || '');
    }
    const nk = normKey(war);
    const reg = loadRegistry();
    const active = reg.turmas.find(t => t.id === getActiveTurmaId()) || reg.turmas[0];
    if (active && Array.isArray(active.cadetes)) {
      const found = active.cadetes.find(c => normKey(c.warName) === nk);
      if (found && found.num) return String(found.num).padStart(2, '0');
    }
    if (DEFAULT_ESPADARTES_NUMS[nk]) return DEFAULT_ESPADARTES_NUMS[nk];
    return '00';
  }

  function syncNumbersFromRanking() {
    if (!canManageTurmas()) return;
    let rankedNames = [];
    if (typeof calculateRanking === 'function') {
      const res = calculateRanking();
      if (Array.isArray(res) && res.length > 0) {
        rankedNames = res.map(r => r.name || r.cadet).filter(Boolean);
      }
    }
    if (rankedNames.length === 0) {
      if (typeof showToast === 'function') showToast('Classificacao indisponivel no momento.');
      return;
    }
    const reg = loadRegistry();
    const t = reg.turmas.find(x => x.id === getActiveTurmaId()) || reg.turmas[0];
    if (!t) return;
    t.cadetes = t.cadetes || [];
    rankedNames.forEach((war, idx) => {
      const numStr = String(idx + 1).padStart(2, '0');
      const nk = normKey(war);
      let c = t.cadetes.find(x => normKey(x.warName) === nk);
      if (c) {
        c.num = numStr;
      } else {
        t.cadetes.push({ num: numStr, warName: war, fullName: war, mat: '', gender: 'M', photoUrl: '' });
      }
    });
    t.updatedAt = Date.now();
    saveRegistry(reg);
    renderManagerPanel();
    if (typeof window.SIGABM_GerenteRancho?.render === 'function') window.SIGABM_GerenteRancho.render();
    if (typeof window.SIGABM_GerenteDeslocamento?.render === 'function') window.SIGABM_GerenteDeslocamento.render();
    if (typeof renderServicoTab === 'function') renderServicoTab();
    if (typeof syncSafeMergeAndPush === 'function') syncSafeMergeAndPush(['turmas']);
    if (typeof showToast === 'function') showToast('Numeracao (01 a ' + String(rankedNames.length).padStart(2, '0') + ') atualizada em todos os modulos.');
  }

  return {
    loadRegistry,
    getCadetNumber,
    syncNumbersFromRanking,
    getActiveTurma,
    getActiveTurmaId,
    setActiveTurmaId,
    isEternalModerator,
    canManageTurmas,
    isUserInGraduatedClass,
    getDrivePath,
    getCloudPayloadData,
    mergeFromCloud,
    togglePanel,
    createTurma,
    toggleTurmaStatus,
    importBatchCadets,
    uploadCadetPhoto,
    renderManagerPanel
  };
})();
