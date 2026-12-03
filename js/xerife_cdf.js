// =========================================================================
// SERVIÇO / COMANDO (ALUNO DE DIA + XERIFE: CONTROLE EM SALA & CDF)
// =========================================================================
const HORAS_POR_CREDITO = 15;
let xerifeTimerIntervalId = null;

function getXerifeSemana() {
  try { return localStorage.getItem('sigabm_xerife_semana_v1') || ''; } catch (e) { return ''; }
}
function saveXerifeSemana(name) {
  try { localStorage.setItem('sigabm_xerife_semana_v1', name || ''); } catch (e) {}
}

function getDeletedCdfIds() {
  const s = new Set();
  try {
    const arr = JSON.parse(localStorage.getItem('sigabm_deleted_cdf_ids_v1') || '[]');
    if (Array.isArray(arr)) arr.forEach(id => s.add(id));
  } catch (e) {}
  return s;
}
function saveDeletedCdfIds(delSet) {
  try { localStorage.setItem('sigabm_deleted_cdf_ids_v1', JSON.stringify(Array.from(delSet))); } catch (e) {}
}

function getCdfLogs() {
  const delSet = getDeletedCdfIds();
  try {
    const arr = JSON.parse(localStorage.getItem('sigabm_cdf_logs_v1') || '[]');
    if (Array.isArray(arr)) return arr.filter(x => x && x.id && !delSet.has(x.id));
  } catch (e) {}
  return [];
}
function saveCdfLogs(logs) {
  try {
    const delSet = getDeletedCdfIds();
    const clean = (Array.isArray(logs) ? logs : []).filter(x => x && x.id && !delSet.has(x.id));
    localStorage.setItem('sigabm_cdf_logs_v1', JSON.stringify(clean));
  } catch (e) {}
}

function isCurrentUserModerator() {
  return state.currentUser === 'LINHARES' || state.currentUser === 'RANIERY';
}
function canCurrentUserValidateCdf() {
  if (!state.currentUser) return false;
  if (isCurrentUserModerator()) return true;
  return typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser);
}
function canCurrentUserLaunchCdf() {
  if (!state.currentUser) return false;
  if (canCurrentUserValidateCdf()) return true;
  const xer = getXerifeSemana();
  return !!xer && state.currentUser === xer;
}
function canCurrentUserEditSalaCadet(cadetName) {
  if (!state.currentUser) return false;
  if (canCurrentUserLaunchCdf()) return true;
  return state.currentUser === cadetName;
}
function getCadetRealNumber(cadetIdx) {
    if (window.SIGABM_Turmas && typeof window.SIGABM_Turmas.getCadetNumber === 'function') {
      const n = parseInt(window.SIGABM_Turmas.getCadetNumber(cadetIdx), 10);
      if (n > 0) return n;
    }
    return cadetIdx + 1;
  }

function getXerifeEfetivoMap() {
  try {
    const obj = JSON.parse(localStorage.getItem('sigabm_xerife_efetivo_v1') || '{}');
    return obj && typeof obj === 'object' ? obj : {};
  } catch (e) { return {}; }
}
function saveXerifeEfetivoMap(obj) {
  try { localStorage.setItem('sigabm_xerife_efetivo_v1', JSON.stringify(obj || {})); } catch (e) {}
}

function getXerifeSaidasMap() {
  try {
    const obj = JSON.parse(localStorage.getItem('sigabm_xerife_saidas_v1') || '{}');
    return obj && typeof obj === 'object' ? obj : {};
  } catch (e) { return {}; }
}
function saveXerifeSaidasMap(obj) {
  try { localStorage.setItem('sigabm_xerife_saidas_v1', JSON.stringify(obj || {})); } catch (e) {}
}

function getLoggedHoursBySubjectId() {
  const map = {};
  getCdfLogs().forEach(c => {
    const sid = Number(c.subjectId);
    if (!sid) return;
    map[sid] = (map[sid] || 0) + (Number(c.hours) || 0);
  });
  return map;
}

function formatElapsedMmSs(startTs) {
  const sec = Math.max(0, Math.floor((Date.now() - Number(startTs || Date.now())) / 1000));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return { sec, text: `${mm}:${ss}` };
}

function getTimerThemeClasses(sec) {
  if (sec > 600) {
    return {
      btn: 'bg-[#DA291C] hover:bg-red-800 text-white border-[#B01E14]',
      row: 'border-red-500 bg-red-50/90',
      level: 3
    };
  }
  if (sec >= 300) {
    return {
      btn: 'bg-amber-400 hover:bg-amber-500 text-slate-950 border-amber-500',
      row: 'border-amber-400 bg-amber-50/85',
      level: 2
    };
  }
  return {
    btn: 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700',
    row: 'border-emerald-400 bg-emerald-50/75',
    level: 1
  };
}

function updateXerifeTimersTick() {
  const outMap = getXerifeSaidasMap();
  const efMap = getXerifeEfetivoMap();
  let activeOut = 0;

  Object.keys(outMap).forEach(c => {
    if ((efMap[c] || 'Presente') === 'Presente') activeOut++;
  });

  document.querySelectorAll('[data-timer-cadet]').forEach(el => {
    const c = el.getAttribute('data-timer-cadet');
    const info = outMap[c];
    if (!info) return;
    const { text } = formatElapsedMmSs(info.inicio);
    el.textContent = text;
  });

  const foraCard = document.getElementById('kpiXerifeForaSalaCard');
  if (foraCard) {
    foraCard.className = activeOut > 0
      ? 'bg-red-50/40 border border-red-300 border-t-2 border-t-[#DA291C] rounded-lg p-2.5 shadow-2xs flex flex-col justify-start transition-colors'
      : 'bg-white border border-slate-300 border-t-2 border-t-[#DA291C] rounded-lg p-2.5 shadow-2xs flex flex-col justify-start transition-colors';
  }
}

function ensureXerifeTimerRunning() {
  if (xerifeTimerIntervalId) {
    clearInterval(xerifeTimerIntervalId);
    xerifeTimerIntervalId = null;
  }
}

function renderAcademicProgressBanner() {
  const banner = document.getElementById('academicProgressBanner');
  if (!banner) return;
  const subs = getSubjectsByYear(state.yearScope);
  const hoursMap = getLoggedHoursBySubjectId();
  let totalHours = 0, doneHours = 0, finalizadas = 0, emAndamento = 0, naoIniciadas = 0;

  subs.forEach(s => {
    const prev = Math.round((Number(s.credits) || 0) * HORAS_POR_CREDITO);
    totalHours += prev;
    const logged = hoursMap[s.id] || 0;
    if (s.completed) {
      doneHours += prev;
      finalizadas++;
    } else if (logged > 0) {
      doneHours += Math.min(prev, logged);
      emAndamento++;
    } else {
      naoIniciadas++;
    }
  });

  const pct = totalHours > 0 ? Math.min(100, (doneHours / totalHours) * 100) : 0;
  const remPct = Math.max(0, 100 - pct);
  const remHours = Math.max(0, totalHours - doneHours);
  const scopeLabel = state.yearScope === 'all' ? 'Curso Completo (3 Anos)' : `${state.yearScope}º Ano CFO`;

  banner.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-900">Andamento do Ano Letivo — ${scopeLabel}</h3>
        <p class="text-[11px] text-slate-600">Horas-aula via CDF (1 crédito = ${HORAS_POR_CREDITO}h).</p>
      </div>
      <span class="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-[#DA291C] font-extrabold mono-num text-xs">${pct.toFixed(1)}% concluído</span>
    </div>
    <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
      <div class="h-full bg-[#DA291C] transition-all duration-300" style="width: ${pct.toFixed(1)}%"></div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
      <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
        <span class="text-[10px] font-bold text-slate-500 block uppercase">Cumpridas</span>
        <strong class="mono-num text-slate-950">${doneHours}h / ${totalHours}h</strong>
      </div>
      <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
        <span class="text-[10px] font-bold text-slate-500 block uppercase">Restantes</span>
        <strong class="mono-num text-[#DA291C]">${remHours}h (${remPct.toFixed(1)}%)</strong>
      </div>
      <div class="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
        <span class="text-[10px] font-bold text-emerald-700 block uppercase">Finalizadas</span>
        <strong class="mono-num text-emerald-950">${finalizadas}</strong>
      </div>
      <div class="p-2 rounded-lg bg-amber-50 border border-amber-200">
        <span class="text-[10px] font-bold text-amber-700 block uppercase">Em andamento</span>
        <strong class="mono-num text-amber-950">${emAndamento}</strong>
      </div>
      <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
        <span class="text-[10px] font-bold text-slate-500 block uppercase">Não iniciadas</span>
        <strong class="mono-num text-slate-800">${naoIniciadas}</strong>
      </div>
    </div>
  `;
}

function renderServicoTab() {
  const xerAtual = getXerifeSemana();
  const lbl = document.getElementById('lblXerifeAtual');
  if (lbl) lbl.textContent = xerAtual ? `CAD BM ${xerAtual}` : 'Não designado';

  const isMod = isCurrentUserModerator();
  const canCdf = canCurrentUserLaunchCdf();
  const boxDes = document.getElementById('boxDesignarXerife');
  if (boxDes) boxDes.classList.toggle('hidden', !isMod);

  const selX = document.getElementById('selXerifeSemana');
  if (selX) {
    if (selX.options.length === 0) {
      selX.innerHTML = '<option value="">Selecionar cadete...</option>' +
        (state.data.cadets || [])
        .map((c, idx) => ({ c, num: getCadetRealNumber(idx) }))
        .sort((a, b) => a.num - b.num)
        .map(o => `<option value="${o.c}">Nº ${String(o.num).padStart(2, '0')} — CAD BM ${o.c}</option>`).join('');
    }
    selX.value = xerAtual || '';
  }

  const boxCdf = document.getElementById('boxLancarCdf');
  const boxRo = document.getElementById('boxCdfReadOnlyNotice');
  if (boxCdf) boxCdf.classList.toggle('hidden', !canCdf);
  if (boxRo) boxRo.classList.toggle('hidden', canCdf);

  const dateInp = document.getElementById('cdfDateInput');
  if (dateInp && !dateInp.value) {
    dateInp.value = new Date().toISOString().slice(0, 10);
  }

  const subSel = document.getElementById('cdfSubjectSelect');
  if (subSel) {
    const prevVal = subSel.value;
    const allSubs = [
      ...(state.data.subjects || []),
      ...(state.data.subjects_y2 || []),
      ...(state.data.subjects_y3 || [])
    ];
    const hoursMap = getLoggedHoursBySubjectId();
    subSel.innerHTML = allSubs.map(s => {
      const totalH = Math.round((Number(s.credits) || 0) * HORAS_POR_CREDITO);
      const doneH = s.completed ? totalH : Math.min(totalH, hoursMap[s.id] || 0);
      return `<option value="${s.id}">${s.year || 1}º Ano — ${s.name} (${doneH}h/${totalH}h)</option>`;
    }).join('');
    if (prevVal) subSel.value = prevVal;
  }

  const logs = getCdfLogs();
  const countPill = document.getElementById('cdfHistoryCountPill');
  if (countPill) countPill.textContent = String(logs.length);
  const histEl = document.getElementById('cdfHistoryList');
  if (histEl) {
    if (logs.length === 0) {
      histEl.innerHTML = '<p class="text-slate-500 py-2">Nenhum CDF lançado.</p>';
    } else {
      histEl.innerHTML = logs.map(c => `
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <strong class="text-slate-950 block sm:inline">${escapeHtmlStr(c.subjectName || '')}</strong>
            <span class="text-slate-600 sm:ml-2 mono-num font-bold">${escapeHtmlStr(c.date || '')} • +${c.hours}h</span>
            <span class="text-slate-500 ml-1.5 text-[11px]">(${escapeHtmlStr(c.author || '')})</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${c.photoUrl ? `<button type="button" data-cdf-url="${c.photoUrl}" data-cdf-title="CDF ${escapeHtmlStr(c.date || '')} — ${escapeHtmlStr(c.subjectName || '')}" class="btn-view-cdf-photo px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] cursor-pointer transition">Ver CDF</button>` : ''}
            ${isMod ? `<button type="button" data-del-cdf-id="${c.id}" class="btn-del-cdf-log px-2 py-1 rounded bg-white hover:bg-red-50 text-[#DA291C] border border-slate-300 font-bold text-[10px] cursor-pointer">Excluir</button>` : ''}
          </div>
        </div>
      `).join('');

      histEl.querySelectorAll('.btn-view-cdf-photo').forEach(btn => {
        btn.addEventListener('click', () => {
          openPautaViewerModal(btn.getAttribute('data-cdf-title'), btn.getAttribute('data-cdf-url'));
        });
      });
      histEl.querySelectorAll('.btn-del-cdf-log').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!isCurrentUserModerator()) return;
          const cid = btn.getAttribute('data-del-cdf-id');
          if (!window.confirm('Excluir este lançamento de CDF?')) return;
          const delSet = getDeletedCdfIds();
          delSet.add(cid);
          saveDeletedCdfIds(delSet);
          saveCdfLogs(getCdfLogs().filter(x => x.id !== cid));
          renderServicoTab();
          renderStatsTab();
          syncPushToCloud(true);
          showToast('CDF excluído.');
        });
      });
    }
  }

  const colsEl = document.getElementById('xerifeCadetsColumns');
  if (colsEl) {
    const efMap = getXerifeEfetivoMap();
    const outMap = getXerifeSaidasMap();
    const cadets = state.data.cadets || [];

    let emSala = 0, foraSala = 0, emMissao = 0, baixados = 0, foraAbm = 0;

    cadets.forEach(c => {
      const st = efMap[c] || 'Presente';
      if (st === 'Baixado') {
        baixados++;
      } else if (st === 'Missão') {
        emMissao++;
      } else if (st === 'Fora da ABM' || st === 'Serviço') {
        foraAbm++;
      } else {
        if (outMap[c]) foraSala++;
        else emSala++;
      }
    });

    const kEmSala = document.getElementById('kpiXerifeEmSala');
    const kForaSala = document.getElementById('kpiXerifeForaSala');
    const kMissao = document.getElementById('kpiXerifeMissao');
    const kBaix = document.getElementById('kpiXerifeBaixados');
    const kForaAbm = document.getElementById('kpiXerifeForaAbm');
    if (kEmSala) kEmSala.textContent = String(emSala);
    if (kForaSala) kForaSala.textContent = String(foraSala);
    if (kMissao) kMissao.textContent = String(emMissao);
    if (kBaix) kBaix.textContent = String(baixados);
    if (kForaAbm) kForaAbm.textContent = String(foraAbm);

    const isManager = canCurrentUserLaunchCdf();

    const listForaSala = [];
    const listMissao = [];
    const listBaixados = [];
    const listForaAbm = [];
    const orderedCadets = cadets
      .map((c, idx) => ({ c, idx, num: getCadetRealNumber(idx) }))
      .sort((a, b) => a.num - b.num);

    orderedCadets.forEach(({ c, num }) => {
      const st = efMap[c] || 'Presente';
      const numStr = String(num).padStart(2, '0');
      if (st === 'Presente' && outMap[c]) {
        listForaSala.push(`<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-[#991b1b] font-bold leading-tight">${numStr} ${c}</span>`);
      } else if (st === 'Missão') {
        listMissao.push(`<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-orange-50 border border-orange-300 text-orange-900 font-bold leading-tight">${numStr} ${c}</span>`);
      } else if (st === 'Baixado') {
        listBaixados.push(`<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-950 font-bold leading-tight">${numStr} ${c}</span>`);
      } else if (st === 'Fora da ABM' || st === 'Serviço') {
        listForaAbm.push(`<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-800 font-bold leading-tight">${numStr} ${c}</span>`);
      }
    });

    const elFora = document.getElementById('xerifeListForaSala');
    const elMiss = document.getElementById('xerifeListMissao');
    const elBaix = document.getElementById('xerifeListBaixados');
    const elAbm = document.getElementById('xerifeListForaAbm');
    if (elFora) elFora.innerHTML = listForaSala.length ? listForaSala.join('') : '<span class="text-slate-400">Nenhum</span>';
    if (elMiss) elMiss.innerHTML = listMissao.length ? listMissao.join('') : '<span class="text-slate-400">Nenhum</span>';
    if (elBaix) elBaix.innerHTML = listBaixados.length ? listBaixados.join('') : '<span class="text-slate-400">Nenhum</span>';
    if (elAbm) elAbm.innerHTML = listForaAbm.length ? listForaAbm.join('') : '<span class="text-slate-400">Nenhum</span>';

    const permHint = isManager
      ? 'Xerife: toque em qualquer militar para registrar saída, retorno, missão ou situação.'
      : (state.currentUser && cadets.includes(state.currentUser)
        ? `Toque no seu nome (${state.currentUser}) para marcar sua saída ou retorno de sala.`
        : 'Controle de efetivo em sala.');

    const tilesHtml = orderedCadets.map(({ c, num }) => {
      const numStr = String(num).padStart(2, '0');
      const st = efMap[c] || 'Presente';
      const isPresent = st === 'Presente';
      const out = isPresent ? outMap[c] : null;
      const isMe = state.currentUser === c;
      const canEdit = canCurrentUserEditSalaCadet(c);

      let tileCls = 'bg-white border-slate-300 text-slate-900 hover:border-slate-500';
      let subLine = '<span class="text-[9px] font-semibold text-slate-400 leading-none mt-0.5">Em sala</span>';

      if (out) {
        tileCls = 'bg-red-50 border-[#DA291C] text-slate-950';
        subLine = '<span class="text-[9px] font-extrabold text-[#DA291C] uppercase leading-none mt-0.5">Fora sala</span>';
      } else if (st === 'Missão') {
        tileCls = 'bg-orange-50 border-orange-500 text-slate-950';
        subLine = '<span class="text-[9px] font-extrabold text-orange-800 uppercase leading-none mt-0.5">Missão</span>';
      } else if (st === 'Baixado') {
        tileCls = 'bg-amber-50 border-amber-500 text-slate-950';
        subLine = '<span class="text-[9px] font-extrabold text-amber-900 uppercase leading-none mt-0.5">Baixado</span>';
      } else if (st === 'Fora da ABM' || st === 'Serviço') {
        tileCls = 'bg-slate-100 border-slate-500 text-slate-800';
        subLine = '<span class="text-[9px] font-extrabold text-slate-700 uppercase leading-none mt-0.5">Fora ABM</span>';
      }

      return `
        <button type="button" data-cadet-tile="${c}" class="xerife-tile rounded-lg border py-2 px-1 flex flex-col items-center justify-center text-center select-none transition active:scale-[0.98] ${tileCls} ${isMe ? 'ring-2 ring-slate-900 ring-offset-1' : ''} ${canEdit ? 'cursor-pointer' : 'cursor-default opacity-85'}">
          <span class="text-xs font-extrabold mono-num leading-none">${numStr}</span>
          <span class="text-[10px] font-bold truncate w-full leading-tight mt-1">${c}</span>
          ${subLine}
        </button>
      `;
    }).join('');

    colsEl.innerHTML = `
      <div class="pb-2 mb-2 border-b border-slate-200 flex items-center justify-between gap-2">
        <span class="text-[11px] font-semibold text-slate-600">${permHint}</span>
      </div>
      <div class="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 gap-1.5 sm:gap-2">
        ${tilesHtml}
      </div>
    `;

    const applySalaChange = (c, newStatus, toggleExit = false) => {
      const ef = getXerifeEfetivoMap();
      const om = getXerifeSaidasMap();
      if (toggleExit) {
        ef[c] = 'Presente';
        if (om[c]) delete om[c];
        else om[c] = { inicio: Date.now() };
      } else {
        ef[c] = newStatus;
        if (om[c]) delete om[c];
      }
      saveXerifeEfetivoMap(ef);
      saveXerifeSaidasMap(om);
      const modal = document.getElementById('xerifeCadetModal');
      if (modal) modal.style.display = 'none';
      renderServicoTab();
      if (typeof syncPushToCloud === 'function' && state.currentUser) syncPushToCloud(true);
    };

    const openXerifeCadetModal = (c) => {
      const idx = cadets.indexOf(c);
      const numStr = String(getCadetRealNumber(idx)).padStart(2, '0');
      const st = (getXerifeEfetivoMap())[c] || 'Presente';
      const isOut = st === 'Presente' && !!(getXerifeSaidasMap())[c];
      const modal = document.getElementById('xerifeCadetModal');
      const titleEl = document.getElementById('xerModalTitle');
      const subEl = document.getElementById('xerModalSub');
      const actionsEl = document.getElementById('xerModalActions');
      if (!modal || !actionsEl) return;

      if (titleEl) titleEl.textContent = `Nº ${numStr} — CAD BM ${c}`;
      if (subEl) subEl.textContent = isOut ? 'Atual: Fora de Sala' : `Atual: ${st === 'Presente' ? 'Em Sala' : st}`;

      actionsEl.innerHTML = `
        ${isOut
          ? `<button type="button" id="xerActToggle" class="w-full py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition">Registrar Retorno à Sala</button>`
          : `<button type="button" id="xerActToggle" class="w-full py-2.5 px-3 rounded-lg bg-[#DA291C] hover:bg-[#B01E14] text-white font-bold text-xs cursor-pointer transition">Registrar Saída de Sala</button>`
        }
        ${st !== 'Presente'
          ? `<button type="button" id="xerActPresente" class="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-bold text-xs cursor-pointer transition">Voltar para Em Sala</button>`
          : ''
        }
        <button type="button" id="xerActMissao" class="w-full py-2 px-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer transition">Fora em Missão</button>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" id="xerActBaixado" class="py-2 px-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-bold text-xs cursor-pointer transition">Baixado</button>
          <button type="button" id="xerActForaAbm" class="py-2 px-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-bold text-xs cursor-pointer transition">Fora da ABM</button>
        </div>
      `;

      document.getElementById('xerActToggle')?.addEventListener('click', () => applySalaChange(c, 'Presente', true));
      document.getElementById('xerActPresente')?.addEventListener('click', () => applySalaChange(c, 'Presente', false));
      document.getElementById('xerActMissao')?.addEventListener('click', () => applySalaChange(c, 'Missão', false));
      document.getElementById('xerActBaixado')?.addEventListener('click', () => applySalaChange(c, 'Baixado', false));
      document.getElementById('xerActForaAbm')?.addEventListener('click', () => applySalaChange(c, 'Fora da ABM', false));

      modal.style.display = 'flex';
    };

    colsEl.querySelectorAll('.xerife-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.getAttribute('data-cadet-tile');
        if (!canCurrentUserEditSalaCadet(c)) {
          showToast('Apenas o Xerife pode alterar outro militar. Você pode alternar apenas o seu próprio nome.');
          return;
        }
        if (!isManager) {
          const wasOut = !!(getXerifeSaidasMap())[c];
          applySalaChange(c, 'Presente', true);
          showToast(wasOut ? 'Retorno à sala registrado.' : 'Saída de sala registrada.');
          return;
        }
        openXerifeCadetModal(c);
      });
    });

    updateXerifeTimersTick();
    ensureXerifeTimerRunning();
  }
}

function setServicoSubMode(mode) {
  const m = ['alunodia', 'xerife', 'rancho', 'deslocamento'].includes(mode) ? mode : 'alunodia';
  state.srvSubMode = m;
  const isAlunoDia = m === 'alunodia';
  const isXerife = m === 'xerife';
  const isRancho = m === 'rancho';
  const isDesloc = m === 'deslocamento';
  document.getElementById('srvPanelAlunoDia')?.classList.toggle('hidden', !isAlunoDia);
  document.getElementById('srvPanelXerife')?.classList.toggle('hidden', !isXerife);
  document.getElementById('srvPanelRancho')?.classList.toggle('hidden', !isRancho);
  document.getElementById('srvPanelDeslocamento')?.classList.toggle('hidden', !isDesloc);

  const bAl = document.getElementById('btnSrvSubAlunoDia');
  const bXe = document.getElementById('btnSrvSubXerife');
  const bRn = document.getElementById('btnSrvSubRancho');
  const bDs = document.getElementById('btnSrvSubDeslocamento');
  const activeCardCls = 'p-2 sm:p-2.5 rounded-xl font-bold text-xs bg-[#DA291C] text-white border-2 border-[#991b1b] border-b-4 shadow-sm cursor-pointer transition text-left flex items-center gap-2';
  const inactiveCardCls = 'p-2 sm:p-2.5 rounded-xl font-bold text-xs bg-slate-50 hover:bg-slate-100 text-slate-900 border-2 border-slate-300 border-b-4 border-b-slate-400 shadow-2xs cursor-pointer transition text-left flex items-center gap-2';
  if (bAl) bAl.className = isAlunoDia ? activeCardCls : inactiveCardCls;
  if (bXe) bXe.className = isXerife ? activeCardCls : inactiveCardCls;
  if (bRn) bRn.className = isRancho ? activeCardCls : inactiveCardCls;
  if (bDs) bDs.className = isDesloc ? activeCardCls : inactiveCardCls;

  document.querySelectorAll('.side-sub-srv-btn').forEach(b => {
    const active = b.getAttribute('data-sidesubsrv') === m;
    b.className = active
      ? 'side-sub-srv-btn w-full text-left px-2 py-1.5 rounded-md text-[11px] font-bold text-[#DA291C] bg-red-50 transition block whitespace-normal leading-snug'
      : 'side-sub-srv-btn w-full text-left px-2 py-1.5 rounded-md text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition block whitespace-normal leading-snug';
  });
  if (isAlunoDia && window.SIGABM_AlunoDia) window.SIGABM_AlunoDia.ensureInit();
  if (isRancho && window.SIGABM_GerenteRancho) {
    window.SIGABM_GerenteRancho.render();
    syncPullFromCloud(true);
  }
  if (isDesloc && window.SIGABM_GerenteDeslocamento) {
    window.SIGABM_GerenteDeslocamento.render();
    syncPullFromCloud(true);
  }
  if (typeof savePersistentSession === 'function') savePersistentSession();
}

function initServicoTabEvents() {
  document.getElementById('btnSrvSubAlunoDia')?.addEventListener('click', () => setServicoSubMode('alunodia'));
  document.getElementById('btnSrvSubXerife')?.addEventListener('click', () => setServicoSubMode('xerife'));
  document.getElementById('btnSrvSubRancho')?.addEventListener('click', () => setServicoSubMode('rancho'));
  document.getElementById('btnSrvSubDeslocamento')?.addEventListener('click', () => setServicoSubMode('deslocamento'));
  document.getElementById('btnSalvarGerenteRancho')?.addEventListener('click', () => {
    if (!isCurrentUserModerator()) return;
    const val = document.getElementById('selGerenteRancho')?.value || '';
    if (window.SIGABM_GerenteRancho) window.SIGABM_GerenteRancho.setTemporaryOverride(val);
  });
  document.getElementById('btnRecalibrarRodizioRancho')?.addEventListener('click', () => {
    if (!isCurrentUserModerator()) return;
    const val = document.getElementById('selGerenteRancho')?.value || '';
    if (window.SIGABM_GerenteRancho) window.SIGABM_GerenteRancho.recalibrateRotationAnchor(val);
  });
  document.getElementById('btnLimparOverrideRancho')?.addEventListener('click', () => {
    if (!isCurrentUserModerator()) return;
    if (window.SIGABM_GerenteRancho) window.SIGABM_GerenteRancho.setTemporaryOverride('');
  });
  document.querySelectorAll('.side-sub-srv-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-sidesubsrv') || 'alunodia';
      switchTab('servico');
      setServicoSubMode(target);
    });
  });

  document.getElementById('btnXerifeTabSala')?.addEventListener('click', () => {
    state.xerifeSubTab = 'sala';
    savePersistentSession();
    document.getElementById('xerifeSubPanelSala')?.classList.remove('hidden');
    document.getElementById('xerifeSubPanelCdf')?.classList.add('hidden');
    const b1 = document.getElementById('btnXerifeTabSala');
    const b2 = document.getElementById('btnXerifeTabCdf');
    if (b1) b1.className = 'py-2.5 px-3 rounded-lg font-bold uppercase tracking-wide text-xs bg-slate-900 text-white border-2 border-slate-900 border-b-4 border-b-[#DA291C] shadow-xs cursor-pointer transition text-center';
    if (b2) b2.className = 'py-2.5 px-3 rounded-lg font-bold uppercase tracking-wide text-xs bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-300 border-b-4 border-b-slate-400 shadow-2xs cursor-pointer transition text-center';
  });
  document.getElementById('btnXerifeTabCdf')?.addEventListener('click', () => {
    state.xerifeSubTab = 'cdf';
    savePersistentSession();
    document.getElementById('xerifeSubPanelCdf')?.classList.remove('hidden');
    document.getElementById('xerifeSubPanelSala')?.classList.add('hidden');
    const b1 = document.getElementById('btnXerifeTabCdf');
    const b2 = document.getElementById('btnXerifeTabSala');
    if (b1) b1.className = 'py-2.5 px-3 rounded-lg font-bold uppercase tracking-wide text-xs bg-slate-900 text-white border-2 border-slate-900 border-b-4 border-b-[#DA291C] shadow-xs cursor-pointer transition text-center';
    if (b2) b2.className = 'py-2.5 px-3 rounded-lg font-bold uppercase tracking-wide text-xs bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-300 border-b-4 border-b-slate-400 shadow-2xs cursor-pointer transition text-center';
  });

  document.getElementById('btnSalvarXerife')?.addEventListener('click', () => {
    if (!isCurrentUserModerator()) return;
    const val = document.getElementById('selXerifeSemana')?.value || '';
    saveXerifeSemana(val);
    renderServicoTab();
    syncPushToCloud(true);
    showToast(val ? `CAD BM ${val} designado.` : 'Designação removida.');
  });

  document.getElementById('btnXerifeCopyResumo')?.addEventListener('click', () => {
    const efMap = getXerifeEfetivoMap();
    const outMap = getXerifeSaidasMap();
    const cadets = state.data.cadets || [];
    const emSala = [], foraSala = [], baix = [], foraAbm = [];
    cadets.forEach(c => {
      const st = efMap[c] || 'Presente';
      if (st === 'Baixado') baix.push(c);
      else if (st === 'Fora da ABM' || st === 'Serviço' || st === 'Missão') foraAbm.push(`${c} (${st})`);
      else if (outMap[c]) foraSala.push(c);
      else emSala.push(c);
    });
    const lines = [
      `*CONTROLE DE EFETIVO — CFO*`,
      `Total: ${cadets.length} | Em Sala: ${emSala.length} | Fora de Sala: ${foraSala.length} | Baixados: ${baix.length} | Fora da ABM: ${foraAbm.length}`
    ];
    if (foraSala.length) lines.push(`Fora de Sala: ${foraSala.join(', ')}`);
    if (baix.length) lines.push(`Baixados: ${baix.join(', ')}`);
    if (foraAbm.length) lines.push(`Fora da ABM: ${foraAbm.join(', ')}`);
    navigator.clipboard?.writeText(lines.join('\n')).then(() => showToast('Resumo copiado.'));
  });

  document.getElementById('btnXerifeResetEfetivo')?.addEventListener('click', () => {
    if (!canCurrentUserLaunchCdf()) {
      showToast('Apenas o Xerife ou Moderadores podem zerar o controle do dia.');
      return;
    }
    saveXerifeEfetivoMap({});
    saveXerifeSaidasMap({});
    renderServicoTab();
    if (typeof syncPushToCloud === 'function' && state.currentUser) syncPushToCloud(true);
    showToast('Controle zerado e sincronizado.');
  });

  initCdfAiAndReviewControls();

  document.getElementById('btnSalvarCdf')?.addEventListener('click', async () => {
    if (!canCurrentUserLaunchCdf()) {
      showToast('Sem permissão para lançar CDF.');
      return;
    }
    ensureDefaultCdfDraftBlocks();
    const dateVal = document.getElementById('cdfDateInput')?.value || new Date().toISOString().slice(0, 10);
    const allSubs = getAllMatrixSubjects();
    const hoursMap = getLoggedHoursBySubjectId();
    const compId = getComplementarySubjectId();
    const compObj = allSubs.find(s => Number(s.id) === compId);

    const entriesToSave = [];
    cdfDraftBlocks.forEach(blk => {
      if (blk.ignorar) return;
      const sid = Number(blk.subjectId || 0);
      const hrs = Math.max(0, Number(blk.hours) || 0);
      if (!sid || hrs <= 0) return;
      const subObj = allSubs.find(s => Number(s.id) === sid);
      if (!subObj) return;

      const totalCap = Math.round((Number(subObj.credits) || 0) * HORAS_POR_CREDITO);
      const alreadyDone = subObj.completed ? totalCap : Math.min(totalCap, hoursMap[sid] || 0);
      const remainingBefore = Math.max(0, totalCap - alreadyDone);

      if (blk.sendOverflowToComp && compObj && totalCap > 0 && hrs > remainingBefore) {
        const regH = remainingBefore;
        const ovH = hrs - remainingBefore;
        if (regH > 0) {
          entriesToSave.push({ subjectId: subObj.id, subjectName: subObj.name, year: subObj.year || 1, hours: regH });
        }
        if (ovH > 0) {
          entriesToSave.push({ subjectId: compObj.id, subjectName: compObj.name, year: compObj.year || 1, hours: ovH });
        }
      } else {
        entriesToSave.push({ subjectId: subObj.id, subjectName: subObj.name, year: subObj.year || 1, hours: hrs });
      }
    });

    if (entriesToSave.length === 0) {
      showToast('Selecione ao menos uma disciplina e horas válidas para lançar.');
      return;
    }

    const btn = document.getElementById('btnSalvarCdf');
    const fileInput = document.getElementById('cdfPhotoInput');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    let photoUrl = '';
    const firstYear = entriesToSave[0].year || 1;
    const yearFolder = `${firstYear}o_Ano_CFO`;
    const monthFolder = dateVal.slice(0, 7);

    if (file && window.SIGABM_Drive) {
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }
      try {
        const up = await window.SIGABM_Drive.uploadFileInput(file, ['08_CDF_Controle_de_Aulas', yearFolder, monthFolder], `CDF_${dateVal}`);
        if (up && up.url) {
          photoUrl = up.url;
          fileInput.value = '';
        }
      } catch (err) {
        showToast('Erro no envio da foto. CDF salvo sem anexo.');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Confirmar e Lançar Horas'; }
      }
    }

    const logs = getCdfLogs();
    const brDate = dateVal.split('-').reverse().join('/');
    let totalAdded = 0;

    entriesToSave.forEach((item, i) => {
      totalAdded += item.hours;
      logs.unshift({
        id: 'cdf_' + Date.now() + '_' + i,
        date: brDate,
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        hours: item.hours,
        photoUrl,
        author: state.currentUser || 'XERIFE'
      });
    });

    saveCdfLogs(logs);
    renderServicoTab();
    renderStatsTab();
    syncPushToCloud(true);
    showToast(`CDF confirmado (+${totalAdded}h).`);
  });
}


let cdfDraftBlocks = [];
let cdfYearFilter = '2';
const cdfPhotoState = {
  rotation: 0,
  zoom: 100,
  contrast: false,
  baseImg: null
};

const CDF_ABBREV_MAP = {
  'pcif': 'incendio florestal',
  'tfm': 'treinamento fisico militar',
  'ou': 'ordem unida',
  'emph': 'emergencia medica pre-hospitalar',
  'aph': 'emergencia medica pre-hospitalar',
  'ttci': 'combate a incendio',
  'ciu': 'combate a incendio',
  'sci': 'comando de incidentes',
  'tic': 'tecnologia da informacao',
  'gap': 'gerenciamento e analises de processos',
  'dpm': 'direito penal militar',
  'mtc': 'metodologia do trabalho cientifico',
  'dp': 'defesa pessoal',
  'amt': 'armamento municao e tiro',
  'com': 'comunicacao social',
  'salvaq': 'salvamento aquatico',
  'saq': 'salvamento aquatico',
  'salt': 'salvamento em altura',
  'ster': 'salvamento terrestre',
  'pdc': 'protecao e defesa civil',
  'adm': 'administracao',
  'log': 'logistica',
  'gp': 'gestao de pessoas',
  'dir': 'direito',
  'resmat': 'resistencia dos materiais',
  'mec': 'mecanica vetorial',
  'opv': 'operacao de viaturas',
  'est': 'estagio supervisionado',
  'ac': 'atividades complementares'
};

function normalizeCdfStr(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function getAllMatrixSubjects() {
  return [
    ...(state.data.subjects || []),
    ...(state.data.subjects_y2 || []),
    ...(state.data.subjects_y3 || [])
  ];
}

function getFilteredCdfSubjects() {
  const all = getAllMatrixSubjects();
  if (cdfYearFilter === 'all') return all;
  const y = Number(cdfYearFilter);
  const filtered = all.filter(s => Number(s.year || 1) === y);
  return filtered.length ? filtered : all;
}

function getComplementarySubjectId() {
  const all = getAllMatrixSubjects();
  const comp = all.find(s => /ATIVIDADES? COMPLEMENTARES/i.test(String(s.name || '')));
  return comp ? Number(comp.id) : 0;
}

function findSubjectByText(rawText) {
  const q = normalizeCdfStr(rawText);
  if (!q) return 0;
  const pool = getFilteredCdfSubjects();
  const all = getAllMatrixSubjects();

  const matchIn = (list) => {
    let bestId = 0;
    let bestScore = 0;
    for (const s of list) {
      const nm = normalizeCdfStr(s.name);
      let score = 0;
      if (q.includes(nm)) score += 90;
      // Check abbreviations
      for (const [abbr, full] of Object.entries(CDF_ABBREV_MAP)) {
        if (new RegExp(`\\b${abbr}\\b`, 'i').test(q) && nm.includes(full)) {
          score += 75;
        }
      }
      // Word overlap
      const words = nm.split(/\s+/).filter(w => w.length >= 4);
      let hits = 0;
      for (const w of words) {
        if (q.includes(w)) hits++;
      }
      if (words.length > 0 && hits > 0) {
        score += Math.round((hits / words.length) * 60);
      }
      // Roman numeral bonus (I, II, III, IV)
      const romMatch = nm.match(/\b(iv|iii|ii|i)\b$/);
      if (romMatch && new RegExp(`\\b${romMatch[1]}\\b`, 'i').test(q)) {
        score += 18;
      }
      if (score > bestScore && score >= 45) {
        bestScore = score;
        bestId = Number(s.id);
      }
    }
    return bestId;
  };
  return matchIn(pool) || matchIn(all);
}

function ensureDefaultCdfDraftBlocks() {
  if (Array.isArray(cdfDraftBlocks) && cdfDraftBlocks.length > 0) return;
  cdfDraftBlocks = [
    { turno: 'Manhã', subjectId: 0, hours: 5, ignorar: false, sendOverflowToComp: false },
    { turno: 'Tarde', subjectId: 0, hours: 5, ignorar: false, sendOverflowToComp: false }
  ];
}

function renderCdfPhotoCanvas() {
  const imgEl = document.getElementById('cdfPhotoPreviewImg');
  const wrapEl = document.getElementById('cdfPhotoCanvasWrapper');
  const phEl = document.getElementById('cdfPhotoPlaceholder');
  const barEl = document.getElementById('cdfPhotoControlsBar');
  const btnOcr = document.getElementById('btnCdfLocalOcr');
  const zoomVal = document.getElementById('cdfPhotoZoomVal');
  const zoomRange = document.getElementById('cdfPhotoZoomRange');

  const hasImg = !!cdfPhotoState.baseImg;
  if (phEl) phEl.classList.toggle('hidden', hasImg);
  if (wrapEl) wrapEl.classList.toggle('hidden', !hasImg);
  if (barEl) {
    barEl.classList.toggle('hidden', !hasImg);
    barEl.classList.toggle('flex', hasImg);
  }
  if (btnOcr) btnOcr.disabled = !hasImg;
  if (zoomVal) zoomVal.textContent = `${cdfPhotoState.zoom}%`;
  if (zoomRange) zoomRange.value = String(cdfPhotoState.zoom);
  if (!hasImg || !imgEl || !wrapEl) return;

  const base = cdfPhotoState.baseImg;
  const rot = ((cdfPhotoState.rotation % 360) + 360) % 360;
  const cw = (rot === 90 || rot === 270) ? base.naturalHeight : base.naturalWidth;
  const ch = (rot === 90 || rot === 270) ? base.naturalWidth : base.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(base, -base.naturalWidth / 2, -base.naturalHeight / 2);
  ctx.restore();

  imgEl.src = canvas.toDataURL('image/jpeg', 0.92);
  imgEl.classList.toggle('high-contrast-ink', !!cdfPhotoState.contrast);
  wrapEl.style.width = `${cdfPhotoState.zoom}%`;
}

function renderCdfDraftBlocks() {
  ensureDefaultCdfDraftBlocks();
  const listEl = document.getElementById('cdfDraftBlocksList');
  const sumEl = document.getElementById('cdfDraftSummaryLabel');
  if (!listEl) return;

  const filteredSubs = getFilteredCdfSubjects();
  const allSubs = getAllMatrixSubjects();
  const hoursMap = getLoggedHoursBySubjectId();
  const compId = getComplementarySubjectId();

  const draftAccumBySub = {};
  cdfDraftBlocks.forEach(b => {
    if (b.ignorar) return;
    const sid = Number(b.subjectId || 0);
    const h = Math.max(0, Number(b.hours) || 0);
    if (sid > 0 && h > 0) draftAccumBySub[sid] = (draftAccumBySub[sid] || 0) + h;
  });

  let validHoursTotal = 0;

  listEl.innerHTML = cdfDraftBlocks.map((blk, idx) => {
    const sid = Number(blk.subjectId || 0);
    const hrs = Math.max(0, Number(blk.hours) || 0);
    const subObj = allSubs.find(s => Number(s.id) === sid);
    const totalCap = subObj ? Math.round((Number(subObj.credits) || 0) * HORAS_POR_CREDITO) : 0;
    const alreadyDone = subObj ? (subObj.completed ? totalCap : Math.min(totalCap, hoursMap[sid] || 0)) : 0;
    const remainingBefore = Math.max(0, totalCap - alreadyDone);
    const totalPlannedForSub = draftAccumBySub[sid] || 0;
    const overflowHours = (!blk.ignorar && subObj && totalCap > 0 && totalPlannedForSub > remainingBefore)
      ? Math.min(hrs, totalPlannedForSub - remainingBefore)
      : 0;

    if (!blk.ignorar && sid > 0 && hrs > 0) validHoursTotal += hrs;

    const selectPool = [...filteredSubs];
    if (subObj && !selectPool.some(x => Number(x.id) === sid)) selectPool.unshift(subObj);

    const optsHtml = [
      `<option value="0" ${sid === 0 ? 'selected' : ''}>Selecionar matéria...</option>`,
      ...selectPool.map(s => {
        const tH = Math.round((Number(s.credits) || 0) * HORAS_POR_CREDITO);
        const dH = s.completed ? tH : Math.min(tH, hoursMap[s.id] || 0);
        return `<option value="${s.id}" ${Number(s.id) === sid ? 'selected' : ''}>${escapeHtmlStr(s.name)} (${dH}h/${tH}h)</option>`;
      })
    ].join('');

    return `
      <div class="p-3 rounded-xl bg-white border ${blk.ignorar ? 'border-slate-200 bg-slate-50/70 opacity-75' : 'border-slate-300'} space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-slate-900 text-white font-bold text-[10px] uppercase">${escapeHtmlStr(blk.turno || 'Turno')}</span>
            ${!blk.ignorar && hrs >= 2 ? `<button type="button" onclick="window.SIGABM_CdfReview.splitBlock(${idx})" class="text-[10.5px] font-bold text-slate-600 hover:text-[#DA291C] underline cursor-pointer">Dividir turno</button>` : ''}
          </div>
          <div class="flex items-center gap-2">
            <label class="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-600 cursor-pointer">
              <input type="checkbox" ${blk.ignorar ? 'checked' : ''} onchange="window.SIGABM_CdfReview.toggleOutOfGrid(${idx})" class="w-3.5 h-3.5 rounded" />
              <span>Não conta</span>
            </label>
            ${cdfDraftBlocks.length > 1 ? `<button type="button" onclick="window.SIGABM_CdfReview.removeBlock(${idx})" class="text-slate-400 hover:text-[#DA291C] font-bold text-xs cursor-pointer" title="Remover">✕</button>` : ''}
          </div>
        </div>

        ${blk.ignorar ? `
          <div class="text-[11px] text-slate-500 italic">Disposição da CD/CE, Desporto ou atividade fora da grade (não entra na carga).</div>
        ` : `
          <div class="flex items-center gap-2">
            <select onchange="window.SIGABM_CdfReview.setBlockSubject(${idx}, this.value)" class="flex-1 min-w-0 h-9 bg-slate-50 border border-slate-300 rounded-lg px-2.5 text-xs font-bold text-slate-900 cursor-pointer">
              ${optsHtml}
            </select>
            <div class="inline-flex items-center border border-slate-300 rounded-lg bg-slate-50 shrink-0 overflow-hidden">
              <button type="button" onclick="window.SIGABM_CdfReview.stepHours(${idx}, -1)" class="w-7 h-9 font-extrabold text-slate-800 hover:bg-slate-200 cursor-pointer">−</button>
              <span class="px-2 text-xs font-extrabold mono-num text-slate-950">${hrs}h</span>
              <button type="button" onclick="window.SIGABM_CdfReview.stepHours(${idx}, 1)" class="w-7 h-9 font-extrabold text-slate-800 hover:bg-slate-200 cursor-pointer">+</button>
            </div>
          </div>
        `}

        ${overflowHours > 0 ? `
          <div class="p-2 rounded-lg bg-amber-50 border border-amber-300 text-[11px] text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span><strong>+${overflowHours}h excedentes</strong> (restam ${remainingBefore}h na grade).</span>
            ${compId > 0 ? `
              <label class="inline-flex items-center gap-1.5 font-bold cursor-pointer">
                <input type="checkbox" ${blk.sendOverflowToComp ? 'checked' : ''} onchange="window.SIGABM_CdfReview.setBlockOverflowComp(${idx}, this.checked)" class="w-3.5 h-3.5 rounded" />
                <span>Enviar p/ Ativ. Complementares</span>
              </label>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  if (sumEl) sumEl.textContent = `${validHoursTotal}h para lançar`;
}

window.SIGABM_CdfReview = {
  splitBlock(idx) {
    const blk = cdfDraftBlocks[idx];
    if (!blk) return;
    const h1 = blk.hours >= 5 ? 3 : Math.max(1, Math.floor(blk.hours / 2));
    const h2 = Math.max(1, blk.hours - h1);
    blk.hours = h1;
    cdfDraftBlocks.splice(idx + 1, 0, {
      turno: blk.turno,
      subjectId: 0,
      hours: h2,
      ignorar: false,
      sendOverflowToComp: false
    });
    renderCdfDraftBlocks();
  },
  removeBlock(idx) {
    cdfDraftBlocks.splice(idx, 1);
    ensureDefaultCdfDraftBlocks();
    renderCdfDraftBlocks();
  },
  toggleOutOfGrid(idx) {
    if (!cdfDraftBlocks[idx]) return;
    cdfDraftBlocks[idx].ignorar = !cdfDraftBlocks[idx].ignorar;
    if (cdfDraftBlocks[idx].ignorar) {
      cdfDraftBlocks[idx].subjectId = 0;
      cdfDraftBlocks[idx].sendOverflowToComp = false;
    }
    renderCdfDraftBlocks();
  },
  setBlockSubject(idx, val) {
    if (!cdfDraftBlocks[idx]) return;
    cdfDraftBlocks[idx].subjectId = Number(val || 0);
    cdfDraftBlocks[idx].ignorar = false;
    renderCdfDraftBlocks();
  },
  stepHours(idx, delta) {
    if (!cdfDraftBlocks[idx]) return;
    cdfDraftBlocks[idx].hours = Math.max(1, Math.min(10, (Number(cdfDraftBlocks[idx].hours) || 5) + delta));
    renderCdfDraftBlocks();
  },
  setBlockOverflowComp(idx, checked) {
    if (!cdfDraftBlocks[idx]) return;
    cdfDraftBlocks[idx].sendOverflowToComp = !!checked;
    renderCdfDraftBlocks();
  }
};

async function runLocalCdfOcrPreRead() {
  const btn = document.getElementById('btnCdfLocalOcr');
  const statusEl = document.getElementById('cdfOcrStatusLabel');
  const imgEl = document.getElementById('cdfPhotoPreviewImg');
  if (!cdfPhotoState.baseImg || !imgEl || !window.Tesseract) {
    showToast('Anexe a foto do CDF primeiro.');
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Lendo...'; }
  if (statusEl) { statusEl.classList.remove('hidden'); statusEl.textContent = 'Lendo data e turnos da foto...'; }

  try {
    const res = await window.Tesseract.recognize(imgEl.src, 'por');
    const fullText = String((res && res.data && res.data.text) || '');

    // 1. Pre-fill date (DD/MM/AAAA or DD.MM.AAAA or DD/MM/AA)
    const dtMatch = fullText.match(/\b(0?[1-9]|[12]\d|3[01])\s*[\/\.\-]\s*(0?[1-9]|1[0-2])\s*[\/\.\-]\s*(20\d{2}|\d{2})\b/);
    if (dtMatch) {
      const dd = String(dtMatch[1]).padStart(2, '0');
      const mm = String(dtMatch[2]).padStart(2, '0');
      const yyyy = dtMatch[3].length === 2 ? '20' + dtMatch[3] : dtMatch[3];
      const dateInp = document.getElementById('cdfDateInput');
      if (dateInp) dateInp.value = `${yyyy}-${mm}-${dd}`;
    }

    // 2. Split text roughly into Morning (top half) and Afternoon (bottom half)
    const lines = fullText.split(/\r?\n/).filter(l => l.trim().length > 1);
    const mid = Math.max(1, Math.floor(lines.length / 2));
    const morningTxt = lines.slice(0, mid).join(' ');
    const afternoonTxt = lines.slice(mid).join(' ');

    const outOfGridRe = /\b(disposic|desporto|palestra|planop|formatura)\b/i;
    const mSub = findSubjectByText(morningTxt);
    const aSub = findSubjectByText(afternoonTxt);

    cdfDraftBlocks = [
      {
        turno: 'Manhã',
        subjectId: mSub,
        hours: 5,
        ignorar: !mSub && outOfGridRe.test(morningTxt),
        sendOverflowToComp: false
      },
      {
        turno: 'Tarde',
        subjectId: aSub,
        hours: 5,
        ignorar: !aSub && outOfGridRe.test(afternoonTxt),
        sendOverflowToComp: false
      }
    ];
    renderCdfDraftBlocks();
    if (statusEl) {
      const foundCount = (mSub ? 1 : 0) + (aSub ? 1 : 0);
      statusEl.textContent = foundCount > 0
        ? 'Pré-leitura concluída. Confira os campos ao lado e ajuste se necessário.'
        : 'Letra cursiva não identificada automaticamente. Selecione as matérias ao lado.';
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Não foi possível pré-ler esta foto. Selecione as matérias ao lado.';
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Pré-Ler Foto'; }
  }
}

// Controlador da Sub-aba 2 em Disciplinas (Opção A: Controle de Carga Horária e CDFs para CE + Consulta Geral)
window.SIGABM_DiscCdf = {
  activeSubTab: 'matriz',
  setSubTab(tab) {
    this.activeSubTab = tab === 'cdf' ? 'cdf' : 'matriz';
    const pMat = document.getElementById('disciplinasSubPanelMatriz');
    const pCdf = document.getElementById('disciplinasSubPanelCdf');
    const bMat = document.getElementById('btnDiscSubMatriz');
    const bCdf = document.getElementById('btnDiscSubCdf');
    if (pMat) pMat.classList.toggle('hidden', this.activeSubTab !== 'matriz');
    if (pCdf) pCdf.classList.toggle('hidden', this.activeSubTab !== 'cdf');
    if (bMat && bCdf) {
      const on = 'px-3.5 py-2 rounded-lg text-xs font-extrabold bg-slate-900 text-white border-b-2 border-[#DA291C] cursor-pointer transition';
      const off = 'px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 cursor-pointer transition';
      bMat.className = this.activeSubTab === 'matriz' ? on : off;
      bCdf.className = this.activeSubTab === 'cdf' ? on : off;
    }
    if (this.activeSubTab === 'cdf') this.render();
  },
  toggleVerifyCe(cdfId) {
    if (!canCurrentUserValidateCdf()) {
      showToast('Apenas Coordenação de Ensino e Moderadores podem conferir.');
      return;
    }
    const logs = getCdfLogs();
    const item = logs.find(x => x.id === cdfId);
    if (!item) return;
    item.verifiedCe = !item.verifiedCe;
    item.verifiedBy = item.verifiedCe ? (state.currentUser || 'CE') : '';
    saveCdfLogs(logs);
    this.render();
    syncPushToCloud(true);
    showToast(item.verifiedCe ? 'CDF conferido pela CE.' : 'Conferência removida.');
  },
  exportCsv() {
    const logs = getCdfLogs();
    const rows = [['Data', 'Disciplina', 'Horas', 'Lancado_Por', 'Conferido_CE', 'Anexo_URL']];
    logs.forEach(c => {
      rows.push([
        c.date || '',
        String(c.subjectName || '').replace(/;/g, ','),
        String(c.hours || 0),
        c.author || '',
        c.verifiedCe ? `Sim (${c.verifiedBy || 'CE'})` : 'Pendente',
        c.photoUrl || ''
      ]);
    });
    const csv = '\uFEFF' + rows.map(r => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `SIGABM_Controle_CDF_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  },
  render() {
    const logs = getCdfLogs();
    const canVal = canCurrentUserValidateCdf();
    const canLaunch = canCurrentUserLaunchCdf();

    const btnGo = document.getElementById('btnCeGoLaunchCdf');
    if (btnGo) btnGo.classList.toggle('hidden', !canLaunch);

    const pendingCeCount = logs.filter(c => !c.verifiedCe).length;
    const badgeEl = document.getElementById('discCdfPendingCeBadge');
    if (badgeEl) {
      badgeEl.textContent = `${pendingCeCount} aguardando CE`;
      badgeEl.classList.toggle('hidden', pendingCeCount === 0);
    }

    // Semáforo de Disciplinas Próximas do Encerramento (<= 10h restantes)
    const hoursMap = getLoggedHoursBySubjectId();
    const allSubs = getAllMatrixSubjects();
    const closingSubs = allSubs.filter(s => {
      if (s.completed) return false;
      const cap = Math.round((Number(s.credits) || 0) * HORAS_POR_CREDITO);
      const done = hoursMap[s.id] || 0;
      const rem = cap - done;
      return done > 0 && rem <= 10;
    });

    const alertCard = document.getElementById('ceClosingAlertsCard');
    const alertList = document.getElementById('ceClosingAlertsList');
    if (alertCard && alertList) {
      alertCard.classList.toggle('hidden', closingSubs.length === 0);
      alertList.innerHTML = closingSubs.map(s => {
        const cap = Math.round((Number(s.credits) || 0) * HORAS_POR_CREDITO);
        const done = hoursMap[s.id] || 0;
        const rem = Math.max(0, cap - done);
        return `
          <div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <strong class="text-slate-950 block truncate">${escapeHtmlStr(s.name)}</strong>
              <span class="text-[10.5px] text-amber-900 font-bold mono-num">${done}h / ${cap}h</span>
            </div>
            <span class="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-extrabold text-[10px] shrink-0">${rem === 0 ? 'Fechada' : `Faltam ${rem}h`}</span>
          </div>
        `;
      }).join('');
    }

    const q = normalizeCdfStr(document.getElementById('ceCdfSearchInput')?.value || '');
    const st = document.getElementById('ceCdfStatusFilter')?.value || 'all';
    const filtered = logs.filter(c => {
      if (st === 'pending' && c.verifiedCe) return false;
      if (st === 'verified' && !c.verifiedCe) return false;
      if (!q) return true;
      return normalizeCdfStr(`${c.date} ${c.subjectName} ${c.author}`).includes(q);
    });

    const totalH = filtered.reduce((acc, c) => acc + (Number(c.hours) || 0), 0);
    const totEl = document.getElementById('ceCdfTotalHoursPill');
    if (totEl) totEl.textContent = `${totalH}h (${filtered.length} registros)`;

    const listEl = document.getElementById('ceCdfHistoryList');
    if (!listEl) return;
    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="text-slate-500 py-3 text-center">Nenhum registro de CDF encontrado.</p>';
      return;
    }

    listEl.innerHTML = filtered.map(c => `
      <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <strong class="text-slate-950">${escapeHtmlStr(c.subjectName || '')}</strong>
            <span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-900 font-bold mono-num text-[10px]">+${c.hours}h</span>
            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${c.verifiedCe ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">
              ${c.verifiedCe ? `Conferido CE` : 'Aguardando CE'}
            </span>
          </div>
          <span class="text-slate-600 text-[11px] mono-num">${escapeHtmlStr(c.date || '')} • Lançado por ${escapeHtmlStr(c.author || '')}</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${c.photoUrl ? `<button type="button" data-ce-cdf-url="${c.photoUrl}" data-ce-cdf-title="CDF ${escapeHtmlStr(c.date || '')} — ${escapeHtmlStr(c.subjectName || '')}" class="btn-ce-view-cdf px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] cursor-pointer">Ver CDF</button>` : '<span class="text-[10px] text-slate-400">Sem anexo</span>'}
          ${canVal ? `<button type="button" onclick="window.SIGABM_DiscCdf.toggleVerifyCe('${c.id}')" class="px-2.5 py-1 rounded border font-bold text-[10px] cursor-pointer ${c.verifiedCe ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800'}">${c.verifiedCe ? 'Desmarcar' : 'Conferir CE'}</button>` : ''}
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('.btn-ce-view-cdf').forEach(btn => {
      btn.addEventListener('click', () => {
        openPautaViewerModal(btn.getAttribute('data-ce-cdf-title'), btn.getAttribute('data-ce-cdf-url'));
      });
    });
  }
};

function initCdfAiAndReviewControls() {
  ensureDefaultCdfDraftBlocks();
  renderCdfDraftBlocks();

  document.getElementById('cdfYearFilterSelect')?.addEventListener('change', (e) => {
    cdfYearFilter = e.target.value || '2';
    renderCdfDraftBlocks();
  });

  document.getElementById('btnCdfLocalOcr')?.addEventListener('click', () => runLocalCdfOcrPreRead());

  document.getElementById('cdfPhotoInput')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Arquivo anexado.');
      return;
    }
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        cdfPhotoState.baseImg = im;
        cdfPhotoState.rotation = 0;
        cdfPhotoState.zoom = 100;
        cdfPhotoState.contrast = false;
        renderCdfPhotoCanvas();
      };
      im.src = String(rd.result || '');
    };
    rd.readAsDataURL(file);
  });

  document.getElementById('btnCdfRotateLeft')?.addEventListener('click', () => {
    cdfPhotoState.rotation -= 90;
    renderCdfPhotoCanvas();
  });
  document.getElementById('btnCdfRotateRight')?.addEventListener('click', () => {
    cdfPhotoState.rotation += 90;
    renderCdfPhotoCanvas();
  });
  document.getElementById('btnCdfContrast')?.addEventListener('click', () => {
    cdfPhotoState.contrast = !cdfPhotoState.contrast;
    renderCdfPhotoCanvas();
  });
  document.getElementById('btnCdfZoomOut')?.addEventListener('click', () => {
    cdfPhotoState.zoom = Math.max(100, cdfPhotoState.zoom - 25);
    renderCdfPhotoCanvas();
  });
  document.getElementById('btnCdfZoomIn')?.addEventListener('click', () => {
    cdfPhotoState.zoom = Math.min(350, cdfPhotoState.zoom + 25);
    renderCdfPhotoCanvas();
  });
  document.getElementById('cdfPhotoZoomRange')?.addEventListener('input', (e) => {
    cdfPhotoState.zoom = Math.max(100, Math.min(350, parseInt(e.target.value, 10) || 100));
    renderCdfPhotoCanvas();
  });

  const boxEl = document.getElementById('cdfPhotoPreviewContainer');
  if (boxEl) {
    let dragging = false, sx = 0, sy = 0, sl = 0, st = 0;
    boxEl.addEventListener('mousedown', (ev) => {
      if (!cdfPhotoState.baseImg) return;
      dragging = true; sx = ev.clientX; sy = ev.clientY; sl = boxEl.scrollLeft; st = boxEl.scrollTop;
    });
    window.addEventListener('mousemove', (ev) => {
      if (!dragging) return;
      boxEl.scrollLeft = sl - (ev.clientX - sx);
      boxEl.scrollTop = st - (ev.clientY - sy);
    });
    window.addEventListener('mouseup', () => { dragging = false; });
  }
}
