// =========================================================================
// MÓDULO: COMUNICAÇÕES DISCIPLINARES & BANCO DE FO+ (NGA 2025 / MIVIC)
// =========================================================================
window.SIGABM_Comunicacoes = (() => {
  const STORAGE_COMS = 'sigabm_comunicacoes_v1';
  const STORAGE_FOPLUS = 'sigabm_fo_positivo_v1';
  const STORAGE_DEL_COMS = 'sigabm_deleted_coms_v1';
  const STORAGE_DEL_FO = 'sigabm_deleted_fo_v1';

  const NGA_FALTAS = [
    { code: 'AL1', grp: 'A - Comportamento Social', nat: 'Leve', desc: 'Desrespeitar normas de boas maneiras e etiqueta social' },
    { code: 'AL2', grp: 'A - Comportamento Social', nat: 'Leve', desc: 'Falta de camaradagem e cortesia' },
    { code: 'AM1', grp: 'A - Comportamento Social', nat: 'Média', desc: 'Uso de palavras de baixo calão' },
    { code: 'AM2', grp: 'A - Comportamento Social', nat: 'Média', desc: 'Perturbar o silêncio em ambiente que assim o exigir' },
    { code: 'AG1', grp: 'A - Comportamento Social', nat: 'Grave', desc: 'Desrespeitar ou desconsiderar companheiros de curso' },
    { code: 'AG2', grp: 'A - Comportamento Social', nat: 'Grave', desc: 'Portar-se de maneira inconveniente' },
    { code: 'BM1', grp: 'B - Pontualidade', nat: 'Média', desc: 'Chegar atrasado para qualquer ato da rotina escolar sem justificativa' },
    { code: 'BG1', grp: 'B - Pontualidade', nat: 'Grave', desc: 'Deixar de se apresentar para ato da rotina militar sem justificativa' },
    { code: 'BG2', grp: 'B - Pontualidade', nat: 'Grave', desc: 'Deixar de entregar trabalho escolar no prazo marcado sem justificativa' },
    { code: 'CL1', grp: 'C - Interesse pelo Ensino', nat: 'Leve', desc: 'Deixar de apresentar material escolar exigido sem justificativa' },
    { code: 'CL2', grp: 'C - Interesse pelo Ensino', nat: 'Leve', desc: 'Desconhecer instruções e/ou atividades previstas para o dia' },
    { code: 'CM1', grp: 'C - Interesse pelo Ensino', nat: 'Média', desc: 'Fazer qualquer tipo de alimentação durante a aula' },
    { code: 'CM2', grp: 'C - Interesse pelo Ensino', nat: 'Média', desc: 'Apresentar trabalho alternativo fora dos padrões da CD' },
    { code: 'CG1', grp: 'C - Interesse pelo Ensino', nat: 'Grave', desc: 'Executar atividade fora do contexto da instrução ministrada' },
    { code: 'DM1', grp: 'D - Correção no Uniforme', nat: 'Média', desc: 'Uniforme em desalinho, incompleto ou calçado sem lustro' },
    { code: 'DM2', grp: 'D - Correção no Uniforme', nat: 'Média', desc: 'Adereços ou objetos não regulamentares apensos ao uniforme' },
    { code: 'DG1', grp: 'D - Correção no Uniforme', nat: 'Grave', desc: 'Utilizar fardamento fora da ABM sem autorização' },
    { code: 'DG2', grp: 'D - Correção no Uniforme', nat: 'Grave', desc: 'Apresentar-se com uniforme diferente do previsto' },
    { code: 'DG3', grp: 'D - Correção no Uniforme', nat: 'Grave', desc: 'Utilizar fardamento para pegar carona ou vantagem pessoal' },
    { code: 'EM1', grp: 'E - Apresentação e Postura', nat: 'Média', desc: 'Armário desarrumado ou destrancado' },
    { code: 'EM2', grp: 'E - Apresentação e Postura', nat: 'Média', desc: 'Cama e padrão de cama desarrumado, sujo ou amassado' },
    { code: 'EM3', grp: 'E - Apresentação e Postura', nat: 'Média', desc: 'Incorreções na posição corporal em forma' },
    { code: 'EM4', grp: 'E - Apresentação e Postura', nat: 'Média', desc: 'Objetos, materiais ou peças de uso diário abandonados' },
    { code: 'EM5', grp: 'E - Apresentação e Postura', nat: 'Média', desc: 'Deixar de realizar a faxina a contento quando designado' },
    { code: 'FL1', grp: 'F - Disciplina', nat: 'Leve', desc: 'Não se atentar quanto à execução de canções e hinos' },
    { code: 'FL2', grp: 'F - Disciplina', nat: 'Leve', desc: 'Desconhecer informações obrigatórias da cadeia de comando' },
    { code: 'FL3', grp: 'F - Disciplina', nat: 'Leve', desc: 'Apresentar-se de forma incorreta' },
    { code: 'FL4', grp: 'F - Disciplina', nat: 'Leve', desc: 'Deixar de prestar continência regulamentar' },
    { code: 'FL5', grp: 'F - Disciplina', nat: 'Leve', desc: 'Rasurar ou preencher erroneamente fichas, formulários ou livros' },
    { code: 'FL6', grp: 'F - Disciplina', nat: 'Leve', desc: 'Adentrar na ABM fora do expediente sem se apresentar ao Al de Dia' },
    { code: 'FM1', grp: 'F - Disciplina', nat: 'Média', desc: 'Deixar de informar ao Xerife/Aluno de Dia o seu destino' },
    { code: 'FM2', grp: 'F - Disciplina', nat: 'Média', desc: 'Falta de presteza no cumprimento de ordem legal de superior' },
    { code: 'FM3', grp: 'F - Disciplina', nat: 'Média', desc: 'Não dar retorno das missões emanadas pelos superiores' },
    { code: 'FM4', grp: 'F - Disciplina', nat: 'Média', desc: 'Permanecer em trajes indevidos no quartel' },
    { code: 'FM5', grp: 'F - Disciplina', nat: 'Média', desc: 'Trocar o serviço sem permissão de quem de direito' },
    { code: 'FG1', grp: 'F - Disciplina', nat: 'Grave', desc: 'Não obedecer às ordens ou dificultar o comando' },
    { code: 'FG2', grp: 'F - Disciplina', nat: 'Grave', desc: 'Deixar de prestar manifestações de respeito ao superior' },
    { code: 'FG3', grp: 'F - Disciplina', nat: 'Grave', desc: 'Frequentar locais incompatíveis com a postura BM' },
    { code: 'FG4', grp: 'F - Disciplina', nat: 'Grave', desc: 'Fumar em situações ou locais proibidos' },
    { code: 'FG5', grp: 'F - Disciplina', nat: 'Grave', desc: 'Trabalhar mal em serviço ou instrução por desídia ou desleixo' },
    { code: 'FG6', grp: 'F - Disciplina', nat: 'Grave', desc: 'Desrespeitar superiores hierárquicos' },
    { code: 'FG7', grp: 'F - Disciplina', nat: 'Grave', desc: 'Induzir Oficial ou Cmt de Pelotão ao erro' },
    { code: 'FG8', grp: 'F - Disciplina', nat: 'Grave', desc: 'Não cumprir deveres inerentes ao serviço interno' },
    { code: 'FG9', grp: 'F - Disciplina', nat: 'Grave', desc: 'Manter contato com oficial fora do rol da ABM sem permissão' },
    { code: 'FG10', grp: 'F - Disciplina', nat: 'Grave', desc: 'Dirigir-se a oficial da ABM sem permissão do Al de Dia e Cmt Pel' },
    { code: 'FG11', grp: 'F - Disciplina', nat: 'Grave', desc: 'Descumprir ordem direta de qualquer oficial da ABM' },
    { code: 'FG12', grp: 'F - Disciplina', nat: 'Grave', desc: 'Cometer ato que desabone os valores da ABM e do estatuto' },
    { code: 'GM1', grp: 'G - Material/Instalações', nat: 'Média', desc: 'Não preservar a limpeza das instalações' },
    { code: 'GM2', grp: 'G - Material/Instalações', nat: 'Média', desc: 'Abandono de equipamento ou material' },
    { code: 'GM3', grp: 'G - Material/Instalações', nat: 'Média', desc: 'Desleixo e não conservação de material sob cautela' },
    { code: 'HM1', grp: 'H - Higiene e Asseio', nat: 'Média', desc: 'Barba mal feita ou por fazer' },
    { code: 'HM2', grp: 'H - Higiene e Asseio', nat: 'Média', desc: 'Cabelos fora dos padrões regulamentares' },
    { code: 'HM3', grp: 'H - Higiene e Asseio', nat: 'Média', desc: 'Unhas sujas, grandes ou pintadas de cores chamativas' },
    { code: 'HG1', grp: 'H - Higiene e Asseio', nat: 'Grave', desc: 'Deixar de manter asseio pessoal de forma aceitável' },
    { code: 'IM1', grp: 'I - Documentação', nat: 'Média', desc: 'Entregar com atraso documentação exigida' },
    { code: 'IG1', grp: 'I - Documentação', nat: 'Grave', desc: 'Deixar de entregar documentação determinada' },
    { code: 'IG2', grp: 'I - Documentação', nat: 'Grave', desc: 'Alterar dados e informações de documentações sem autorização' },
    { code: 'IG3', grp: 'I - Documentação', nat: 'Grave', desc: 'Falsificar dados ou assinaturas em documentos' }
  ];

  const FO_PLUS_NIVEIS = {
    'BOM': 12,
    'ÓTIMO': 24,
    'EXCEPCIONAL': 48
  };

  let activeSubTab = 'comunicacoes';
  let activeModalComId = null;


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

  function canManageCD() {
    if (typeof state === 'undefined' || !state.currentUser) return false;
    if (typeof isCurrentUserModerator === 'function' && isCurrentUserModerator()) return true;
    if (typeof isStaffAccount === 'function' && isStaffAccount(state.currentUser)) return true;
    return false;
  }

  function getCurrentUserDutyAuthority() {
    const u = (typeof state !== 'undefined' && state.currentUser) ? norm(state.currentUser) : '';
    if (!u) return { canAll: false, isEspadartes: false, isGuardiao: false, roleLabel: '' };
    if (canManageCD()) return { canAll: true, isEspadartes: false, isGuardiao: false, roleLabel: 'Coordenação / Staff' };

    const base = (window.SIGABM_AlunoDia && typeof window.SIGABM_AlunoDia.getBaseAlunos === 'function')
      ? window.SIGABM_AlunoDia.getBaseAlunos()
      : [];
    const meObj = base.find(a => norm(a.guerra) === u);
    const isEsp = !meObj || meObj.pel === 'ESPADARTES';
    const isGua = !!(meObj && meObj.pel !== 'ESPADARTES');

    // Check Escala de Serviço oficial do dia primeiro
    let dutyRole = '';
    if (window.SIGABM_EscalaServico && typeof window.SIGABM_EscalaServico.getTodayDutyRole === 'function') {
      const r = window.SIGABM_EscalaServico.getTodayDutyRole(state.currentUser);
      if (r === 'Aluno de Dia' || r === 'Adjunto ao Aluno de Dia' || r === 'Comandante da Guarda') dutyRole = r;
    }
    // Fallback: Check Aluno de Dia, Adjunto, Cmt da Guarda from Mapa de Força
    if (window.SIGABM_AlunoDia && typeof window.SIGABM_AlunoDia.getCloudSnapshot === 'function' && meObj) {
      const snap = window.SIGABM_AlunoDia.getCloudSnapshot() || {};
      if (!dutyRole && snap.alDia && snap.alDia === meObj.num) dutyRole = 'Aluno de Dia';
      else if (!dutyRole && snap.adj && snap.adj === meObj.num) dutyRole = 'Adjunto ao Aluno de Dia';
      else if (!dutyRole && snap.cmt && snap.cmt === meObj.num) dutyRole = 'Comandante da Guarda';
    }
    // Check Funções de Comando: Xerife, Gerente de Rancho, Gerente de Deslocamento
    if (!dutyRole && typeof getXerifeSemana === 'function' && norm(getXerifeSemana()) === u) {
      dutyRole = 'Xerife de Turma';
    }
    if (!dutyRole && window.SIGABM_GerenteRancho && typeof window.SIGABM_GerenteRancho.getActiveManager === 'function') {
      try { if (norm(window.SIGABM_GerenteRancho.getActiveManager()) === u) dutyRole = 'Gerente de Rancho'; } catch (e) {}
    }
    if (!dutyRole && window.SIGABM_GerenteDeslocamento && typeof window.SIGABM_GerenteDeslocamento.getActiveManager === 'function') {
      try { if (norm(window.SIGABM_GerenteDeslocamento.getActiveManager()) === u) dutyRole = 'Gerente de Deslocamento'; } catch (e) {}
    }

    return {
      canAll: !!dutyRole && !isGua,
      canGuardioesOnly: !dutyRole && isEsp,
      isEspadartes: isEsp,
      isGuardiao: isGua,
      roleLabel: dutyRole || (isEsp ? '2º CFO Espadartes' : '1º CFO Guardiões')
    };
  }

  function canEmitCom() {
    const auth = getCurrentUserDutyAuthority();
    return auth.canAll || auth.canGuardioesOnly;
  }

  function getCommunicableCadets() {
    const auth = getCurrentUserDutyAuthority();
    const espList = getOrderedCadets().map(c => ({ ...c, turma: '2º CFO 2025 - ESPADARTES', isEsp: true }));
    const base = (window.SIGABM_AlunoDia && typeof window.SIGABM_AlunoDia.getBaseAlunos === 'function')
      ? window.SIGABM_AlunoDia.getBaseAlunos()
      : [];
    const guaList = base
      .filter(a => a.pel !== 'ESPADARTES')
      .map(a => ({ war: a.guerra, num: a.num, numInt: parseInt(a.num, 10) || 99, turma: '1º CFO 2026 - GUARDIÕES', isEsp: false }))
      .sort((a, b) => a.numInt - b.numInt);

    // Guardião NUNCA pode comunicar Espadartes
    if (auth.isGuardiao) return [];
    if (auth.canAll) return [...espList, ...guaList];
    if (auth.canGuardioesOnly) return guaList;
    return [];
  }

  function getDeletedSet(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { return new Set(); }
  }

  function saveDeletedSet(key, setObj) {
    try { localStorage.setItem(key, JSON.stringify(Array.from(setObj))); } catch (e) {}
  }

  function loadComs() {
    const del = getDeletedSet(STORAGE_DEL_COMS);
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_COMS) || '[]');
      return (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    } catch (e) { return []; }
  }

  function saveComs(arr) {
    const del = getDeletedSet(STORAGE_DEL_COMS);
    const clean = (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    try { localStorage.setItem(STORAGE_COMS, JSON.stringify(clean)); } catch (e) {}
  }

  function loadFoPlus() {
    const del = getDeletedSet(STORAGE_DEL_FO);
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_FOPLUS) || '[]');
      return (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    } catch (e) { return []; }
  }

  function saveFoPlus(arr) {
    const del = getDeletedSet(STORAGE_DEL_FO);
    const clean = (Array.isArray(arr) ? arr : []).filter(x => x && x.id && !del.has(x.id));
    try { localStorage.setItem(STORAGE_FOPLUS, JSON.stringify(clean)); } catch (e) {}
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

  function fmtDateBr(iso) {
    if (!iso) return '___/___/_____';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function addDaysIso(iso, days) {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function daysUntil(iso) {
    if (!iso) return -999;
    const target = new Date(iso + 'T23:59:59').getTime();
    return Math.ceil((target - Date.now()) / 86400000);
  }

  function getFoStatus(fo) {
    const rem = Math.max(0, (Number(fo.hoursTotal) || 0) - (Number(fo.hoursUsed) || 0));
    if (rem <= 0) return { label: 'Compensado', code: 'used', rem: 0, daysLeft: 0 };
    const expIso = fo.expiresDate || addDaysIso(fo.bioDate, 30);
    const dl = daysUntil(expIso);
    if (dl < 0) return { label: 'Expirado', code: 'expired', rem: 0, daysLeft: dl };
    return { label: `Disponível (${dl}d)`, code: 'active', rem, daysLeft: dl };
  }

  function getActiveFoBalance(cadetWar) {
    const nk = norm(cadetWar);
    return loadFoPlus()
      .filter(f => norm(f.cadet) === nk)
      .reduce((acc, f) => {
        const st = getFoStatus(f);
        return acc + (st.code === 'active' ? st.rem : 0);
      }, 0);
  }

  function triggerCloudSync() {
    if (typeof syncPushToCloud === 'function') syncPushToCloud(true);
    if (typeof updateGazetaNotificationsUI === 'function') updateGazetaNotificationsUI();
  }

  function setSubTab(tab) {
    activeSubTab = ['comunicacoes', 'foplus', 'apec'].includes(tab) ? tab : 'comunicacoes';
    const pCom = document.getElementById('comSubPanelComs');
    const pFo = document.getElementById('comSubPanelFo');
    const pAp = document.getElementById('comSubPanelApec');
    const bCom = document.getElementById('btnComSubComs');
    const bFo = document.getElementById('btnComSubFo');
    const bAp = document.getElementById('btnComSubApec');
    if (pCom) pCom.classList.toggle('hidden', activeSubTab !== 'comunicacoes');
    if (pFo) pFo.classList.toggle('hidden', activeSubTab !== 'foplus');
    if (pAp) pAp.classList.toggle('hidden', activeSubTab !== 'apec');
    const on = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-slate-900 text-white border-2 border-slate-900 border-b-4 border-b-[#DA291C] cursor-pointer transition text-center';
    const off = 'py-2 px-3 rounded-lg font-bold uppercase tracking-wide text-[11px] bg-white hover:bg-slate-100 text-slate-900 border-2 border-slate-300 border-b-4 border-b-slate-400 cursor-pointer transition text-center';
    if (bCom) bCom.className = activeSubTab === 'comunicacoes' ? on : off;
    if (bFo) bFo.className = activeSubTab === 'foplus' ? on : off;
    if (bAp) bAp.className = activeSubTab === 'apec' ? on : off;
    render();
  }

  function populateFormSelects() {
    const foCadets = getOrderedCadets();
    const foEl = document.getElementById('foNewCadetSelect');
    if (foEl) {
      foEl.innerHTML = foCadets.map(c => `<option value="${esc(c.war)}">Nº ${c.num} — CAD BM ${esc(c.war)}</option>`).join('');
    }
    const comCadets = getCommunicableCadets();
    const comEl = document.getElementById('comNewCadetSelect');
    if (comEl) {
      comEl.innerHTML = comCadets.map(c => `<option value="${esc(c.war)}" data-num="${esc(c.num)}" data-turma="${esc(c.turma)}">Nº ${c.num} — CAD BM ${esc(c.war)} (${c.isEsp ? 'Espadartes' : 'Guardiões'})</option>`).join('');
    }

    const fSel = document.getElementById('comNewFaltaSelect');
    if (fSel && fSel.options.length === 0) {
      fSel.innerHTML = '<option value="">Selecionar enquadramento (Anexo XI — NGA)...</option>' +
        NGA_FALTAS.map(f => `<option value="${f.code}">[${f.code} • ${f.nat}] ${esc(f.desc)}</option>`).join('');
    }
  }

  function toggleNewComForm(force) {
    const box = document.getElementById('comNewFormBox');
    if (!box) return;
    populateFormSelects();
    const open = typeof force === 'boolean' ? force : box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    const dt = document.getElementById('comNewDateInput');
    if (dt && !dt.value) dt.value = new Date().toISOString().slice(0, 10);
  }

  function toggleNewFoForm(force) {
    const box = document.getElementById('foNewFormBox');
    if (!box) return;
    populateFormSelects();
    const open = typeof force === 'boolean' ? force : box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    const dt = document.getElementById('foNewBioDateInput');
    if (dt && !dt.value) dt.value = new Date().toISOString().slice(0, 10);
  }

  function createCom() {
    if (!canEmitCom()) return;
    const cadet = document.getElementById('comNewCadetSelect')?.value || '';
    const faltaCode = document.getElementById('comNewFaltaSelect')?.value || '';
    const dateIso = document.getElementById('comNewDateInput')?.value || new Date().toISOString().slice(0, 10);
    const porDet = (document.getElementById('comNewPorDetInput')?.value || '').trim();
    const desc = (document.getElementById('comNewDescInput')?.value || '').trim();
    if (!cadet || !desc) {
      if (typeof showToast === 'function') showToast('Informe o militar e a descrição do fato.');
      return;
    }
    const faltaObj = NGA_FALTAS.find(f => f.code === faltaCode);
    const selOpt = document.getElementById('comNewCadetSelect')?.selectedOptions?.[0];
    const cadObj = getCommunicableCadets().find(c => c.war === cadet);
    if (!cadObj) { if (typeof showToast === 'function') showToast('Sem precedência para comunicar este militar.'); return; }
    const now = Date.now();
    const item = {
      id: 'com_' + now,
      cadet,
      cadetNum: cadObj ? cadObj.num : '00',
      turma: (selOpt && selOpt.getAttribute('data-turma')) || cadObj.turma || '2º CFO 2025 - ESPADARTES',
      comunicante: (state.currentUser || 'CD') + (getCurrentUserDutyAuthority().roleLabel ? ' (' + getCurrentUserDutyAuthority().roleLabel + ')' : ''),
      porDeterminacao: porDet,
      dateIso,
      faltaCode: faltaCode || 'NGA',
      natureza: faltaObj ? faltaObj.nat : 'Média',
      descricao: desc,
      status: 'aguardando_defesa',
      deadlineTs: now + (24 * 3600 * 1000),
      defesa: '',
      defesaDateIso: '',
      opinativoOficial: '',
      parecerChefe: '',
      desfecho: '',
      sancaoTipo: '',
      sancaoHoras: 0,
      horasAbatidasFo: 0,
      bioNum: '',
      bioDate: '',
      createdAt: now,
      updatedAt: now
    };
    const list = loadComs();
    list.unshift(item);
    saveComs(list);
    document.getElementById('comNewDescInput').value = '';
    document.getElementById('comNewPorDetInput').value = '';
    toggleNewComForm(false);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Comunicação emitida para CAD BM ${cadet}.`);
  }

  function createFoPlus() {
    if (!canManageCD()) return;
    const cadet = document.getElementById('foNewCadetSelect')?.value || '';
    const nivel = document.getElementById('foNewNivelSelect')?.value || 'BOM';
    const bioNum = (document.getElementById('foNewBioNumInput')?.value || '').trim();
    const bioDate = document.getElementById('foNewBioDateInput')?.value || new Date().toISOString().slice(0, 10);
    const motivo = (document.getElementById('foNewMotivoInput')?.value || '').trim();
    if (!cadet || !motivo) {
      if (typeof showToast === 'function') showToast('Informe o militar e o motivo do FO+.');
      return;
    }
    const hoursTotal = FO_PLUS_NIVEIS[nivel] || 12;
    const now = Date.now();
    const item = {
      id: 'fo_' + now,
      cadet,
      nivel,
      hoursTotal,
      hoursUsed: 0,
      bioNum: bioNum || 'A publicar',
      bioDate,
      expiresDate: addDaysIso(bioDate, 30),
      motivo,
      author: state.currentUser || 'CD',
      createdAt: now,
      updatedAt: now
    };
    const list = loadFoPlus();
    list.unshift(item);
    saveFoPlus(list);
    document.getElementById('foNewMotivoInput').value = '';
    document.getElementById('foNewBioNumInput').value = '';
    toggleNewFoForm(false);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`FO+ (${nivel} • ${hoursTotal}h) creditado para CAD BM ${cadet}.`);
  }

  function openDetailModal(comId) {
    const com = loadComs().find(x => x.id === comId);
    if (!com) return;
    const isCD = canManageCD();
    const isOwner = norm(state.currentUser) === norm(com.cadet);
    const isAuthor = norm(com.comunicante).startsWith(norm(state.currentUser));
    if (!isCD && !isOwner && !isAuthor) return;

    activeModalComId = comId;
    const modal = document.getElementById('comDetailModal');
    const body = document.getElementById('comDetailModalBody');
    const title = document.getElementById('comDetailModalTitle');
    if (!modal || !body) return;

    if (title) title.textContent = `Comunicação — Nº ${com.cadetNum} CAD BM ${com.cadet} (${com.faltaCode})`;
    const foSaldo = getActiveFoBalance(com.cadet);

    let defenseSection = '';
    if (com.status === 'aguardando_defesa' && (isOwner || isCD)) {
      defenseSection = `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-900 uppercase text-[11px]">Alegações de Defesa (Prazo 24h — Art. 71 NGA)</span>
            <span class="text-[10px] font-bold text-[#DA291C]">Contraditório e Ampla Defesa (CF/88)</span>
          </div>
          <textarea id="comDefenseTextarea" rows="4" placeholder="Escreva sua versão dos fatos e justificativa..." class="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900">${esc(com.defesa)}</textarea>
          <div class="flex justify-end">
            <button type="button" onclick="window.SIGABM_Comunicacoes.submitDefense()" class="px-4 py-2 rounded-lg bg-[#DA291C] hover:bg-[#B01E14] text-white font-bold text-xs uppercase cursor-pointer">Enviar Defesa</button>
          </div>
        </div>
      `;
    } else {
      defenseSection = `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span class="font-bold text-slate-800 uppercase text-[10.5px] block">Alegações de Defesa ${com.defesaDateIso ? `(${fmtDateBr(com.defesaDateIso)})` : ''}</span>
          <p class="text-xs text-slate-900 whitespace-pre-wrap">${com.defesa ? esc(com.defesa) : '<em class="text-slate-500">Sem defesa apresentada.</em>'}</p>
        </div>
      `;
    }

    let judgeSection = '';
    if (isCD && com.status !== 'arquivada' && com.status !== 'punida') {
      judgeSection = `
        <div class="p-3 rounded-xl bg-red-50/40 border border-red-200 space-y-2.5">
          <div class="flex items-center justify-between flex-wrap gap-1">
            <span class="font-bold text-slate-950 uppercase text-[11px]">Análise e Julgamento — Coordenação Discente</span>
            <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px] mono-num">Saldo FO+ válido: ${foSaldo}h</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">Opinativo do Oficial da CD</label>
              <textarea id="comOpinativoInput" rows="2" class="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs">${esc(com.opinativoOficial)}</textarea>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">Parecer do Chefe da CD</label>
              <textarea id="comParecerInput" rows="2" class="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs">${esc(com.parecerChefe)}</textarea>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">Desfecho</label>
              <select id="comDesfechoSelect" class="w-full h-8 bg-white border border-slate-300 rounded px-2 text-xs font-bold">
                <option value="arquivada">Procedente (Arquivar)</option>
                <option value="punida">Improcedente (Punir)</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">Sanção (se punido)</label>
              <select id="comSancaoTipoSelect" class="w-full h-8 bg-white border border-slate-300 rounded px-2 text-xs font-bold">
                <option value="APEC">APEC (12h a 96h)</option>
                <option value="Pernoite">Pernoite (12h)</option>
                <option value="Sanção Escolar Alternativa">Alternativa (Palestra/Texto)</option>
                <option value="Advertência">Advertência</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">Horas Sanção</label>
              <input id="comSancaoHorasInput" type="number" min="0" max="96" step="12" value="12" class="w-full h-8 bg-white border border-slate-300 rounded px-2 text-xs font-bold mono-num" />
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase text-slate-700 mb-0.5">BIO Nº</label>
              <input id="comBioNumInput" type="text" placeholder="Ex: BIO 220" class="w-full h-8 bg-white border border-slate-300 rounded px-2 text-xs font-bold" />
            </div>
          </div>
          ${foSaldo > 0 ? `
            <label class="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 cursor-pointer">
              <input id="comUseFoCheck" type="checkbox" class="w-4 h-4 accent-emerald-700" />
              <span>Abater horas automaticamente do saldo de FO+ válido (${foSaldo}h disponíveis)</span>
            </label>
          ` : ''}
          <div class="flex justify-end">
            <button type="button" onclick="window.SIGABM_Comunicacoes.submitJudgment()" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase cursor-pointer">Registrar Julgamento</button>
          </div>
        </div>
      `;
    } else if (com.status === 'arquivada' || com.status === 'punida') {
      judgeSection = `
        <div class="p-3 rounded-xl ${com.status === 'arquivada' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'} border space-y-1.5 text-xs">
          <div class="flex items-center justify-between flex-wrap gap-1">
            <strong class="uppercase">${com.status === 'arquivada' ? 'Decisão: Defesa Procedente (Arquivada)' : `Decisão: ${esc(com.sancaoTipo)} ${com.sancaoHoras ? `(${com.sancaoHoras}h)` : ''}`}</strong>
            ${com.bioNum ? `<span class="font-bold mono-num text-[11px]">${esc(com.bioNum)}</span>` : ''}
          </div>
          ${com.horasAbatidasFo > 0 ? `<div class="text-emerald-900 font-bold">Abono FO+: -${com.horasAbatidasFo}h compensadas (Restante a cumprir: ${Math.max(0, (com.sancaoHoras || 0) - com.horasAbatidasFo)}h)</div>` : ''}
          ${com.opinativoOficial ? `<div><strong>Opinativo Oficial CD:</strong> ${esc(com.opinativoOficial)}</div>` : ''}
          ${com.parecerChefe ? `<div><strong>Parecer Chefe CD:</strong> ${esc(com.parecerChefe)}</div>` : ''}
        </div>
      `;
    }

    body.innerHTML = `
      <div class="p-3 rounded-xl bg-white border border-slate-300 space-y-1.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
          <span class="font-bold text-slate-900">Comunicante: ${esc(com.comunicante)} ${com.porDeterminacao ? `• Por det.: ${esc(com.porDeterminacao)}` : ''}</span>
          <span class="mono-num font-bold text-slate-600">${fmtDateBr(com.dateIso)}</span>
        </div>
        <div class="text-[11px] font-bold text-[#DA291C]">Enquadramento: ${esc(com.faltaCode)} (${esc(com.natureza)})</div>
        <p class="text-slate-900 whitespace-pre-wrap">${esc(com.descricao)}</p>
      </div>
      ${defenseSection}
      ${judgeSection}
      <div class="flex items-center justify-between pt-2 border-t border-slate-200">
        <button type="button" onclick="window.SIGABM_Comunicacoes.exportPdf('${com.id}')" class="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase cursor-pointer">Exportar Folha (PDF A4)</button>
        <button type="button" onclick="window.SIGABM_Comunicacoes.closeDetailModal()" class="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs uppercase cursor-pointer">Fechar</button>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeDetailModal() {
    const modal = document.getElementById('comDetailModal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    activeModalComId = null;
  }

  function submitDefense() {
    const txt = (document.getElementById('comDefenseTextarea')?.value || '').trim();
    if (!txt) {
      if (typeof showToast === 'function') showToast('Escreva suas alegações de defesa antes de enviar.');
      return;
    }
    const list = loadComs();
    const com = list.find(x => x.id === activeModalComId);
    if (!com) return;
    com.defesa = txt;
    com.defesaDateIso = new Date().toISOString().slice(0, 10);
    com.status = 'em_analise';
    com.updatedAt = Date.now();
    saveComs(list);
    closeDetailModal();
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast('Defesa enviada à Coordenação Discente.');
  }

  function consumeFoHours(cadetWar, hoursNeeded) {
    let remNeed = Math.max(0, Number(hoursNeeded) || 0);
    if (remNeed <= 0) return 0;
    const fos = loadFoPlus();
    const nk = norm(cadetWar);
    let totalUsed = 0;
    // Consume oldest expiring active FO+ first (FIFO)
    const activeFos = fos
      .filter(f => norm(f.cadet) === nk && getFoStatus(f).code === 'active')
      .sort((a, b) => String(a.expiresDate || '').localeCompare(String(b.expiresDate || '')));
    for (const f of activeFos) {
      if (remNeed <= 0) break;
      const avail = getFoStatus(f).rem;
      const take = Math.min(avail, remNeed);
      f.hoursUsed = (Number(f.hoursUsed) || 0) + take;
      f.updatedAt = Date.now();
      remNeed -= take;
      totalUsed += take;
    }
    if (totalUsed > 0) saveFoPlus(fos);
    return totalUsed;
  }

  function submitJudgment() {
    if (!canManageCD()) return;
    const list = loadComs();
    const com = list.find(x => x.id === activeModalComId);
    if (!com) return;

    const desfecho = document.getElementById('comDesfechoSelect')?.value || 'arquivada';
    com.opinativoOficial = (document.getElementById('comOpinativoInput')?.value || '').trim();
    com.parecerChefe = (document.getElementById('comParecerInput')?.value || '').trim();
    com.bioNum = (document.getElementById('comBioNumInput')?.value || '').trim();
    com.bioDate = new Date().toISOString().slice(0, 10);
    com.status = desfecho;

    if (desfecho === 'punida') {
      com.sancaoTipo = document.getElementById('comSancaoTipoSelect')?.value || 'APEC';
      com.sancaoHoras = Math.max(0, parseInt(document.getElementById('comSancaoHorasInput')?.value || '0', 10));
      const useFo = !!document.getElementById('comUseFoCheck')?.checked;
      com.horasAbatidasFo = (useFo && com.sancaoHoras > 0) ? consumeFoHours(com.cadet, com.sancaoHoras) : 0;
    } else {
      com.sancaoTipo = '';
      com.sancaoHoras = 0;
      com.horasAbatidasFo = 0;
    }
    com.updatedAt = Date.now();
    saveComs(list);
    closeDetailModal();
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast('Julgamento registrado.');
  }

  function deleteCom(comId) {
    if (!canManageCD()) return;
    if (!window.confirm('Excluir esta comunicação?')) return;
    const del = getDeletedSet(STORAGE_DEL_COMS);
    del.add(comId);
    saveDeletedSet(STORAGE_DEL_COMS, del);
    saveComs(loadComs().filter(x => x.id !== comId));
    render();
    triggerCloudSync();
  }

  function deleteFo(foId) {
    if (!canManageCD()) return;
    if (!window.confirm('Excluir este registro de FO+?')) return;
    const del = getDeletedSet(STORAGE_DEL_FO);
    del.add(foId);
    saveDeletedSet(STORAGE_DEL_FO, del);
    saveFoPlus(loadFoPlus().filter(x => x.id !== foId));
    render();
    triggerCloudSync();
  }

  function exportPdf(comId) {
    const com = loadComs().find(x => x.id === comId);
    if (!com) return;
    const win = window.open('', '_blank');
    if (!win) { if (typeof showToast === 'function') showToast('Permita pop-ups para gerar o PDF.'); return; }
    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Comunicação - ${esc(com.cadet)}</title>
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000; font-size: 11px; line-height: 1.45; }
        .hdr { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 10px; }
        .hdr img { width: 58px; height: 58px; object-fit: contain; }
        .hdr-txt { text-align: center; flex: 1; font-weight: bold; font-size: 11px; text-transform: uppercase; }
        .rec-box { border: 1px solid #000; padding: 6px 10px; text-align: center; font-size: 9.5px; width: 155px; }
        h2 { text-align: center; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin: 10px 0; }
        .sec { border: 1px solid #000; padding: 8px 10px; margin-bottom: 10px; }
        .sec-title { font-weight: bold; text-transform: uppercase; font-size: 10.5px; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 6px; }
        .cf { font-size: 9.5px; font-style: italic; text-align: justify; margin: 6px 0; }
        .sig { margin-top: 22px; text-align: center; }
        .sig-line { border-top: 1px solid #000; width: 260px; margin: 0 auto 3px; }
      </style></head><body>
      <div class="hdr">
        <img src="${getCrestSrc('cbmba')}" />
        <div class="hdr-txt">CORPO DE BOMBEIROS MILITAR DA BAHIA<br>ACADEMIA DE BOMBEIROS MILITAR<br>CURSO DE FORMAÇÃO DE OFICIAIS</div>
        <div class="rec-box">RECEBIDO EM:<br>____/____/______<br><br>_________________<br><strong>COORDENAÇÃO DISCENTE</strong></div>
      </div>
      <h2>COMUNICAÇÃO</h2>
      <div class="sec">
        <div><strong>Do:</strong> ${esc(com.comunicante)} &nbsp;&nbsp;&nbsp; <strong>Por determinação do:</strong> ${esc(com.porDeterminacao || '—')}</div>
        <div><strong>Ao Chefe da CD</strong></div>
        <p>Comunico a V.Sª que o <strong>CAD BM ${esc(com.cadet)}</strong>, nº <strong>${esc(com.cadetNum)}</strong>, turma <strong>${esc(com.turma)}</strong> (${esc(com.faltaCode)} — ${esc(com.natureza)}): ${esc(com.descricao)}</p>
        <div style="text-align:right;">Simões Filho, ${fmtDateBr(com.dateIso)}.</div>
        <div class="sig"><div class="sig-line"></div>Assinatura do Comunicante</div>
      </div>
      <div class="cf">Os litigantes, em processo judicial ou administrativo, e aos acusados em geral são assegurados o contraditório e a defesa com os meios e recursos a ela inerentes (CF, 1988).</div>
      <div class="sec">
        <div class="sec-title">ALEGAÇÕES DE DEFESA</div>
        <p style="min-height:65px;white-space:pre-wrap;">${esc(com.defesa || '')}</p>
        <div style="text-align:right;">Simões Filho, ${fmtDateBr(com.defesaDateIso)}.</div>
        <div class="sig"><div class="sig-line"></div>Assinatura do Comunicado</div>
      </div>
      <div class="sec">
        <div class="sec-title">OPINATIVO DO OFICIAL DA CD</div>
        <p style="min-height:38px;white-space:pre-wrap;">${esc(com.opinativoOficial || '')}</p>
        <div style="margin-top:16px;">ASSINATURA: _______________________________________</div>
      </div>
      <div class="sec">
        <div class="sec-title">PARECER DO CHEFE DA CD</div>
        <p style="min-height:38px;white-space:pre-wrap;">${esc(com.parecerChefe || '')}${com.status === 'punida' ? `\nDesfecho: ${esc(com.sancaoTipo)} ${com.sancaoHoras ? `(${com.sancaoHoras}h)` : ''}${com.horasAbatidasFo ? ` | Abono FO+: -${com.horasAbatidasFo}h` : ''}${com.bioNum ? ` | ${esc(com.bioNum)}` : ''}` : (com.status === 'arquivada' ? '\nDesfecho: Defesa Procedente — Arquivada.' : '')}</p>
        <div style="margin-top:16px;">ASSINATURA: _______________________________________</div>
      </div>
      <script>window.onload=function(){window.print();};</script></body></html>`;
    win.document.write(htmlDoc);
    win.document.close();
  }

  function render() {
    const isCD = canManageCD();
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : '';

    document.getElementById('btnOpenNewComForm')?.classList.toggle('hidden', !canEmitCom());
    document.getElementById('btnOpenNewFoForm')?.classList.toggle('hidden', !isCD);

    // Filter strictly by role
    const allComs = loadComs();
    const visComs = isCD ? allComs : allComs.filter(c => norm(c.cadet) === norm(curUser) || norm(c.comunicante).startsWith(norm(curUser)));
    const allFos = loadFoPlus();
    const visFos = isCD ? allFos : allFos.filter(f => norm(f.cadet) === norm(curUser));

    const mySaldo = getActiveFoBalance(curUser);
    const saldoPill = document.getElementById('comMyFoBalancePill');
    if (saldoPill) {
      saldoPill.textContent = isCD
        ? `${allComs.filter(c => c.status === 'em_analise').length} defesa(s) p/ julgar`
        : `Meu Saldo FO+: ${mySaldo}h`;
    }

    // Render Comunicações list
    const comListEl = document.getElementById('comListContainer');
    if (comListEl) {
      if (visComs.length === 0) {
        comListEl.innerHTML = `<div class="p-6 text-center text-slate-500 font-semibold">Nenhuma comunicação registrada.</div>`;
      } else {
        const stMap = {
          aguardando_defesa: { lbl: 'Aguardando Defesa', cls: 'bg-red-100 text-[#DA291C] border-red-300' },
          em_analise: { lbl: 'Em Análise (CD)', cls: 'bg-amber-100 text-amber-950 border-amber-300' },
          arquivada: { lbl: 'Arquivada', cls: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
          punida: { lbl: 'Sancionada', cls: 'bg-slate-900 text-white border-slate-900' }
        };
        comListEl.innerHTML = visComs.map(c => {
          const st = stMap[c.status] || stMap.aguardando_defesa;
          return `
            <div class="p-3 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div class="min-w-0 space-y-0.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded border text-[10px] font-extrabold uppercase ${st.cls}">${st.lbl}</span>
                  <strong class="text-slate-950">Nº ${esc(c.cadetNum)} CAD BM ${esc(c.cadet)}</strong>
                  <span class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold mono-num">${esc(c.faltaCode)} • ${esc(c.natureza)}</span>
                </div>
                <p class="text-xs text-slate-700 truncate">${esc(c.descricao)}</p>
                <div class="text-[10.5px] text-slate-500 mono-num">${fmtDateBr(c.dateIso)} • Comunicante: ${esc(c.comunicante)}${c.sancaoTipo ? ` • ${esc(c.sancaoTipo)} ${c.sancaoHoras ? c.sancaoHoras + 'h' : ''}` : ''}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="window.SIGABM_Comunicacoes.openDetailModal('${c.id}')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] cursor-pointer">
                  ${c.status === 'aguardando_defesa' && !isCD ? 'Responder Defesa' : 'Abrir'}
                </button>
                ${isCD ? `<button type="button" onclick="window.SIGABM_Comunicacoes.deleteCom('${c.id}')" class="px-2 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-300 text-[#DA291C] font-bold text-[11px] cursor-pointer">Excluir</button>` : ''}
              </div>
            </div>
          `;
        }).join('');
      }
    }


    // Render Grade de APEC (Quarta-feira)
    const apecEl = document.getElementById('comApecGradeContainer');
    if (apecEl) {
      const rows = getPendingApecList();
      const canBaixa = canDarBaixaApec();
      const visRows = (isCD || canBaixa) ? rows : rows.filter(r => norm(r.cadet) === norm(curUser));
      if (visRows.length === 0) {
        apecEl.innerHTML = `<div class="p-6 text-center text-slate-500 font-semibold">Nenhum militar com horas de APEC pendentes para o final de semana.</div>`;
      } else {
        apecEl.innerHTML = visRows.map(r => `
          <div class="p-3 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="space-y-0.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <strong class="text-slate-950">Nº ${esc(r.cadetNum)} CAD BM ${esc(r.cadet)}</strong>
                <span class="px-2 py-0.5 rounded bg-[#DA291C] text-white font-extrabold text-[10px] mono-num">Este FDS: ${r.esteFds}h</span>
                ${r.proximoFds > 0 ? `<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300 font-bold text-[10px] mono-num">Excedente Próx. FDS: ${r.proximoFds}h</span>` : ''}
              </div>
              <div class="text-[10.5px] text-slate-500">Limite 48h/FDS (Art. 7º §1º NGA) • Divulgação oficial de Quarta-feira</div>
            </div>
            ${canBaixa ? `<button type="button" onclick="window.SIGABM_Comunicacoes.darBaixaApec('${esc(r.cadet)}', ${r.esteFds})" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10.5px] uppercase cursor-pointer shrink-0">Dar Baixa (${r.esteFds}h)</button>` : ''}
          </div>
        `).join('');
      }
    }

    // Render FO+ list
    const foListEl = document.getElementById('foPlusListContainer');
    if (foListEl) {
      if (visFos.length === 0) {
        foListEl.innerHTML = `<div class="p-6 text-center text-slate-500 font-semibold">Nenhum FO+ registrado.</div>`;
      } else {
        foListEl.innerHTML = visFos.map(f => {
          const st = getFoStatus(f);
          const badgeCls = st.code === 'active'
            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
            : (st.code === 'used' ? 'bg-blue-100 text-blue-900 border-blue-300' : 'bg-slate-200 text-slate-700 border-slate-300');
          return `
            <div class="p-3 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="min-w-0 space-y-0.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded border text-[10px] font-extrabold uppercase ${badgeCls}">${st.label}</span>
                  <strong class="text-slate-950">CAD BM ${esc(f.cadet)}</strong>
                  <span class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold mono-num">${esc(f.nivel)} • ${st.rem}h / ${f.hoursTotal}h</span>
                </div>
                <p class="text-xs text-slate-700">${esc(f.motivo)}</p>
                <div class="text-[10.5px] text-slate-500 mono-num">BIO: ${esc(f.bioNum)} (${fmtDateBr(f.bioDate)}) • Válido até: ${fmtDateBr(f.expiresDate)}</div>
              </div>
              ${isCD ? `<button type="button" onclick="window.SIGABM_Comunicacoes.deleteFo('${f.id}')" class="px-2 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-300 text-[#DA291C] font-bold text-[11px] cursor-pointer shrink-0">Excluir</button>` : ''}
            </div>
          `;
        }).join('');
      }
    }
  }


  function canDarBaixaApec() {
    if (canManageCD()) return true;
    if (window.SIGABM_EscalaServico && typeof window.SIGABM_EscalaServico.getTodayDutyRole === 'function' && typeof state !== 'undefined' && state.currentUser) {
      const r = window.SIGABM_EscalaServico.getTodayDutyRole(state.currentUser);
      if (r === 'Aluno de Dia' || r === 'Adjunto ao Aluno de Dia') return true;
    }
    return false;
  }

  function getPendingApecList() {
    const coms = loadComs();
    const byCadet = {};
    coms.forEach(c => {
      if (c.status !== 'punida') return;
      if (c.sancaoTipo !== 'APEC' && c.sancaoTipo !== 'Pernoite') return;
      const total = Math.max(0, Number(c.sancaoHoras) || 0);
      const abat = Math.max(0, Number(c.horasAbatidasFo) || 0);
      const cump = Math.max(0, Number(c.horasCumpridas) || 0);
      const rem = Math.max(0, total - abat - cump);
      if (rem <= 0) return;
      if (!byCadet[c.cadet]) {
        byCadet[c.cadet] = { cadet: c.cadet, cadetNum: c.cadetNum || '00', totalRem: 0, comIds: [] };
      }
      byCadet[c.cadet].totalRem += rem;
      byCadet[c.cadet].comIds.push(c.id);
    });
    return Object.values(byCadet)
      .map(item => ({
        ...item,
        esteFds: Math.min(48, item.totalRem),
        proximoFds: Math.max(0, item.totalRem - 48)
      }))
      .sort((a, b) => (parseInt(a.cadetNum, 10) || 99) - (parseInt(b.cadetNum, 10) || 99));
  }

  function darBaixaApec(cadetWar, horasDefault) {
    if (!canDarBaixaApec()) return;
    const raw = window.prompt(`Quantas horas de APEC o CAD BM ${cadetWar} cumpriu?`, String(horasDefault || 12));
    if (raw === null) return;
    let toDeduct = Math.max(0, parseInt(raw, 10) || 0);
    if (toDeduct <= 0) return;

    const coms = loadComs();
    const nk = norm(cadetWar);
    for (const c of coms) {
      if (toDeduct <= 0) break;
      if (norm(c.cadet) !== nk || c.status !== 'punida') continue;
      if (c.sancaoTipo !== 'APEC' && c.sancaoTipo !== 'Pernoite') continue;
      const rem = Math.max(0, (Number(c.sancaoHoras) || 0) - (Number(c.horasAbatidasFo) || 0) - (Number(c.horasCumpridas) || 0));
      if (rem <= 0) continue;
      const take = Math.min(rem, toDeduct);
      c.horasCumpridas = (Number(c.horasCumpridas) || 0) + take;
      c.updatedAt = Date.now();
      toDeduct -= take;
    }
    saveComs(coms);
    render();
    triggerCloudSync();
    if (typeof showToast === 'function') showToast(`Baixa registrada para CAD BM ${cadetWar}.`);
  }

  function exportGradeApecPdf() {
    const rows = getPendingApecList();
    const win = window.open('', '_blank');
    if (!win) { if (typeof showToast === 'function') showToast('Permita pop-ups para gerar o PDF.'); return; }
    const todayStr = fmtDateBr(new Date().toISOString().slice(0, 10));
    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Grade de APEC (Quarta-feira)</title>
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000; font-size: 10.5px; line-height: 1.45; }
        .hdr { display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:10px; }
        .hdr img { width:54px; height:54px; object-fit:contain; }
        .hdr-txt { text-align:center; flex:1; font-weight:bold; font-size:11px; text-transform:uppercase; }
        h2 { text-align:center; font-size:12.5px; text-transform:uppercase; margin:10px 0; }
        table { width:100%; border-collapse:collapse; margin-top:8px; }
        th, td { border:1px solid #000; padding:6px 7px; text-align:left; }
        th { background:#f1f5f9; font-size:9.5px; text-transform:uppercase; }
        .sig { margin-top:28px; text-align:center; }
        .line { border-top:1px solid #000; width:260px; margin:0 auto 3px; }
      </style></head><body>
      ${buildMivicHeader('COORDENAÇÃO DISCENTE — GRADE DE APEC')}
      <h2>GRADE SEMANAL DE APEC (DIVULGAÇÃO DE QUARTA-FEIRA — ${todayStr})</h2>
      <p style="font-size:9.5px;">Limite máximo de 48h por final de semana (Art. 7º §1º NGA). Excedentes transferidos automaticamente para o próximo licenciamento.</p>
      <table>
        <tr><th style="width:45px;text-align:center;">Nº</th><th>Militar</th><th style="width:90px;text-align:center;">Este FDS</th><th style="width:90px;text-align:center;">Saldo Próx.</th><th style="width:150px;text-align:center;">Rubrica (Art. 71 PU)</th></tr>
        ${rows.length ? rows.map(r => `<tr><td style="text-align:center;font-weight:bold;">${esc(r.cadetNum)}</td><td><strong>CAD BM ${esc(r.cadet)}</strong></td><td style="text-align:center;font-weight:bold;">${r.esteFds}h</td><td style="text-align:center;">${r.proximoFds > 0 ? r.proximoFds + 'h' : '—'}</td><td></td></tr>`).join('') : '<tr><td colspan="5" style="text-align:center;">Sem militares escalados para APEC neste final de semana.</td></tr>'}
      </table>
      <div class="sig"><div class="line"></div>Chefe da Coordenação Discente — ABM</div>
      <script>window.onload=function(){window.print();};</script></body></html>`;
    win.document.write(htmlDoc);
    win.document.close();
  }

  function getCadetDisciplinarySummary(cadetWar) {
    const nk = norm(cadetWar);
    const coms = loadComs().filter(c => norm(c.cadet) === nk);
    let punidas = 0, arquivadas = 0, apecPendente = 0, apecCumprida = 0;
    const levesTs = [], mediasTs = [];
    coms.forEach(c => {
      if (c.status === 'punida') {
        punidas++;
        if (c.sancaoTipo === 'APEC' || c.sancaoTipo === 'Pernoite') {
          const cump = Number(c.horasCumpridas) || 0;
          const rem = Math.max(0, (Number(c.sancaoHoras) || 0) - (Number(c.horasAbatidasFo) || 0) - cump);
          apecCumprida += cump;
          apecPendente += rem;
        }
      } else if (c.status === 'arquivada') {
        arquivadas++;
      }
      const ts = new Date((c.dateIso || '') + 'T12:00:00').getTime();
      if (!isNaN(ts) && c.status !== 'arquivada') {
        if (c.natureza === 'Leve') levesTs.push(ts);
        if (c.natureza === 'Média') mediasTs.push(ts);
      }
    });

    const hasCluster = (arr) => {
      const s = arr.slice().sort((a, b) => a - b);
      for (let i = 1; i < s.length; i++) {
        if ((s[i] - s[i - 1]) <= 7 * 86400000) return true;
      }
      return false;
    };

    let reincidenciaAlert = '';
    if (hasCluster(mediasTs)) reincidenciaAlert = '2 ou mais faltas MÉDIAS na mesma semana (enquadramento elevado para GRAVE).';
    else if (hasCluster(levesTs)) reincidenciaAlert = '2 ou mais faltas LEVES na mesma semana (enquadramento elevado para MÉDIA).';

    return {
      totalComs: coms.length,
      punidas,
      arquivadas,
      saldoFo: getActiveFoBalance(cadetWar),
      apecPendente,
      apecCumprida,
      reincidenciaAlert
    };
  }

  function getNotifications() {
    const out = [];
    const curUser = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : '';
    if (!curUser) return out;
    const isCD = canManageCD();
    const coms = loadComs();

    coms.forEach(c => {
      const isOwner = norm(c.cadet) === norm(curUser);
      if (isOwner && c.status === 'aguardando_defesa') {
        out.push({
          id: 'notif_com_def_' + c.id,
          category: 'COMUNICAÇÃO (FO-)',
          createdAt: c.updatedAt || c.createdAt || Date.now(),
          targetSub: '',
          priority: 1,
          title: `Comunicação recebida (${c.faltaCode}) — Prazo 24h para defesa`,
          subtitle: c.descricao.slice(0, 90),
          date: fmtDateBr(c.dateIso),
          targetTab: 'comunicacoes'
        });
      }
      if (isCD && c.status === 'em_analise') {
        out.push({
          id: 'notif_com_cd_' + c.id,
          category: 'COMUNICAÇÃO (FO-)',
          createdAt: c.updatedAt || c.createdAt || Date.now(),
          targetSub: '',
          priority: 1,
          title: `Defesa apresentada: CAD BM ${c.cadet} (${c.faltaCode})`,
          subtitle: 'Aguardando opinativo e julgamento da CD.',
          date: fmtDateBr(c.defesaDateIso || c.dateIso),
          targetTab: 'comunicacoes'
        });
      }
      if (isOwner && (c.status === 'arquivada' || c.status === 'punida')) {
        out.push({
          id: 'notif_com_res_' + c.id + '_' + c.status,
          category: 'COMUNICAÇÃO (FO-)',
          createdAt: c.updatedAt || c.createdAt || Date.now(),
          targetSub: '',
          priority: 2,
          title: c.status === 'arquivada' ? `Comunicação ${c.faltaCode} arquivada` : `Julgamento publicado (${c.sancaoTipo})`,
          subtitle: c.bioNum ? `Publicado em ${c.bioNum}` : 'Abra para conferir o parecer da CD.',
          date: fmtDateBr(c.bioDate || c.dateIso),
          targetTab: 'comunicacoes'
        });
      }
    });

    loadFoPlus().forEach(f => {
      if (norm(f.cadet) !== norm(curUser)) return;
      const st = getFoStatus(f);
      if (st.code === 'active') {
        if (st.daysLeft <= 5) {
          out.push({
            id: 'notif_fo_exp_' + f.id,
            category: 'FO+ (BANCO DE HORAS)',
            createdAt: f.updatedAt || f.createdAt || Date.now(),
            targetSub: '',
            priority: 1,
            title: `FO+ (${st.rem}h) vence em ${st.daysLeft} dia(s)`,
            subtitle: `${f.nivel} • Válido até ${fmtDateBr(f.expiresDate)}`,
            date: fmtDateBr(f.bioDate),
            targetTab: 'comunicacoes'
          });
        } else {
          out.push({
            id: 'notif_fo_new_' + f.id,
            category: 'FO+ (BANCO DE HORAS)',
            createdAt: f.updatedAt || f.createdAt || Date.now(),
            targetSub: '',
            priority: 3,
            title: `FO+ creditado: ${f.nivel} (+${f.hoursTotal}h)`,
            subtitle: f.motivo.slice(0, 80),
            date: fmtDateBr(f.bioDate),
            targetTab: 'comunicacoes'
          });
        }
      }
    });

    return out;
  }

  function getCloudPayloadData() {
    return {
      comunicacoesList: loadComs(),
      foPlusList: loadFoPlus(),
      deletedComIds: Array.from(getDeletedSet(STORAGE_DEL_COMS)),
      deletedFoIds: Array.from(getDeletedSet(STORAGE_DEL_FO))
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
    if (Array.isArray(payload.deletedComIds)) {
      const s = getDeletedSet(STORAGE_DEL_COMS);
      payload.deletedComIds.forEach(id => s.add(id));
      saveDeletedSet(STORAGE_DEL_COMS, s);
    }
    if (Array.isArray(payload.deletedFoIds)) {
      const s = getDeletedSet(STORAGE_DEL_FO);
      payload.deletedFoIds.forEach(id => s.add(id));
      saveDeletedSet(STORAGE_DEL_FO, s);
    }
    if (Array.isArray(payload.comunicacoesList)) {
      const merged = mergeById(loadComs(), payload.comunicacoesList, getDeletedSet(STORAGE_DEL_COMS));
      saveComs(merged);
    }
    if (Array.isArray(payload.foPlusList)) {
      const merged = mergeById(loadFoPlus(), payload.foPlusList, getDeletedSet(STORAGE_DEL_FO));
      saveFoPlus(merged);
    }
    render();
  }

  return {
    render, setSubTab, toggleNewComForm, toggleNewFoForm, createCom, createFoPlus,
    openDetailModal, closeDetailModal, submitDefense, submitJudgment, deleteCom, deleteFo,
    exportPdf, darBaixaApec, exportGradeApecPdf, getCadetDisciplinarySummary, getNotifications, getCloudPayloadData, mergeFromCloud
  };
})();
