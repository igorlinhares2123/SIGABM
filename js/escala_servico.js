// =========================================================================
// MÓDULO: ESCALA DE SERVIÇO DIÁRIA (ROTINA DA ABM — NGA ANEXO I)
// =========================================================================
window.SIGABM_EscalaServico = (() => {
  const STORAGE_KEY = 'sigabm_escala_servico_v1';
  let activeSubView = 'hoje';
  let selectedDateIso = getOperationalTodayIso();

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  }

  // Serviço vira às 07h00: antes das 07h00 ainda é o serviço iniciado ontem
  function getOperationalTodayIso() {
    const now = new Date();
    if (now.getHours() < 7) now.setDate(now.getDate() - 1);
    return now.toISOString().slice(0, 10);
  }

  function addDaysIso(iso, delta) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return iso;
    d.setDate(d.getDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function fmtDateBr(iso) {
    if (!iso) return '--/--/----';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function getWeekdayPt(iso) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return '';
    return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()];
  }

  function isWeekendIso(iso) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return false;
    const wd = d.getDay();
    return wd === 0 || wd === 6;
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          parsed.days = parsed.days && typeof parsed.days === 'object' ? parsed.days : {};
          return parsed;
        }
      }
    } catch (e) {}
    return { escalante: '', days: {}, updatedAt: 0 };
  }

  function saveData(data) {
    data.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function getBaseCadets() {
    if (window.SIGABM_AlunoDia && typeof window.SIGABM_AlunoDia.getBaseAlunos === 'function') {
      return window.SIGABM_AlunoDia.getBaseAlunos();
    }
    return [];
  }

  function findCadetByNum(num) {
    if (!num) return null;
    return getBaseCadets().find(a => String(a.num) === String(num)) || null;
  }

  function findCadetByWar(war) {
    const nk = norm(war);
    if (!nk) return null;
    return getBaseCadets().find(a => norm(a.guerra) === nk) || null;
  }

  function canManageEscala() {
    if (typeof state === 'undefined' || !state.currentUser) return false;
    if (typeof isCurrentUserModerator === 'function' && isCurrentUserModerator()) return true;
    if (typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser)) return true;
    const data = loadData();
    if (data.escalante && norm(data.escalante) === norm(state.currentUser)) return true;
    // Aluno de Dia do dia também pode ajustar permutas do serviço de hoje
    const roleToday = getTodayDutyRole(state.currentUser);
    if (roleToday === 'Aluno de Dia' || roleToday === 'Adjunto ao Aluno de Dia') return true;
    return false;
  }

  function canSetEscalante() {
    if (typeof state === 'undefined' || !state.currentUser) return false;
    if (typeof isCurrentUserModerator === 'function' && isCurrentUserModerator()) return true;
    if (typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser)) return true;
    return false;
  }

  function getDayRecord(iso) {
    const data = loadData();
    return data.days[iso] || null;
  }

  function getDutyRoleForDate(warName, iso) {
    const cad = findCadetByWar(warName);
    if (!cad) return '';
    const rec = getDayRecord(iso);
    if (!rec) return '';
    if (rec.alDia === cad.num) return 'Aluno de Dia';
    if (rec.adj === cad.num) return 'Adjunto ao Aluno de Dia';
    if (rec.cmt === cad.num) return 'Comandante da Guarda';
    if (Array.isArray(rec.sentinelas) && rec.sentinelas.includes(cad.num)) return 'Sentinela';
    return '';
  }

  function getTodayDutyRole(warName) {
    return getDutyRoleForDate(warName, getOperationalTodayIso());
  }

  function isCadetOnDuty(warName, iso) {
    return !!getDutyRoleForDate(warName, iso || getOperationalTodayIso());
  }

  function triggerCloudSync() {
    if (typeof syncPushToCloud === 'function') syncPushToCloud(true);
    if (typeof updateGazetaNotificationsUI === 'function') updateGazetaNotificationsUI();
  }

  function setSubView(view) {
    activeSubView = view === 'balanco' ? 'balanco' : 'hoje';
    document.getElementById('escViewHoje')?.classList.toggle('hidden', activeSubView !== 'hoje');
    document.getElementById('escViewBalanco')?.classList.toggle('hidden', activeSubView !== 'balanco');
    const on = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-900 text-white border-b-2 border-[#DA291C] cursor-pointer transition text-center';
    const off = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 cursor-pointer transition text-center';
    const b1 = document.getElementById('btnEscViewHoje');
    const b2 = document.getElementById('btnEscViewBalanco');
    if (b1) b1.className = activeSubView === 'hoje' ? on : off;
    if (b2) b2.className = activeSubView === 'balanco' ? on : off;
    render();
  }

  function selectDate(iso) {
    if (!iso) return;
    selectedDateIso = iso;
    render();
  }

  function saveEscalante() {
    if (!canSetEscalante()) return;
    const val = document.getElementById('escSelectEscalante')?.value || '';
    const data = loadData();
    data.escalante = val;
    saveData(data);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(val ? `Escalante definido: CAD BM ${val}.` : 'Escalante removido.');
  }

  function openEditModal(isoOpt) {
    if (!canManageEscala()) return;
    const iso = isoOpt || selectedDateIso || getOperationalTodayIso();
    selectedDateIso = iso;
    const rec = getDayRecord(iso) || { alDia: '', adj: '', cmt: '', sentinelas: [], obs: '', isWeekendOrHoliday: isWeekendIso(iso) };
    const base = getBaseCadets();
    const opts = '<option value="">-- Não designado --</option>' +
      base.map(a => `<option value="${a.num}">Nº ${a.num} — ${esc(a.guerra)} (${a.pel})</option>`).join('');

    const sAl = document.getElementById('escEditAlDia');
    const sAd = document.getElementById('escEditAdj');
    const sCm = document.getElementById('escEditCmt');
    if (sAl) { sAl.innerHTML = opts; sAl.value = rec.alDia || ''; }
    if (sAd) { sAd.innerHTML = opts; sAd.value = rec.adj || ''; }
    if (sCm) { sCm.innerHTML = opts; sCm.value = rec.cmt || ''; }

    const dtEl = document.getElementById('escEditDateInput');
    if (dtEl) dtEl.value = iso;
    const obsEl = document.getElementById('escEditObsInput');
    if (obsEl) obsEl.value = rec.obs || '';
    const holEl = document.getElementById('escEditHolidayCheck');
    if (holEl) holEl.checked = rec.isWeekendOrHoliday !== undefined ? !!rec.isWeekendOrHoliday : isWeekendIso(iso);

    const sentSet = new Set(Array.isArray(rec.sentinelas) ? rec.sentinelas : []);
    const sentListEl = document.getElementById('escEditSentinelasList');
    if (sentListEl) {
      sentListEl.innerHTML = base.map(a => `
        <label class="flex items-center justify-between gap-2 py-1 px-2 hover:bg-slate-50 cursor-pointer text-xs">
          <span class="flex items-center gap-2 font-bold text-slate-900">
            <input type="checkbox" value="${a.num}" ${sentSet.has(a.num) ? 'checked' : ''} class="esc-sent-chk w-4 h-4 accent-[#DA291C]" />
            <span class="mono-num text-slate-500">Nº ${a.num}</span>
            <span>${esc(a.guerra)}</span>
          </span>
          <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${a.pel}</span>
        </label>
      `).join('');
    }

    const modal = document.getElementById('escEditModal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
  }

  function closeEditModal() {
    const modal = document.getElementById('escEditModal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  }

  function saveDayFromModal() {
    if (!canManageEscala()) return;
    const iso = document.getElementById('escEditDateInput')?.value || selectedDateIso;
    const alDia = document.getElementById('escEditAlDia')?.value || '';
    const adj = document.getElementById('escEditAdj')?.value || '';
    const cmt = document.getElementById('escEditCmt')?.value || '';
    const obs = (document.getElementById('escEditObsInput')?.value || '').trim();
    const isWeekendOrHoliday = !!document.getElementById('escEditHolidayCheck')?.checked;
    const sentinelas = Array.from(document.querySelectorAll('.esc-sent-chk:checked'))
      .map(el => el.value)
      .filter(n => n && n !== alDia && n !== adj && n !== cmt);

    const data = loadData();
    data.days[iso] = {
      date: iso,
      alDia,
      adj,
      cmt,
      sentinelas,
      obs,
      isWeekendOrHoliday,
      author: (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : 'ESCALANTE',
      updatedAt: Date.now()
    };
    saveData(data);
    selectedDateIso = iso;
    closeEditModal();
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Escala de ${fmtDateBr(iso)} salva.`);
  }

  function applyToMapaForca(isoOpt) {
    const iso = isoOpt || selectedDateIso || getOperationalTodayIso();
    const rec = getDayRecord(iso);
    if (!rec) {
      if (typeof showToast === 'function') showToast('Nenhuma escala lançada para esta data.');
      return;
    }
    if (!window.SIGABM_AlunoDia || typeof window.SIGABM_AlunoDia.applyCloudSnapshot !== 'function') return;
    const curSnap = window.SIGABM_AlunoDia.getCloudSnapshot ? window.SIGABM_AlunoDia.getCloudSnapshot() : {};
    const nextEstado = { ...(curSnap.estado || {}) };
    (rec.sentinelas || []).forEach(n => { nextEstado[n] = 'SERVIÇO'; });
    window.SIGABM_AlunoDia.applyCloudSnapshot({
      ...curSnap,
      alDia: rec.alDia || '',
      adj: rec.adj || '',
      cmt: rec.cmt || '',
      sentinelas: Array.isArray(rec.sentinelas) ? rec.sentinelas.slice() : [],
      estado: nextEstado
    });
    if (typeof showToast === 'function') showToast(`Efetivo de ${fmtDateBr(iso)} aplicado no Mapa de Força.`);
  }

  function importFromMapaForca() {
    if (!canManageEscala()) return;
    if (!window.SIGABM_AlunoDia || typeof window.SIGABM_AlunoDia.getCloudSnapshot !== 'function') return;
    const snap = window.SIGABM_AlunoDia.getCloudSnapshot() || {};
    const iso = selectedDateIso || getOperationalTodayIso();
    const data = loadData();
    data.days[iso] = {
      date: iso,
      alDia: snap.alDia || '',
      adj: snap.adj || '',
      cmt: snap.cmt || '',
      sentinelas: Array.isArray(snap.sentinelas) ? snap.sentinelas.slice() : [],
      obs: 'Importado do Mapa de Força',
      isWeekendOrHoliday: isWeekendIso(iso),
      author: (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : 'AL_DIA',
      updatedAt: Date.now()
    };
    saveData(data);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Efetivo do Mapa de Força salvo na Escala (${fmtDateBr(iso)}).`);
  }

  function render() {
    const data = loadData();
    const todayIso = getOperationalTodayIso();
    const canEdit = canManageEscala();
    const canDesig = canSetEscalante();

    const lblEsc = document.getElementById('escCurrentEscalanteLbl');
    if (lblEsc) lblEsc.textContent = data.escalante ? `CAD BM ${data.escalante}` : 'Não designado';

    const boxDesig = document.getElementById('escBoxDesignarEscalante');
    if (boxDesig) boxDesig.classList.toggle('hidden', !canDesig);

    const selEsc = document.getElementById('escSelectEscalante');
    if (selEsc && selEsc.options.length === 0) {
      const cadets = (typeof state !== 'undefined' && state.data && Array.isArray(state.data.cadets)) ? state.data.cadets : [];
      selEsc.innerHTML = '<option value="">Selecionar Escalante...</option>' +
        cadets.map(c => `<option value="${esc(c)}">CAD BM ${esc(c)}</option>`).join('');
    }
    if (selEsc) selEsc.value = data.escalante || '';

    const dtPicker = document.getElementById('escDatePicker');
    if (dtPicker) dtPicker.value = selectedDateIso;

    document.getElementById('btnEscOpenEditModal')?.classList.toggle('hidden', !canEdit);
    document.getElementById('btnEscPullFromMapa')?.classList.toggle('hidden', !canEdit);

    // My next duty pill
    const myPill = document.getElementById('escMyNextDutyPill');
    if (myPill && typeof state !== 'undefined' && state.currentUser) {
      const futureDays = Object.keys(data.days).filter(d => d >= todayIso).sort();
      let foundTxt = 'Sem serviço agendado';
      for (const d of futureDays) {
        const r = getDutyRoleForDate(state.currentUser, d);
        if (r) {
          foundTxt = d === todayIso ? `Hoje: ${r}` : `Próximo: ${fmtDateBr(d)} (${r})`;
          break;
        }
      }
      myPill.textContent = foundTxt;
    }

    // View 1: Selected day roster + upcoming 7 days
    const rec = getDayRecord(selectedDateIso);
    const dayCardEl = document.getElementById('escSelectedDayCard');
    if (dayCardEl) {
      const fmtCad = (num) => {
        const c = findCadetByNum(num);
        return c ? `Nº ${c.num} ${c.guerra}` : 'Não designado';
      };
      const sentsHtml = (rec && Array.isArray(rec.sentinelas) && rec.sentinelas.length > 0)
        ? rec.sentinelas.map(n => {
            const c = findCadetByNum(n);
            return `<span class="px-2 py-1 rounded-lg bg-slate-100 border border-slate-300 font-bold text-slate-900 text-[11px] mono-num">${c ? `Nº ${c.num} ${esc(c.guerra)}` : esc(n)}</span>`;
          }).join('')
        : '<span class="text-slate-500 text-xs">Nenhuma sentinela lançada.</span>';

      dayCardEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Guarnição de Serviço (07h às 07h)</span>
            <h3 class="text-sm font-extrabold text-slate-950">${fmtDateBr(selectedDateIso)} (${getWeekdayPt(selectedDateIso)})${selectedDateIso === todayIso ? ' — SERVIÇO DE HOJE' : ''}</h3>
          </div>
          ${rec ? `<button type="button" onclick="window.SIGABM_EscalaServico.applyToMapaForca('${selectedDateIso}')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10.5px] uppercase cursor-pointer">Aplicar no Mapa de Força</button>` : ''}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div class="p-3 rounded-xl bg-amber-50/70 border-2 border-amber-400">
            <span class="text-[10px] font-extrabold uppercase text-amber-900 block">Aluno de Dia</span>
            <strong class="text-xs sm:text-sm text-slate-950 block mt-0.5">${rec ? esc(fmtCad(rec.alDia)) : 'Não lançado'}</strong>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 border-2 border-slate-400">
            <span class="text-[10px] font-extrabold uppercase text-slate-700 block">Adjunto</span>
            <strong class="text-xs sm:text-sm text-slate-950 block mt-0.5">${rec ? esc(fmtCad(rec.adj)) : 'Não lançado'}</strong>
          </div>
          <div class="p-3 rounded-xl bg-orange-50/70 border-2 border-orange-400">
            <span class="text-[10px] font-extrabold uppercase text-orange-900 block">Cmt da Guarda</span>
            <strong class="text-xs sm:text-sm text-slate-950 block mt-0.5">${rec ? esc(fmtCad(rec.cmt)) : 'Não lançado'}</strong>
          </div>
        </div>
        <div class="pt-1 space-y-1.5">
          <span class="text-[10.5px] font-bold uppercase text-slate-600 block">Sentinelas / Plantonistas (${rec && rec.sentinelas ? rec.sentinelas.length : 0}):</span>
          <div class="flex flex-wrap gap-1.5">${sentsHtml}</div>
        </div>
        ${rec && rec.obs ? `<div class="text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"><strong>Obs:</strong> ${esc(rec.obs)}</div>` : ''}
      `;
    }

    // Upcoming 7 days strip
    const upEl = document.getElementById('escUpcomingList');
    if (upEl) {
      const rows = [];
      for (let i = 0; i < 7; i++) {
        const dIso = addDaysIso(todayIso, i);
        const r = getDayRecord(dIso);
        const al = r ? findCadetByNum(r.alDia) : null;
        const ad = r ? findCadetByNum(r.adj) : null;
        const activeCls = dIso === selectedDateIso ? 'border-[#DA291C] bg-red-50/50' : 'border-slate-200 bg-white hover:bg-slate-50';
        rows.push(`
          <button type="button" onclick="window.SIGABM_EscalaServico.selectDate('${dIso}')" class="w-full text-left p-2.5 rounded-xl border ${activeCls} flex flex-wrap items-center justify-between gap-2 cursor-pointer transition">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-slate-900 text-white font-bold text-[10px] mono-num">${fmtDateBr(dIso).slice(0, 5)} (${getWeekdayPt(dIso)})</span>
              <span class="font-bold text-slate-900 text-xs">${al ? `Al. Dia: ${esc(al.guerra)}` : 'Escala não lançada'}</span>
            </div>
            <span class="text-[11px] text-slate-600 font-semibold">${ad ? `Adj: ${esc(ad.guerra)}` : ''} ${r && r.sentinelas ? `• ${r.sentinelas.length} sent.` : ''}</span>
          </button>
        `);
      }
      upEl.innerHTML = rows.join('');
    }

    // View 2: Balance table
    const balEl = document.getElementById('escBalanceTableBody');
    if (balEl) {
      const counts = {};
      getBaseCadets().forEach(a => {
        counts[a.num] = { num: a.num, guerra: a.guerra, pel: a.pel, util: 0, fds: 0, total: 0 };
      });
      Object.values(data.days).forEach(r => {
        if (!r) return;
        const isFds = !!r.isWeekendOrHoliday;
        const nums = [r.alDia, r.adj, r.cmt, ...(Array.isArray(r.sentinelas) ? r.sentinelas : [])].filter(Boolean);
        new Set(nums).forEach(n => {
          if (!counts[n]) return;
          if (isFds) counts[n].fds++;
          else counts[n].util++;
          counts[n].total++;
        });
      });
      const sorted = Object.values(counts).sort((a, b) => (parseInt(a.num, 10) || 99) - (parseInt(b.num, 10) || 99));
      balEl.innerHTML = sorted.map(c => `
        <tr>
          <td class="text-center font-bold mono-num">${c.num}</td>
          <td class="font-bold text-slate-900">${esc(c.guerra)} <span class="text-[10px] text-slate-500 font-normal">(${c.pel})</span></td>
          <td class="text-center mono-num">${c.util}</td>
          <td class="text-center mono-num font-bold text-[#DA291C]">${c.fds}</td>
          <td class="text-center mono-num font-extrabold">${c.total}</td>
        </tr>
      `).join('');
    }
  }

  function getNotifications() {
    const out = [];
    if (typeof state === 'undefined' || !state.currentUser) return out;
    const todayIso = getOperationalTodayIso();
    const tomorrowIso = addDaysIso(todayIso, 1);

    const roleToday = getDutyRoleForDate(state.currentUser, todayIso);
    if (roleToday) {
      out.push({
        id: `notif_esc_today_${todayIso}_${norm(state.currentUser)}`,
        category: 'ESCALA DE SERVIÇO',
        createdAt: Date.now(),
        targetSub: '',
        title: `Você está de serviço hoje: ${roleToday}`,
        subtitle: `Guarnição de ${fmtDateBr(todayIso)} (07h às 07h).`,
        date: 'Hoje',
        targetTab: 'escala'
      });
    }
    const roleTom = getDutyRoleForDate(state.currentUser, tomorrowIso);
    if (roleTom) {
      out.push({
        id: `notif_esc_tom_${tomorrowIso}_${norm(state.currentUser)}`,
        category: 'ESCALA DE SERVIÇO',
        createdAt: Date.now() - 1000,
        targetSub: '',
        title: `Amanhã você assume serviço: ${roleTom}`,
        subtitle: `Escala de ${fmtDateBr(tomorrowIso)} às 07h00.`,
        date: fmtDateBr(tomorrowIso),
        targetTab: 'escala'
      });
    }
    return out;
  }

  function getCloudPayloadData() {
    return { escalaServico: loadData() };
  }

  function mergeFromCloud(remote) {
    if (!remote || typeof remote !== 'object') return;
    const local = loadData();
    if (remote.escalante !== undefined && Number(remote.updatedAt || 0) >= Number(local.updatedAt || 0)) {
      local.escalante = remote.escalante;
    }
    const rDays = remote.days && typeof remote.days === 'object' ? remote.days : {};
    Object.keys(rDays).forEach(k => {
      const rd = rDays[k];
      const ld = local.days[k];
      if (!ld || Number(rd.updatedAt || 0) >= Number(ld.updatedAt || 0)) {
        local.days[k] = rd;
      }
    });
    local.updatedAt = Math.max(Number(local.updatedAt || 0), Number(remote.updatedAt || 0));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(local)); } catch (e) {}
    render();
  }

  return {
    render, setSubView, selectDate, saveEscalante, openEditModal, closeEditModal,
    saveDayFromModal, applyToMapaForca, importFromMapaForca,
    getTodayDutyRole, getDutyRoleForDate, isCadetOnDuty,
    getNotifications, getCloudPayloadData, mergeFromCloud
  };
})();
