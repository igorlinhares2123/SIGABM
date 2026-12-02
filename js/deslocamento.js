// =========================================================================
// MÓDULO: PRETENSÃO DE DESLOCAMENTO (CADETE + GERENTE DE DESLOCAMENTO)
// =========================================================================
window.SIGABM_GerenteDeslocamento = (() => {
  const OVERRIDE_KEY = 'sigabm_desloc_override_v1';
  const ANCHOR_KEY = 'sigabm_desloc_anchor_v1';
  const PERIODS_KEY = 'sigabm_desloc_periods_v1';
  const DELETED_PERIODS_KEY = 'sigabm_desloc_del_periods_v1';
  let metaPushTimer = null;
  const LAST_CITY_KEY = 'sigabm_desloc_last_city_v1';
  const DEFAULT_ANCHOR_MS = Date.parse('2026-11-23T07:00:00-03:00');
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

  const REGISTRY = {
    'VAZ': { num: '14', fullName: 'ARTHUR AUGUSTO BONFIM VAZ', mat: '92.163.557' },
    'PATRÍCIA': { num: '09', fullName: 'PATRÍCIA ARAUJO DAS MERCÊS', mat: '92.163.558' },
    'RIEPER': { num: '12', fullName: 'RYAN LAGO ARAÚJO RIEPER', mat: '92.163.571' },
    'RUBEM': { num: '17', fullName: 'RUBEM PEREIRA ARAUJO', mat: '30.583.372' },
    'BEATRIZ': { num: '01', fullName: 'ANA BEATRIZ SANTOS SAMPAIO', mat: '92.049.836' },
    'JULIANA': { num: '23', fullName: 'JULIANA MATOS LOPES MOTA', mat: '92.163.595' },
    'LINHARES': { num: '03', fullName: 'IGOR ALVES LINHARES', mat: '92.114.097' },
    'ALBUQUERQUE': { num: '07', fullName: 'LUÍS HENRIQUE SANTIAGO MONTE ALBUQUERQUE', mat: '92.114.050' },
    'FERNANDA': { num: '13', fullName: 'FERNANDA LEAL SOUZA', mat: '92.163.589' },
    'JULIO CESAR': { num: '24', fullName: 'JÚLIO CESAR FERREIRA DOS SANTOS JUNIOR', mat: '92.163.563' },
    'EMILY': { num: '21', fullName: 'EMILY JULIANE RODRIGUES ALVES DE MOURA', mat: '92.163.566' },
    'RANIERY': { num: '05', fullName: 'YGOR RANIERY NASCIMENTO COSTA', mat: '92.052.157' },
    'REGINALDO': { num: '10', fullName: 'REGINALDO OLIVEIRA CRUZ NETO', mat: '92.114.261' },
    'FALCÃO': { num: '08', fullName: 'VINICIUS DOS SANTOS FALCÃO', mat: '92.129.056' },
    'PORTO': { num: '02', fullName: 'RYAN PABLO BASTOS PORTO', mat: '92.163.577' },
    'ADRIELE': { num: '28', fullName: 'ADRIELE MOTA DE OLIVEIRA SANTOS', mat: '92.163.550' },
    'GABRIELA': { num: '25', fullName: 'GABRIELA SILVA LIMA', mat: '92.069.086' },
    'ESDRAS': { num: '27', fullName: 'ESDRAS FERREIRA DE ALCANTARA', mat: '92.163.584' },
    'FRANCLIN': { num: '04', fullName: 'FRANCLIN FAGUNDES DE OLIVEIRA', mat: '89.646.378-1' },
    'SATURNINO': { num: '26', fullName: 'RAFAEL SATURNINO DOURADO', mat: '92.069.327' },
    'GESSÉ': { num: '22', fullName: 'GESSÉ DE CRISTO ALMEIDA', mat: '92.069.130' },
    'LOPES': { num: '20', fullName: 'ADAN CERQUEIRA LOPES', mat: '89.642.669-0' },
    'CAIQUE': { num: '11', fullName: 'CAÍQUE CERQUEIRA SANTANA', mat: '92.051.807' },
    'SILVA E SILVA': { num: '19', fullName: 'PABLO MIGUEL DA SILVA E SILVA', mat: '92.163.567' },
    'EDUARDO': { num: '18', fullName: 'ARTHUR EDUARDO DOS SANTOS SOUZA', mat: '92.138.801' },
    'GABRIEL': { num: '16', fullName: 'GABRIEL FIGUEIREDO GOES', mat: '92.163.593' },
    'CRISTIANE': { num: '29', fullName: 'CRISTIANE FIGUEIREDO BARRETO PEREIRA', mat: '30.397.710-2' },
    'BRENO': { num: '06', fullName: 'BRENO LOPES SOUZA', mat: '89.645.574-6' },
    'LAVINIA': { num: '15', fullName: 'LAVÍNIA DA SILVA SOUZA', mat: '92.163.552' }
  };

  let selectedPeriodId = '';
  let managerSubView = 'doc';
  let modConfigOpen = false;
  let myDraftChoice = '';
  let mgrEditingCadet = '';
  let mgrEditingChoice = 'yes';

  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtBrDate(iso) {
    const p = String(iso || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : String(iso || '—');
  }
  function isoFromDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function normKey(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  }
  function getReg(warName) {
    return REGISTRY[warName] || { num: '--', fullName: warName || '', mat: '—' };
  }
  function formatNameBoldWar(fullName, warName) {
    const fn = String(fullName || '').trim();
    const wn = String(warName || '').trim();
    const idx = normKey(fn).indexOf(normKey(wn));
    if (wn && idx !== -1) {
      return `${escHtml(fn.slice(0, idx))}<strong>${escHtml(fn.slice(idx, idx + wn.length))}</strong>${escHtml(fn.slice(idx + wn.length))}`;
    }
    return escHtml(fn);
  }

  function getAnchor() {
    try {
      const raw = localStorage.getItem(ANCHOR_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.cadet && p.anchorMs) return p;
      }
    } catch (e) {}
    return { cadet: 'VAZ', anchorMs: DEFAULT_ANCHOR_MS };
  }

  function getOverride() {
    try {
      const raw = localStorage.getItem(OVERRIDE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function getCurrentRotationIndex() {
    const cadets = state.data.cadets || [];
    if (!cadets.length) return { current: 'VAZ', next: 'PATRÍCIA', isOverride: false };
    const anchor = getAnchor();
    const baseIdx = Math.max(0, cadets.indexOf(anchor.cadet));
    const weeksPassed = Math.max(0, Math.floor((Date.now() - anchor.anchorMs) / WEEK_MS));
    const autoIdx = (baseIdx + weeksPassed) % cadets.length;
    const nextIdx = (autoIdx + 1) % cadets.length;
    const ov = getOverride();
    const currentWeekKey = Math.floor((Date.now() - anchor.anchorMs) / WEEK_MS);
    if (ov && ov.cadet && ov.weekKey === currentWeekKey) {
      return { current: ov.cadet, next: cadets[nextIdx], isOverride: true };
    }
    return { current: cadets[autoIdx], next: cadets[nextIdx], isOverride: false };
  }

  function isCurrentUserManager() {
    const u = state.currentUser || '';
    if (isCurrentUserModerator()) return true;
    const rot = getCurrentRotationIndex();
    return normKey(u) === normKey(rot.current);
  }

  function getUpcomingWeekendDates() {
    const now = new Date();
    const day = now.getDay(); // 0=Dom..6=Sab
    const diffToFri = (5 - day + 7) % 7;
    const fri = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToFri);
    const sun = new Date(fri.getFullYear(), fri.getMonth(), fri.getDate() + 2);
    return { depart: isoFromDate(fri), ret: isoFromDate(sun) };
  }

  function loadPeriods() {
    let list = [];
    try {
      const raw = localStorage.getItem(PERIODS_KEY);
      if (raw) list = JSON.parse(raw);
    } catch (e) {}
    if (!Array.isArray(list) || list.length === 0) {
      const wk = getUpcomingWeekendDates();
      const rot = getCurrentRotationIndex();
      list = [{
        id: 'ds_' + wk.depart,
        title: `Final de Semana (${fmtBrDate(wk.depart).slice(0,5)} a ${fmtBrDate(wk.ret).slice(0,5)})`,
        defaultDepart: wk.depart,
        defaultReturn: wk.ret,
        cursoLine: '2º CFO 2025 - TURMA ESPADARTES',
        manager: rot.current,
        locked: false,
        entries: {}
      }];
      savePeriods(list);
    }
    return list;
  }

  function savePeriods(list) {
    try { localStorage.setItem(PERIODS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function getDeletedPeriodIds() {
    try {
      const arr = JSON.parse(localStorage.getItem(DELETED_PERIODS_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { return new Set(); }
  }

  function saveDeletedPeriodIds(setObj) {
    try { localStorage.setItem(DELETED_PERIODS_KEY, JSON.stringify(Array.from(setObj || []))); } catch (e) {}
  }

  function saveAnchorLocal(obj) {
    try {
      if (obj && obj.cadet && Number(obj.anchorMs) > 0) {
        localStorage.setItem(ANCHOR_KEY, JSON.stringify({ cadet: String(obj.cadet), anchorMs: Number(obj.anchorMs) }));
      }
    } catch (e) {}
  }

  function saveOverrideLocal(obj) {
    try {
      if (!obj) localStorage.removeItem(OVERRIDE_KEY);
      else localStorage.setItem(OVERRIDE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function getCloudPayloadData() {
    return {
      deslocamentoAnchor: getAnchor(),
      deslocamentoOverride: getOverride(),
      deslocamentoPeriods: loadPeriods().slice(0, 10),
      deletedDeslocamentoPeriodIds: Array.from(getDeletedPeriodIds())
    };
  }

  function mergePeriodsFromCloud(remotePeriods) {
    if (!Array.isArray(remotePeriods) || remotePeriods.length === 0) return;
    const del = getDeletedPeriodIds();
    const local = loadPeriods();
    const byId = {};
    local.forEach(p => { if (p && p.id && !del.has(p.id)) byId[p.id] = p; });
    remotePeriods.forEach(rp => {
      if (!rp || !rp.id || del.has(rp.id)) return;
      const lp = byId[rp.id];
      if (!lp) {
        byId[rp.id] = { ...rp, entries: { ...(rp.entries || {}) } };
      } else {
        const mergedEntries = { ...(lp.entries || {}) };
        Object.keys(rp.entries || {}).forEach(cad => {
          const le = mergedEntries[cad];
          const re = rp.entries[cad];
          if (!le || (re && Number(re.updatedAt || 0) >= Number(le.updatedAt || 0))) {
            mergedEntries[cad] = re;
          }
        });
        const useRemoteMeta = Number(rp.updatedAt || 0) >= Number(lp.updatedAt || 0);
        byId[rp.id] = {
          ...(useRemoteMeta ? rp : lp),
          entries: mergedEntries
        };
      }
    });
    const mergedList = Object.values(byId).sort((a, b) => Number(b.createdAt || b.updatedAt || 0) - Number(a.createdAt || a.updatedAt || 0));
    if (mergedList.length > 0) savePeriods(mergedList);
  }

  function getActivePeriod() {
    const list = loadPeriods();
    let found = list.find(p => p.id === selectedPeriodId);
    if (!found) {
      found = list[0];
      selectedPeriodId = found.id;
    }
    return { list, period: found };
  }

  function getLastCity(cadet) {
    try {
      const m = JSON.parse(localStorage.getItem(LAST_CITY_KEY) || '{}');
      return m[cadet] || '';
    } catch (e) { return ''; }
  }

  function saveLastCity(cadet, city) {
    try {
      const m = JSON.parse(localStorage.getItem(LAST_CITY_KEY) || '{}');
      m[cadet] = city;
      localStorage.setItem(LAST_CITY_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function getSortedTravelers(period) {
    const cadets = state.data.cadets || [];
    return cadets
      .filter(c => period.entries && period.entries[c] && period.entries[c].status === 'yes')
      .map(c => ({ cadet: c, reg: getReg(c), entry: period.entries[c] }))
      .sort((a, b) => Number(a.reg.num) - Number(b.reg.num));
  }

  function buildOfficialTableHtml(period) {
    const travelers = getSortedTravelers(period);
    if (!travelers.length) {
      return `<div style="border:1px solid #000;padding:18px;text-align:center;font-size:10px;color:#333;">Nenhum militar sinalizou deslocamento para este período até o momento.</div>`;
    }
    const rows = travelers.map(t => `
      <tr>
        <td style="font-weight:700;width:34px;">${t.reg.num}</td>
        <td class="ds-name-col">${formatNameBoldWar(t.reg.fullName, t.cadet)}</td>
        <td style="width:86px;white-space:nowrap;">${escHtml(t.reg.mat)}</td>
        <td style="width:76px;white-space:nowrap;">${fmtBrDate(t.entry.depart)}</td>
        <td style="width:76px;white-space:nowrap;">${fmtBrDate(t.entry.ret)}</td>
        <td style="text-align:left;padding-left:6px;">${escHtml(t.entry.city)}</td>
      </tr>
    `).join('');
    return `
      <table class="ds-mivic-table">
        <thead>
          <tr>
            <th style="width:34px;">Nº</th>
            <th style="text-align:left;padding-left:7px;">NOME</th>
            <th style="width:86px;">MATRÍCULA</th>
            <th style="width:76px;">SAÍDA</th>
            <th style="width:76px;">RETORNO</th>
            <th style="text-align:left;padding-left:6px;">LOCAL</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function render() {
    const { list, period } = getActivePeriod();
    const rot = getCurrentRotationIndex();
    const isMgr = isCurrentUserManager();
    const isMod = isCurrentUserModerator();
    const curUser = state.currentUser || '';
    const cadets = state.data.cadets || [];

    // Populate period selectors
    const optsHtml = list.map(p => `<option value="${p.id}" ${p.id === period.id ? 'selected' : ''}>${escHtml(p.title)}</option>`).join('');
    ['dsCadetPeriodSelect', 'dsPeriodSelect'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = optsHtml;
    });

    // Counts
    let confirmedCount = 0;
    let travelCount = 0;
    cadets.forEach(c => {
      const e = period.entries && period.entries[c];
      if (e && (e.status === 'yes' || e.status === 'no')) {
        confirmedCount++;
        if (e.status === 'yes') travelCount++;
      }
    });
    const pendingCount = cadets.length - confirmedCount;

    // --- CADET VIEW ---
    const lblGer = document.getElementById('dsCadetGerenteLbl');
    if (lblGer) lblGer.textContent = rot.current;
    document.getElementById('dsBtnShortcutToManager')?.classList.toggle('hidden', !isMgr);

    const lockCls = period.locked
      ? 'px-2 py-1 rounded text-[10px] font-bold uppercase bg-red-100 text-red-900 border border-red-300 shrink-0'
      : 'px-2 py-1 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0';
    ['dsCadetLockBadge', 'dsPeriodLockBadge'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.textContent = period.locked ? 'Fechada' : 'Aberta'; el.className = lockCls; }
    });

    const progCadet = document.getElementById('dsCadetProgressPill');
    if (progCadet) progCadet.textContent = `${confirmedCount}/${cadets.length} confirmados`;
    const progMgr = document.getElementById('dsProgressPill');
    if (progMgr) progMgr.textContent = `${confirmedCount}/${cadets.length}`;

    const myReg = getReg(curUser);
    const idBadge = document.getElementById('dsMyIdentityBadge');
    if (idBadge) idBadge.textContent = `CAD BM ${curUser} | Nº ${myReg.num} | Mat. ${myReg.mat}`;

    const myEntry = (period.entries && period.entries[curUser]) || null;
    if (!myDraftChoice && myEntry) myDraftChoice = myEntry.status;
    const activeChoice = myDraftChoice || (myEntry ? myEntry.status : '');

    const stBadge = document.getElementById('dsMyStatusBadge');
    if (stBadge) {
      if (myEntry && myEntry.status === 'yes') {
        stBadge.textContent = 'Deslocarei';
        stBadge.className = 'px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-900 border border-emerald-300';
      } else if (myEntry && myEntry.status === 'no') {
        stBadge.textContent = 'Não deslocarei';
        stBadge.className = 'px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-200 text-slate-800 border border-slate-300';
      } else {
        stBadge.textContent = 'Pendente';
        stBadge.className = 'px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-900 border border-amber-300';
      }
    }

    const btnYes = document.getElementById('dsBtnChoiceYes');
    const btnNo = document.getElementById('dsBtnChoiceNo');
    if (btnYes) {
      btnYes.disabled = !!period.locked;
      btnYes.className = 'ds-choice-btn' + (activeChoice === 'yes' ? ' is-active-yes' : '');
    }
    if (btnNo) {
      btnNo.disabled = !!period.locked;
      btnNo.className = 'ds-choice-btn' + (activeChoice === 'no' ? ' is-active-no' : '');
    }

    const formBox = document.getElementById('dsMyTravelFormBox');
    if (formBox) formBox.classList.toggle('hidden', activeChoice !== 'yes');
    if (activeChoice === 'yes') {
      const depEl = document.getElementById('dsMyDepartInput');
      const retEl = document.getElementById('dsMyReturnInput');
      const cityEl = document.getElementById('dsMyCityInput');
      const minD = period.defaultDepart || '';
      const maxD = period.defaultReturn || '';
      if (depEl) {
        depEl.min = minD;
        depEl.max = maxD;
        if (!depEl.value || (minD && depEl.value < minD) || (maxD && depEl.value > maxD)) {
          depEl.value = (myEntry && myEntry.depart && (!minD || myEntry.depart >= minD) && (!maxD || myEntry.depart <= maxD))
            ? myEntry.depart : minD;
        }
      }
      if (retEl) {
        const effMinRet = (depEl && depEl.value && (!minD || depEl.value >= minD)) ? depEl.value : minD;
        retEl.min = effMinRet;
        retEl.max = maxD;
        if (!retEl.value || (effMinRet && retEl.value < effMinRet) || (maxD && retEl.value > maxD)) {
          retEl.value = (myEntry && myEntry.ret && (!effMinRet || myEntry.ret >= effMinRet) && (!maxD || myEntry.ret <= maxD))
            ? myEntry.ret : maxD;
        }
      }
      if (cityEl && !cityEl.value) cityEl.value = (myEntry && myEntry.city) || '';
      const hintEl = document.getElementById('dsMyAllowedRangeHint');
      if (hintEl) {
        hintEl.textContent = (minD && maxD) ? `Período permitido: ${fmtBrDate(minD)} a ${fmtBrDate(maxD)}` : '';
      }
      const lastC = getLastCity(curUser);
      const btnRep = document.getElementById('dsBtnRepeatLastCity');
      if (btnRep) {
        btnRep.classList.toggle('hidden', !lastC);
        btnRep.textContent = lastC ? `Repetir: ${lastC}` : '';
      }
    }

    const sumCount = document.getElementById('dsCadetSummaryCount');
    if (sumCount) sumCount.textContent = `${travelCount} militares`;
    const sumWrap = document.getElementById('dsCadetSummaryTableWrap');
    if (sumWrap) sumWrap.innerHTML = buildOfficialTableHtml(period);

    // --- MANAGER VIEW ---
    document.getElementById('dsNonManagerGateBox')?.classList.toggle('hidden', isMgr);
    document.getElementById('dsManagerFullWorkspace')?.classList.toggle('hidden', !isMgr);
    const gateDesc = document.getElementById('dsNonManagerGateDesc');
    if (gateDesc) gateDesc.textContent = `Gerente atual: CAD BM ${rot.current}.`;

    const lblAtual = document.getElementById('lblGerenteDeslocAtual');
    if (lblAtual) lblAtual.textContent = rot.current;
    const lblNext = document.getElementById('lblGerenteDeslocNextLine');
    if (lblNext) lblNext.textContent = `(Próximo na escala: ${rot.next})`;

    document.getElementById('btnToggleDeslocModConfig')?.classList.toggle('hidden', !isMod);
    document.getElementById('boxDesignarDesloc')?.classList.toggle('hidden', !(isMod && modConfigOpen));
    document.getElementById('btnLimparOverrideDesloc')?.classList.toggle('hidden', !rot.isOverride);
    const selGer = document.getElementById('selGerenteDesloc');
    if (selGer && selGer.options.length !== cadets.length) {
      selGer.innerHTML = cadets.map(c => `<option value="${c}">${getReg(c).num} - ${c}</option>`).join('');
    }
    if (selGer) selGer.value = rot.current;

    document.getElementById('dsManagerPeriodControls')?.classList.toggle('hidden', !isMgr);
    const btnLock = document.getElementById('dsBtnToggleLock');
    if (btnLock) btnLock.textContent = period.locked ? 'Reabrir' : 'Travar';

    // Official Sheet (HD RGB Crests)
    if (typeof window.SIGABM_GetHdCrestB64 === 'function') {
      const cElImg = document.getElementById('dsCrestCbmba');
      const aElImg = document.getElementById('dsCrestAbm');
      if (cElImg) cElImg.src = 'data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64('cbmba');
      if (aElImg) aElImg.src = 'data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64('abm');
    }

    function findDsCadet(queryText) {
      const q = normKey(queryText).replace(/^(CAD\s*BM|AL\s*OF\s*(QO)?BM)\s+/i, '').trim();
      if (!q) return null;
      for (const [war, info] of Object.entries(REGISTRY)) {
        const nw = normKey(war);
        const nf = normKey(info.fullName);
        if (q === nw || q === nf || q === info.num || q === String(Number(info.num))) return { war, ...info };
      }
      for (const [war, info] of Object.entries(REGISTRY)) {
        const nw = normKey(war);
        const nf = normKey(info.fullName);
        if (q.length >= 3 && (nw.includes(q) || nf.includes(q))) return { war, ...info };
      }
      return null;
    }

    const cursoEl = document.getElementById('dsDocCursoLine');
    if (cursoEl) cursoEl.textContent = period.cursoLine || '2º CFO 2025 - TURMA ESPADARTES';
    const todayBr = new Date().toLocaleDateString('pt-BR');
    const bannerEl = document.getElementById('dsDocBannerLine');
    if (bannerEl) bannerEl.textContent = `PRETENSÕES DE DESLOCAMENTO — ${String(period.title || '').toUpperCase()} — ${todayBr}`;
    const tblWrap = document.getElementById('dsOfficialTableWrap');
    if (tblWrap) tblWrap.innerHTML = buildOfficialTableHtml(period);
    const travPill = document.getElementById('dsDocTravelersCountPill');
    if (travPill) travPill.textContent = `${travelCount} militares em deslocamento`;

    const matchedMgr = findDsCadet(period.manager || rot.current);
    const mgrWar = matchedMgr ? matchedMgr.war : (period.manager || rot.current);
    const mgrReg = matchedMgr || getReg(mgrWar);
    const sigLine1 = matchedMgr
      ? `<strong>CAD BM</strong> ${formatNameBoldWar(mgrReg.fullName, mgrWar)}`
      : `<strong>CAD BM</strong> ${escHtml(String(period.manager || rot.current).toUpperCase())}`;
    const sigEl = document.getElementById('dsDocFooterSig');
    if (sigEl) {
      sigEl.innerHTML = `
        <div style="display:inline-block;border-top:1px solid #000000;padding:6px 32px 0 32px;">
          <div style="font-size:10.5px;color:#000000;">${sigLine1}</div>
          <div style="font-size:9.5px;color:#000000;margin-top:2px;">Gerente de Deslocamento — Nº ${escHtml(mgrReg.num)} | Mat.: ${escHtml(mgrReg.mat)}</div>
        </div>
      `;
    }

    // Meta inputs
    const mCurso = document.getElementById('dsMetaCursoInput');
    if (mCurso && document.activeElement !== mCurso) mCurso.value = period.cursoLine || '2º CFO 2025 - TURMA ESPADARTES';
    const mTitle = document.getElementById('dsMetaTitleInput');
    if (mTitle && document.activeElement !== mTitle) mTitle.value = period.title || '';
    const mResp = document.getElementById('dsMetaRespInput');
    if (mResp && document.activeElement !== mResp) mResp.value = mgrWar;

    // Conference counts
    const cEl = document.getElementById('dsConfCount'); if (cEl) cEl.textContent = confirmedCount;
    const tEl = document.getElementById('dsTravelCount'); if (tEl) tEl.textContent = travelCount;
    const pEl = document.getElementById('dsPendCount'); if (pEl) pEl.textContent = pendingCount;
    const bar = document.getElementById('dsProgressBarFill');
    if (bar) bar.style.width = `${Math.round((confirmedCount / Math.max(1, cadets.length)) * 100)}%`;

    renderConfRoster();
  }

  function renderConfRoster() {
    const { period } = getActivePeriod();
    const body = document.getElementById('dsConfRosterBody');
    if (!body) return;
    const filter = document.getElementById('dsConfStatusFilter')?.value || 'all';
    const cadets = state.data.cadets || [];

    const rows = cadets.filter(c => {
      const e = period.entries && period.entries[c];
      const st = e ? e.status : 'pending';
      if (filter === 'all') return true;
      return st === filter;
    }).map(c => {
      const reg = getReg(c);
      const e = period.entries && period.entries[c];
      let badge = '<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">Pendente</span>';
      let info = '<span class="text-slate-400">—</span>';
      if (e && e.status === 'yes') {
        badge = '<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px]">Deslocará</span>';
        info = `<span class="font-semibold text-slate-900">${fmtBrDate(e.depart)} a ${fmtBrDate(e.ret)} — ${escHtml(e.city)}</span>`;
      } else if (e && e.status === 'no') {
        badge = '<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-bold text-[10px]">Não deslocará</span>';
        info = '<span class="text-slate-500">Permanece em Salvador/RMS</span>';
      }
      return `
        <tr>
          <td class="text-center font-bold mono-num">${reg.num}</td>
          <td class="font-bold text-slate-950">${escHtml(c)}</td>
          <td class="text-center">${badge}</td>
          <td>${info}</td>
          <td class="text-center">
            <button type="button" onclick="window.SIGABM_GerenteDeslocamento.openMgrEditModal('${c.replace(/'/g, "\\'")}')" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-bold text-[10px] cursor-pointer">Editar</button>
          </td>
        </tr>
      `;
    }).join('');

    body.innerHTML = rows || '<tr><td colspan="5" class="text-center py-4 text-slate-500">Nenhum militar neste filtro.</td></tr>';
  }

  function selectPeriod(id) {
    selectedPeriodId = id;
    myDraftChoice = '';
    const depEl = document.getElementById('dsMyDepartInput'); if (depEl) depEl.value = '';
    const retEl = document.getElementById('dsMyReturnInput'); if (retEl) retEl.value = '';
    const cityEl = document.getElementById('dsMyCityInput'); if (cityEl) cityEl.value = '';
    render();
  }

  function onMyDepartChange() {
    const { period } = getActivePeriod();
    const depEl = document.getElementById('dsMyDepartInput');
    const retEl = document.getElementById('dsMyReturnInput');
    if (!depEl || !retEl) return;
    const minD = period.defaultDepart || '';
    const maxD = period.defaultReturn || '';
    if (minD && depEl.value && depEl.value < minD) depEl.value = minD;
    if (maxD && depEl.value && depEl.value > maxD) depEl.value = maxD;
    retEl.min = depEl.value || minD;
    retEl.max = maxD;
    if (retEl.value && depEl.value && retEl.value < depEl.value) retEl.value = depEl.value;
    if (maxD && retEl.value && retEl.value > maxD) retEl.value = maxD;
  }

  function onMgrDepartChange() {
    const { period } = getActivePeriod();
    const depEl = document.getElementById('dsMgrDepartInput');
    const retEl = document.getElementById('dsMgrReturnInput');
    if (!depEl || !retEl) return;
    const minD = period.defaultDepart || '';
    const maxD = period.defaultReturn || '';
    if (minD && depEl.value && depEl.value < minD) depEl.value = minD;
    if (maxD && depEl.value && depEl.value > maxD) depEl.value = maxD;
    retEl.min = depEl.value || minD;
    retEl.max = maxD;
    if (retEl.value && depEl.value && retEl.value < depEl.value) retEl.value = depEl.value;
    if (maxD && retEl.value && retEl.value > maxD) retEl.value = maxD;
  }

  function selectMyChoice(choice) {
    const { list, period } = getActivePeriod();
    if (period.locked) { showToast('Período fechado pelo Gerente.'); return; }
    myDraftChoice = choice;
    if (choice === 'no') {
      const curUser = state.currentUser || '';
      if (!curUser) return;
      period.entries = period.entries || {};
      period.entries[curUser] = { status: 'no', updatedAt: Date.now() };
      savePeriods(list);
      showToast('Confirmado: Não deslocarei.');
      syncSafeMergeAndPush(['deslocamento']);
    }
    render();
  }

  function repeatLastCity() {
    const lastC = getLastCity(state.currentUser || '');
    const el = document.getElementById('dsMyCityInput');
    if (el && lastC) el.value = lastC;
  }

  function saveMyTravel() {
    const { list, period } = getActivePeriod();
    if (period.locked) { showToast('Período fechado pelo Gerente.'); return; }
    const curUser = state.currentUser || '';
    const depart = document.getElementById('dsMyDepartInput')?.value || '';
    const ret = document.getElementById('dsMyReturnInput')?.value || '';
    const city = (document.getElementById('dsMyCityInput')?.value || '').trim();
    if (!depart || !ret) { showToast('Informe as datas de saída e retorno.'); return; }
    if (ret < depart) { showToast('A data de retorno não pode ser anterior à saída.'); return; }
    const minD = period.defaultDepart || '';
    const maxD = period.defaultReturn || '';
    if ((minD && depart < minD) || (maxD && depart > maxD) || (minD && ret < minD) || (maxD && ret > maxD)) {
      showToast(`As datas devem estar entre ${fmtBrDate(minD)} e ${fmtBrDate(maxD)}.`);
      return;
    }
    if (!city) { showToast('Informe a cidade de destino.'); return; }

    period.entries = period.entries || {};
    period.entries[curUser] = { status: 'yes', depart, ret, city, updatedAt: Date.now() };
    saveLastCity(curUser, city);
    savePeriods(list);
    showToast('Pretensão de deslocamento confirmada.');
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function setManagerSubView(v) {
    managerSubView = v === 'conferencia' ? 'conferencia' : 'doc';
    const isDoc = managerSubView === 'doc';
    document.getElementById('dsMgrViewDoc')?.classList.toggle('hidden', !isDoc);
    document.getElementById('dsMgrViewConf')?.classList.toggle('hidden', isDoc);
    const bDoc = document.getElementById('dsBtnViewDoc');
    const bConf = document.getElementById('dsBtnViewConf');
    const actCls = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-900 text-white border-b-2 border-[#DA291C] cursor-pointer transition text-center';
    const inactCls = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 cursor-pointer transition text-center';
    if (bDoc) bDoc.className = isDoc ? actCls : inactCls;
    if (bConf) bConf.className = !isDoc ? actCls : inactCls;
    if (!isDoc) renderConfRoster();
  }

  function toggleModConfig() {
    if (!isCurrentUserModerator()) return;
    modConfigOpen = !modConfigOpen;
    render();
  }

  function syncActivePeriodManager(newMgr) {
    const { list, period } = getActivePeriod();
    if (period) {
      period.manager = newMgr;
      period.updatedAt = Date.now();
      savePeriods(list);
    }
  }

  function saveOverrideThisWeek() {
    if (!isCurrentUserModerator()) return;
    const val = document.getElementById('selGerenteDesloc')?.value;
    if (!val) return;
    const anchor = getAnchor();
    const weekKey = Math.floor((Date.now() - anchor.anchorMs) / WEEK_MS);
    localStorage.setItem(OVERRIDE_KEY, JSON.stringify({ cadet: val, weekKey }));
    syncActivePeriodManager(val);
    modConfigOpen = false;
    showToast(`Gerente desta semana alterado para ${val}.`);
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function recalibrateRotation() {
    if (!isCurrentUserModerator()) return;
    const val = document.getElementById('selGerenteDesloc')?.value;
    if (!val) return;
    localStorage.removeItem(OVERRIDE_KEY);
    localStorage.setItem(ANCHOR_KEY, JSON.stringify({ cadet: val, anchorMs: Date.now() }));
    syncActivePeriodManager(val);
    modConfigOpen = false;
    showToast(`Escala de rodízio recalibrada a partir de ${val}.`);
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function clearOverride() {
    if (!isCurrentUserModerator()) return;
    localStorage.removeItem(OVERRIDE_KEY);
    syncActivePeriodManager(getCurrentRotationIndex().current);
    modConfigOpen = false;
    showToast('Rodízio automático restaurado.');
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function openNewPeriodModal() {
    const wk = getUpcomingWeekendDates();
    const tEl = document.getElementById('dsNewTitleInput');
    const dEl = document.getElementById('dsNewDepartInput');
    const rEl = document.getElementById('dsNewReturnInput');
    if (tEl) tEl.value = `Final de Semana (${fmtBrDate(wk.depart).slice(0,5)} a ${fmtBrDate(wk.ret).slice(0,5)})`;
    if (dEl) dEl.value = wk.depart;
    if (rEl) rEl.value = wk.ret;
    const m = document.getElementById('dsNewPeriodModal');
    if (m) m.style.display = 'flex';
  }

  function closeNewPeriodModal() {
    const m = document.getElementById('dsNewPeriodModal');
    if (m) m.style.display = 'none';
  }

  function createNewPeriod() {
    const title = (document.getElementById('dsNewTitleInput')?.value || '').trim();
    const depart = document.getElementById('dsNewDepartInput')?.value || '';
    const ret = document.getElementById('dsNewReturnInput')?.value || '';
    if (!title || !depart || !ret) { showToast('Preencha todos os campos.'); return; }
    if (ret < depart) { showToast('Data de retorno inválida.'); return; }
    const list = loadPeriods();
    const rot = getCurrentRotationIndex();
    const newP = {
      id: 'ds_' + Date.now(),
      title,
      defaultDepart: depart,
      defaultReturn: ret,
      cursoLine: '2º CFO 2025 - TURMA ESPADARTES',
      manager: rot.current,
      locked: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      entries: {}
    };
    list.unshift(newP);
    savePeriods(list);
    selectedPeriodId = newP.id;
    closeNewPeriodModal();
    showToast('Novo período criado.');
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function toggleLockPeriod() {
    const { list, period } = getActivePeriod();
    period.locked = !period.locked;
    period.updatedAt = Date.now();
    savePeriods(list);
    showToast(period.locked ? 'Período travado.' : 'Período reaberto.');
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function deleteCurrentPeriod() {
    const { list, period } = getActivePeriod();
    if (list.length <= 1) { showToast('Mantenha ao menos um período ativo.'); return; }
    if (!confirm(`Excluir o período "${period.title}"?`)) return;
    const del = getDeletedPeriodIds();
    del.add(period.id);
    saveDeletedPeriodIds(del);
    const nextList = list.filter(p => p.id !== period.id);
    savePeriods(nextList);
    selectedPeriodId = nextList[0].id;
    showToast('Período excluído.');
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function updatePeriodMeta() {
    const { list, period } = getActivePeriod();
    period.cursoLine = document.getElementById('dsMetaCursoInput')?.value || period.cursoLine;
    period.title = document.getElementById('dsMetaTitleInput')?.value || period.title;
    period.manager = document.getElementById('dsMetaRespInput')?.value || period.manager;
    period.updatedAt = Date.now();
    savePeriods(list);
    render();
    clearTimeout(metaPushTimer);
    metaPushTimer = setTimeout(() => syncSafeMergeAndPush(['deslocamento']), 650);
  }

  function openMgrEditModal(cadet) {
    const { period } = getActivePeriod();
    mgrEditingCadet = cadet;
    const e = (period.entries && period.entries[cadet]) || null;
    mgrEditingChoice = (e && e.status === 'no') ? 'no' : 'yes';
    const title = document.getElementById('dsMgrEditTitle');
    if (title) title.textContent = `CAD BM ${cadet} (Nº ${getReg(cadet).num})`;
    const dEl = document.getElementById('dsMgrDepartInput');
    const rEl = document.getElementById('dsMgrReturnInput');
    const cEl = document.getElementById('dsMgrCityInput');
    const minD = period.defaultDepart || '';
    const maxD = period.defaultReturn || '';
    if (dEl) { dEl.min = minD; dEl.max = maxD; dEl.value = (e && e.depart) || minD; }
    if (rEl) { rEl.min = (dEl && dEl.value) || minD; rEl.max = maxD; rEl.value = (e && e.ret) || maxD; }
    if (cEl) cEl.value = (e && e.city) || getLastCity(cadet) || '';
    setMgrEditChoice(mgrEditingChoice);
    const m = document.getElementById('dsMgrEditModal');
    if (m) m.style.display = 'flex';
  }

  function closeMgrEditModal() {
    const m = document.getElementById('dsMgrEditModal');
    if (m) m.style.display = 'none';
  }

  function setMgrEditChoice(choice) {
    mgrEditingChoice = choice;
    const bY = document.getElementById('dsMgrBtnYes');
    const bN = document.getElementById('dsMgrBtnNo');
    if (bY) bY.className = 'ds-choice-btn' + (choice === 'yes' ? ' is-active-yes' : '');
    if (bN) bN.className = 'ds-choice-btn' + (choice === 'no' ? ' is-active-no' : '');
    document.getElementById('dsMgrEditFields')?.classList.toggle('hidden', choice !== 'yes');
  }

  function saveMgrEdit() {
    const { list, period } = getActivePeriod();
    if (!mgrEditingCadet) return;
    period.entries = period.entries || {};
    if (mgrEditingChoice === 'no') {
      period.entries[mgrEditingCadet] = { status: 'no', updatedAt: Date.now() };
    } else {
      const depart = document.getElementById('dsMgrDepartInput')?.value || '';
      const ret = document.getElementById('dsMgrReturnInput')?.value || '';
      const city = (document.getElementById('dsMgrCityInput')?.value || '').trim();
      const minD = period.defaultDepart || '';
      const maxD = period.defaultReturn || '';
      if (!depart || !ret || ret < depart || !city) {
        showToast('Verifique datas e cidade.');
        return;
      }
      if ((minD && depart < minD) || (maxD && depart > maxD) || (minD && ret < minD) || (maxD && ret > maxD)) {
        showToast(`As datas devem estar entre ${fmtBrDate(minD)} e ${fmtBrDate(maxD)}.`);
        return;
      }
      period.entries[mgrEditingCadet] = { status: 'yes', depart, ret, city, updatedAt: Date.now() };
      saveLastCity(mgrEditingCadet, city);
    }
    savePeriods(list);
    closeMgrEditModal();
    showToast(`Registro de ${mgrEditingCadet} atualizado.`);
    render();
    syncSafeMergeAndPush(['deslocamento']);
  }

  function copyPendingCadets() {
    const { period } = getActivePeriod();
    const cadets = state.data.cadets || [];
    const pends = cadets.filter(c => !(period.entries && period.entries[c]));
    if (!pends.length) { showToast('Todos os 29 militares já responderam.'); return; }
    const txt = `*PENDENTES — PRETENSÃO DE DESLOCAMENTO (${period.title}):*\n` + pends.map(c => `${getReg(c).num} - ${c}`).join('\n');
    navigator.clipboard?.writeText(txt);
    showToast(`${pends.length} pendentes copiados.`);
  }

  function exportSelectedFormat() {
    const fmt = document.getElementById('dsExportFormatSelect')?.value || 'pdf';
    const { period } = getActivePeriod();
    const sheet = document.getElementById('dsOfficialSheet');
    if (!sheet) return;

    if (fmt === 'whatsapp') {
      const travelers = getSortedTravelers(period);
      const lines = [`*PRETENSÃO DE DESLOCAMENTO — ${period.title.toUpperCase()}*`, ''];
      travelers.forEach(t => {
        lines.push(`${t.reg.num} - *${t.cadet}* | Mat.: ${t.reg.mat}`);
        lines.push(`Saída: ${fmtBrDate(t.entry.depart)} | Retorno: ${fmtBrDate(t.entry.ret)} | Local: ${t.entry.city}`);
        lines.push('');
      });
      navigator.clipboard?.writeText(lines.join('\n'));
      showToast('Lista copiada para o WhatsApp.');
      return;
    }

    if (fmt === 'png') {
      if (typeof html2canvas !== 'function') { showToast('Biblioteca PNG indisponível.'); return; }
      html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff', useCORS: true }).then(canvas => {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `Pretensoes_Deslocamento_${period.defaultDepart || 'ABM'}.png`;
        a.click();
        showToast('Imagem PNG baixada.');
      });
      return;
    }

    let cloneHtml = sheet.innerHTML;
    if (typeof window.SIGABM_GetHdCrestB64 === 'function') {
      cloneHtml = cloneHtml
        .replace(/src="img\/brasao_cbmba\.png"/g, 'src="data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64('cbmba') + '"')
        .replace(/src="img\/brasao_abm\.png"/g, 'src="data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64('abm') + '"');
    }
    const docHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title></title><style>
      @page { size: A4 portrait; margin: 0; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      html, body { margin:0; padding:0; background:#ffffff; color:#000000; font-family:Verdana,Geneva,Tahoma,sans-serif; }
      .ds-print-page { width: 210mm; min-height: 297mm; padding: 15mm 14mm; margin: 0 auto; background: #ffffff; }
      .rn-mivic-header { display:grid; grid-template-columns:78px 1fr 78px; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid #000000; background:#ffffff; }
      .rn-crest-cbmba, .rn-crest-abm { width:72px; height:72px; object-fit:contain; display:block; margin:0 auto; }
      .rn-mivic-header-lines { text-align:center; font-size:10pt; font-weight:700; line-height:1.45; text-transform:uppercase; color:#000000; }
      .rn-mivic-banner { margin:18px 0 10px; text-align:center; font-size:10pt; font-weight:700; text-transform:uppercase; color:#000000; }
      .ds-mivic-table { width:100%; border-collapse:collapse; font-size:9pt; border:1.5px solid #000000; }
      .ds-mivic-table th, .ds-mivic-table td { border:1px solid #000000; padding:6px 5px; text-align:center; vertical-align:middle; color:#000000; }
      .ds-mivic-table thead th { background:#f3f4f6; font-weight:700; border-bottom:1.5px solid #000000; }
      .ds-mivic-table td.ds-name-col { text-align:left; padding-left:7px; }
      #dsDocFooterSig { padding-top:42px; text-align:center; font-size:10pt; color:#000000; }
    </style></head><body><div class="ds-print-page">${cloneHtml}</div></body></html>`;

    if (fmt === 'docx') {
      const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Pretensoes_Deslocamento_${period.defaultDepart || 'ABM'}.doc`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Documento Word baixado.');
      return;
    }

    const win = window.open('', '_blank');
    if (!win) { showToast('Permita pop-ups para gerar o PDF.'); return; }
    win.document.write(docHtml + '<script>window.onload=function(){setTimeout(function(){window.focus();window.print();},250);};<\/script>');
    win.document.close();
  }

  return {
    render, renderConfRoster, selectPeriod, selectMyChoice, repeatLastCity, saveMyTravel,
    setManagerSubView, toggleModConfig, saveOverrideThisWeek, recalibrateRotation, clearOverride,
    openNewPeriodModal, closeNewPeriodModal, createNewPeriod, toggleLockPeriod, deleteCurrentPeriod,
    updatePeriodMeta, openMgrEditModal, closeMgrEditModal, setMgrEditChoice, saveMgrEdit,
    copyPendingCadets, exportSelectedFormat, onMyDepartChange, onMgrDepartChange,
    getCloudPayloadData, mergePeriodsFromCloud, getDeletedPeriodIds, saveDeletedPeriodIds,
    saveAnchorLocal, saveOverrideLocal
  };
})();
