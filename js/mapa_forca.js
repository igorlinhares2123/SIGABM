// =========================================================================
// MÓDULO ALUNO DE DIA — MAPA DE FORÇA - ABM & RELATÓRIO DE SERVIÇO
// =========================================================================
window.SIGABM_AlunoDia = (() => {
  const baseAlunos = [
  { num: "14", rel_format: "*AL OF BM* ARTHUR AUGUSTO BONFIM *VAZ*, N° 14, Mat: 92163557", guerra: "VAZ", pel: "ESPADARTES" },
  { num: "09", rel_format: "*AL OF BM* *PATRÍCIA* ARAUJO DAS MERCÊS, N° 09, Mat: 92163558", guerra: "PATRÍCIA", pel: "ESPADARTES" },
  { num: "12", rel_format: "*AL OF BM* RYAN LAGO ARAÚJO *RIEPER*, N° 12, Mat: 92163571", guerra: "RIEPER", pel: "ESPADARTES" },
  { num: "17", rel_format: "*AL OF BM* *RUBEM* PEREIRA ARAUJO, N° 17, Mat: 30583372", guerra: "RUBEM", pel: "ESPADARTES" },
  { num: "01", rel_format: "*AL OF BM* ANA *BEATRIZ* SANTOS SAMPAIO, N° 01, Mat: 92049836", guerra: "BEATRIZ", pel: "ESPADARTES" },
  { num: "23", rel_format: "*AL OF BM* *JULIANA* MATOS LOPES MOTA, N° 23, Mat: 92163595", guerra: "JULIANA", pel: "ESPADARTES" },
  { num: "03", rel_format: "*AL OF BM* IGOR ALVES *LINHARES*, N° 03, Mat: 92114097", guerra: "LINHARES", pel: "ESPADARTES" },
  { num: "07", rel_format: "*AL OF BM* LUÍS HENRIQUE SANTIAGO MONTE *ALBUQUERQUE*, N° 07, Mat: 92114050", guerra: "ALBUQUERQUE", pel: "ESPADARTES" },
  { num: "13", rel_format: "*AL OF BM* *FERNANDA* LEAL SOUZA, N° 13, Mat: 92163589", guerra: "FERNANDA", pel: "ESPADARTES" },
  { num: "24", rel_format: "*AL OF BM* *JÚLIO CESAR* FERREIRA DOS SANTOS JUNIOR, N° 24, Mat: 92163563", guerra: "JÚLIO CESAR", pel: "ESPADARTES" },
  { num: "21", rel_format: "*AL OF BM* *EMILY* JULIANE RODRIGUES ALVES DE MOURA, N° 21, Mat: 92163566", guerra: "EMILY", pel: "ESPADARTES" },
  { num: "05", rel_format: "*AL OF BM* YGOR *RANIERY* NASCIMENTO COSTA, N° 05, Mat: 92052157", guerra: "RANIERY", pel: "ESPADARTES" },
  { num: "10", rel_format: "*AL OF BM* *REGINALDO* OLIVEIRA CRUZ NETO, N° 10, Mat: 92114261", guerra: "REGINALDO", pel: "ESPADARTES" },
  { num: "08", rel_format: "*AL OF BM* VINICIUS DOS SANTOS *FALCÃO*, N° 08, Mat: 92129056", guerra: "FALCÃO", pel: "ESPADARTES" },
  { num: "02", rel_format: "*AL OF BM* RYAN PABLO BASTOS *PORTO*, N° 02, Mat: 92163577", guerra: "PORTO", pel: "ESPADARTES" },
  { num: "28", rel_format: "*AL OF BM* *ADRIELE* MOTA DE OLIVEIRA SANTOS, N° 28, Mat: 92163550", guerra: "ADRIELE", pel: "ESPADARTES" },
  { num: "25", rel_format: "*AL OF BM* *GABRIELA* SILVA LIMA, N° 25, Mat: 92069086", guerra: "GABRIELA", pel: "ESPADARTES" },
  { num: "27", rel_format: "*AL OF BM* *ESDRAS* FERREIRA DE ALCANTARA, N° 27, Mat: 92163584", guerra: "ESDRAS", pel: "ESPADARTES" },
  { num: "04", rel_format: "*AL OF BM* *FRANCLIN* FAGUNDES DE OLIVEIRA, N° 04, Mat: 896463781", guerra: "FRANCLIN", pel: "ESPADARTES" },
  { num: "26", rel_format: "*AL OF BM* RAFAEL *SATURNINO* DOURADO, N° 26, Mat: 92069327", guerra: "SATURNINO", pel: "ESPADARTES" },
  { num: "22", rel_format: "*AL OF BM* *GESSÉ* DE CRISTO ALMEIDA, N° 22, Mat: 92069130", guerra: "GESSÉ", pel: "ESPADARTES" },
  { num: "20", rel_format: "*AL OF BM* ADAN CERQUEIRA *LOPES*, N° 20, Mat: 896426690", guerra: "LOPES", pel: "ESPADARTES" },
  { num: "11", rel_format: "*AL OF BM* *CAÍQUE* CERQUEIRA SANTANA, N° 11, Mat: 92051807", guerra: "CAÍQUE", pel: "ESPADARTES" },
  { num: "19", rel_format: "*AL OF BM* PABLO MIGUEL DA *SILVA E SILVA*, N° 19, Mat: 92163567", guerra: "SILVA E SILVA", pel: "ESPADARTES" },
  { num: "18", rel_format: "*AL OF BM* ARTHUR *EDUARDO* DOS SANTOS SOUZA, N° 18, Mat: 92138801", guerra: "EDUARDO", pel: "ESPADARTES" },
  { num: "16", rel_format: "*AL OF BM* *GABRIEL* FIGUEIREDO GOES, N° 16, Mat: 92163593", guerra: "GABRIEL", pel: "ESPADARTES" },
  { num: "29", rel_format: "*AL OF BM* *CRISTIANE* FIGUEIREDO BARRETO PEREIRA, N° 29, Mat: 303977102", guerra: "CRISTIANE", pel: "ESPADARTES" },
  { num: "06", rel_format: "*AL OF BM* *BRENO* LOPES SOUZA, N° 06, Mat: 896455746", guerra: "BRENO", pel: "ESPADARTES" },
  { num: "15", rel_format: "*AL OF BM* *LAVÍNIA* DA SILVA SOUZA, N° 15, Mat: 92163552", guerra: "LAVÍNIA", pel: "ESPADARTES" },
  
  { num: "31", rel_format: "*AL OF BM* LUCAS NASCIMENTO DE *VASCONCELOS* ARAÚJO, N° 31, Mat: 291-7", guerra: "VASCONCELOS", pel: "BRAVO" },
  { num: "32", rel_format: "*AL OF BM* YAN *GOES* ARAUJO DA SILVA, N° 32, Mat: 92.114.091", guerra: "GOES", pel: "BRAVO" },
  { num: "33", rel_format: "*AL OF BM* *THAUANNE* DA ROCHA CINTRA, N° 33, Mat: 249-6", guerra: "THAUANNE", pel: "BRAVO" },
  { num: "34", rel_format: "*AL OF BM* *GUSTAVO* RAPHAEL SILVA BATISTA PEREIRA, N° 34, Mat: 92.176.435", guerra: "GUSTAVO", pel: "BRAVO" },
  { num: "35", rel_format: "*AL OF BM* *CAUÃ* SANTOS DA SILVA, N° 35, Mat: 92.176.944", guerra: "CAUÃ", pel: "BRAVO" },
  { num: "36", rel_format: "*AL OF BM* *EDSEL* ANTONIO VITALI NETO, N° 36, Mat: 92.113.969", guerra: "EDSEL", pel: "BRAVO" },
  { num: "37", rel_format: "*AL OF BM* *WILLIAN* SUZARTE CRUZ, N° 37, Mat: 92.052.187", guerra: "WILLIAN", pel: "BRAVO" },
  { num: "38", rel_format: "*AL OF BM* *UALLACE* SANTOS SILVA, N° 38, Mat: 89.649.353", guerra: "UALLACE", pel: "BRAVO" },
  { num: "39", rel_format: "*AL OF BM* LUÍS FERNANDO MARQUES *ROCHA*, N° 39, Mat: 89.643.272-2", guerra: "ROCHA", pel: "BRAVO" },
  { num: "40", rel_format: "*AL OF BM* RODRIGO DA SILVA *MERCÊS*, N° 40, Mat: 89.654.240", guerra: "MERCÊS", pel: "BRAVO" },
  { num: "41", rel_format: "*AL OF BM* *ABRAÃO* CABRAL DA SILVA OLIVEIRA, N° 41, Mat: 92.177.083", guerra: "ABRAÃO", pel: "BRAVO" },
  { num: "42", rel_format: "*AL OF BM* *GEORGE* LUCAS FERREIRA DA COSTA, N° 42, Mat: 89.642.039-3", guerra: "GEORGE", pel: "BRAVO" },
  { num: "43", rel_format: "*AL OF BM* MARCOS *GOMES* DA SILVA, N° 43, Mat: 92.176.079", guerra: "GOMES", pel: "BRAVO" },
  { num: "44", rel_format: "*AL OF BM* LORENA *PAULA* DOS SANTOS BRITO, N° 44, Mat: 92.177.069", guerra: "PAULA", pel: "BRAVO" },
  { num: "45", rel_format: "*AL OF BM* LUANA *MOTHÉ* SOARES, N° 45, Mat: 92.177.060", guerra: "MOTHÉ", pel: "BRAVO" },
  { num: "46", rel_format: "*AL OF BM* *VANESSA* ANDRADE CAVALCANTE, N° 46, Mat: 92.068.765", guerra: "VANESSA", pel: "BRAVO" },
  { num: "47", rel_format: "*AL OF BM* RAFAEL OLIVEIRA *DO CARMO*, N° 47, Mat: 92.114.117", guerra: "DO CARMO", pel: "BRAVO" },
  { num: "48", rel_format: "*AL OF BM* *MIRELA* GOIS BATISTA ALVES, N° 48, Mat: 92.050.930", guerra: "MIRELA", pel: "BRAVO" },
  { num: "49", rel_format: "*AL OF BM* CARLOS DE *SOUZA SANTOS*, N° 49, Mat: 89.646.616-1", guerra: "SOUZA SANTOS", pel: "CHARLIE" },
  
  { num: "50", rel_format: "*AL OF BM* ALFREDO LEONARDO MOREIRA SILVA *DE JESUS*, N° 50, Mat: 89.641.607-7", guerra: "DE JESUS", pel: "CHARLIE" },
  { num: "51", rel_format: "*AL OF BM* RAMON *GONÇALVES* RIBEIRO SANTOS, N° 51, Mat: 89.643.269-1", guerra: "GONÇALVES", pel: "CHARLIE" },
  { num: "52", rel_format: "*AL OF BM* *ADENILSON* SANTANA DOS SANTOS JUNIOR, N° 52, Mat: 92.049.385", guerra: "ADENILSON", pel: "CHARLIE" },
  { num: "53", rel_format: "*AL OF BM* VICTOR GABRIEL GOIS *PAIM*, N° 53, Mat: 11476-8", guerra: "PAIM", pel: "CHARLIE" },
  { num: "54", rel_format: "*AL OF BM* GABRIEL DA SILVA *ALVES*, N° 54, Mat: 30.645.339-3", guerra: "ALVES", pel: "CHARLIE" },
  { num: "55", rel_format: "*AL OF BM* GUSTAVO VICTOR *BARROS* SANTANA, N° 55, Mat: 92.176.087", guerra: "BARROS", pel: "CHARLIE" },
  { num: "56", rel_format: "*AL OF BM* ALISSON *RÉGIS* MOREIRA, N° 56, Mat: 92.049.758", guerra: "RÉGIS", pel: "CHARLIE" },
  { num: "57", rel_format: "*AL OF BM* JOÃO FERNANDO ALVES DE *LIMA BARRETO*, N° 57, Mat: 92.176.092", guerra: "LIMA BARRETO", pel: "CHARLIE" },
  { num: "58", rel_format: "*AL OF BM* *KELVIN* FIGUEIREDO SANTOS, N° 58, Mat: 92.176.115", guerra: "KELVIN", pel: "CHARLIE" },
  { num: "59", rel_format: "*AL OF BM* *ALANA MOURA* LIMA, N° 59, Mat: 92.176.171", guerra: "ALANA MOURA", pel: "CHARLIE" },
  { num: "60", rel_format: "*AL OF BM* ANA *CRISTINA* DIAS ALVES, N° 60, Mat: 12.352-1", guerra: "CRISTINA", pel: "CHARLIE" },
  { num: "61", rel_format: "*AL OF BM* RICARDO *NASCIMENTO* DOS SANTOS, N° 61, Mat: 92.176.078", guerra: "NASCIMENTO", pel: "CHARLIE" },
  { num: "62", rel_format: "*AL OF BM* CÁCIA *MARCELA* DE OLIVEIRA MIRANDA, N° 62, Mat: 92.069.139", guerra: "MARCELA", pel: "CHARLIE" },
  { num: "63", rel_format: "*AL OF BM* EMMANUELE *MARIA* SANTOS *PEREIRA*, N° 63, Mat: 92.128.551", guerra: "MARIA PEREIRA", pel: "CHARLIE" },
  { num: "64", rel_format: "*AL OF BM* *MARIANA* LIMA VIEIRA, N° 64, Mat: 92.069.169", guerra: "MARIANA", pel: "CHARLIE" },
  { num: "65", rel_format: "*AL OF BM* MATHEUS LIMA *SENA* DOS SANTOS, N° 65, Mat: 92.177.074", guerra: "SENA", pel: "CHARLIE" },
  { num: "66", rel_format: "*AL OF BM* ADRIAN FALCÃO *VIEIRA* SILVA, N° 66, Mat: 92.112.999", guerra: "VIEIRA", pel: "CHARLIE" },
  { num: "67", rel_format: "*AL OF BM* *MAKLEY* DA SILVA PEREIRA, N° 67, Mat: 92.129.092", guerra: "MAKLEY", pel: "CHARLIE" }
];

  function getMapaStorageKey() { return 'sigabm_mapa_forca_v2_' + (state.currentUser || 'ANON'); }
  let initialized = false;
  let subTab = 'croqui';
  let formationMode = 'normal';
  let estado = {};
  let sentinelas = [];
  let motivos = {};
  let permutas = {};
  let apecados = {};
  let selecaoAtual = null;
  let xerifes = { ESPADARTES: '01', BRAVO: '31', CHARLIE: '50' };
  let platoonFocus = 'ALL';
  let forceExportPanorama = false;

  baseAlunos.forEach(a => { estado[a.num] = 'FORMA'; });

  function getCompactCloudSnapshot() {
    const nonDefaultEstado = {};
    Object.keys(estado).forEach(k => {
      if (estado[k] && estado[k] !== 'FORMA') nonDefaultEstado[k] = estado[k];
    });
    return {
      estado: nonDefaultEstado,
      sentinelas: sentinelas.slice(),
      motivos,
      permutas,
      apecados,
      xerifes,
      alDia: document.getElementById('mfSelAlDia')?.value || '',
      adj: document.getElementById('mfSelAdj')?.value || '',
      cmt: document.getElementById('mfSelCmt')?.value || ''
    };
  }

  function applySnapshotObj(data, persistLocal = true) {
    if (!data || typeof data !== 'object') return;
    baseAlunos.forEach(a => { estado[a.num] = 'FORMA'; });
    if (data.estado && typeof data.estado === 'object') {
      Object.keys(data.estado).forEach(k => {
        if (estado[k] !== undefined) estado[k] = data.estado[k] || 'FORMA';
      });
    }
    sentinelas = Array.isArray(data.sentinelas) ? data.sentinelas.slice() : [];
    motivos = (data.motivos && typeof data.motivos === 'object') ? { ...data.motivos } : {};
    permutas = (data.permutas && typeof data.permutas === 'object') ? { ...data.permutas } : {};
    apecados = (data.apecados && typeof data.apecados === 'object') ? { ...data.apecados } : {};
    xerifes = Object.assign({ ESPADARTES: '01', BRAVO: '31', CHARLIE: '50' }, data.xerifes || {});

    const sAl = document.getElementById('mfSelAlDia');
    const sAd = document.getElementById('mfSelAdj');
    const sCm = document.getElementById('mfSelCmt');
    if (sAl && data.alDia !== undefined) sAl.value = data.alDia;
    if (sAd && data.adj !== undefined) sAd.value = data.adj;
    if (sCm && data.cmt !== undefined) sCm.value = data.cmt;

    if (persistLocal) {
      try { localStorage.setItem(getMapaStorageKey(), JSON.stringify(getCompactCloudSnapshot())); } catch (e) {}
    }
  }

  function saveState() {
    const snap = getCompactCloudSnapshot();
    try { localStorage.setItem(getMapaStorageKey(), JSON.stringify(snap)); } catch (e) {}
  }

  function clearMemoryState() {
    estado = {};
    sentinelas = [];
    motivos = {};
    permutas = {};
    apecados = {};
    xerifes = { CHARLIE: '', BRAVO: '', ESPADARTES: '' };
    const s1 = document.getElementById('mfSelAlDia');
    const s2 = document.getElementById('mfSelAdj');
    const s3 = document.getElementById('mfSelCmt');
    if (s1) s1.value = '';
    if (s2) s2.value = '';
    if (s3) s3.value = '';
  }

  function loadLocalState() {
    clearMemoryState();
    try {
      const raw = localStorage.getItem(getMapaStorageKey());
      if (raw) applySnapshotObj(JSON.parse(raw), false);
    } catch (e) {}
  }

  function initSelects() {
    const sAl = document.getElementById('mfSelAlDia');
    const sAd = document.getElementById('mfSelAdj');
    const sCm = document.getElementById('mfSelCmt');
    const sPm = document.getElementById('mfSelPermuta');
    if (!sAl || sAl.options.length > 0) return;

    const opts = '<option value="">-- Não Designado --</option>' +
      baseAlunos.map(a => `<option value="${a.num}">Nº ${a.num} ${a.guerra}</option>`).join('');
    sAl.innerHTML = opts;
    sAd.innerHTML = opts;
    sCm.innerHTML = opts;

    if (sPm) {
      sPm.innerHTML = '<option value="">-- Sem permuta --</option>' +
        baseAlunos.map(a => `<option value="${a.num}">Nº ${a.num} ${a.guerra} (${a.pel})</option>`).join('');
    }
  }

  function extractSignature(cad) {
    if (!cad) return { nome: 'IGOR ALVES LINHARES - AL OF QOBM', mat: 'ALUNO DE DIA - MATRÍCULA: 92114097' };
    const clean = cad.rel_format.replace(/\*/g, '');
    const parts = clean.split(',');
    const fullName = parts[0] ? parts[0].replace(/^AL OF BM\s+/i, '').trim() : cad.guerra;
    const matMatch = clean.match(/Mat:\s*([^,\s]+)/i);
    const mat = matMatch ? matMatch[1].trim() : '92114097';
    return { nome: `${fullName} - AL OF QOBM`, mat: `ALUNO DE DIA - MATRÍCULA: ${mat}` };
  }

  function updateSignature() {
    const alDiaNum = document.getElementById('mfSelAlDia')?.value || '07';
    const cad = baseAlunos.find(a => a.num === alDiaNum);
    const sig = extractSignature(cad);
    const nEl = document.getElementById('mfExportSigNome');
    const mEl = document.getElementById('mfExportSigMat');
    if (nEl) nEl.textContent = sig.nome;
    if (mEl) mEl.textContent = sig.mat;
  }

  function toggleCmdConfig() {
    const cfg = document.getElementById('mfCmdConfig');
    const ind = document.getElementById('mfCmdArrow');
    if (!cfg) return;
    cfg.classList.toggle('collapsed');
    if (ind) ind.textContent = cfg.classList.contains('collapsed') ? '▸' : '▾';
    setTimeout(adjustScale, 50);
  }

  let apecXerifes = { APEC_GUARDIOES: '', APEC_ESPADARTES: '' };

  function getActivePlatoonKeys() {
    return formationMode === 'apec'
      ? ['APEC_GUARDIOES', 'APEC_ESPADARTES', 'SERVICO']
      : ['CHARLIE', 'BRAVO', 'ESPADARTES', 'SERVICO'];
  }

  function syncFormationVisibility() {
    const isApec = formationMode === 'apec';
    const btnN = document.getElementById('mfFormationNormalBtn');
    const btnA = document.getElementById('mfFormationApecBtn');
    if (btnN) btnN.className = isApec ? 'px-2.5 py-1 rounded text-slate-700 hover:bg-white cursor-pointer' : 'px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer';
    if (btnA) btnA.className = isApec ? 'px-2.5 py-1 rounded bg-[#991b1b] text-white cursor-pointer' : 'px-2.5 py-1 rounded text-slate-700 hover:bg-white cursor-pointer';
    document.getElementById('mfBtnOpenApecPicker')?.classList.toggle('hidden', !isApec);

    ['CHARLIE', 'BRAVO', 'ESPADARTES'].forEach(k => {
      document.getElementById('mfVf' + k)?.classList.toggle('hidden', isApec);
    });
    ['APEC_GUARDIOES', 'APEC_ESPADARTES'].forEach(k => {
      document.getElementById('mfVf' + k)?.classList.toggle('hidden', !isApec);
    });

    document.getElementById('mfDashPlatoonsNormal')?.classList.toggle('hidden', isApec);
    document.getElementById('mfDashPlatoonsApec')?.classList.toggle('hidden', !isApec);

    const allKeys = ['CHARLIE', 'BRAVO', 'ESPADARTES', 'APEC_GUARDIOES', 'APEC_ESPADARTES', 'SERVICO'];
    const activeKeys = getActivePlatoonKeys();
    allKeys.forEach(k => {
      const blk = document.getElementById('mfBlk' + k);
      if (!blk) return;
      const allowed = activeKeys.includes(k);
      const focused = (platoonFocus === 'ALL' || platoonFocus === k);
      blk.classList.toggle('hidden', !(allowed && focused));
      blk.style.display = (allowed && focused) ? 'block' : 'none';
    });
  }

  function setFocus(focus) {
    if (platoonFocus === focus && focus !== 'ALL') focus = 'ALL';
    const activeKeys = getActivePlatoonKeys();
    if (focus !== 'ALL' && !activeKeys.includes(focus)) focus = 'ALL';
    platoonFocus = focus;

    ['ALL', 'CHARLIE', 'BRAVO', 'ESPADARTES', 'APEC_GUARDIOES', 'APEC_ESPADARTES', 'SERVICO'].forEach(k => {
      const btn = document.getElementById(k === 'ALL' ? 'mfVfAll' : `mfVf${k}`);
      if (btn) btn.classList.toggle('active', k === focus);
    });

    syncFormationVisibility();
    adjustScale();
  }

  function adjustScale() {
    const wrapOuter = document.getElementById('mfExportContainer');
    const wrapper = document.getElementById('mfWrapper');
    const board = document.getElementById('mfBoard');
    if (!wrapper || !board) return;

    if (forceExportPanorama) {
      if (wrapOuter) wrapOuter.classList.remove('is-compact-view');
      board.classList.remove('compact-board', 'single-platoon-mode');
      board.style.transform = 'scale(1)';
      board.style.width = formationMode === 'apec' ? '1120px' : '1330px';
      board.style.marginBottom = '0';
      return;
    }

    if (platoonFocus !== 'ALL') {
      if (wrapOuter) wrapOuter.classList.add('is-compact-view');
      board.classList.remove('compact-board');
      board.classList.add('single-platoon-mode');
      board.style.transform = 'none';
      board.style.width = '';
      board.style.marginBottom = '0';
      return;
    }

    board.classList.remove('single-platoon-mode');
    const isCompact = window.innerWidth <= 1024;
    board.classList.toggle('compact-board', isCompact);
    if (wrapOuter) wrapOuter.classList.toggle('is-compact-view', isCompact);

    const availW = Math.max(wrapper.clientWidth - 4, 280);
    const baseW = isCompact ? (formationMode === 'apec' ? 600 : 806) : (formationMode === 'apec' ? 1120 : 1330);
    board.style.width = `${baseW}px`;

    if (availW < baseW) {
      const sc = availW / baseW;
      board.style.transform = `scale(${sc})`;
      board.style.marginBottom = `-${Math.round((1 - sc) * board.offsetHeight)}px`;
    } else {
      board.style.transform = 'scale(1)';
      board.style.marginBottom = '0';
    }
  }

  function showSubTab(target) {
    subTab = target || 'croqui';
    state.alunoDiaSubTab = subTab;
    if (typeof savePersistentSession === 'function') savePersistentSession();
    const isCroqui = subTab === 'croqui';
    const isLivre = subTab === 'livre';
    const isWhats = subTab === 'relatorio';
    const isCompleto = subTab === 'completo';
    document.getElementById('mfStickyControls')?.classList.toggle('hidden', !isCroqui);
    document.getElementById('mfExportContainer')?.classList.toggle('hidden', !isCroqui);
    document.getElementById('mfLivreArea')?.classList.toggle('hidden', !isLivre);
    document.getElementById('mfRelatorioArea')?.classList.toggle('hidden', !isWhats);
    document.getElementById('rsAppRoot')?.classList.toggle('hidden', !isCompleto);
    document.getElementById('mfNavCroqui')?.classList.toggle('active', isCroqui);
    document.getElementById('mfNavLivre')?.classList.toggle('active', isLivre);
    document.getElementById('mfNavRelatorio')?.classList.toggle('active', isWhats);
    document.getElementById('mfNavCompleto')?.classList.toggle('active', isCompleto);
    if (isWhats) generateParte();
    else if (isCroqui) setTimeout(adjustScale, 40);
    else if (isLivre && window.SIGABM_CroquiLivre) window.SIGABM_CroquiLivre.render();
    else if (isCompleto && window.SIGABM_RelatorioServico && typeof window.SIGABM_RelatorioServico.ensureInit === 'function') {
      window.SIGABM_RelatorioServico.ensureInit();
    }
  }

  function setFormationMode(mode) {
    formationMode = mode === 'apec' ? 'apec' : 'normal';
    platoonFocus = 'ALL';
    ['ALL', 'CHARLIE', 'BRAVO', 'ESPADARTES', 'APEC_GUARDIOES', 'APEC_ESPADARTES', 'SERVICO'].forEach(k => {
      const btn = document.getElementById(k === 'ALL' ? 'mfVfAll' : `mfVf${k}`);
      if (btn) btn.classList.toggle('active', k === 'ALL');
    });
    syncFormationVisibility();
    renderCroqui();
  }

  function openApecQuickModal() {
    const m = document.getElementById('mfApecQuickModal');
    if (m) m.style.display = 'flex';
    renderApecQuickList();
  }

  function closeApecQuickModal() {
    const m = document.getElementById('mfApecQuickModal');
    if (m) m.style.display = 'none';
  }

  function renderApecQuickList() {
    const listEl = document.getElementById('mfApecQuickList');
    if (!listEl) return;
    const q = (document.getElementById('mfApecSearchInput')?.value || '').trim().toUpperCase();
    const filtered = baseAlunos.filter(a => !q || a.guerra.toUpperCase().includes(q) || a.num.includes(q));
    listEl.innerHTML = filtered.map(a => {
      const checked = apecados[a.num] !== undefined;
      const grp = a.pel === 'ESPADARTES' ? 'Espadartes' : 'Guardiões';
      return `<label class="flex items-center justify-between gap-2 py-1.5 px-2 hover:bg-slate-50 cursor-pointer">
        <span class="flex items-center gap-2 font-bold text-slate-900">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.SIGABM_AlunoDia.toggleApecQuick('${a.num}')" class="w-4 h-4 accent-[#991b1b]" />
          <span class="mono-num text-slate-500">Nº ${a.num}</span>
          <span>${a.guerra}</span>
        </span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${grp}</span>
      </label>`;
    }).join('');
  }

  function toggleApecQuick(num) {
    if (apecados[num] !== undefined) delete apecados[num];
    else apecados[num] = '';
    renderCroqui();
    saveState(true);
  }

  function updateCmd() {
    const alDia = document.getElementById('mfSelAlDia')?.value || '';
    const adj = document.getElementById('mfSelAdj')?.value || '';
    const cmt = document.getElementById('mfSelCmt')?.value || '';

    [alDia, adj, cmt].forEach(num => {
      if (!num) return;
      const cad = baseAlunos.find(a => a.num === num);
      if (cad && xerifes[cad.pel] === num) xerifes[cad.pel] = null;
      if (apecXerifes.APEC_GUARDIOES === num) apecXerifes.APEC_GUARDIOES = '';
      if (apecXerifes.APEC_ESPADARTES === num) apecXerifes.APEC_ESPADARTES = '';
    });

    const oAl = baseAlunos.find(a => a.num === alDia);
    const oAd = baseAlunos.find(a => a.num === adj);
    const oCm = baseAlunos.find(a => a.num === cmt);

    const lAl = document.getElementById('mfLblAlDia');
    const lAd = document.getElementById('mfLblAdj');
    const lCm = document.getElementById('mfLblCmt');
    if (lAl) lAl.textContent = oAl ? `Nº ${oAl.num} ${oAl.guerra}` : 'Não designado';
    if (lAd) lAd.textContent = oAd ? `Nº ${oAd.num} ${oAd.guerra}` : 'Não designado';
    if (lCm) lCm.textContent = oCm ? `Nº ${oCm.num} ${oCm.guerra}` : 'Não designado';

    updateSignature();
    renderCroqui();
    saveState(true);
  }

  function renderCroqui() {
    const alDiaVal = document.getElementById('mfSelAlDia')?.value || '';
    const adjVal = document.getElementById('mfSelAdj')?.value || '';
    const cmtVal = document.getElementById('mfSelCmt')?.value || '';
    const isApecMode = formationMode === 'apec';

    let htmlAlDia = '';
    let htmlAdj = '';
    const blocos = {
      ESPADARTES: { forma: [], fora: [] },
      BRAVO: { forma: [], fora: [] },
      CHARLIE: { forma: [], fora: [] },
      APEC_GUARDIOES: { forma: [], fora: [] },
      APEC_ESPADARTES: { forma: [], fora: [] },
      SERVICO: { xerife: '', forma: [], posto: [] }
    };
    const count = {
      totPrevisto: 0, totForma: 0, totServico: 0, totFora: 0,
      espF: 0, espS: 0, espB: 0,
      brvF: 0, brvS: 0, brvB: 0,
      chaF: 0, chaS: 0, chaB: 0,
      apcGPrev: 0, apcGF: 0, apcGS: 0, apcGB: 0,
      apcEPrev: 0, apcEF: 0, apcES: 0, apcEB: 0
    };

    let htmlBaixas = '', htmlMissoes = '', htmlPostos = '', htmlObs = '';
    const svArray = { alDia: '', adj: '', cmt: '', sents: [] };

    const espadimSvg = `<span class="mf-espadim-badge" title="Espadim D. Pedro II">
      <svg viewBox="0 0 28 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-14 14 32)">
          <ellipse cx="14" cy="5.5" rx="4.2" ry="3.6" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/>
          <rect x="11.2" y="8.5" width="5.6" height="14.5" rx="2.2" fill="#dc2626" stroke="#7f1d1d" stroke-width="0.9"/>
          <path d="M3 24.2C6.5 22.2 10.2 22.5 14 22.5C17.8 22.5 21.5 22.2 25 24.2C22.2 26.3 18.2 26.2 14 26.2C9.8 26.2 5.8 26.3 3 24.2Z" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/>
          <polygon points="11.8,27.5 16.2,27.5 15.2,57 14,61.5 12.8,57" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>
        </g>
      </svg>
    </span>`;

    baseAlunos.forEach(a => {
      const isAlDia = a.num === alDiaVal;
      const isAdj = a.num === adjVal;
      const isCmt = a.num === cmtVal;
      const isCmd = isAlDia || isAdj || isCmt;
      const isSentinela = sentinelas.includes(a.num);
      const isServicoGeral = isCmd || isSentinela;
      const isApecado = apecados[a.num] !== undefined;

      if (isApecMode && !isServicoGeral && !isApecado) {
        return;
      }

      let st = estado[a.num] || 'FORMA';
      if (isCmd && !['BAIXADO / S.M.', 'MISSÃO / DESTACADO', 'FORMA_OBS'].includes(st)) {
        st = 'SERVIÇO';
      }

      let cor = '';
      if (st === 'MISSÃO / DESTACADO') cor = 'st-florestal';
      else if (st === 'BAIXADO / S.M.') cor = 'st-incendio';
      else if (st === 'POSTO DE SERVIÇO') cor = 'st-posto';
      else if (isServicoGeral) cor = 'st-servico';

      if (st === 'FORMA_OBS') {
        cor += (isServicoGeral ? ' st-servico st-obs-forma' : ' st-obs-forma');
      }

      const extraCls = isAlDia ? 'box-aldia' : (isAdj ? 'box-adj' : (isCmt ? 'box-cmt' : ''));
      const roleTag = isAlDia
        ? '<span class="mf-cmd-tag">AL. DIA</span>'
        : (isAdj ? '<span class="mf-cmd-tag">ADJUNTO</span>' : (isCmt ? '<span class="mf-cmd-tag">CMT GDA</span>' : ''));
      const obsCorner = st === 'FORMA_OBS' ? '<span class="mf-badge-obs">OBS</span>' : '';
      const apcCorner = isApecado ? '<span class="mf-badge-apc">APC</span>' : '';

      const box = `<div class="mf-aluno-box ${cor} ${extraCls}" onclick="window.SIGABM_AlunoDia.openCadetModal('${a.num}')">
        ${isAlDia ? espadimSvg : ''}
        ${obsCorner}
        ${apcCorner}
        ${roleTag}
        <span class="num mono-num">${a.num}</span>
        <span class="nome">${a.guerra}</span>
      </div>`;

      const p = a.pel;
      const hasAltFora = st === 'MISSÃO / DESTACADO' || st === 'BAIXADO / S.M.';
      const isFormaObs = st === 'FORMA_OBS';
      const motTxt = motivos[a.num] ? `<small>${motivos[a.num]}</small>` : '';

      count.totPrevisto++;

      if (hasAltFora) {
        if (st === 'BAIXADO / S.M.') htmlBaixas += `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span>${motTxt}</div>`;
        if (st === 'MISSÃO / DESTACADO') htmlMissoes += `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span>${motTxt}</div>`;
      } else if (isFormaObs) {
        htmlObs += `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span><small>Em forma: ${motivos[a.num] || 'Passando mal / S.M.'}</small></div>`;
      }

      if (isServicoGeral) {
        count.totServico++;
        const lbl = hasAltFora ? ` - ${st.split('/')[0].trim()}` : (isFormaObs ? ' - Obs (Em Forma)' : '');
        let permInfo = '';
        if (permutas[a.num]) {
          const subCad = baseAlunos.find(x => x.num === permutas[a.num]);
          if (subCad) permInfo = `<small>Permuta c/ Nº ${subCad.num} ${subCad.guerra}</small>`;
        }
        if (isAlDia) {
          htmlAlDia = box;
          if (hasAltFora) count.totFora++; else count.totForma++;
          svArray.alDia = `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Aluno Dia${lbl}${permInfo}</div>`;
        } else if (isAdj) {
          htmlAdj = box;
          if (hasAltFora) count.totFora++; else count.totForma++;
          svArray.adj = `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Adjunto${lbl}${permInfo}</div>`;
        } else if (isCmt) {
          blocos.SERVICO.xerife = box;
          if (hasAltFora) count.totFora++; else count.totForma++;
          svArray.cmt = `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Cmt Gda${lbl}${permInfo}</div>`;
        } else if (isSentinela) {
          if (st === 'POSTO DE SERVIÇO') {
            blocos.SERVICO.posto.push(box);
            htmlPostos += `<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span></div>`;
            svArray.sents.push(`<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Sentinela (Posto)${permInfo}</div>`);
          } else if (hasAltFora) {
            blocos.SERVICO.posto.push(box);
            count.totFora++;
            svArray.sents.push(`<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Sentinela${lbl}${permInfo}</div>`);
          } else {
            blocos.SERVICO.forma.push(box);
            count.totForma++;
            svArray.sents.push(`<div class="mf-alt-item">Nº ${a.num} <span>${a.guerra}</span> - Sentinela${lbl}${permInfo}</div>`);
          }
        }
        if (p === 'ESPADARTES') { count.espS++; if (isApecado) { count.apcEPrev++; count.apcES++; } }
        else if (p === 'BRAVO') { count.brvS++; if (isApecado) { count.apcGPrev++; count.apcGS++; } }
        else if (p === 'CHARLIE') { count.chaS++; if (isApecado) { count.apcGPrev++; count.apcGS++; } }
      } else {
        const targetKey = isApecMode
          ? (p === 'ESPADARTES' ? 'APEC_ESPADARTES' : 'APEC_GUARDIOES')
          : p;
        const targetXerife = isApecMode ? apecXerifes[targetKey] : xerifes[p];

        if (isApecMode) {
          if (p === 'ESPADARTES') count.apcEPrev++;
          else count.apcGPrev++;
        }

        if (st === 'FORMA' || st === 'FORMA_OBS') {
          count.totForma++;
          if (targetXerife === a.num) blocos[targetKey].forma.unshift(box);
          else blocos[targetKey].forma.push(box);
          if (isApecMode) {
            if (p === 'ESPADARTES') count.apcEF++; else count.apcGF++;
          } else {
            if (p === 'ESPADARTES') count.espF++; else if (p === 'BRAVO') count.brvF++; else if (p === 'CHARLIE') count.chaF++;
          }
        } else {
          count.totFora++;
          blocos[targetKey].fora.push(box);
          if (isApecMode) {
            if (p === 'ESPADARTES') count.apcEB++; else count.apcGB++;
          } else {
            if (p === 'ESPADARTES') count.espB++; else if (p === 'BRAVO') count.brvB++; else if (p === 'CHARLIE') count.chaB++;
          }
        }
      }
    });

    const htmlServicos = [svArray.alDia, svArray.adj, svArray.cmt, ...svArray.sents].filter(Boolean).join('');
    const emptyPh = '<div class="mf-alt-item" style="opacity:0.65;">Nenhum</div>';

    const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };

    setHtml('mfColServico', htmlServicos || emptyPh);
    setHtml('mfColPostos', htmlPostos || emptyPh);
    setHtml('mfColBaixas', htmlBaixas || emptyPh);
    setHtml('mfColMissoes', htmlMissoes || emptyPh);
    setHtml('mfColObs', htmlObs || emptyPh);

    setHtml('mfCompactLists', `
      <div class="mf-side-panel" style="width:100%;">
        <div class="mf-alt-col"><div class="mf-alt-title t-servico">EFETIVO DE SERVIÇO</div>${htmlServicos || emptyPh}</div>
        <div class="mf-alt-col"><div class="mf-alt-title t-posto">POSTOS (FORA DE FORMA)</div>${htmlPostos || emptyPh}</div>
      </div>
      <div class="mf-side-panel" style="width:100%;">
        <div class="mf-alt-col"><div class="mf-alt-title t-baixa">BAIXADOS / FALTAS</div>${htmlBaixas || emptyPh}</div>
        <div class="mf-alt-col"><div class="mf-alt-title t-missao">MISSÃO / DESTACADOS</div>${htmlMissoes || emptyPh}</div>
        <div class="mf-alt-col"><div class="mf-alt-title t-obs">EM FORMA (COM OBSERVAÇÃO)</div>${htmlObs || emptyPh}</div>
      </div>
    `);

    setTxt('mfTotPrevisto', isApecMode ? count.totPrevisto : 66);
    setTxt('mfTotForma', count.totForma);
    setTxt('mfTotServico', count.totServico);
    setTxt('mfTotFora', count.totFora);
    setTxt('mfEspF', count.espF); setTxt('mfEspS', count.espS); setTxt('mfEspB', count.espB);
    setTxt('mfBrvF', count.brvF); setTxt('mfBrvS', count.brvS); setTxt('mfBrvB', count.brvB);
    setTxt('mfChaF', count.chaF); setTxt('mfChaS', count.chaS); setTxt('mfChaB', count.chaB);
    setTxt('mfApcGPrev', count.apcGPrev); setTxt('mfApcGF', count.apcGF); setTxt('mfApcGS', count.apcGS); setTxt('mfApcGB', count.apcGB);
    setTxt('mfApcEPrev', count.apcEPrev); setTxt('mfApcEF', count.apcEF); setTxt('mfApcES', count.apcES); setTxt('mfApcEB', count.apcEB);

    setHtml('mfCmdFrente', htmlAlDia + htmlAdj);

    const buildPlatoon = (pel) => {
      const xerife = blocos[pel].forma.length > 0 ? blocos[pel].forma[0] : '';
      const tropa = (blocos[pel].forma.length > 1 ? blocos[pel].forma.slice(1).join('') : '') + blocos[pel].fora.join('');
      const totalInBlk = blocos[pel].forma.length + blocos[pel].fora.length;
      const fileiras = Math.ceil(totalInBlk / 3);
      return { xerife, tropa, fileiras, totalInBlk };
    };

    const esp = buildPlatoon('ESPADARTES');
    setHtml('mfXerifeEspadartes', esp.xerife);
    setHtml('mfTropaEspadartes', esp.tropa);
    setTxt('mfFilEspadartes', `${esp.fileiras} Fileiras`);

    const brv = buildPlatoon('BRAVO');
    setHtml('mfXerifeBravo', brv.xerife);
    setHtml('mfTropaBravo', brv.tropa);
    setTxt('mfFilBravo', `${brv.fileiras} Fileiras`);

    const cha = buildPlatoon('CHARLIE');
    setHtml('mfXerifeCharlie', cha.xerife);
    setHtml('mfTropaCharlie', cha.tropa);
    setTxt('mfFilCharlie', `${cha.fileiras} Fileiras`);

    const apcG = buildPlatoon('APEC_GUARDIOES');
    setHtml('mfXerifeApecGuardioes', apcG.xerife);
    setHtml('mfTropaApecGuardioes', apcG.tropa || '<span class="col-span-3 text-[10px] text-slate-400 py-3">Sem apecados</span>');
    setTxt('mfFilApecGuardioes', `${apcG.fileiras} Fil. (${apcG.totalInBlk})`);

    const apcE = buildPlatoon('APEC_ESPADARTES');
    setHtml('mfXerifeApecEspadartes', apcE.xerife);
    setHtml('mfTropaApecEspadartes', apcE.tropa || '<span class="col-span-3 text-[10px] text-slate-400 py-3">Sem apecados</span>');
    setTxt('mfFilApecEspadartes', `${apcE.fileiras} Fil. (${apcE.totalInBlk})`);

    setHtml('mfXerifeServico', blocos.SERVICO.xerife);
    setHtml('mfTropaServico', blocos.SERVICO.forma.join('') + blocos.SERVICO.posto.join(''));
    setTxt('mfFilServico', `${blocos.SERVICO.forma.length + blocos.SERVICO.posto.length} Fil.`);

    const apecCountPill = document.getElementById('mfApecCountPill');
    if (apecCountPill) apecCountPill.textContent = String(Object.keys(apecados).length);

    syncFormationVisibility();
    setTimeout(adjustScale, 40);
  }

  function updateApecadoUI(num) {
    const btn = document.getElementById('mfBtnApc');
    const inp = document.getElementById('mfInpApcObs');
    if (!btn || !inp) return;
    const isApc = apecados[num] !== undefined;
    btn.classList.toggle('active', isApc);
    btn.className = isApc
      ? 'w-full py-1.5 px-2.5 rounded border border-red-700 bg-[#991b1b] text-white text-[10px] font-bold uppercase cursor-pointer'
      : 'w-full py-1.5 px-2.5 rounded border border-slate-400 bg-white text-slate-900 text-[10px] font-bold uppercase cursor-pointer';
    btn.textContent = isApc ? 'CONSTA NA LISTA DE APECADOS (ATIVO)' : 'NÃO CONSTA NA LISTA DE APECADOS';
    inp.classList.toggle('hidden', !isApc);
    inp.value = isApc && typeof apecados[num] === 'string' ? apecados[num] : '';
  }

  function openCadetModal(num) {
    selecaoAtual = num;
    const a = baseAlunos.find(x => x.num === num);
    if (!a) return;
    const st = estado[num] || 'FORMA';
    const alDiaVal = document.getElementById('mfSelAlDia')?.value || '';
    const adjVal = document.getElementById('mfSelAdj')?.value || '';
    const cmtVal = document.getElementById('mfSelCmt')?.value || '';
    const isAlDia = num === alDiaVal;
    const isAdj = num === adjVal;
    const isCmt = num === cmtVal;
    const isCmd = isAlDia || isAdj || isCmt;
    const isSentinela = sentinelas.includes(num);
    const isServicoGeral = isCmd || isSentinela;

    document.getElementById('mfInpMotivo').value = motivos[num] || '';
    document.getElementById('mfBoxPermuta').classList.toggle('hidden', !isServicoGeral);
    document.getElementById('mfSelPermuta').value = permutas[num] || '';
    updateApecadoUI(num);

    ['mfActionsForma', 'mfActionsServico', 'mfActionsPosto', 'mfActionsFora', 'mfActionsCmd'].forEach(id => {
      document.getElementById(id)?.classList.add('hidden');
    });

    const nomeEl = document.getElementById('mfModalNome');
    if (isCmd) {
      const roleLbl = isAlDia ? 'Aluno de Dia (Ouro)' : (isAdj ? 'Adjunto (Prata)' : 'Comandante da Guarda (Bronze)');
      nomeEl.innerHTML = `Nº ${a.num} - ${a.guerra}<br><small class="text-slate-500 font-bold">${roleLbl}</small>`;
      document.getElementById('mfActionsCmd')?.classList.remove('hidden');
    } else {
      nomeEl.textContent = `Nº ${a.num} - ${a.guerra}`;
      if (isSentinela) {
        if (['POSTO DE SERVIÇO', 'BAIXADO / S.M.', 'MISSÃO / DESTACADO'].includes(st)) {
          document.getElementById('mfActionsPosto')?.classList.remove('hidden');
        } else {
          document.getElementById('mfActionsServico')?.classList.remove('hidden');
        }
      } else if (['MISSÃO / DESTACADO', 'BAIXADO / S.M.', 'FORMA_OBS'].includes(st)) {
        document.getElementById('mfActionsFora')?.classList.remove('hidden');
      } else {
        document.getElementById('mfActionsForma')?.classList.remove('hidden');
      }
    }
    document.getElementById('mfCadetModal').style.display = 'flex';
  }

  function closeCadetModal() {
    saveMotivoDraft();
    renderCroqui();
    saveState(true);
    const m = document.getElementById('mfCadetModal');
    if (m) m.style.display = 'none';
  }

  function setQuickMotivo(txt) {
    const inp = document.getElementById('mfInpMotivo');
    if (inp) { inp.value = txt; saveMotivoDraft(); }
  }

  function saveMotivoDraft() {
    if (!selecaoAtual) return;
    const val = (document.getElementById('mfInpMotivo')?.value || '').trim();
    if (val) motivos[selecaoAtual] = val;
    else delete motivos[selecaoAtual];
  }

  function savePermuta() {
    if (!selecaoAtual) return;
    const val = document.getElementById('mfSelPermuta')?.value || '';
    if (val && val !== selecaoAtual) permutas[selecaoAtual] = val;
    else delete permutas[selecaoAtual];
    renderCroqui();
    saveState(true);
  }

  function toggleApecado() {
    if (!selecaoAtual) return;
    if (apecados[selecaoAtual] !== undefined) delete apecados[selecaoAtual];
    else apecados[selecaoAtual] = '';
    updateApecadoUI(selecaoAtual);
    renderCroqui();
    saveState(true);
  }

  function saveApcObs() {
    if (!selecaoAtual || apecados[selecaoAtual] === undefined) return;
    apecados[selecaoAtual] = (document.getElementById('mfInpApcObs')?.value || '').trim();
  }

  function confirmAndCloseModal() {
    saveMotivoDraft();
    renderCroqui();
    saveState(true);
    const m = document.getElementById('mfCadetModal');
    if (m) m.style.display = 'none';
  }

  function setStatus(st) {
    if (!selecaoAtual) return;
    saveMotivoDraft();
    if (st === 'SERVIÇO' || st === 'POSTO DE SERVIÇO') {
      if (!sentinelas.includes(selecaoAtual)) sentinelas.push(selecaoAtual);
      estado[selecaoAtual] = st;
    } else if (st === 'REMOVER_SERVICO') {
      sentinelas = sentinelas.filter(x => x !== selecaoAtual);
      delete permutas[selecaoAtual];
      estado[selecaoAtual] = 'FORMA';
    } else if (st === 'FORMA') {
      estado[selecaoAtual] = 'FORMA';
      delete motivos[selecaoAtual];
    } else if (st === 'FORMA_OBS') {
      estado[selecaoAtual] = 'FORMA_OBS';
      if (!motivos[selecaoAtual]) motivos[selecaoAtual] = 'Passando mal / S.M.';
    } else {
      estado[selecaoAtual] = st;
    }
    renderCroqui();
    saveState(true);
    const m = document.getElementById('mfCadetModal');
    if (m) m.style.display = 'none';
  }

  function setXerife() {
    if (!selecaoAtual) return;
    const a = baseAlunos.find(x => x.num === selecaoAtual);
    if (a) {
      xerifes[a.pel] = selecaoAtual;
      if (a.pel === 'ESPADARTES') apecXerifes.APEC_ESPADARTES = selecaoAtual;
      else apecXerifes.APEC_GUARDIOES = selecaoAtual;
    }
    renderCroqui();
    saveState(true);
    const m = document.getElementById('mfCadetModal');
    if (m) m.style.display = 'none';
  }

  function openResetModal() {
    const m = document.getElementById('mfResetModal');
    if (m) m.style.display = 'flex';
  }

  function closeResetModal() {
    const m = document.getElementById('mfResetModal');
    if (m) m.style.display = 'none';
  }

  function confirmReset() {
    baseAlunos.forEach(a => { estado[a.num] = 'FORMA'; });
    sentinelas = [];
    motivos = {};
    permutas = {};
    apecados = {};
    xerifes = { ESPADARTES: '01', BRAVO: '31', CHARLIE: '50' };
    apecXerifes = { APEC_GUARDIOES: '', APEC_ESPADARTES: '' };
    const sAl = document.getElementById('mfSelAlDia');
    const sAd = document.getElementById('mfSelAdj');
    const sCm = document.getElementById('mfSelCmt');
    if (sAl) sAl.value = '';
    if (sAd) sAd.value = '';
    if (sCm) sCm.value = '';
    closeResetModal();
    setFocus('ALL');
    updateCmd();
    if (typeof showToast === 'function') showToast('Mapa de Força reiniciado.');
  }

  function generateParte() {
    const guardioesAlts = [];
    const espadartesAlts = [];
    const plantonistas = [];
    const servicoAlts = [];
    const apecadosList = [];

    const alDiaNum = document.getElementById('mfSelAlDia')?.value || '';
    const adjNum = document.getElementById('mfSelAdj')?.value || '';
    const cmtNum = document.getElementById('mfSelCmt')?.value || '';

    const alDia = baseAlunos.find(a => a.num === alDiaNum);
    const txtAlDia = alDia ? alDia.rel_format : 'Não designado';
    const adj = baseAlunos.find(a => a.num === adjNum);
    const txtAdj = adj ? adj.rel_format : 'Não designado';
    const cmt = baseAlunos.find(a => a.num === cmtNum);
    const txtCmt = cmt ? cmt.rel_format : 'Não designado';

    baseAlunos.forEach(a => {
      const st = estado[a.num] || 'FORMA';
      const isAlDia = a.num === alDiaNum;
      const isAdj = a.num === adjNum;
      const isCmt = a.num === cmtNum;
      const isCmd = isAlDia || isAdj || isCmt;
      const isSentinela = sentinelas.includes(a.num);
      const isServicoGeral = isCmd || isSentinela;
      const formatado = a.rel_format;
      const mot = motivos[a.num] || '';

      if (apecados[a.num] !== undefined) {
        const obsApc = apecados[a.num] ? ` - ${apecados[a.num]}` : '';
        apecadosList.push(` • ${formatado}${obsApc}`);
      }

      if (isServicoGeral) {
        let role = 'Sentinela';
        if (isAlDia) role = 'Aluno(a) de dia';
        else if (isAdj) role = 'Adjunto(a)';
        else if (isCmt) role = 'Cmt. da guarda';

        if (permutas[a.num]) {
          const subCad = baseAlunos.find(x => x.num === permutas[a.num]);
          if (subCad) servicoAlts.push(` • ${formatado} - (${role} - Permuta com o(a) ${subCad.rel_format})`);
        }

        if (st === 'MISSÃO / DESTACADO' || st === 'BAIXADO / S.M.') {
          servicoAlts.push(` • ${formatado} - (${role})${mot ? ` - ${mot}` : ' - '}`);
        } else if (st === 'FORMA_OBS') {
          servicoAlts.push(` • ${formatado} - (${role} - Em forma: ${mot || 'Passando mal / S.M.'})`);
          if (!isCmd) plantonistas.push(` • ${formatado}`);
        } else if (!isCmd) {
          plantonistas.push(` • ${formatado}`);
        }
      } else if (st === 'BAIXADO / S.M.' || st === 'MISSÃO / DESTACADO') {
        const str = ` • ${formatado}${mot ? ` - ${mot}` : ' - '}`;
        if (a.pel === 'ESPADARTES') espadartesAlts.push(str);
        else guardioesAlts.push(str);
      } else if (st === 'FORMA_OBS') {
        const str = ` • ${formatado} - Em forma (${mot || 'Passando mal / S.M.'})`;
        if (a.pel === 'ESPADARTES') espadartesAlts.push(str);
        else guardioesAlts.push(str);
      }
    });

    const dataHoje = new Date().toLocaleDateString('pt-BR');
    const txt = `Permissão, Senhor! Segue relatório de assunção de serviço.

*Apresentação efetivo de serviço ${dataHoje}.*

*Aluno(a) de dia:*
 • ${txtAlDia}

*Adjunto(a) do(a) Aluno(a) de dia:*
 • ${txtAdj}

*Comandante da guarda:*
 • ${txtCmt}

*Plantonistas:*
${plantonistas.length > 0 ? plantonistas.join('\n') : ' • Sem plantonistas.'}

*Alterações do efetivo de serviço:*
${servicoAlts.length > 0 ? servicoAlts.join('\n\n') : ' • Sem alterações.'}

*Alterações do 1° CFO ESPADARTES:*
${espadartesAlts.length > 0 ? espadartesAlts.join('\n\n') : ' • Sem alterações.'}

*Alterações do 1° CFO GUARDIÕES:*
${guardioesAlts.length > 0 ? guardioesAlts.join('\n\n') : ' • Sem alterações.'}

*Lista dos Apecados 1º CFO. ESPADARTES E GUARDIÕES:*
${apecadosList.length > 0 ? apecadosList.join('\n') : '- Não consta.'}`;

    const ta = document.getElementById('mfTextoParte');
    if (ta) ta.value = txt;
  }

  function copyParte() {
    const el = document.getElementById('mfTextoParte');
    if (!el) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.value).catch(() => { el.select(); document.execCommand('copy'); });
    } else {
      el.select();
      document.execCommand('copy');
    }
    if (typeof showToast === 'function') showToast('Relatório de assunção copiado.');
  }

  function exportPng() {
    if (typeof html2canvas === 'undefined') return;
    const dataHoje = new Date().toLocaleDateString('pt-BR');
    const horaHoje = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const prevFocus = platoonFocus;
    setFocus('ALL');
    forceExportPanorama = true;
    renderCroqui();
    updateSignature();

    const hdr = document.getElementById('mfExportHeader');
    const ftr = document.getElementById('mfExportFooter');
    const dlbl = document.getElementById('mfExportDateLabel');
    if (dlbl) dlbl.textContent = `GERADO EM: ${dataHoje} ÀS ${horaHoje} HORAS${formationMode === 'apec' ? ' • DISPOSITIVO APEC (FIM DE SEMANA)' : ''}`;
    if (hdr) hdr.style.display = 'flex';
    if (ftr) ftr.style.display = 'block';

    html2canvas(document.getElementById('mfExportContainer'), {
      backgroundColor: '#eef2f6',
      scale: 2,
      useCORS: true
    }).then(canvas => {
      if (hdr) hdr.style.display = 'none';
      if (ftr) ftr.style.display = 'none';
      forceExportPanorama = false;
      setFocus(prevFocus);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Mapa_de_Forca_${formationMode === 'apec' ? 'APEC_' : 'ABM_'}${dataHoje.replace(/\//g, '-')}.png`;
      link.href = dataUrl;
      link.click();

      if (typeof uploadArquivoToSigabmDrive === 'function' && state.cloudWebhookUrl) {
        uploadArquivoToSigabmDrive({
          caminhoPastas: ['09_Aluno_de_Dia_Mapa_de_Forca', dataHoje.split('/').reverse().join('-').slice(0, 7)],
          nomeArquivo: `Mapa_de_Forca_${formationMode === 'apec' ? 'APEC_' : 'ABM_'}${dataHoje.replace(/\//g, '-')}.png`,
          base64DataUrl: dataUrl
        }).catch(() => {});
      }
    });
  }

  function ensureInit() {
    initSelects();
    if (!initialized) {
      loadLocalState();
      initialized = true;
      window.addEventListener('resize', adjustScale);
    }
    updateCmd();
  }

  return {
    ensureInit,
    showSubTab,
    setFormationMode,
    openApecQuickModal,
    closeApecQuickModal,
    renderApecQuickList,
    toggleApecQuick,
    getBaseAlunos: () => baseAlunos,
    toggleCmdConfig,
    setFocus,
    updateCmd,
    openCadetModal,
    closeCadetModal,
    setQuickMotivo,
    saveMotivoDraft,
    savePermuta,
    toggleApecado,
    saveApcObs,
    confirmAndCloseModal,
    setStatus,
    setXerife,
    openResetModal,
    closeResetModal,
    confirmReset,
    generateParte,
    copyParte,
    exportPng,
    getCloudSnapshot: getCompactCloudSnapshot,
    getReportBridgeData: getCompactCloudSnapshot,
    reloadForCurrentUser: () => {
      initSelects();
      loadLocalState();
      if (initialized) updateCmd();
    },
    applyCloudSnapshot: (snap) => {
      initSelects();
      applySnapshotObj(snap, true);
      if (initialized) updateCmd();
    }
  };
})();

window.SIGABM_CroquiLivre = (() => {
  const STORAGE_KEY = 'sigabm_croqui_livre_v2';
  let clState = {
    title: 'DISPOSITIVO DE TROPA - MISSÃO EXTERNA',
    cmd: '',
    platoons: [
      { id: 'pl_1', name: '1º PELOTÃO', cols: 3, xerifeId: null, members: [] }
    ]
  };
  let activeAddPlatoonId = null;
  let activeActionTarget = null;
  let platoonFocus = 'ALL';

  function getRankPriority(rankRaw) {
    const r = String(rankRaw || '').toUpperCase().replace(/\./g, '').trim();
    if (!r) return 99;
    if (/\bCEL\b/.test(r) && !/\bTEN\s*CEL\b/.test(r)) return 1;
    if (/\bTC\b|\bTEN\s*CEL\b/.test(r)) return 2;
    if (/\bMAJ\b/.test(r)) return 3;
    if (/\bCAP\b/.test(r)) return 4;
    if (/1[ºO°]?\s*TEN/.test(r)) return 5;
    if (/2[ºO°]?\s*TEN|\bTEN\b/.test(r)) return 6;
    if (/\bASP\b/.test(r)) return 7;
    if (/AL\s*OF|\bCAD\b/.test(r)) return 8;
    if (/\bST\b|SUB\s*TEN|SUBTEN/.test(r)) return 9;
    if (/1[ºO°]?\s*SGT/.test(r)) return 10;
    if (/2[ºO°]?\s*SGT/.test(r)) return 11;
    if (/3[ºO°]?\s*SGT|\bSGT\b/.test(r)) return 12;
    if (/\bCB\b|CABO/.test(r)) return 13;
    if (/\bSD\b|SOLDADO/.test(r)) return 14;
    return 50;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.platoons)) clState = parsed;
      }
    } catch (e) {}
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clState)); } catch (e) {}
  }

  function updateMeta() {
    const t = document.getElementById('clTitleInput');
    const c = document.getElementById('clCmdInput');
    if (t) clState.title = t.value.toUpperCase();
    if (c) clState.cmd = c.value.toUpperCase();
    save();
    renderHeaderOnly();
  }

  function renderHeaderOnly() {
    const ht = document.getElementById('clHeaderTitle');
    const cb = document.getElementById('clCmdBanner');
    const ct = document.getElementById('clCmdBannerText');
    if (ht) ht.textContent = (clState.title || 'DISPOSITIVO DE TROPA').toUpperCase();
    if (cb && ct) {
      if (clState.cmd && clState.cmd.trim()) {
        cb.classList.remove('hidden');
        ct.textContent = clState.cmd.trim().toUpperCase();
      } else {
        cb.classList.add('hidden');
      }
    }
  }

  function setFocus(focus) {
    if (platoonFocus === focus && focus !== 'ALL') focus = 'ALL';
    platoonFocus = focus;
    render();
  }

  function addPlatoon() {
    const n = clState.platoons.length + 1;
    clState.platoons.push({
      id: 'pl_' + Date.now() + '_' + n,
      name: `${n}º PELOTÃO`,
      cols: 3,
      xerifeId: null,
      members: []
    });
    save();
    render();
  }

  function removePlatoon(pid) {
    clState.platoons = clState.platoons.filter(p => p.id !== pid);
    if (platoonFocus === pid) platoonFocus = 'ALL';
    save();
    render();
  }

  function renamePlatoon(pid, val) {
    const p = clState.platoons.find(x => x.id === pid);
    if (p) {
      p.name = String(val || '').toUpperCase();
      save();
      renderDashboardsAndFilters();
    }
  }

  function setPlatoonCols(pid, cols) {
    const p = clState.platoons.find(x => x.id === pid);
    if (p) { p.cols = Math.max(1, Math.min(4, parseInt(cols, 10) || 3)); save(); render(); }
  }

  function openAddModal(pid) {
    activeAddPlatoonId = pid;
    const p = clState.platoons.find(x => x.id === pid);
    const ttl = document.getElementById('clAddModalTitle');
    if (ttl) ttl.textContent = `Adicionar Militares — ${p ? p.name : ''}`;
    const m = document.getElementById('clAddMemberModal');
    if (m) m.style.display = 'flex';
    renderAddModalList();
  }

  function closeAddModal() {
    const m = document.getElementById('clAddMemberModal');
    if (m) m.style.display = 'none';
  }

  function setQuickRank(rk) {
    const inp = document.getElementById('clExtRankInput');
    if (inp) { inp.value = rk.toUpperCase(); inp.focus(); }
  }

  function renderAddModalList() {
    const listEl = document.getElementById('clRosterList');
    const p = clState.platoons.find(x => x.id === activeAddPlatoonId);
    if (!listEl || !p) return;
    const base = window.SIGABM_AlunoDia?.getBaseAlunos ? window.SIGABM_AlunoDia.getBaseAlunos() : [];
    const q = (document.getElementById('clRosterSearchInput')?.value || '').trim().toUpperCase();
    const existingIds = new Set(p.members.map(m => m.id));
    const filtered = base.filter(a => !q || a.guerra.toUpperCase().includes(q) || a.num.includes(q) || a.pel.includes(q));
    listEl.innerHTML = filtered.map(a => {
      const id = 'abm_' + a.num;
      const checked = existingIds.has(id);
      return `<label class="flex items-center justify-between gap-2 py-1.5 px-2 hover:bg-slate-50 cursor-pointer">
        <span class="flex items-center gap-2 font-bold text-slate-900">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.SIGABM_CroquiLivre.toggleAbmMember('${a.num}')" class="w-4 h-4 accent-[#DA291C]" />
          <span class="text-[10px] font-bold text-[#DA291C]">AL OF BM</span>
          <span class="mono-num text-slate-500">Nº ${a.num}</span>
          <span>${a.guerra}</span>
        </span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${a.pel}</span>
      </label>`;
    }).join('');
  }

  function toggleAbmMember(num) {
    const p = clState.platoons.find(x => x.id === activeAddPlatoonId);
    const base = window.SIGABM_AlunoDia?.getBaseAlunos ? window.SIGABM_AlunoDia.getBaseAlunos() : [];
    const a = base.find(x => x.num === num);
    if (!p || !a) return;
    const id = 'abm_' + a.num;
    const idx = p.members.findIndex(m => m.id === id);
    if (idx >= 0) {
      p.members.splice(idx, 1);
      if (p.xerifeId === id) p.xerifeId = null;
    } else {
      p.members.push({ id, rank: 'AL OF BM', num: a.num, nome: a.guerra.toUpperCase(), status: 'FORMA', motivo: '' });
    }
    save();
    render();
  }

  function addExternalMember() {
    const p = clState.platoons.find(x => x.id === activeAddPlatoonId);
    const rankInp = document.getElementById('clExtRankInput');
    const numInp = document.getElementById('clExtNumInput');
    const nameInp = document.getElementById('clExtNameInput');
    if (!p || !nameInp) return;
    const nome = nameInp.value.trim().toUpperCase();
    const rank = (rankInp?.value || '').trim().toUpperCase() || 'BM';
    const num = (numInp?.value || '').trim().toUpperCase();
    if (!nome) return;
    p.members.push({ id: 'ext_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), rank, num, nome, status: 'FORMA', motivo: '' });
    if (numInp) numInp.value = '';
    nameInp.value = '';
    nameInp.focus();
    save();
    render();
  }

  function openActionModal(pid, mid) {
    const p = clState.platoons.find(x => x.id === pid);
    const m = p?.members.find(x => x.id === mid);
    if (!p || !m) return;
    activeActionTarget = { pid, mid };

    const ttl = document.getElementById('clActModalTitle');
    const sub = document.getElementById('clActModalSub');
    const motInp = document.getElementById('clActMotivoInput');
    const xerBtn = document.getElementById('clActBtnXerife');
    if (ttl) ttl.textContent = `${m.rank ? m.rank + ' ' : ''}${m.num ? 'Nº ' + m.num + ' ' : ''}${m.nome}`;
    if (sub) sub.textContent = `${p.name} • SITUAÇÃO: ${m.status}`;
    if (motInp) motInp.value = m.motivo || '';
    if (xerBtn) {
      const isXer = p.xerifeId === mid;
      xerBtn.textContent = isXer ? 'REMOVER DE XERIFE DO PELOTÃO' : 'DESIGNAR COMO XERIFE DO PELOTÃO';
    }
    const modal = document.getElementById('clMemberActionModal');
    if (modal) modal.style.display = 'flex';
  }

  function closeActionModal() {
    saveMotivoDraft();
    save();
    render();
    const modal = document.getElementById('clMemberActionModal');
    if (modal) modal.style.display = 'none';
  }

  function setQuickMotivo(txt) {
    const inp = document.getElementById('clActMotivoInput');
    if (inp) { inp.value = txt; saveMotivoDraft(); }
  }

  function saveMotivoDraft() {
    if (!activeActionTarget) return;
    const p = clState.platoons.find(x => x.id === activeActionTarget.pid);
    const m = p?.members.find(x => x.id === activeActionTarget.mid);
    if (!m) return;
    m.motivo = (document.getElementById('clActMotivoInput')?.value || '').trim();
  }

  function toggleXerife() {
    if (!activeActionTarget) return;
    const p = clState.platoons.find(x => x.id === activeActionTarget.pid);
    const m = p?.members.find(x => x.id === activeActionTarget.mid);
    if (!p || !m) return;
    saveMotivoDraft();
    if (p.xerifeId === m.id) p.xerifeId = null;
    else {
      p.xerifeId = m.id;
      if (!['FORMA', 'FORMA_OBS'].includes(m.status)) m.status = 'FORMA';
    }
    closeActionModal();
  }

  function setMemberStatus(st) {
    if (!activeActionTarget) return;
    const p = clState.platoons.find(x => x.id === activeActionTarget.pid);
    const m = p?.members.find(x => x.id === activeActionTarget.mid);
    if (!p || !m) return;
    saveMotivoDraft();
    m.status = st;
    if (st === 'FORMA') m.motivo = '';
    else if (st === 'FORMA_OBS' && !m.motivo) m.motivo = 'Passando mal / S.M.';
    if (!['FORMA', 'FORMA_OBS'].includes(st) && p.xerifeId === m.id) {
      p.xerifeId = null;
    }
    closeActionModal();
  }

  function removeMemberFromAction() {
    if (!activeActionTarget) return;
    const p = clState.platoons.find(x => x.id === activeActionTarget.pid);
    if (!p) return;
    p.members = p.members.filter(x => x.id !== activeActionTarget.mid);
    if (p.xerifeId === activeActionTarget.mid) p.xerifeId = null;
    save();
    render();
    const modal = document.getElementById('clMemberActionModal');
    if (modal) modal.style.display = 'none';
  }

  function renderDashboardsAndFilters() {
    const filterRow = document.getElementById('clFilterRow');
    if (filterRow) {
      const btns = [
        `<button type="button" class="mf-view-btn ${platoonFocus === 'ALL' ? 'active' : ''}" onclick="window.SIGABM_CroquiLivre.setFocus('ALL')">Todos</button>`,
        ...clState.platoons.map(p => `<button type="button" class="mf-view-btn ${platoonFocus === p.id ? 'active' : ''}" onclick="window.SIGABM_CroquiLivre.setFocus('${p.id}')">${p.name}</button>`),
        `<button type="button" class="mf-reset-btn" onclick="window.SIGABM_CroquiLivre.resetAll()">Reiniciar</button>`
      ];
      filterRow.innerHTML = btns.join('');
    }

    let totPrev = 0, totForma = 0, totServico = 0, totFora = 0;
    let htmlBaixas = '', htmlMissoes = '', htmlObs = '', htmlServico = '', htmlPostos = '';
    let cntBaixas = 0, cntMissoes = 0, cntObs = 0, cntServico = 0, cntPostos = 0;

    const dashPlts = document.getElementById('clDashPlatoons');
    const pltCards = [];

    clState.platoons.forEach(p => {
      let pPrev = p.members.length, pForma = 0, pServ = 0, pAlt = 0;
      p.members.forEach(m => {
        const labelFull = `${m.rank ? m.rank + ' ' : ''}${m.num ? 'Nº ' + m.num + ' ' : ''}<span>${m.nome}</span>`;
        if (m.status === 'BAIXADO') {
          pAlt++; totFora++; cntBaixas++;
          htmlBaixas += `<div class="mf-alt-item">${labelFull} <small>(${p.name})${m.motivo ? ' — ' + m.motivo : ''}</small></div>`;
        } else if (m.status === 'MISSAO') {
          pAlt++; totFora++; cntMissoes++;
          htmlMissoes += `<div class="mf-alt-item">${labelFull} <small>(${p.name})${m.motivo ? ' — ' + m.motivo : ''}</small></div>`;
        } else if (m.status === 'POSTO') {
          pServ++; totServico++; totFora++; cntPostos++;
          htmlPostos += `<div class="mf-alt-item">${labelFull} <small>(${p.name})${m.motivo ? ' — ' + m.motivo : ''}</small></div>`;
          htmlServico += `<div class="mf-alt-item">${labelFull} - Posto <small>(${p.name})</small></div>`;
          cntServico++;
        } else if (m.status === 'SERVICO') {
          pServ++; totServico++; totForma++; cntServico++;
          htmlServico += `<div class="mf-alt-item">${labelFull} <small>(${p.name})${m.motivo ? ' — ' + m.motivo : ''}</small></div>`;
        } else if (m.status === 'FORMA_OBS') {
          pForma++; totForma++; cntObs++;
          htmlObs += `<div class="mf-alt-item">${labelFull} <small>(${p.name}) Em forma: ${m.motivo || 'Passando mal / S.M.'}</small></div>`;
        } else {
          pForma++; totForma++;
        }
      });
      totPrev += pPrev;
      pltCards.push(`<div class="mf-plt-box">
        <div class="mf-plt-tag">${p.name}</div>
        <div class="mf-plt-grid">
          <div class="mf-plt-cell c-esp"><span class="m-lbl">PREV</span><span class="m-val mf-v-esp mono-num">${pPrev}</span></div>
          <div class="mf-plt-cell c-forma"><span class="m-lbl">FORMA</span><span class="m-val mf-v-forma mono-num">${pForma}</span></div>
          <div class="mf-plt-cell c-sv"><span class="m-lbl">SERV</span><span class="m-val mf-v-sv mono-num">${pServ}</span></div>
          <div class="mf-plt-cell c-alt"><span class="m-lbl">ALT</span><span class="m-val mf-v-alt mono-num">${pAlt}</span></div>
        </div>
      </div>`);
    });

    if (dashPlts) {
      const colsDash = Math.min(3, Math.max(1, clState.platoons.length));
      dashPlts.style.gridTemplateColumns = window.innerWidth >= 640 ? `repeat(${colsDash}, minmax(0, 1fr))` : '1fr';
      dashPlts.innerHTML = pltCards.join('');
    }

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
    const setHtml = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };
    const emptyPh = '<div class="mf-alt-item" style="opacity:0.65;">Nenhum</div>';

    setTxt('clTotPrev', totPrev);
    setTxt('clTotForma', totForma);
    setTxt('clTotServico', totServico);
    setTxt('clTotFora', totFora);

    setTxt('clCntBaixas', cntBaixas);
    setTxt('clCntMissoes', cntMissoes);
    setTxt('clCntObs', cntObs);
    setTxt('clCntServico', cntServico);
    setTxt('clCntPostos', cntPostos);

    setHtml('clColBaixas', htmlBaixas || emptyPh);
    setHtml('clColMissoes', htmlMissoes || emptyPh);
    setHtml('clColObs', htmlObs || emptyPh);
    setHtml('clColServico', htmlServico || emptyPh);
    setHtml('clColPostos', htmlPostos || emptyPh);
  }

  function render() {
    const tInp = document.getElementById('clTitleInput');
    const cInp = document.getElementById('clCmdInput');
    if (tInp && document.activeElement !== tInp) tInp.value = (clState.title || '').toUpperCase();
    if (cInp && document.activeElement !== cInp) cInp.value = (clState.cmd || '').toUpperCase();
    renderHeaderOnly();
    renderDashboardsAndFilters();

    const grid = document.getElementById('clPlatoonsGrid');
    if (!grid) return;

    const visiblePlatoons = platoonFocus === 'ALL'
      ? clState.platoons
      : clState.platoons.filter(p => p.id === platoonFocus);

    grid.innerHTML = visiblePlatoons.map(p => {
      const xerife = p.members.find(m => m.id === p.xerifeId);
      const rawTropa = p.members.filter(m => m.id !== p.xerifeId);

      const sortedTropa = [...rawTropa].sort((a, b) => {
        const pa = getRankPriority(a.rank);
        const pb = getRankPriority(b.rank);
        if (pa !== pb) return pa - pb;
        const na = parseInt(String(a.num || '').replace(/\D/g, ''), 10);
        const nb = parseInt(String(b.num || '').replace(/\D/g, ''), 10);
        if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
        return String(a.nome || '').localeCompare(String(b.nome || ''));
      });

      const cols = p.cols || 3;

      const renderTile = (m, isXer) => {
        let cls = 'mf-aluno-box';
        if (m.status === 'SERVICO') cls += ' st-servico';
        else if (m.status === 'POSTO') cls += ' st-posto';
        else if (m.status === 'MISSAO') cls += ' st-florestal';
        else if (m.status === 'BAIXADO') cls += ' st-incendio';
        else if (m.status === 'FORMA_OBS') cls += ' st-obs-forma';

        const topBadge = isXer
          ? '<span class="mf-badge-obs">XER</span>'
          : (m.status === 'FORMA_OBS' ? '<span class="mf-badge-obs">OBS</span>' : '');
        const rankLine = m.rank ? `<span class="text-[7px] font-bold uppercase tracking-tight text-amber-200 leading-none truncate w-[95%] text-center">${m.rank}</span>` : '';
        const numLine = m.num ? `<span class="num mono-num" style="font-size:11.5px;line-height:1.05;">${m.num}</span>` : '';
        return `<div class="${cls}" style="width:74px;height:60px;" onclick="window.SIGABM_CroquiLivre.openActionModal('${p.id}','${m.id}')" title="Toque para definir Xerife, Baixado, Missão, Serviço ou Observação">
          ${topBadge}
          ${rankLine}
          ${numLine}
          <span class="nome" style="font-size:8.2px;margin-top:1px;">${m.nome}</span>
        </div>`;
      };

      const tiers = [];
      sortedTropa.forEach(m => {
        const prio = getRankPriority(m.rank);
        const lastTier = tiers[tiers.length - 1];
        if (!lastTier || lastTier.prio !== prio) {
          tiers.push({ prio, rankLabel: m.rank || '', members: [m] });
        } else {
          lastTier.members.push(m);
        }
      });

      let totalRows = 0;
      const tiersHtml = tiers.map(t => {
        totalRows += Math.ceil(t.members.length / cols);
        const effectiveCols = Math.min(cols, t.members.length);
        return `<div class="grid gap-1.5 justify-items-center w-full" style="grid-template-columns: repeat(${effectiveCols}, minmax(0, 1fr));">
          ${t.members.map(m => renderTile(m, false)).join('')}
        </div>`;
      }).join('<div class="my-1 border-t border-dashed border-slate-200 w-full"></div>');

      const minW = cols === 1 ? '155px' : cols === 2 ? '205px' : cols === 4 ? '330px' : '255px';
      return `<div class="bg-white border-2 border-slate-400 border-t-4 border-t-slate-900 rounded-lg p-2.5 shadow-xs space-y-2" style="min-width:${minW};">
        <div class="flex items-center justify-between gap-1.5 border-b border-slate-200 pb-1.5">
          <input type="text" style="text-transform:uppercase;" value="${(p.name || '').replace(/"/g, '&quot;')}" oninput="this.value=this.value.toUpperCase(); window.SIGABM_CroquiLivre.renamePlatoon('${p.id}', this.value);" class="font-bold text-xs uppercase text-slate-950 bg-transparent border-b border-transparent focus:border-[#DA291C] focus:outline-none w-36" />
          <div class="flex items-center gap-1">
            <select onchange="window.SIGABM_CroquiLivre.setPlatoonCols('${p.id}', this.value)" class="text-[10px] font-bold bg-slate-100 border border-slate-300 rounded px-1 py-0.5" title="Colunas por fileira">
              <option value="1" ${cols===1?'selected':''}>1c</option>
              <option value="2" ${cols===2?'selected':''}>2c</option>
              <option value="3" ${cols===3?'selected':''}>3c</option>
              <option value="4" ${cols===4?'selected':''}>4c</option>
            </select>
            <span class="mf-fileira-badge">${totalRows}F • ${p.members.length}</span>
            <button type="button" onclick="window.SIGABM_CroquiLivre.removePlatoon('${p.id}')" class="text-red-600 hover:text-red-800 font-bold text-xs px-1 cursor-pointer" title="Excluir pelotão">✕</button>
          </div>
        </div>
        ${xerife ? `<div class="flex justify-center pb-1 border-b border-slate-200">${renderTile(xerife, true)}</div>` : ''}
        <div class="flex flex-col items-center gap-1">
          ${tiers.length ? tiersHtml : '<span class="text-[10px] text-slate-400 py-3">Sem militares</span>'}
        </div>
        <button type="button" onclick="window.SIGABM_CroquiLivre.openAddModal('${p.id}')" class="w-full py-1.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-[10px] uppercase cursor-pointer">+ Adicionar Militares</button>
      </div>`;
    }).join('');
  }

  function copyWhatsapp() {
    let txt = `*${(clState.title || 'DISPOSITIVO DE TROPA').toUpperCase()}*\n`;
    if (clState.cmd && clState.cmd.trim()) txt += `Comando: *${clState.cmd.trim().toUpperCase()}*\n`;
    let tot = 0;
    clState.platoons.forEach(p => {
      tot += p.members.length;
      txt += `\n*${p.name.toUpperCase()} (${p.members.length}):*\n`;
      const sorted = [...p.members].sort((a, b) => {
        if (a.id === p.xerifeId) return -1;
        if (b.id === p.xerifeId) return 1;
        return getRankPriority(a.rank) - getRankPriority(b.rank);
      });
      sorted.forEach(m => {
        const tag = m.id === p.xerifeId ? ' (Xerife)' : (m.status !== 'FORMA' ? ` (${m.status}${m.motivo ? ': ' + m.motivo : ''})` : '');
        txt += `- ${m.rank ? m.rank + ' ' : ''}${m.num ? 'Nº ' + m.num + ' ' : ''}${m.nome}${tag}\n`;
      });
    });
    txt += `\n*EFETIVO TOTAL:* ${tot} militares`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => showToast('Dispositivo copiado.'));
  }

  function exportPng() {
    const el = document.getElementById('clExportStage');
    if (!el || typeof html2canvas !== 'function') { showToast('html2canvas indisponível.'); return; }
    html2canvas(el, { scale: 2, backgroundColor: '#eef2f6', useCORS: true }).then(canvas => {
      const a = document.createElement('a');
      a.download = `Croqui_Livre_${new Date().toISOString().slice(0,10)}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      showToast('Croqui Livre exportado em PNG!');
    });
  }

  function resetAll() {
    if (!confirm('Limpar todos os pelotões do Croqui Livre?')) return;
    clState = {
      title: 'DISPOSITIVO DE TROPA - MISSÃO EXTERNA',
      cmd: '',
      platoons: [{ id: 'pl_1', name: '1º PELOTÃO', cols: 3, xerifeId: null, members: [] }]
    };
    platoonFocus = 'ALL';
    save();
    render();
  }

  load();
  return {
    render, updateMeta, setFocus, addPlatoon, removePlatoon, renamePlatoon, setPlatoonCols,
    openAddModal, closeAddModal, setQuickRank, renderAddModalList, toggleAbmMember, addExternalMember,
    openActionModal, closeActionModal, setQuickMotivo, saveMotivoDraft, toggleXerife, setMemberStatus, removeMemberFromAction,
    copyWhatsapp, exportPng, resetAll
  };
})();
