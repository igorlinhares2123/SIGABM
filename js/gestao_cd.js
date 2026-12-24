// =========================================================================
// MÓDULO: SECRETARIA CD — SOLICITAÇÕES, ATESTADOS, FALTAS E PRONTUÁRIO
// Padrão MIVIC-CBMBA / NGA 2025
// =========================================================================
window.SIGABM_GestaoCD = (() => {
  const KEY_REQS = 'sigabm_cd_solicitacoes_v1';
  const KEY_ATEST = 'sigabm_cd_atestados_v1';
  const KEY_FALTAS = 'sigabm_cd_faltas_v1';
  const KEY_DEL = 'sigabm_cd_deleted_v1';

  let activeSubTab = 'solicitacoes';
  let selectedProntuarioCadet = '';
  let pendingAtestFileData = '';
  let pendingAtestFileName = '';


  function getCrestSrc(which) {
    if (typeof window.SIGABM_GetHdCrestB64 === 'function') {
      return 'data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64(which);
    }
    return which === 'cbmba' ? 'img/brasao_cbmba.png' : 'img/brasao_abm.png';
  }

  function buildMivicHeader(subLine) {
    return `
      <div style="display:grid;grid-template-columns:76px 1fr 76px;align-items:center;gap:10px;padding:9px 12px;border:1.5px solid #000;background:#fff;margin-bottom:14px;">
        <img src="${getCrestSrc('cbmba')}" style="width:68px;height:68px;object-fit:contain;display:block;margin:0 auto;" />
        <div style="text-align:center;font-family:Verdana,Geneva,Tahoma,sans-serif;font-size:10pt;font-weight:700;line-height:1.45;text-transform:uppercase;color:#000;">
          <div>CORPO DE BOMBEIROS MILITAR DA BAHIA</div>
          <div>ACADEMIA DE BOMBEIROS MILITAR</div>
          <div>CURSO DE FORMAÇÃO DE OFICIAIS</div>
          <div>${esc(subLine)}</div>
        </div>
        <img src="${getCrestSrc('abm')}" style="width:68px;height:68px;object-fit:contain;display:block;margin:0 auto;" />
      </div>`;
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  }

  function fmtDateBr(iso) {
    if (!iso) return '--/--/----';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function addDaysIso(iso, days) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return iso;
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function canManageCD() {
    if (typeof state === 'undefined' || !state.currentUser) return false;
    if (typeof isCurrentUserModerator === 'function' && isCurrentUserModerator()) return true;
    if (typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser)) return true;
    return false;
  }

  function canRegisterFalta() {
    if (canManageCD()) return true;
    if (typeof state !== 'undefined' && state.currentUser && typeof getXerifeSemana === 'function') {
      if (norm(getXerifeSemana()) === norm(state.currentUser)) return true;
    }
    return false;
  }

  function getDeletedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(KEY_DEL) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { return new Set(); }
  }

  function addDeletedId(id) {
    const s = getDeletedSet();
    s.add(id);
    try { localStorage.setItem(KEY_DEL, JSON.stringify(Array.from(s))); } catch (e) {}
  }

  function loadList(key) {
    const del = getDeletedSet();
    try {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      return (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    } catch (e) { return []; }
  }

  function saveList(key, arr) {
    const del = getDeletedSet();
    const clean = (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    try { localStorage.setItem(key, JSON.stringify(clean)); } catch (e) {}
  }

  function getOrderedCadets() {
    const list = (typeof state !== 'undefined' && state.data && Array.isArray(state.data.cadets)) ? state.data.cadets : [];
    return list.map((war, idx) => {
      let num = String(idx + 1).padStart(2, '0');
      if (window.SIGABM_Turmas && typeof window.SIGABM_Turmas.getCadetNumber === 'function') {
        const n = window.SIGABM_Turmas.getCadetNumber(war);
        if (n && n !== '00') num = n;
      }
      return { war, num, numInt: parseInt(num, 10) || 99 };
    }).sort((a, b) => a.numInt - b.numInt);
  }

  function getAllSubjects() {
    if (typeof state === 'undefined' || !state.data) return [];
    return [
      ...(state.data.subjects_y2 || []),
      ...(state.data.subjects || []),
      ...(state.data.subjects_y3 || [])
    ];
  }

  function triggerCloudSync() {
    if (typeof syncPushToCloud === 'function') syncPushToCloud(true);
    if (typeof updateGazetaNotificationsUI === 'function') updateGazetaNotificationsUI();
  }

  // =========================================================================
  // SUB-TABS
  // =========================================================================
  function setSubTab(tab) {
    activeSubTab = ['solicitacoes', 'saude', 'prontuario'].includes(tab) ? tab : 'solicitacoes';
    ['solicitacoes', 'saude', 'prontuario'].forEach(t => {
      document.getElementById('gcdPanel_' + t)?.classList.toggle('hidden', t !== activeSubTab);
      const btn = document.getElementById('btnGcdTab_' + t);
      if (btn) {
        btn.className = t === activeSubTab
          ? 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-900 text-white border-2 border-slate-900 border-b-4 border-b-[#DA291C] cursor-pointer transition text-center'
          : 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-300 border-b-4 border-b-slate-400 cursor-pointer transition text-center';
      }
    });
    render();
  }

  function populateSelects() {
    const cadets = getOrderedCadets();
    const cadOpts = cadets.map(c => `<option value="${esc(c.war)}">Nº ${c.num} — CAD BM ${esc(c.war)}</option>`).join('');

    const subEl = document.getElementById('gcdReqSubstSelect');
    if (subEl && subEl.options.length === 0) {
      subEl.innerHTML = '<option value="">Sem substituto (não se aplica)</option>' + cadOpts;
    }

    const faltaCadEl = document.getElementById('gcdFaltaCadetSelect');
    if (faltaCadEl && faltaCadEl.options.length === 0) {
      faltaCadEl.innerHTML = cadOpts;
    }

    const prontEl = document.getElementById('gcdProntuarioCadetSelect');
    if (prontEl) {
      const prev = prontEl.value;
      prontEl.innerHTML = cadOpts;
      if (prev) prontEl.value = prev;
      else if (selectedProntuarioCadet) prontEl.value = selectedProntuarioCadet;
      else if (typeof state !== 'undefined' && state.currentUser && cadets.some(c => norm(c.war) === norm(state.currentUser))) {
        prontEl.value = cadets.find(c => norm(c.war) === norm(state.currentUser)).war;
      }
    }

    const discEl = document.getElementById('gcdFaltaDiscSelect');
    if (discEl && discEl.options.length === 0) {
      const subs = getAllSubjects();
      discEl.innerHTML = subs.map(s => `<option value="${esc(s.name)}" data-cr="${s.credits || 2}">${esc(s.name)} (${(s.credits || 2) * 15}h)</option>`).join('');
    }
  }

  // =========================================================================
  // 1. SOLICITAÇÕES GERAIS (PEDIDOS LIVRES + PERMUTA + DESPACHO CD)
  // =========================================================================
  function toggleReqForm(force) {
    const box = document.getElementById('gcdReqFormBox');
    if (!box) return;
    populateSelects();
    const open = typeof force === 'boolean' ? force : box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    const dt = document.getElementById('gcdReqDateInput');
    if (dt && !dt.value) dt.value = todayIso();
  }

  function onReqTypeChange() {
    const tp = document.getElementById('gcdReqTypeSelect')?.value || '';
    document.getElementById('gcdReqSubstWrap')?.classList.toggle('hidden', tp !== 'Permuta de Serviço');
  }

  function submitRequest() {
    if (typeof state === 'undefined' || !state.currentUser) return;
    const tipo = document.getElementById('gcdReqTypeSelect')?.value || 'Requerimento Geral';
    const assunto = (document.getElementById('gcdReqSubjectInput')?.value || '').trim();
    const dataRef = document.getElementById('gcdReqDateInput')?.value || todayIso();
    const substituto = tipo === 'Permuta de Serviço' ? (document.getElementById('gcdReqSubstSelect')?.value || '') : '';
    const detalhes = (document.getElementById('gcdReqDetailsInput')?.value || '').trim();

    if (!assunto || !detalhes) {
      if (typeof showToast === 'function') showToast('Informe o assunto e os detalhes do pedido.');
      return;
    }

    const diffHours = (new Date(dataRef + 'T07:00:00').getTime() - Date.now()) / 3600000;
    const warn48h = (tipo.includes('Pernoite') || tipo.includes('Afastamento')) && diffHours < 48;

    const now = Date.now();
    const item = {
      id: 'req_' + now,
      cadet: state.currentUser,
      tipo,
      assunto,
      dataRef,
      substituto,
      substitutoAceite: false,
      detalhes,
      warn48h,
      status: 'pendente',
      despachoCD: '',
      despachoAuthor: '',
      despachoAt: 0,
      createdAt: now,
      updatedAt: now
    };

    const list = loadList(KEY_REQS);
    list.unshift(item);
    saveList(KEY_REQS, list);
    document.getElementById('gcdReqSubjectInput').value = '';
    document.getElementById('gcdReqDetailsInput').value = '';
    toggleReqForm(false);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast('Solicitação enviada à Coordenação Discente.');
  }

  function acceptPermuta(reqId) {
    const list = loadList(KEY_REQS);
    const req = list.find(x => x.id === reqId);
    if (!req) return;
    req.substitutoAceite = true;
    req.updatedAt = Date.now();
    saveList(KEY_REQS, list);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast('Permuta confirmada. Aguardando homologação da CD.');
  }

  function dispatchRequest(reqId, newStatus) {
    if (!canManageCD()) return;
    const list = loadList(KEY_REQS);
    const req = list.find(x => x.id === reqId);
    if (!req) return;
    const obs = window.prompt(`Despacho da CD para "${req.assunto}" (${newStatus.toUpperCase()}):`, req.despachoCD || '');
    if (obs === null) return;
    req.status = newStatus;
    req.despachoCD = obs.trim();
    req.despachoAuthor = state.currentUser || 'CD';
    req.despachoAt = Date.now();
    req.updatedAt = Date.now();
    saveList(KEY_REQS, list);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Solicitação marcada como ${newStatus}.`);
  }

  function deleteRequest(reqId) {
    if (!canManageCD()) return;
    if (!window.confirm('Excluir esta solicitação?')) return;
    addDeletedId(reqId);
    saveList(KEY_REQS, loadList(KEY_REQS).filter(x => x.id !== reqId));
    render();
    triggerCloudSync();
  }

  function exportRequestPdf(reqId) {
    const req = loadList(KEY_REQS).find(x => x.id === reqId);
    if (!req) return;
    const win = window.open('', '_blank');
    if (!win) { if (typeof showToast === 'function') showToast('Permita pop-ups para gerar o PDF.'); return; }
    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Requerimento - ${esc(req.cadet)}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000; font-size: 11px; line-height: 1.5; }
        .hdr { display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:14px; }
        .hdr img { width:56px; height:56px; object-fit:contain; }
        .hdr-txt { text-align:center; flex:1; font-weight:bold; font-size:11px; text-transform:uppercase; }
        h2 { text-align:center; font-size:13px; text-transform:uppercase; margin:12px 0; }
        .box { border:1px solid #000; padding:10px 12px; margin-bottom:12px; }
        .ttl { font-weight:bold; text-transform:uppercase; font-size:10.5px; border-bottom:1px solid #000; padding-bottom:3px; margin-bottom:6px; }
        .sig { margin-top:26px; text-align:center; }
        .line { border-top:1px solid #000; width:260px; margin:0 auto 3px; }
      </style></head><body>
      ${buildMivicHeader('COORDENAÇÃO DISCENTE — REQUERIMENTO')}
      <h2>SOLICITAÇÃO / REQUERIMENTO À COORDENAÇÃO DISCENTE</h2>
      <div class="box">
        <div><strong>Requerente:</strong> CAD BM ${esc(req.cadet)} &nbsp;&nbsp; <strong>Tipo:</strong> ${esc(req.tipo)}</div>
        <div><strong>Assunto:</strong> ${esc(req.assunto)} &nbsp;&nbsp; <strong>Data Ref.:</strong> ${fmtDateBr(req.dataRef)}</div>
        ${req.substituto ? `<div><strong>Substituto (Permuta):</strong> CAD BM ${esc(req.substituto)} (${req.substitutoAceite ? 'Aceite confirmado' : 'Pendente de aceite'})</div>` : ''}
        <p style="margin-top:8px;white-space:pre-wrap;">${esc(req.detalhes)}</p>
        <div class="sig"><div class="line"></div>CAD BM ${esc(req.cadet)}</div>
      </div>
      <div class="box">
        <div class="ttl">DESPACHO DA COORDENAÇÃO DISCENTE</div>
        <div><strong>Situação:</strong> ${esc(req.status.toUpperCase())}</div>
        <p style="min-height:40px;white-space:pre-wrap;">${esc(req.despachoCD || '')}</p>
        <div class="sig"><div class="line"></div>${esc(req.despachoAuthor || 'Coordenação Discente — ABM')}</div>
      </div>
      <script>window.onload=function(){window.print();};</script></body></html>`;
    win.document.write(htmlDoc);
    win.document.close();
  }

  // =========================================================================
  // 2. ATESTADOS, DISPENSAS MÉDICAS E FALTAS POR DISCIPLINA
  // =========================================================================
  function toggleAtestForm(force) {
    const box = document.getElementById('gcdAtestFormBox');
    if (!box) return;
    const open = typeof force === 'boolean' ? force : box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    const dt = document.getElementById('gcdAtestStartInput');
    if (dt && !dt.value) dt.value = todayIso();
  }

  function handleAtestFile(input) {
    const file = input && input.files && input.files[0];
    const lbl = document.getElementById('gcdAtestFileStatus');
    if (!file) { pendingAtestFileData = ''; pendingAtestFileName = ''; if (lbl) lbl.textContent = ''; return; }
    pendingAtestFileName = file.name;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 1100;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          pendingAtestFileData = canvas.toDataURL('image/jpeg', 0.72);
          if (lbl) lbl.textContent = `Imagem anexada: ${file.name}`;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } else if (file.size <= 450000) {
      const reader = new FileReader();
      reader.onload = (e) => {
        pendingAtestFileData = e.target.result;
        if (lbl) lbl.textContent = `PDF anexado: ${file.name}`;
      };
      reader.readAsDataURL(file);
    } else {
      pendingAtestFileData = '';
      if (lbl) lbl.textContent = 'PDF acima de 450KB: use foto ou cole o link do Drive/SEI.';
    }
  }

  async function submitAtestado() {
    if (typeof state === 'undefined' || !state.currentUser) return;
    const origem = document.getElementById('gcdAtestOrigemSelect')?.value || 'Externo';
    const tipo = document.getElementById('gcdAtestTipoSelect')?.value || 'Dispensa Total';
    const startDate = document.getElementById('gcdAtestStartInput')?.value || todayIso();
    const days = Math.max(1, parseInt(document.getElementById('gcdAtestDaysInput')?.value || '1', 10));
    const endDate = addDaysIso(startDate, days - 1);
    const horario = (document.getElementById('gcdAtestHorarioInput')?.value || '').trim();
    let linkSei = (document.getElementById('gcdAtestLinkInput')?.value || '').trim();
    const obs = (document.getElementById('gcdAtestObsInput')?.value || '').trim();

    // Envio automático para pasta própria no Google Drive (11_Secretaria_CD / Atestados_Medicos / AAAA-MM)
    const fileInp = document.getElementById('gcdAtestFileInput');
    const rawFile = fileInp && fileInp.files ? fileInp.files[0] : null;
    if (rawFile && window.SIGABM_Drive && typeof window.SIGABM_Drive.uploadFileInput === 'function') {
      if (typeof showToast === 'function') showToast('Arquivando atestado no Drive...');
      try {
        const up = await window.SIGABM_Drive.uploadFileInput(
          rawFile,
          ['11_Secretaria_CD', 'Atestados_Medicos', startDate.slice(0, 7)],
          `ATESTADO_${state.currentUser}_${startDate}`
        );
        if (up && up.url) linkSei = up.url;
      } catch (e) {}
    }

    let trâmite = 'Análise CD';
    if (origem === 'Quadro de Saúde CBMBA') trâmite = 'Art. 88 NGA — Dispensa homologação (Ciência CD)';
    else if (days > 2) trâmite = 'Art. 77 NGA — Encaminhar Direção / Formação Sanitária';

    const now = Date.now();
    const item = {
      id: 'at_' + now,
      cadet: state.currentUser,
      origem,
      tipo,
      startDate,
      endDate,
      days,
      horario,
      linkSei,
      obs,
      tramite: trâmite,
      fileData: pendingAtestFileData,
      fileName: pendingAtestFileName,
      status: 'enviado',
      despachoCD: '',
      createdAt: now,
      updatedAt: now
    };
    const list = loadList(KEY_ATEST);
    list.unshift(item);
    saveList(KEY_ATEST, list);
    pendingAtestFileData = '';
    pendingAtestFileName = '';
    if (document.getElementById('gcdAtestFileInput')) document.getElementById('gcdAtestFileInput').value = '';
    if (document.getElementById('gcdAtestFileStatus')) document.getElementById('gcdAtestFileStatus').textContent = '';
    document.getElementById('gcdAtestObsInput').value = '';
    document.getElementById('gcdAtestLinkInput').value = '';
    toggleAtestForm(false);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast('Atestado protocolado para ciência da CD.');
  }

  function updateAtestStatus(atId, newStatus) {
    if (!canManageCD()) return;
    const list = loadList(KEY_ATEST);
    const at = list.find(x => x.id === atId);
    if (!at) return;
    at.status = newStatus;
    at.updatedAt = Date.now();
    saveList(KEY_ATEST, list);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Atestado atualizado: ${newStatus}.`);
  }

  function viewAtestFile(atId) {
    const at = loadList(KEY_ATEST).find(x => x.id === atId);
    if (!at) return;
    if (at.fileData) {
      const win = window.open('', '_blank');
      if (!win) return;
      if (at.fileData.startsWith('data:image/')) {
        win.document.write(`<html><body style="margin:0;background:#111;display:flex;justify-content:center;align-items:center;"><img src="${at.fileData}" style="max-width:100%;max-height:100vh;" /></body></html>`);
      } else {
        win.document.write(`<html><body style="margin:0;"><iframe src="${at.fileData}" style="width:100vw;height:100vh;border:0;"></iframe></body></html>`);
      }
      win.document.close();
    } else if (at.linkSei) {
      window.open(at.linkSei, '_blank');
    }
  }

  function deleteAtest(atId) {
    if (!canManageCD()) return;
    if (!window.confirm('Excluir este atestado?')) return;
    addDeletedId(atId);
    saveList(KEY_ATEST, loadList(KEY_ATEST).filter(x => x.id !== atId));
    render();
    triggerCloudSync();
  }

  function exportAtestProtocolPdf(atId) {
    const at = loadList(KEY_ATEST).find(x => x.id === atId);
    if (!at) return;
    const win = window.open('', '_blank');
    if (!win) return;
    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Protocolo Atestado - ${esc(at.cadet)}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000; font-size: 11px; line-height: 1.5; }
        .hdr { display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:14px; }
        .hdr img { width:56px; height:56px; object-fit:contain; }
        .hdr-txt { text-align:center; flex:1; font-weight:bold; font-size:11px; text-transform:uppercase; }
        h2 { text-align:center; font-size:13px; text-transform:uppercase; margin:12px 0; }
        .box { border:1px solid #000; padding:10px 12px; margin-bottom:12px; }
      </style></head><body>
      ${buildMivicHeader('PROTOCOLO DE ATESTADO / DISPENSA MÉDICA')}
      <div class="box">
        <div><strong>Militar:</strong> CAD BM ${esc(at.cadet)}</div>
        <div><strong>Origem:</strong> ${esc(at.origem)} &nbsp;&nbsp; <strong>Tipo:</strong> ${esc(at.tipo)}</div>
        <div><strong>Período:</strong> ${fmtDateBr(at.startDate)} a ${fmtDateBr(at.endDate)} (${at.days} dia(s))</div>
        ${at.horario ? `<div><strong>Horário Atendimento (Art. 76):</strong> ${esc(at.horario)}</div>` : ''}
        <div><strong>Enquadramento NGA:</strong> ${esc(at.tramite)}</div>
        <div><strong>Status CD:</strong> ${esc(at.status.toUpperCase())}</div>
        ${at.obs ? `<p><strong>Observação:</strong> ${esc(at.obs)}</p>` : ''}
      </div>
      ${at.fileData && at.fileData.startsWith('data:image/') ? `<div style="text-align:center;margin-top:10px;"><img src="${at.fileData}" style="max-width:100%;max-height:480px;border:1px solid #000;" /></div>` : ''}
      <script>window.onload=function(){window.print();};</script></body></html>`;
    win.document.write(htmlDoc);
    win.document.close();
  }

  // --- Faltas por Disciplina ---
  function toggleFaltaForm(force) {
    const box = document.getElementById('gcdFaltaFormBox');
    if (!box) return;
    populateSelects();
    const open = typeof force === 'boolean' ? force : box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    const dt = document.getElementById('gcdFaltaDateInput');
    if (dt && !dt.value) dt.value = todayIso();
  }

  function submitFalta() {
    if (!canRegisterFalta()) return;
    const cadet = document.getElementById('gcdFaltaCadetSelect')?.value || '';
    const discEl = document.getElementById('gcdFaltaDiscSelect');
    const disciplina = discEl?.value || '';
    const discCr = parseFloat(discEl?.selectedOptions?.[0]?.getAttribute('data-cr') || '2');
    const data = document.getElementById('gcdFaltaDateInput')?.value || todayIso();
    const horas = Math.max(1, parseFloat(document.getElementById('gcdFaltaHorasInput')?.value || '2'));
    const tipo = document.getElementById('gcdFaltaTipoSelect')?.value || 'Atestado Médico';
    const obs = (document.getElementById('gcdFaltaObsInput')?.value || '').trim();
    if (!cadet || !disciplina) return;

    const now = Date.now();
    const item = {
      id: 'flt_' + now,
      cadet,
      disciplina,
      discTotalHours: discCr * 15,
      data,
      horas,
      tipo,
      obs,
      reposicao: 'pendente',
      author: state.currentUser || 'CD',
      createdAt: now,
      updatedAt: now
    };
    const list = loadList(KEY_FALTAS);
    list.unshift(item);
    saveList(KEY_FALTAS, list);
    document.getElementById('gcdFaltaObsInput').value = '';
    toggleFaltaForm(false);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Falta registrada para CAD BM ${cadet}.`);
  }

  function toggleFaltaReposicao(fltId) {
    if (!canManageCD()) return;
    const list = loadList(KEY_FALTAS);
    const f = list.find(x => x.id === fltId);
    if (!f) return;
    f.reposicao = f.reposicao === 'concluida' ? 'pendente' : 'concluida';
    f.updatedAt = Date.now();
    saveList(KEY_FALTAS, list);
    render();
    triggerCloudSync();
  }

  function deleteFalta(fltId) {
    if (!canManageCD()) return;
    if (!window.confirm('Excluir este registro de falta?')) return;
    addDeletedId(fltId);
    saveList(KEY_FALTAS, loadList(KEY_FALTAS).filter(x => x.id !== fltId));
    render();
    triggerCloudSync();
  }

  // =========================================================================
  // 3. PRONTUÁRIO / FICHA INDIVIDUAL CONSOLIDADA
  // =========================================================================
  function selectProntuarioCadet(war) {
    selectedProntuarioCadet = war;
    renderProntuario();
  }

  function getCadetDutyCounts(cadetWar) {
    let util = 0, fds = 0;
    try {
      const raw = localStorage.getItem('sigabm_escala_servico_v1');
      const data = raw ? JSON.parse(raw) : null;
      const base = (window.SIGABM_AlunoDia && window.SIGABM_AlunoDia.getBaseAlunos) ? window.SIGABM_AlunoDia.getBaseAlunos() : [];
      const cad = base.find(a => norm(a.guerra) === norm(cadetWar));
      if (data && data.days && cad) {
        Object.values(data.days).forEach(r => {
          if (!r) return;
          const nums = [r.alDia, r.adj, r.cmt, ...(Array.isArray(r.sentinelas) ? r.sentinelas : [])];
          if (nums.includes(cad.num)) {
            if (r.isWeekendOrHoliday) fds++;
            else util++;
          }
        });
      }
    } catch (e) {}
    return { util, fds, total: util + fds };
  }

  function renderProntuario() {
    const isCD = canManageCD();
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : '';
    const selWrap = document.getElementById('gcdProntuarioSelectorWrap');
    if (selWrap) selWrap.classList.toggle('hidden', !isCD);

    let targetWar = isCD ? (document.getElementById('gcdProntuarioCadetSelect')?.value || selectedProntuarioCadet || curUser) : curUser;
    if (!targetWar) return;
    selectedProntuarioCadet = targetWar;

    const nk = norm(targetWar);
    const discSum = (window.SIGABM_Comunicacoes && typeof window.SIGABM_Comunicacoes.getCadetDisciplinarySummary === 'function')
      ? window.SIGABM_Comunicacoes.getCadetDisciplinarySummary(targetWar)
      : { totalComs: 0, punidas: 0, arquivadas: 0, saldoFo: 0, apecPendente: 0, apecCumprida: 0, reincidenciaAlert: '' };

    const atests = loadList(KEY_ATEST).filter(a => norm(a.cadet) === nk);
    const activeAtest = atests.filter(a => a.startDate <= todayIso() && a.endDate >= todayIso());
    const faltas = loadList(KEY_FALTAS).filter(f => norm(f.cadet) === nk);
    const totalFaltaHoras = faltas.reduce((acc, f) => acc + (Number(f.horas) || 0), 0);
    const reqs = loadList(KEY_REQS).filter(r => norm(r.cadet) === nk);
    const duty = getCadetDutyCounts(targetWar);

    const box = document.getElementById('gcdProntuarioContent');
    if (!box) return;

    box.innerHTML = `
      ${discSum.reincidenciaAlert ? `
        <div class="p-3 rounded-xl bg-red-50 border-2 border-[#DA291C] text-xs font-bold text-[#991b1b]">
          Alerta NGA (Art. 7º §2º / Art. 17): ${esc(discSum.reincidenciaAlert)}
        </div>
      ` : ''}

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="p-3 rounded-xl bg-white border border-slate-300">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Disciplinar (FO-)</span>
          <strong class="text-base font-extrabold text-slate-950 mono-num">${discSum.totalComs} reg.</strong>
          <span class="text-[10.5px] text-slate-600 block">${discSum.punidas} sanc. • ${discSum.arquivadas} arq.</span>
        </div>
        <div class="p-3 rounded-xl bg-white border border-slate-300">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">FO+ / APEC</span>
          <strong class="text-base font-extrabold text-emerald-800 mono-num">+${discSum.saldoFo}h FO+</strong>
          <span class="text-[10.5px] text-[#DA291C] font-bold block">APEC pend.: ${discSum.apecPendente}h</span>
        </div>
        <div class="p-3 rounded-xl bg-white border border-slate-300">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Saúde e Faltas</span>
          <strong class="text-base font-extrabold text-slate-950 mono-num">${totalFaltaHoras}h falta</strong>
          <span class="text-[10.5px] text-slate-600 block">${atests.length} atestado(s) ${activeAtest.length ? '• ATIVO' : ''}</span>
        </div>
        <div class="p-3 rounded-xl bg-white border border-slate-300">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Serviços / Pedidos</span>
          <strong class="text-base font-extrabold text-slate-950 mono-num">${duty.total} serv.</strong>
          <span class="text-[10.5px] text-slate-600 block">${duty.fds} FDS • ${reqs.length} pedido(s)</span>
        </div>
      </div>

      <div class="flex justify-end">
        <button type="button" onclick="window.SIGABM_GestaoCD.exportProntuarioPdf('${esc(targetWar)}')" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase cursor-pointer">
          Exportar Ficha Individual (PDF A4)
        </button>
      </div>
    `;
  }

  function exportProntuarioPdf(cadetWar) {
    const nk = norm(cadetWar);
    const discSum = (window.SIGABM_Comunicacoes && typeof window.SIGABM_Comunicacoes.getCadetDisciplinarySummary === 'function')
      ? window.SIGABM_Comunicacoes.getCadetDisciplinarySummary(cadetWar)
      : { totalComs: 0, punidas: 0, arquivadas: 0, saldoFo: 0, apecPendente: 0, apecCumprida: 0, reincidenciaAlert: '' };
    const atests = loadList(KEY_ATEST).filter(a => norm(a.cadet) === nk);
    const faltas = loadList(KEY_FALTAS).filter(f => norm(f.cadet) === nk);
    const reqs = loadList(KEY_REQS).filter(r => norm(r.cadet) === nk);
    const duty = getCadetDutyCounts(cadetWar);

    const win = window.open('', '_blank');
    if (!win) return;
    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Prontuário - ${esc(cadetWar)}</title>
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000; font-size: 10.5px; line-height: 1.45; }
        .hdr { display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:12px; }
        .hdr img { width:54px; height:54px; object-fit:contain; }
        .hdr-txt { text-align:center; flex:1; font-weight:bold; font-size:11px; text-transform:uppercase; }
        h2 { text-align:center; font-size:12.5px; text-transform:uppercase; margin:8px 0 12px; }
        table { width:100%; border-collapse:collapse; margin-bottom:12px; }
        th, td { border:1px solid #000; padding:5px 7px; text-align:left; }
        th { background:#f1f5f9; font-weight:bold; text-transform:uppercase; font-size:9.5px; }
      </style></head><body>
      ${buildMivicHeader('FICHA INDIVIDUAL / PRONTUÁRIO DISCENTE')}
      <h2>CAD BM ${esc(cadetWar)} — EMISSÃO: ${fmtDateBr(todayIso())}</h2>
      <table>
        <tr><th>Comunicações (FO-)</th><th>Saldo FO+ Válido</th><th>APEC Pendente / Cumprida</th><th>Serviços (Útil / FDS)</th></tr>
        <tr><td>${discSum.totalComs} (${discSum.punidas} sanc. / ${discSum.arquivadas} arq.)</td><td>+${discSum.saldoFo}h</td><td>${discSum.apecPendente}h pend. / ${discSum.apecCumprida}h cump.</td><td>${duty.total} (${duty.util} útil / ${duty.fds} FDS)</td></tr>
      </table>
      ${discSum.reincidenciaAlert ? `<p><strong>ALERTA NGA:</strong> ${esc(discSum.reincidenciaAlert)}</p>` : ''}
      <table>
        <tr><th colspan="4">FALTAS POR DISCIPLINA (${faltas.reduce((a, f) => a + (Number(f.horas) || 0), 0)}h totais)</th></tr>
        <tr><th>Data</th><th>Disciplina</th><th>Horas</th><th>Tipo / Reposição</th></tr>
        ${faltas.length ? faltas.map(f => `<tr><td>${fmtDateBr(f.data)}</td><td>${esc(f.disciplina)}</td><td>${f.horas}h</td><td>${esc(f.tipo)} (${esc(f.reposicao)})</td></tr>`).join('') : '<tr><td colspan="4">Sem faltas registradas.</td></tr>'}
      </table>
      <table>
        <tr><th colspan="4">ATESTADOS E DISPENSAS MÉDICAS (${atests.length})</th></tr>
        <tr><th>Período</th><th>Origem</th><th>Tipo</th><th>Status CD</th></tr>
        ${atests.length ? atests.map(a => `<tr><td>${fmtDateBr(a.startDate)} a ${fmtDateBr(a.endDate)} (${a.days}d)</td><td>${esc(a.origem)}</td><td>${esc(a.tipo)}</td><td>${esc(a.status.toUpperCase())}</td></tr>`).join('') : '<tr><td colspan="4">Sem atestados registrados.</td></tr>'}
      </table>
      <table>
        <tr><th colspan="4">SOLICITAÇÕES E REQUERIMENTOS (${reqs.length})</th></tr>
        <tr><th>Data Ref.</th><th>Tipo</th><th>Assunto</th><th>Desfecho</th></tr>
        ${reqs.length ? reqs.map(r => `<tr><td>${fmtDateBr(r.dataRef)}</td><td>${esc(r.tipo)}</td><td>${esc(r.assunto)}</td><td>${esc(r.status.toUpperCase())}</td></tr>`).join('') : '<tr><td colspan="4">Sem solicitações registradas.</td></tr>'}
      </table>
      <script>window.onload=function(){window.print();};</script></body></html>`;
    win.document.write(htmlDoc);
    win.document.close();
  }

  // =========================================================================
  // MAIN RENDER
  // =========================================================================
  function render() {
    populateSelects();
    const isCD = canManageCD();
    const canFalta = canRegisterFalta();
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : '';
    const nk = norm(curUser);

    // 1. Render Solicitações
    const reqListEl = document.getElementById('gcdReqListContainer');
    if (reqListEl) {
      const allReqs = loadList(KEY_REQS);
      const visReqs = isCD ? allReqs : allReqs.filter(r => norm(r.cadet) === nk || norm(r.substituto) === nk);
      if (visReqs.length === 0) {
        reqListEl.innerHTML = `<div class="p-6 text-center text-slate-500 font-semibold">Nenhuma solicitação registrada.</div>`;
      } else {
        const stCls = {
          pendente: 'bg-amber-100 text-amber-950 border-amber-300',
          deferido: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          indeferido: 'bg-red-100 text-[#DA291C] border-red-300'
        };
        reqListEl.innerHTML = visReqs.map(r => {
          const isSub = norm(r.substituto) === nk && !r.substitutoAceite;
          return `
            <div class="p-3 rounded-xl bg-white border border-slate-300 space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded border text-[10px] font-extrabold uppercase ${stCls[r.status] || stCls.pendente}">${esc(r.status)}</span>
                  <strong class="text-slate-950">CAD BM ${esc(r.cadet)}</strong>
                  <span class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold">${esc(r.tipo)}</span>
                  ${r.warn48h ? `<span class="px-1.5 py-0.5 rounded bg-red-50 border border-red-300 text-[#DA291C] text-[10px] font-bold">Prazo &lt; 48h</span>` : ''}
                </div>
                <span class="text-[10.5px] font-bold text-slate-500 mono-num">${fmtDateBr(r.dataRef)}</span>
              </div>
              <div class="font-bold text-slate-900 text-xs">${esc(r.assunto)}</div>
              <p class="text-xs text-slate-700 whitespace-pre-wrap">${esc(r.detalhes)}</p>
              ${r.substituto ? `<div class="text-[11px] font-bold text-slate-800">Substituto: CAD BM ${esc(r.substituto)} (${r.substitutoAceite ? 'Aceite confirmado' : 'Aguardando aceite'})</div>` : ''}
              ${r.despachoCD ? `<div class="text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"><strong>Despacho CD (${esc(r.despachoAuthor)}):</strong> ${esc(r.despachoCD)}</div>` : ''}
              <div class="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                ${isSub ? `<button type="button" onclick="window.SIGABM_GestaoCD.acceptPermuta('${r.id}')" class="px-3 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[10.5px] uppercase cursor-pointer">Aceitar Permuta</button>` : ''}
                ${isCD && r.status === 'pendente' ? `
                  <button type="button" onclick="window.SIGABM_GestaoCD.dispatchRequest('${r.id}','deferido')" class="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10.5px] uppercase cursor-pointer">Deferir</button>
                  <button type="button" onclick="window.SIGABM_GestaoCD.dispatchRequest('${r.id}','indeferido')" class="px-3 py-1 rounded-lg bg-[#DA291C] hover:bg-[#B01E14] text-white font-bold text-[10.5px] uppercase cursor-pointer">Indeferir</button>
                ` : ''}
                <button type="button" onclick="window.SIGABM_GestaoCD.exportRequestPdf('${r.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-bold text-[10.5px] uppercase cursor-pointer">PDF A4</button>
                ${isCD ? `<button type="button" onclick="window.SIGABM_GestaoCD.deleteRequest('${r.id}')" class="px-2 py-1 rounded-lg bg-white hover:bg-red-50 border border-slate-300 text-[#DA291C] font-bold text-[10.5px] cursor-pointer">Excluir</button>` : ''}
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // 2. Render Atestados & Dispensas Ativas
    const allAtests = loadList(KEY_ATEST);
    const activeToday = allAtests.filter(a => a.startDate <= todayIso() && a.endDate >= todayIso());
    const activeBar = document.getElementById('gcdActiveDispensasBar');
    if (activeBar) {
      if (isCD && activeToday.length > 0) {
        activeBar.classList.remove('hidden');
        activeBar.innerHTML = `<strong class="uppercase text-[10.5px] text-[#DA291C] block mb-1">Dispensados Hoje (${activeToday.length}):</strong>` +
          `<div class="flex flex-wrap gap-1.5">` +
          activeToday.map(a => `<span class="px-2 py-0.5 rounded bg-white border border-red-300 font-bold text-slate-900 text-[11px]">CAD BM ${esc(a.cadet)} — ${esc(a.tipo)} (até ${fmtDateBr(a.endDate)})</span>`).join('') +
          `</div>`;
      } else {
        activeBar.classList.add('hidden');
      }
    }

    const atestEl = document.getElementById('gcdAtestListContainer');
    if (atestEl) {
      const visAtests = isCD ? allAtests : allAtests.filter(a => norm(a.cadet) === nk);
      if (visAtests.length === 0) {
        atestEl.innerHTML = `<div class="p-4 text-center text-slate-500 font-semibold">Nenhum atestado protocolado.</div>`;
      } else {
        atestEl.innerHTML = visAtests.map(a => `
          <div class="p-3 rounded-xl bg-white border border-slate-300 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-extrabold uppercase">${esc(a.status)}</span>
                <strong class="text-slate-950">CAD BM ${esc(a.cadet)}</strong>
                <span class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold">${esc(a.tipo)} (${a.days}d)</span>
              </div>
              <span class="text-[10.5px] font-bold text-slate-600 mono-num">${fmtDateBr(a.startDate)} a ${fmtDateBr(a.endDate)}</span>
            </div>
            <div class="text-[11px] font-bold text-[#DA291C]">${esc(a.tramite)}</div>
            ${a.obs ? `<p class="text-xs text-slate-700">${esc(a.obs)}</p>` : ''}
            <div class="flex flex-wrap items-center justify-end gap-1.5 pt-1">
              ${(a.fileData || a.linkSei) ? `<button type="button" onclick="window.SIGABM_GestaoCD.viewAtestFile('${a.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-[10.5px] uppercase cursor-pointer">Ver Anexo</button>` : ''}
              <button type="button" onclick="window.SIGABM_GestaoCD.exportAtestProtocolPdf('${a.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-900 font-bold text-[10.5px] uppercase cursor-pointer">Protocolo PDF</button>
              ${isCD && a.status === 'enviado' ? `
                <button type="button" onclick="window.SIGABM_GestaoCD.updateAtestStatus('${a.id}','homologado')" class="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[10.5px] uppercase cursor-pointer">Homologar / Ciência</button>
                <button type="button" onclick="window.SIGABM_GestaoCD.updateAtestStatus('${a.id}','encaminhado_direcao')" class="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[10.5px] uppercase cursor-pointer">Enc. Direção</button>
              ` : ''}
              ${isCD ? `<button type="button" onclick="window.SIGABM_GestaoCD.deleteAtest('${a.id}')" class="px-2 py-1 rounded-lg bg-white border border-slate-300 text-[#DA291C] font-bold text-[10.5px] cursor-pointer">Excluir</button>` : ''}
            </div>
          </div>
        `).join('');
      }
    }

    // 3. Render Faltas por Disciplina
    document.getElementById('btnOpenNewFaltaForm')?.classList.toggle('hidden', !canFalta);
    const faltaEl = document.getElementById('gcdFaltasListContainer');
    if (faltaEl) {
      const allFaltas = loadList(KEY_FALTAS);
      const visFaltas = isCD ? allFaltas : allFaltas.filter(f => norm(f.cadet) === nk);
      if (visFaltas.length === 0) {
        faltaEl.innerHTML = `<div class="p-4 text-center text-slate-500 font-semibold">Nenhuma falta registrada.</div>`;
      } else {
        // Group summary by discipline for cadet view
        const byDisc = {};
        visFaltas.forEach(f => {
          const k = `${f.cadet}__${f.disciplina}`;
          if (!byDisc[k]) byDisc[k] = { horas: 0, total: f.discTotalHours || 30 };
          byDisc[k].horas += Number(f.horas) || 0;
        });
        faltaEl.innerHTML = visFaltas.map(f => {
          const g = byDisc[`${f.cadet}__${f.disciplina}`];
          const pct = g ? Math.round((g.horas / g.total) * 100) : 0;
          return `
            <div class="p-2.5 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="min-w-0 space-y-0.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <strong class="text-slate-950">CAD BM ${esc(f.cadet)}</strong>
                  <span class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold">${esc(f.disciplina)}</span>
                  <span class="px-1.5 py-0.5 rounded ${pct >= 20 ? 'bg-red-100 text-[#DA291C] border-red-300' : 'bg-slate-100 text-slate-800 border-slate-300'} border text-[10px] font-bold mono-num">${f.horas}h (${pct}% carga)</span>
                </div>
                <div class="text-[10.5px] text-slate-600 mono-num">${fmtDateBr(f.data)} • ${esc(f.tipo)} • Reposição: <strong class="${f.reposicao === 'concluida' ? 'text-emerald-700' : 'text-amber-800'}">${esc(f.reposicao.toUpperCase())}</strong></div>
              </div>
              ${isCD ? `
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" onclick="window.SIGABM_GestaoCD.toggleFaltaReposicao('${f.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-[10px] uppercase cursor-pointer">${f.reposicao === 'concluida' ? 'Reabrir' : 'Marcar Reposta'}</button>
                  <button type="button" onclick="window.SIGABM_GestaoCD.deleteFalta('${f.id}')" class="px-2 py-1 rounded-lg bg-white border border-slate-300 text-[#DA291C] font-bold text-[10px] cursor-pointer">Excluir</button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('');
      }
    }

    // 4. Render Prontuário
    if (activeSubTab === 'prontuario') renderProntuario();
  }

  function getNotifications() {
    const out = [];
    if (typeof state === 'undefined' || !state.currentUser) return out;
    const isCD = canManageCD();
    const nk = norm(state.currentUser);

    loadList(KEY_REQS).forEach(r => {
      if (isCD && r.status === 'pendente') {
        out.push({
          id: 'notif_req_cd_' + r.id,
          category: 'SECRETARIA CD',
          createdAt: r.createdAt || Date.now(),
          targetSub: '',
          title: `Nova solicitação: CAD BM ${r.cadet} (${r.tipo})`,
          subtitle: r.assunto,
          date: fmtDateBr(r.dataRef),
          targetTab: 'gestaocd'
        });
      }
      if (norm(r.substituto) === nk && !r.substitutoAceite && r.status === 'pendente') {
        out.push({
          id: 'notif_req_sub_' + r.id,
          category: 'SECRETARIA CD',
          createdAt: r.createdAt || Date.now(),
          targetSub: '',
          title: `Pedido de permuta de CAD BM ${r.cadet}`,
          subtitle: 'Acesse Secretaria CD para confirmar aceite.',
          date: fmtDateBr(r.dataRef),
          targetTab: 'gestaocd'
        });
      }
      if (norm(r.cadet) === nk && (r.status === 'deferido' || r.status === 'indeferido')) {
        out.push({
          id: 'notif_req_res_' + r.id + '_' + r.status,
          category: 'SECRETARIA CD',
          createdAt: r.despachoAt || r.updatedAt || Date.now(),
          targetSub: '',
          title: `Solicitação ${r.status.toUpperCase()}: ${r.assunto}`,
          subtitle: r.despachoCD || 'Verifique o despacho da Coordenação Discente.',
          date: fmtDateBr(r.dataRef),
          targetTab: 'gestaocd'
        });
      }
    });

    loadList(KEY_ATEST).forEach(a => {
      if (isCD && a.status === 'enviado') {
        out.push({
          id: 'notif_at_cd_' + a.id,
          category: 'SECRETARIA CD',
          createdAt: a.createdAt || Date.now(),
          targetSub: '',
          title: `Atestado protocolado: CAD BM ${a.cadet} (${a.days}d)`,
          subtitle: a.tramite,
          date: fmtDateBr(a.startDate),
          targetTab: 'gestaocd'
        });
      }
    });

    return out;
  }

  function getCloudPayloadData() {
    return {
      cdSolicitacoes: loadList(KEY_REQS),
      cdAtestados: loadList(KEY_ATEST),
      cdFaltas: loadList(KEY_FALTAS),
      cdDeletedIds: Array.from(getDeletedSet())
    };
  }

  function mergeById(localArr, remoteArr, delSet) {
    const map = {};
    (localArr || []).forEach(x => { if (x && x.id && !delSet.has(x.id)) map[x.id] = x; });
    (remoteArr || []).forEach(x => {
      if (!x || !x.id || delSet.has(x.id)) return;
      const cur = map[x.id];
      if (!cur || Number(x.updatedAt || 0) >= Number(cur.updatedAt || 0)) map[x.id] = x;
    });
    return Object.values(map).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }

  function mergeFromCloud(payload) {
    if (!payload || typeof payload !== 'object') return;
    if (Array.isArray(payload.cdDeletedIds)) {
      const s = getDeletedSet();
      payload.cdDeletedIds.forEach(id => s.add(id));
      try { localStorage.setItem(KEY_DEL, JSON.stringify(Array.from(s))); } catch (e) {}
    }
    const del = getDeletedSet();
    if (Array.isArray(payload.cdSolicitacoes)) saveList(KEY_REQS, mergeById(loadList(KEY_REQS), payload.cdSolicitacoes, del));
    if (Array.isArray(payload.cdAtestados)) saveList(KEY_ATEST, mergeById(loadList(KEY_ATEST), payload.cdAtestados, del));
    if (Array.isArray(payload.cdFaltas)) saveList(KEY_FALTAS, mergeById(loadList(KEY_FALTAS), payload.cdFaltas, del));
    render();
  }

  return {
    render, setSubTab, toggleReqForm, onReqTypeChange, submitRequest, acceptPermuta,
    dispatchRequest, deleteRequest, exportRequestPdf,
    toggleAtestForm, handleAtestFile, submitAtestado, updateAtestStatus, viewAtestFile, deleteAtest, exportAtestProtocolPdf,
    toggleFaltaForm, submitFalta, toggleFaltaReposicao, deleteFalta,
    selectProntuarioCadet, exportProntuarioPdf,
    getNotifications, getCloudPayloadData, mergeFromCloud
  };
})();
