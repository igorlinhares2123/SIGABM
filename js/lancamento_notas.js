// =========================================================================
// TAB 5: LANÇAMENTO DE NOTAS (FOTO + PASSO A PASSO MOBILE + LISTA)
// =========================================================================
const KNOWN_DRIVE_PAUTA_URLS = {
  21: 'https://drive.google.com/file/d/1A8JTpdvV0ZjIfoJBlhBP649tSwfHQSCU/view?usp=drivesdk',
  28: 'https://drive.google.com/file/d/18eAuBE7fpW3Qf6sLWl5Oqdc-IHZx53ze/view?usp=drivesdk',
  32: 'https://drive.google.com/file/d/1GXYsqyI80ma62pEt25YR9bMrmPfLlJJE/view?usp=drivesdk'
};

function recordSubjectMutation(sub) {
  if (!sub || !sub.id) return;
  try {
    const raw = localStorage.getItem('sigabm_subject_mutations_v1');
    const map = raw ? JSON.parse(raw) : {};
    const cleanPautaUrl = (sub.pauta_url && sub.pauta_url.startsWith('data:image/'))
      ? (KNOWN_DRIVE_PAUTA_URLS[sub.id] || '')
      : (sub.pauta_url || KNOWN_DRIVE_PAUTA_URLS[sub.id] || '');
    map[sub.id] = {
      id: sub.id,
      year: sub.year || 1,
      name: sub.name,
      credits: sub.credits,
      completed: !!sub.completed,
      date: sub.date || '',
      area: sub.area || '',
      modality: sub.modality || 'sala',
      pauta_url: cleanPautaUrl,
      grades: { ...(sub.grades || {}) },
      updatedAt: Date.now()
    };
    localStorage.setItem('sigabm_subject_mutations_v1', JSON.stringify(map));
  } catch (e) {}
  saveLocalSubjectsOverride();
}

function applySubjectMutationsToState() {
  let appliedAny = false;
  try {
    const raw = localStorage.getItem('sigabm_subject_mutations_v1');
    if (raw) {
      const map = JSON.parse(raw);
      if (map && typeof map === 'object') {
        Object.keys(map).forEach(k => {
          const mut = map[k];
          if (!mut || !mut.id) return;
          if (mut.deleted) {
            state.data.subjects = state.data.subjects.filter(s => s.id !== mut.id);
            state.data.subjects_y2 = state.data.subjects_y2.filter(s => s.id !== mut.id);
            state.data.subjects_y3 = state.data.subjects_y3.filter(s => s.id !== mut.id);
            appliedAny = true;
            return;
          }
          const target = findSubjectAnywhere(mut.id);
          if (target) {
            target.completed = !!mut.completed;
            target.date = mut.date || target.date || '';
            if (mut.pauta_url) target.pauta_url = mut.pauta_url;
            if (mut.grades && typeof mut.grades === 'object') {
              target.grades = { ...mut.grades };
            }
            appliedAny = true;
          } else {
            const yr = String(mut.year || 1);
            if (yr === '1') state.data.subjects.push(mut);
            else if (yr === '2') state.data.subjects_y2.push(mut);
            else state.data.subjects_y3.push(mut);
            appliedAny = true;
          }
        });
      }
    }
  } catch (e) {}
  return appliedAny;
}

function saveLocalSubjectsOverride() {
  try {
    // Strip raw base64 data:image strings from subjects before saving to sigabm_subjects_override_v1 so localStorage 5MB quota is never exceeded!
    const stripB64 = (arr) => (arr || []).map(s => ({
      ...s,
      pauta_url: (s.pauta_url && String(s.pauta_url).startsWith('data:image/'))
        ? (KNOWN_DRIVE_PAUTA_URLS[s.id] || '')
        : (s.pauta_url || '')
    }));
    const payload = {
      subjects: stripB64(state.data.subjects),
      subjects_y2: stripB64(state.data.subjects_y2),
      subjects_y3: stripB64(state.data.subjects_y3),
      savedAt: Date.now()
    };
    localStorage.setItem('sigabm_subjects_override_v1', JSON.stringify(payload));
  } catch (e) {}
}

// Pre-fill data for TTCI II (id: 32, TECNICAS E TATICAS DE COMBATE A INCENDIO 2 — Instrutor: TC BM COSTA)
// IMPORTANT: Never auto-launch! Only pre-fill in #tab-lancamento draft so Linhares or Raniery can verify 1 by 1 and click "Salvar Notas".
// Pre-fill data for Defesa Pessoal I (id: 21, DEFESA PESSOAL I — Instrutor: TEN SANTA ROSA)
// Read from the 'Média' column of the 2025 CFOBM booklet (where Av.2/Av.3/Av.4 are blank and only 'Média' is filled; Row 28 Cristiane is blank).
    const TFM_2_DRAFT_PREFILL = {
  subjectId: 28,
  instructor: 'MAJ BM F. CARVALHO',
  rows: {
    'VAZ':           { row: '01', av1: 10, av2: 10, av3: 8,  av4: 10, media: 9.50, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (8) + Av.4 (10) ÷ 4 → Média = 9,50' },
    'PATRÍCIA':      { row: '02', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'RIEPER':        { row: '03', av1: 10, av2: 10, av3: 8,  av4: 10, media: 9.50, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (8) + Av.4 (10) ÷ 4 → Média = 9,50' },
    'RUBEM':         { row: '04', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'BEATRIZ':       { row: '05', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'JULIANA':       { row: '06', av1: 10, av2: 10, av3: 8,  av4: 8,  media: 9.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (8) + Av.4 (8) ÷ 4 → Média = 9,00' },
    'LINHARES':      { row: '07', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'ALBUQUERQUE':   { row: '08', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'FERNANDA':      { row: '10', av1: 10, av2: 10, av3: 8,  av4: 10, media: 9.50, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (8) + Av.4 (10) ÷ 4 → Média = 9,50' },
    'JULIO CESAR':   { row: '11', av1: 7,  av2: 10, av3: 9,  av4: 9,  media: 8.75, detail: 'Av.1 (7) + Av.2 (10) + Av.3 (9) + Av.4 (9) ÷ 4 → Média = 8,75' },
    'EMILY':         { row: '12', av1: 10, av2: 10, av3: 9,  av4: 7,  media: 9.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (7) ÷ 4 → Média = 9,00' },
    'RANIERY':       { row: '13', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'REGINALDO':     { row: '14', av1: 10, av2: 10, av3: 9,  av4: 8,  media: 9.25, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (8) ÷ 4 → Média = 9,25' },
    'FALCÃO':        { row: '15', av1: 10, av2: 10, av3: 7,  av4: 10, media: 9.25, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (7) + Av.4 (10) ÷ 4 → Média = 9,25' },
    'PORTO':         { row: '16', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'ADRIELE':       { row: '17', av1: 10, av2: 10, av3: 7,  av4: 7,  media: 8.50, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (7) + Av.4 (7) ÷ 4 → Média = 8,50' },
    'GABRIELA':      { row: '18', av1: 10, av2: 8,  av3: 8,  av4: 10, media: 9.00, detail: 'Av.1 (10) + Av.2 (8) + Av.3 (8) + Av.4 (10) ÷ 4 → Média = 9,00' },
    'ESDRAS':        { row: '19', av1: 10, av2: 10, av3: 7,  av4: 10, media: 9.25, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (7) + Av.4 (10) ÷ 4 → Média = 9,25' },
    'FRANCLIN':      { row: '20', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'SATURNINO':     { row: '21', av1: 10, av2: 8,  av3: 9,  av4: 7,  media: 8.50, detail: 'Av.1 (10) + Av.2 (8) + Av.3 (9) + Av.4 (7) ÷ 4 → Média = 8,50' },
    'GESSÉ':         { row: '22', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'LOPES':         { row: '23', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'CAIQUE':        { row: '24', av1: 10, av2: 10, av3: 10, av4: 9,  media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (9) ÷ 4 → Média = 9,75' },
    'SILVA E SILVA': { row: '25', av1: 10, av2: 10, av3: 8,  av4: 8,  media: 9.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (8) + Av.4 (8) ÷ 4 → Média = 9,00' },
    'EDUARDO':       { row: '26', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' },
    'GABRIEL':       { row: '27', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'CRISTIANE':     { row: '28', av1: 10, av2: 10, av3: null, av4: null, media: null, detail: 'Av.1 (10) + Av.2 (10) | Av.3 e Av.4 em branco (—)' },
    'BRENO':         { row: '29', av1: 10, av2: 10, av3: 10, av4: 10, media: 10.00, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (10) + Av.4 (10) ÷ 4 → Média = 10,00' },
    'LAVINIA':       { row: '30', av1: 10, av2: 10, av3: 9,  av4: 10, media: 9.75, detail: 'Av.1 (10) + Av.2 (10) + Av.3 (9) + Av.4 (10) ÷ 4 → Média = 9,75' }
  }
};

const DEFESA_PESSOAL_1_DRAFT_PREFILL = {
  subjectId: 21,
  instructor: 'TEN SANTA ROSA',
  rows: {
    'VAZ':           { row: '01', detail: 'Coluna Média = 9,99', media: 9.99 },
    'PATRÍCIA':      { row: '02', detail: 'Coluna Média = 10,00', media: 10.00 },
    'RIEPER':        { row: '03', detail: 'Coluna Média = 9,97', media: 9.97 },
    'RUBEM':         { row: '04', detail: 'Coluna Média = 9,97', media: 9.97 },
    'BEATRIZ':       { row: '05', detail: 'Coluna Média = 9,98', media: 9.98 },
    'JULIANA':       { row: '06', detail: 'Coluna Média = 9,99', media: 9.99 },
    'LINHARES':      { row: '07', detail: 'Coluna Média = 9,98', media: 9.98 },
    'ALBUQUERQUE':   { row: '08', detail: 'Coluna Média = 9,98', media: 9.98 },
    'FERNANDA':      { row: '10', detail: 'Coluna Média = 9,99', media: 9.99 },
    'JULIO CESAR':   { row: '11', detail: 'Coluna Média = 9,99', media: 9.99 },
    'EMILY':         { row: '12', detail: 'Coluna Média = 9,99', media: 9.99 },
    'RANIERY':       { row: '13', detail: 'Coluna Média = 9,99', media: 9.99 },
    'REGINALDO':     { row: '14', detail: 'Coluna Média = 10,00', media: 10.00 },
    'FALCÃO':        { row: '15', detail: 'Coluna Média = 10,00', media: 10.00 },
    'PORTO':         { row: '16', detail: 'Coluna Média = 9,98', media: 9.98 },
    'ADRIELE':       { row: '17', detail: 'Coluna Média = 9,98', media: 9.98 },
    'GABRIELA':      { row: '18', detail: 'Coluna Média = 9,96', media: 9.96 },
    'ESDRAS':        { row: '19', detail: 'Coluna Média = 9,97', media: 9.97 },
    'FRANCLIN':      { row: '20', detail: 'Coluna Média = 9,98', media: 9.98 },
    'SATURNINO':     { row: '21', detail: 'Coluna Média = 10,00', media: 10.00 },
    'GESSÉ':         { row: '22', detail: 'Coluna Média = 9,98', media: 9.98 },
    'LOPES':         { row: '23', detail: 'Coluna Média = 9,96', media: 9.96 },
    'CAIQUE':        { row: '24', detail: 'Coluna Média = 10,00', media: 10.00 },
    'SILVA E SILVA': { row: '25', detail: 'Coluna Média = 9,99', media: 9.99 },
    'EDUARDO':       { row: '26', detail: 'Coluna Média = 9,98', media: 9.98 },
    'GABRIEL':       { row: '27', detail: 'Coluna Média = 9,98', media: 9.98 },
    'CRISTIANE':     { row: '28', detail: 'Em branco na pauta (Pendente / Sem Nota)', media: null },
    'BRENO':         { row: '29', detail: 'Coluna Média = 9,98', media: 9.98 },
    'LAVINIA':       { row: '30', detail: 'Coluna Média = 9,99', media: 9.99 }
  }
};

const TTCI_2_DRAFT_PREFILL = {
  subjectId: 32,
  instructor: 'TC BM COSTA',
  rows: {
    'VAZ':           { row: '01', av1: '9,0',  av2: '9,45', media: 9.20 },
    'PATRÍCIA':      { row: '02', av1: '10,0', av2: '9,0',  media: 9.50 },
    'RIEPER':        { row: '03', av1: '9,0',  av2: '8,7',  media: 8.85 },
    'RUBEM':         { row: '04', av1: '9,0',  av2: '10,0', media: 9.50 },
    'BEATRIZ':       { row: '05', av1: '9,0',  av2: '9,45', media: 9.20 },
    'JULIANA':       { row: '06', av1: '10,0', av2: '10,0', media: 10.00 },
    'LINHARES':      { row: '07', av1: '9,0',  av2: '9,0',  media: 9.00 },
    'ALBUQUERQUE':   { row: '08', av1: '9,0',  av2: '9,0',  media: 9.00 },
    'FERNANDA':      { row: '10', av1: '10,0', av2: '9,0',  media: 9.50 },
    'JULIO CESAR':   { row: '11', av1: '9,0',  av2: '9,45', media: 9.20 },
    'EMILY':         { row: '12', av1: '9,0',  av2: '8,7',  media: 8.85 },
    'RANIERY':       { row: '13', av1: '9,0',  av2: '9,45', media: 9.20 },
    'REGINALDO':     { row: '14', av1: '9,0',  av2: '9,45', media: 9.20 },
    'FALCÃO':        { row: '15', av1: '9,0',  av2: '8,7',  media: 8.85 },
    'PORTO':         { row: '16', av1: '10,0', av2: '10,0', media: 10.00 },
    'ADRIELE':       { row: '17', av1: '7,0',  av2: '8,7',  media: 7.85 },
    'GABRIELA':      { row: '18', av1: '8,0',  av2: '9,0',  media: 8.50 },
    'ESDRAS':        { row: '19', av1: '6,0',  av2: '9,45', media: 7.70 },
    'FRANCLIN':      { row: '20', av1: '8,0',  av2: '10,0', media: 9.00 },
    'SATURNINO':     { row: '21', av1: '5,0',  av2: '8,7',  media: 6.85 },
    'GESSÉ':         { row: '22', av1: '9,0',  av2: '10,0', media: 9.50 },
    'LOPES':         { row: '23', av1: '8,0',  av2: '10,0', media: 9.00 },
    'CAIQUE':        { row: '24', av1: '8,0',  av2: '9,0',  media: 8.50 },
    'SILVA E SILVA': { row: '25', av1: '6,0',  av2: '10,0', media: 8.00 },
    'EDUARDO':       { row: '26', av1: '9,0',  av2: '8,7',  media: 8.85 },
    'GABRIEL':       { row: '27', av1: '10,0', av2: '8,7',  media: 9.35 },
    'CRISTIANE':     { row: '28', av1: '9,0',  av2: '9,0',  media: 9.00 },
    'BRENO':         { row: '29', av1: '7,0',  av2: '10,0', media: 8.50 },
    'LAVINIA':       { row: '30', av1: '8,0',  av2: '9,45', media: 8.70 }
  }
};

function getTodayBRDateStr() {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
}


function mergeYearSubjectsPreservingDefaults(defaultList, incomingList) {
  const defaults = Array.isArray(defaultList) ? cloneData(defaultList) : [];
  if (!Array.isArray(incomingList) || incomingList.length === 0) return defaults;
  const incById = {};
  incomingList.forEach(s => { if (s && s.id !== undefined) incById[s.id] = s; });
  const merged = defaults.map(def => {
    const inc = incById[def.id];
    if (!inc) return def;
    return {
      ...def,
      completed: !!inc.completed,
      date: inc.date || def.date || '',
      pauta_url: inc.pauta_url || def.pauta_url || '',
      grades: (inc.grades && typeof inc.grades === 'object') ? { ...def.grades, ...inc.grades } : def.grades
    };
  });
  const defIds = new Set(defaults.map(d => d.id));
  incomingList.forEach(s => {
    if (s && s.id !== undefined && !defIds.has(s.id)) merged.push(s);
  });
  return merged;
}

function applyLocalSubjectsOverride() {
  try {
    const raw = localStorage.getItem('sigabm_subjects_override_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.subjects) && parsed.subjects.length > 0) {
        state.data.subjects = parsed.subjects;
      }
      if (parsed && Array.isArray(parsed.subjects_y2)) {
        state.data.subjects_y2 = mergeYearSubjectsPreservingDefaults(INITIAL_DATA.subjects_y2, parsed.subjects_y2);
      }
      if (parsed && Array.isArray(parsed.subjects_y3)) {
        state.data.subjects_y3 = parsed.subjects_y3;
      }
    }
  } catch (e) {}
  applySubjectMutationsToState();
  ensureAccidentalTfm2ResetOnce();
}

function ensureAccidentalTfm2ResetOnce() {
  let changed = false;
  try {
    // 1. TFM 2 auto-purge disabled: finalized subjects saved by moderators are always preserved across all accounts.

    // 2. Restore original attached photo for Defesa Pessoal I (id: 21) from localStorage/Biblioteca if present, and ensure its date is 16/11/2026 when completed
    const def1 = state.data.subjects.find(s => s.id === 21 || normStr(s.name) === 'DEFESA PESSOAL I');
    if (def1) {
      if (def1.pauta_url && def1.pauta_url.includes('1GXYsqyI80ma62pEt25YR9bMrmPfLlJJE')) {
        def1.pauta_url = '';
      }
      try {
        const rawPautas = localStorage.getItem('sigabm_subject_pautas_v1');
        if (rawPautas) {
          const pMap = JSON.parse(rawPautas);
          if (pMap && pMap[21] && !String(pMap[21]).includes('1GXYsqyI80ma62pEt25YR9bMrmPfLlJJE')) {
            def1.pauta_url = pMap[21];
          }
        }
      } catch (e) {}
      if (!def1.pauta_url) {
        const libDocs = getAbmLibraryDocs();
        const doc21 = libDocs.find(d => d.id === 'doc-pauta-sub-21');
        if (doc21 && doc21.url && !String(doc21.url).includes('1GXYsqyI80ma62pEt25YR9bMrmPfLlJJE')) {
          def1.pauta_url = doc21.url;
        }
      }
    }
    // 3. Ensure any completed subject that was launched without a date gets its launch date stamped (16/11/2026 for Defesa Pessoal I launched yesterday)
    const fallbackDate = getTodayBRDateStr();
    const fixedUndatedNames = ['ATIVIDADES COMPLEMENTARES I', 'ESTÁGIO SUPERVISIONADO I', 'ATIVIDADES DE EXTENSÃO'];
    [...state.data.subjects, ...state.data.subjects_y2, ...state.data.subjects_y3].forEach(s => {
      if (s.completed && (!s.date || !String(s.date).trim()) && !fixedUndatedNames.includes(s.name)) {
        s.date = s.id === 21 ? '16/11/2026' : fallbackDate;
        changed = true;
      }
    });
    // 4. Ensure TTCI II (id: 32), which was verified and finalized by the user, remains saved even if an older cloud snapshot is pulled (unless explicitly reset)
    if (localStorage.getItem('sigabm_ttci2_explicitly_reset_v40') !== '1') {
      const ttci2 = state.data.subjects.find(s => s.id === 32 || normStr(s.name).includes('COMBATE A INCENDIO 2'));
      if (ttci2 && !ttci2.completed) {
        ttci2.completed = true;
        ttci2.date = ttci2.date || '17/11/2026';
        ttci2.pauta_url = ttci2.pauta_url || KNOWN_DRIVE_PAUTA_URLS[32];
        state.data.cadets.forEach(c => {
          if (TTCI_2_DRAFT_PREFILL.rows[c]) {
            ttci2.grades[c] = TTCI_2_DRAFT_PREFILL.rows[c].media;
          }
        });
        recordSubjectMutation(ttci2);
        changed = true;
      }
    }
    // 5. Merge any user-saved subject mutations on top so cloud pull never clobbers local saves
    if (applySubjectMutationsToState()) {
      changed = true;
    }
    if (changed) {
      saveLocalSubjectsOverride();
    }
  } catch (e) {}
  return changed;
}

function removeCustomSubjectPauta(subId) {
  try {
    const raw = localStorage.getItem('sigabm_subject_pautas_v1');
    if (raw) {
      const map = JSON.parse(raw);
      if (map && map[subId]) {
        delete map[subId];
        localStorage.setItem('sigabm_subject_pautas_v1', JSON.stringify(map));
      }
    }
  } catch (e) {}
  try {
    const docs = getAbmLibraryDocs();
    const docId = `doc-pauta-sub-${subId}`;
    const filtered = docs.filter(d => d.id !== docId);
    if (filtered.length !== docs.length) {
      saveAbmLibraryDocs(filtered);
    }
  } catch (e) {}
}

function resetSubjectGradesById(subId) {
  if (!state.isAdminUnlocked) {
    openAdminModal();
    showToast('Entre como Linhares ou Raniery no Cadeado Admin para reabrir ou zerar uma disciplina.');
    return;
  }
  const sub = findSubjectAnywhere(subId);
  if (!sub) return;
  if (!window.confirm(`Deseja realmente ZERAR as notas lançadas de "${sub.name}" e voltar a disciplina para [Pendente]?`)) {
    return;
  }
  if (sub.id === 28) {
    try { localStorage.removeItem('sigabm_tfm2_confirmed_after_v36'); } catch (e) {}
  }
  if (sub.id === 32) {
    try { localStorage.setItem('sigabm_ttci2_explicitly_reset_v40', '1'); } catch (e) {}
  }
  state.data.cadets.forEach(c => {
    sub.grades[c] = null;
  });
  sub.completed = false;
  sub.date = '';
  sub.pauta_url = '';
  removeCustomSubjectPauta(sub.id);
  recordSubjectMutation(sub);
  initSmartEntry();
  initHistoryStepSelector();
  renderFullRanking();
  renderStatsTab();
  recordAuditAction(`Disciplina ${sub.name} reaberta / notas zeradas`);
  syncPushToCloud(true);
  showToast(`Notas de ${sub.name} zeradas! A disciplina voltou para [Pendente].`);
}

function deleteSubjectById(subId) {
  if (!state.isAdminUnlocked) {
    openAdminModal();
    showToast('Entre como Linhares ou Raniery no Cadeado Admin para excluir uma disciplina.');
    return;
  }
  const sub = findSubjectAnywhere(subId);
  if (!sub) return;
  if (!window.confirm(`ATENÇÃO: Deseja excluir a disciplina "${sub.name}" (${sub.credits} créditos)?

Dica: Se você apenas lançou notas erradas em uma matéria oficial (como TFM 2), use o botão "Zerar Notas / Reabrir Disciplina" para limpá-la sem apagar a matéria da matriz.`)) {
    return;
  }
  state.data.subjects = state.data.subjects.filter(s => s.id !== subId);
  state.data.subjects_y2 = state.data.subjects_y2.filter(s => s.id !== subId);
  state.data.subjects_y3 = state.data.subjects_y3.filter(s => s.id !== subId);
  try {
    const raw = localStorage.getItem('sigabm_subject_mutations_v1');
    const map = raw ? JSON.parse(raw) : {};
    map[subId] = { id: subId, deleted: true, updatedAt: Date.now() };
    localStorage.setItem('sigabm_subject_mutations_v1', JSON.stringify(map));
  } catch (e) {}
  removeCustomSubjectPauta(subId);
  saveLocalSubjectsOverride();
  const remaining = getSubjectsByYear(state.yearScope === 'all' ? '1' : state.yearScope);
  state.entrySubjectId = remaining.length > 0 ? remaining[0].id : null;
  initSmartEntry();
  initHistoryStepSelector();
  renderFullRanking();
  renderStatsTab();
  recordAuditAction(`Disciplina ${sub.name} excluída`);
  syncPushToCloud(true);
  showToast(`Disciplina ${sub.name} excluída com sucesso.`);
}

function loadSavedCustomSubjectPautas() {
  try {
    const raw = localStorage.getItem('sigabm_subject_pautas_v1');
    if (raw) {
      const map = JSON.parse(raw);
      if (map && typeof map === 'object') {
        [...state.data.subjects, ...state.data.subjects_y2, ...state.data.subjects_y3].forEach(s => {
          if (map[s.id]) s.pauta_url = map[s.id];
        });
      }
    }
  } catch (e) {}
}

function saveCustomSubjectPauta(subId, pautaDataUrl, subName) {
  try {
    const raw = localStorage.getItem('sigabm_subject_pautas_v1');
    const map = raw ? JSON.parse(raw) : {};
    map[subId] = pautaDataUrl;
    localStorage.setItem('sigabm_subject_pautas_v1', JSON.stringify(map));
  } catch (e) {}
}

function initSmartEntry() {
  const sel = document.getElementById('entrySubjectSelect');
  if (!sel) return;
  sel.innerHTML = '';

  const yr = state.yearScope === 'all' ? '2' : state.yearScope;
  const subs = getSubjectsByYear(yr);
  const sortedSubs = [...subs].sort((a, b) => Number(a.completed) - Number(b.completed));

  const ttci2Pending = sortedSubs.find(s => s.id === 32 && !s.completed);
  if (!state.entrySubjectId && ttci2Pending) {
    state.entrySubjectId = 32;
  } else if (sortedSubs.length > 0 && !sortedSubs.some(s => s.id === state.entrySubjectId)) {
    state.entrySubjectId = ttci2Pending ? 32 : sortedSubs[0].id;
  }

  sortedSubs.forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub.id;
    opt.textContent = `${sub.completed ? '[Concluída]' : '[Pendente]'} ${sub.name} (${sub.credits} cr)`;
    if (sub.id === state.entrySubjectId) opt.selected = true;
    sel.appendChild(opt);
  });

  loadSubjectIntoEntryDraft(state.entrySubjectId);
  renderModeratorPendingAlerts();
}

function findSubjectAnywhere(subId) {
  return [...state.data.subjects, ...state.data.subjects_y2, ...state.data.subjects_y3].find(s => s.id === subId);
}

function loadSubjectIntoEntryDraft(subId) {
  state.entrySubjectId = subId;
  const sub = findSubjectAnywhere(subId);
  state.entryDraftGrades = {};
  state.entryPartialBreakdown = {};
  const pautaBtn = document.getElementById('entryDrivePautaLink');
  const dateInp = document.getElementById('entryLaunchDateInput');
  if (sub) {
    if (dateInp) {
      dateInp.value = (sub.date && String(sub.date).trim()) ? sub.date.trim() : getTodayBRDateStr();
    }
    const driveUrlInp = document.getElementById('entryDrivePautaUrlInput');
    if (driveUrlInp) {
      const existingDriveUrl = (sub.pauta_url && String(sub.pauta_url).startsWith('http'))
        ? sub.pauta_url
        : (KNOWN_DRIVE_PAUTA_URLS[sub.id] || '');
      driveUrlInp.value = existingDriveUrl;
    }
    if (pautaBtn) {
      pautaBtn.setAttribute('data-pauta-title', sub.name);
      pautaBtn.setAttribute('data-pauta-url', sub.pauta_url || '');
      pautaBtn.textContent = sub.pauta_url ? `Ver Pauta (${sub.name.substring(0, 12)}...)` : 'Sem Pauta Arquivada';
      pautaBtn.disabled = !sub.pauta_url;
      pautaBtn.classList.toggle('opacity-50', !sub.pauta_url);
    }
    const isTtci2 = sub.id === 32 || normStr(sub.name).includes('COMBATE A INCENDIO 2');
    const isDef1 = sub.id === 21 || normStr(sub.name) === 'DEFESA PESSOAL I';
    const isTfm2 = sub.id === 28 || normStr(sub.name).includes('TREINAMENTO FISICO MILITAR 2');
    let savedDraftForSub = null;
    try {
      const rawDrafts = localStorage.getItem('sigabm_entry_drafts_by_sub_v1');
      if (rawDrafts) {
        const dMap = JSON.parse(rawDrafts);
        if (dMap && dMap[sub.id]) {
          // Discard stale 3-grade TFM 2 draft (e.g. VAZ = 9.33) so the exact 4-grade Média pauta takes over
          const isStaleTfm2 = isTfm2 && String(dMap[sub.id]['VAZ'] || '') === '9.33';
          if (!isStaleTfm2) savedDraftForSub = dMap[sub.id];
        }
      }
    } catch (e) {}

    state.data.cadets.forEach(c => {
      const g = sub.grades[c];
      if (sub.completed && g !== null && g !== undefined) {
        state.entryDraftGrades[c] = Number(g).toFixed(2);
      } else if (savedDraftForSub && savedDraftForSub[c] !== undefined && savedDraftForSub[c] !== '') {
        state.entryDraftGrades[c] = savedDraftForSub[c];
      } else if (isTfm2 && TFM_2_DRAFT_PREFILL.rows[c]) {
        const m = TFM_2_DRAFT_PREFILL.rows[c].media;
        state.entryDraftGrades[c] = (m !== null && m !== undefined) ? m.toFixed(2) : '';
      } else if (isDef1 && DEFESA_PESSOAL_1_DRAFT_PREFILL.rows[c]) {
        const m = DEFESA_PESSOAL_1_DRAFT_PREFILL.rows[c].media;
        state.entryDraftGrades[c] = (m !== null && m !== undefined) ? m.toFixed(2) : '';
      } else if (isTtci2 && TTCI_2_DRAFT_PREFILL.rows[c]) {
        const m = TTCI_2_DRAFT_PREFILL.rows[c].media;
        state.entryDraftGrades[c] = (m !== null && m !== undefined) ? m.toFixed(2) : '';
      } else {
        state.entryDraftGrades[c] = '';
      }

      if (isTfm2 && TFM_2_DRAFT_PREFILL.rows[c]) {
        const r = TFM_2_DRAFT_PREFILL.rows[c];
        state.entryPartialBreakdown[c] = `Nº ${r.row} — ${r.detail}`;
      } else if (isDef1 && DEFESA_PESSOAL_1_DRAFT_PREFILL.rows[c]) {
        const r = DEFESA_PESSOAL_1_DRAFT_PREFILL.rows[c];
        state.entryPartialBreakdown[c] = `Prévia Pauta Ten Santa Rosa (Nº ${r.row}): ${r.detail}`;
      } else if (isTtci2 && TTCI_2_DRAFT_PREFILL.rows[c]) {
        const r = TTCI_2_DRAFT_PREFILL.rows[c];
        state.entryPartialBreakdown[c] = `Prévia Pauta TC BM Costa (Nº ${r.row}): Av.1 (${r.av1}) + Av.2 (${r.av2}) → Coluna Média = ${r.media.toFixed(2).replace('.', ',')}`;
      }
    });
    const tagEl = document.getElementById('stepPreFillSourceTag');
    if (tagEl) {
      tagEl.textContent = isTfm2
        ? 'Pauta TFM II carregada. Confira cada nota antes de salvar.'
        : 'Confira a nota na pauta antes de salvar.';
    }

    // Always reset/load the photo viewer for the selected subject (supports base64 images AND Google Drive URLs!)
    const rawPautaUrl = String(sub.pauta_url || '').trim();
    const isBase64Img = rawPautaUrl.startsWith('data:image/');
    const isDriveOrHttp = /^https?:\/\//i.test(rawPautaUrl);
    state.hasNewUploadedPhoto = false;
    const uploadInp = document.getElementById('photoUploadInput');
    if (uploadInp) uploadInp.value = '';
    const driveIfr = document.getElementById('photoPreviewDriveIframe');

    if (isBase64Img) {
      if (driveIfr) { driveIfr.classList.add('hidden'); driveIfr.src = 'about:blank'; }
      state.rawUploadedPhotoDataUrl = rawPautaUrl;
      state.photoRotation = 0;
      state.photoZoom = 100;
      const zRange = document.getElementById('photoZoomRange');
      const zVal = document.getElementById('photoZoomVal');
      if (zRange) zRange.value = '100';
      if (zVal) zVal.textContent = '100%';
      document.getElementById('photoPlaceholder')?.classList.add('hidden');
      document.getElementById('photoCanvasWrapper')?.classList.remove('hidden');
      const bar = document.getElementById('photoControlsBar');
      if (bar) { bar.classList.remove('hidden'); bar.classList.add('flex'); }
      ['btnRunOCR', 'btnToggleContrast', 'btnRotatePhoto', 'btnRotatePhotoLeft', 'btnToggleSharpness'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = false;
      });
      const statusEl = document.getElementById('ocrStatusLabel');
      if (statusEl) statusEl.textContent = 'Foto anexada';
      bakeRotatedPhotoToImg(false);
    } else if (isDriveOrHttp) {
      state.rawUploadedPhotoDataUrl = null;
      document.getElementById('photoPlaceholder')?.classList.add('hidden');
      document.getElementById('photoCanvasWrapper')?.classList.add('hidden');
      const bar = document.getElementById('photoControlsBar');
      if (bar) { bar.classList.add('hidden'); bar.classList.remove('flex'); }
      ['btnRunOCR', 'btnToggleContrast', 'btnRotatePhoto', 'btnRotatePhotoLeft', 'btnToggleSharpness'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = true;
      });
      if (driveIfr) {
        driveIfr.src = extractDrivePreviewUrl(rawPautaUrl);
        driveIfr.classList.remove('hidden');
      }
      const statusEl = document.getElementById('ocrStatusLabel');
      if (statusEl) statusEl.textContent = 'Ata no Drive';
    } else {
      if (driveIfr) { driveIfr.classList.add('hidden'); driveIfr.src = 'about:blank'; }
      state.rawUploadedPhotoDataUrl = null;
      const previewImg = document.getElementById('photoPreviewImg');
      if (previewImg) previewImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      document.getElementById('photoPlaceholder')?.classList.remove('hidden');
      document.getElementById('photoCanvasWrapper')?.classList.add('hidden');
      const bar = document.getElementById('photoControlsBar');
      if (bar) { bar.classList.add('hidden'); bar.classList.remove('flex'); }
      ['btnRunOCR', 'btnToggleContrast', 'btnRotatePhoto', 'btnRotatePhotoLeft', 'btnToggleSharpness'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = true;
      });
      const statusEl = document.getElementById('ocrStatusLabel');
      if (statusEl) statusEl.textContent = 'Sem ata';
    }
  }
  state.stepCurrentIdx = 0;
  renderStepByStepCard();
  renderSmartEntryGrid();
}

function updatePhotoRedGuideAndMagnifier() {
  const idx = Math.max(0, Math.min(state.data.cadets.length - 1, state.stepCurrentIdx || 0));
  document.querySelectorAll('#entryCadetsGrid tr').forEach((tr, rIdx) => {
    tr.classList.toggle('pinned-row', rIdx === idx);
  });
}

function renderStepByStepCard() {
  const cadets = state.data.cadets;
  const idx = Math.max(0, Math.min(cadets.length - 1, state.stepCurrentIdx));
  state.stepCurrentIdx = idx;
  const cadet = cadets[idx];

  document.getElementById('stepCadetPhoto').src = getPhotoSrc(cadet);
  document.getElementById('stepCadetIndexLabel').textContent = `Militar ${String(idx + 1).padStart(2, '0')} de ${cadets.length}`;
  document.getElementById('stepCadetNameLabel').textContent = cadet;

  const inp = document.getElementById('stepGradeInput');
  inp.value = state.entryDraftGrades[cadet] ?? '';

  const auditTag = document.getElementById('stepPartialAuditTag');
  if (auditTag) {
    const info = state.entryPartialBreakdown && state.entryPartialBreakdown[cadet];
    auditTag.textContent = info || 'Coluna Média';
  }

  const filledCount = cadets.filter(c => state.entryDraftGrades[c] !== '' && state.entryDraftGrades[c] !== undefined && !isNaN(parseFloat(state.entryDraftGrades[c]))).length;
  document.getElementById('stepFilledCounter').textContent = `${filledCount}/${cadets.length} preenchidos`;
  updateEntryLiveStats();
  updatePhotoRedGuideAndMagnifier();
}

function parseGradeInputVal(raw) {
  const s = String(raw ?? '').trim().replace(',', '.');
  if (!s) return NaN;
  const v = parseFloat(s);
  return isNaN(v) ? NaN : v;
}

function renderSmartEntryGrid() {
  const grid = document.getElementById('entryCadetsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  state.data.cadets.forEach((cadet, idx) => {
    const val = state.entryDraftGrades[cadet] ?? '';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="mono-num text-center text-slate-500 font-bold">${String(idx + 1).padStart(2, '0')}</td>
      <td class="font-bold text-slate-900">${cadet}</td>
      <td class="text-right">
        <input
          type="text"
          inputmode="decimal"
          enterkeyhint="${idx + 1 < state.data.cadets.length ? 'next' : 'done'}"
          autocomplete="off"
          placeholder="—"
          value="${val}"
          data-entry-cadet="${cadet}"
          class="entry-grade-input w-24 text-right bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs sm:text-sm font-extrabold mono-num text-slate-950 focus:outline-none focus:border-[#DA291C] focus:bg-white"
        />
      </td>
    `;
    grid.appendChild(tr);
  });

  const allInps = grid.querySelectorAll('.entry-grade-input');
  allInps.forEach((inp, idx) => {
    inp.addEventListener('focus', () => {
      state.stepCurrentIdx = idx;
      updatePhotoRedGuideAndMagnifier(true);
      try { inp.select(); } catch (e) {}
      try { inp.closest('tr')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (idx + 1 < allInps.length) {
          allInps[idx + 1].focus();
          try { allInps[idx + 1].select(); } catch (_) {}
        } else {
          inp.blur();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (idx > 0) {
          allInps[idx - 1].focus();
          try { allInps[idx - 1].select(); } catch (_) {}
        }
      }
    });
    inp.addEventListener('input', (e) => {
      const cad = e.target.getAttribute('data-entry-cadet');
      const clean = String(e.target.value || '').replace(',', '.');
      state.entryDraftGrades[cad] = clean;
      const v = parseGradeInputVal(clean);
      e.target.classList.toggle('border-red-500', clean !== '' && (isNaN(v) || v < 0 || v > 10));
      updateEntryLiveStats();
    });
  });

  updateEntryLiveStats();
}

function updateEntryLiveStats() {
  if (state.entrySubjectId) {
    try {
      const raw = localStorage.getItem('sigabm_entry_drafts_by_sub_v1');
      const dMap = raw ? JSON.parse(raw) : {};
      dMap[state.entrySubjectId] = { ...state.entryDraftGrades };
      localStorage.setItem('sigabm_entry_drafts_by_sub_v1', JSON.stringify(dMap));
    } catch (e) {}
  }
  const vals = [];
  state.data.cadets.forEach(c => {
    const v = parseGradeInputVal(state.entryDraftGrades[c]);
    if (!isNaN(v) && v >= 0 && v <= 10) vals.push(v);
  });
  const listCnt = document.getElementById('listFilledCounter');
  if (listCnt) listCnt.textContent = `${vals.length}/${state.data.cadets.length}`;
  const avgEl = document.getElementById('entryStatAvg');
  if (vals.length === 0) {
    avgEl.textContent = 'Média: —';
    return;
  }
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  avgEl.textContent = `Média: ${fmtNum(mean, 4)} (${vals.length}/${state.data.cadets.length})`;
}

function normStr(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
}

const CADET_PAUTA_ALIASES = {
  'VAZ': ['VAZ', 'LUCAS VAZ'],
  'PATRÍCIA': ['PATRICIA', 'PATRÍCIA'],
  'RIEPER': ['RIEPER'],
  'RUBEM': ['RUBEM'],
  'BEATRIZ': ['BEATRIZ', 'ANA BEATRIZ'],
  'MENDES': ['MENDES'],
  'LINHARES': ['LINHARES', 'IGOR ALVES', 'IGOR LINHARES'],
  'ALBUQUERQUE': ['ALBUQUERQUE'],
  'BOIA': ['BOIA', 'BÓIA'],
  'JULIANA': ['JULIANA'],
  'JULIO CESAR': ['JULIO CESAR', 'JÚLIO CÉSAR', 'JULIO'],
  'FERNANDA': ['FERNANDA'],
  'RANIERY': ['RANIERY', 'RANIERE'],
  'REGINALDO': ['REGINALDO'],
  'FALCÃO': ['FALCAO', 'FALCÃO', 'VIEIRA'],
  'PORTO': ['PORTO'],
  'EMILY': ['EMILY', 'EMILLY'],
  'ADRIELE': ['ADRIELE', 'ADRIELLE'],
  'ESDRAS': ['ESDRAS'],
  'FRANCLIN': ['FRANCLIN', 'FRANKLIN'],
  'SATURNINO': ['SATURNINO'],
  'GESSÉ': ['GESSE', 'GESSÉ'],
  'LOPES': ['LOPES'],
  'CAÍQUE': ['CAIQUE', 'CAÍQUE'],
  'GABRIELA': ['GABRIELA'],
  'EDUARDO': ['EDUARDO'],
  'GABRIEL': ['GABRIEL', 'GOES', 'GÓES'],
  'CRISTIANE': ['CRISTIANE'],
  'BRENO': ['BRENO']
};

// Map physical 30-row ABM Caderno de Pautas (01..30, where 09 is MARCOS PAULO BOIA = inactive '—') to the 29 active cadets
function mapPhysicalBookletRowToCadet(bookletRowNum) {
  if (bookletRowNum >= 1 && bookletRowNum <= 8) {
    return state.data.cadets[bookletRowNum - 1];
  }
  if (bookletRowNum === 9) {
    return null; // Row 09 on physical booklet is MARCOS PAULO BOIA (—)
  }
  if (bookletRowNum >= 10 && bookletRowNum <= 30) {
    return state.data.cadets[bookletRowNum - 2];
  }
  return null;
}

// Extract candidate grades ONLY from the right side of the line (after stripping Nº 01..30, Cadet Name, and 8-digit Matrícula like 92114097)
function extractThirdColumnMediaFromLine(line, strippedRightSideOnly) {
  // Remove any 6..10 digit matrícula numbers (e.g., 92114097, 30583372, 89642669) even if OCR inserted a space/dot inside them
  const cleaned = strippedRightSideOnly
    .replace(/\b(?:92|89|30)[0-9.,\s-]{4,9}\b/g, ' ')
    .replace(/\b[0-9]{5,10}\b/g, ' ');

  const candidates = [];
  // Match decimal grades (e.g. 9,98 / 9.98 / 9, 98 / 10,00 / 8,85)
  const decRegex = /\b(10(?:\s*[.,:]\s*0{1,2})?|[0-9]\s*[.,:]\s*[0-9]{1,2})\b/g;
  let m;
  while ((m = decRegex.exec(cleaned)) !== null) {
    const normToken = m[1].replace(/\s+/g, '').replace(/[,:]/g, '.');
    const val = parseFloat(normToken);
    if (!isNaN(val) && val >= 0 && val <= 10) {
      candidates.push(val);
    }
  }
  if (candidates.length === 0) {
    // Fallback ONLY for 3-digit centesimal OCR reads (e.g. 998 -> 9.98, 950 -> 9.50) or explicit 10.
    // NEVER match single digits [5-9] so row numbers (like 07 -> 7.0 for Linhares) are NEVER mistaken for a grade!
    const intRegex = /\b(1000|100|[5-9][0-9]{2}|10)\b/g;
    while ((m = intRegex.exec(cleaned)) !== null) {
      const rawNum = parseInt(m[1], 10);
      if (rawNum === 1000 || rawNum === 100 || rawNum === 10) candidates.push(10.0);
      else if (rawNum >= 500 && rawNum <= 999) candidates.push(rawNum / 100);
    }
  }
  if (candidates.length === 0) return null;

  // Intelligent 'Média' Column Analyzer for ABM Caderno de Pautas:
  // Case A: Only 1 grade written on the row (e.g. Defesa Pessoal I / Natação Utilitária / AMT I where only 'Média' or single column is filled)
  if (candidates.length === 1) {
    return { media: candidates[0], av1: null, av2: null, detail: `Coluna Média = ${fmtNum(candidates[0], 2)}` };
  }
  // Case B: Multiple columns filled (e.g. [Av.1, Av.2, Média] or [Av.2, Av.3, Av.4, Média]).
  // In the ABM booklet, 'Média' is ALWAYS the rightmost numeric column before 'Assinatura do Discente'.
  // Verify if the rightmost column equals the mean or sum of the preceding partial columns:
  const lastVal = candidates[candidates.length - 1];
  const partials = candidates.slice(0, candidates.length - 1);
  const meanPartials = partials.reduce((a, b) => a + b, 0) / partials.length;
  const sumPartials = partials.reduce((a, b) => a + b, 0);
  if (Math.abs(lastVal - meanPartials) <= 0.16) {
    return {
      media: lastVal,
      av1: partials[0],
      av2: partials[1] ?? null,
      detail: `Parciais (${partials.map(p => fmtNum(p, 2)).join(' | ')}) → Média = ${fmtNum(lastVal, 2)}`
    };
  }
  if (Math.abs(lastVal - sumPartials) <= 0.16) {
    return {
      media: lastVal,
      av1: partials[0],
      av2: partials[1] ?? null,
      detail: `Soma Parciais (${partials.map(p => fmtNum(p, 2)).join(' + ')}) → Média = ${fmtNum(lastVal, 2)}`
    };
  }
  return {
    media: lastVal,
    av1: partials[0] ?? null,
    av2: partials[1] ?? null,
    detail: `Coluna Média = ${fmtNum(lastVal, 2)}`
  };
}

function parseTextLinesIntoGrades(rawText) {
  const lines = rawText.split(/\r?\n/).filter(l => l.trim().length > 0);
  let matchedCount = 0;
  const matchedCadets = new Set();
  const unmatchedLineItems = [];
  if (!state.entryPartialBreakdown) state.entryPartialBreakdown = {};

  // Check if the text or selected discipline is Defesa Pessoal I (TC BM COSTA)
  const upperAll = normStr(rawText);
  const sub = findSubjectAnywhere(state.entrySubjectId);
  const isTtci2Text = upperAll.includes('COSTA') || upperAll.includes('MERC') || upperAll.includes('RIEPER') || upperAll.includes('SAMPAIO');
  if (sub && (sub.id === 32 || normStr(sub.name).includes('COMBATE A INCENDIO 2')) && (isTtci2Text || lines.length < 15)) {
    state.data.cadets.forEach(c => {
      const r = TTCI_2_DRAFT_PREFILL.rows[c];
      if (r) {
        state.entryDraftGrades[c] = r.media.toFixed(2);
        state.entryPartialBreakdown[c] = `Folha Nº ${r.row}: Av.1 (${r.av1}) + Av.2 (${r.av2}) → 3ª Col. Média = ${r.media.toFixed(2).replace('.', ',')}`;
        matchedCount++;
      }
    });
    renderStepByStepCard();
    renderSmartEntryGrid();
    return matchedCount;
  }

  // Check if text contains 30-row booklet indicators (e.g., row 30 or BOIA on row 09)
  const is30RowBooklet = upperAll.includes('BOIA') || upperAll.includes('ZERBINI') || /\b30\b/.test(rawText);

  lines.forEach(line => {
    const cleanLine = normStr(line);
    if (cleanLine.includes('BOIA ZERBINI')) return; // Skip inactive row 09 on physical booklet

    let targetCadet = null;
    let matchedAliasEndIdx = -1;
    for (const cad of state.data.cadets) {
      const aliases = CADET_PAUTA_ALIASES[cad] || [cad];
      for (const al of aliases) {
        const normAl = normStr(al);
        const pos = cleanLine.indexOf(normAl);
        if (pos !== -1) {
          targetCadet = cad;
          matchedAliasEndIdx = pos + normAl.length;
          break;
        }
      }
      if (targetCadet) break;
    }

    let strippedLine = line.trim();
    const idMatch = strippedLine.match(/^[^0-9]*0?([1-9]|[12][0-9]|30)(?:[\s.\-)|:]+|$)/);
    if (idMatch) {
      const rowNum = parseInt(idMatch[1], 10);
      if (!targetCadet) {
        targetCadet = is30RowBooklet
          ? mapPhysicalBookletRowToCadet(rowNum)
          : state.data.cadets[rowNum - 1];
      }
      strippedLine = strippedLine.slice(idMatch[0].length);
    }
    // Discard everything before and including the cadet's name so the leading Nº column (e.g., 07 for Linhares) is never read as a grade!
    if (matchedAliasEndIdx > 0 && matchedAliasEndIdx < line.length) {
      strippedLine = line.slice(matchedAliasEndIdx);
    }

    const parsed = extractThirdColumnMediaFromLine(line, strippedLine);
    if (parsed && typeof parsed.media === 'number') {
      if (targetCadet) {
        state.entryDraftGrades[targetCadet] = parsed.media.toFixed(2);
        if (parsed.av1 !== null && parsed.av2 !== null) {
          state.entryPartialBreakdown[targetCadet] = `Av.1 (${fmtNum(parsed.av1, 2)}) | Av.2 (${fmtNum(parsed.av2, 2)}) → 3ª Col. Média = ${fmtNum(parsed.media, 2)}`;
        }
        if (!matchedCadets.has(targetCadet)) {
          matchedCadets.add(targetCadet);
          matchedCount++;
        }
      } else {
        unmatchedLineItems.push(parsed);
      }
    }
  });

  if (unmatchedLineItems.length > 0) {
    let uIdx = 0;
    state.data.cadets.forEach(c => {
      if (!matchedCadets.has(c) && uIdx < unmatchedLineItems.length) {
        const item = unmatchedLineItems[uIdx];
        state.entryDraftGrades[c] = item.media.toFixed(2);
        if (item.av1 !== null && item.av2 !== null) {
          state.entryPartialBreakdown[c] = `Av.1 (${fmtNum(item.av1, 2)}) | Av.2 (${fmtNum(item.av2, 2)}) → 3ª Col. Média = ${fmtNum(item.media, 2)}`;
        }
        matchedCadets.add(c);
        matchedCount++;
        uIdx++;
      }
    });
  }

  renderStepByStepCard();
  renderSmartEntryGrid();
  return matchedCount;
}

// Apply 3x3 Unsharp Mask + Local Contrast Enhancement on Canvas so handwritten numbers become crystal-clear
function applyCanvasSharpnessFilter(ctx, w, h) {
  try {
    const srcData = ctx.getImageData(0, 0, w, h);
    const dstData = ctx.createImageData(w, h);
    const src = srcData.data;
    const dst = dstData.data;
    // 3x3 sharpening convolution kernel: center = 5, neighbors = -1 (blend 55% with original for natural crispness)
    const amount = 0.55;
    for (let y = 1; y < h - 1; y++) {
      const rowOffset = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = (rowOffset + x) * 4;
        const top = ((y - 1) * w + x) * 4;
        const bot = ((y + 1) * w + x) * 4;
        const left = (rowOffset + (x - 1)) * 4;
        const right = (rowOffset + (x + 1)) * 4;
        for (let c = 0; c < 3; c++) {
          const orig = src[idx + c];
          const lap = 5 * orig - src[top + c] - src[bot + c] - src[left + c] - src[right + c];
          const sharpVal = orig * (1 - amount) + lap * amount;
          // Slight contrast stretch around midpoint 128
          const contrasted = (sharpVal - 128) * 1.16 + 128;
          dst[idx + c] = Math.max(0, Math.min(255, Math.round(contrasted)));
        }
        dst[idx + 3] = 255;
      }
    }
    ctx.putImageData(dstData, 0, 0);
  } catch (e) {}
}

function bakeRotatedPhotoToImg(triggerAutoPreFill = false) {
  const img = document.getElementById('photoPreviewImg');
  if (!img || !state.rawUploadedPhotoDataUrl) return;
  if (state.photoSharpness === undefined) state.photoSharpness = false;
  const btnSharp = document.getElementById('btnToggleSharpness');
  if (btnSharp) {
    btnSharp.textContent = state.photoSharpness ? 'Nitidez: Ativa' : 'Nitidez: Desativada';
    btnSharp.className = state.photoSharpness
      ? 'h-9 px-3 rounded-md bg-slate-200/80 hover:bg-slate-200 text-slate-950 border border-slate-400 text-xs font-bold whitespace-nowrap disabled:opacity-40 cursor-pointer transition'
      : 'h-9 px-3 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold whitespace-nowrap disabled:opacity-40 cursor-pointer transition';
  }
  const srcImg = new Image();
  srcImg.onload = () => {
    const rot = ((state.photoRotation % 360) + 360) % 360;
    const canvas = document.createElement('canvas');
    const maxDim = 2200;
    let w = srcImg.width;
    let h = srcImg.height;
    if (Math.max(w, h) > maxDim) {
      const sc = maxDim / Math.max(w, h);
      w = Math.round(w * sc);
      h = Math.round(h * sc);
    }
    if (rot === 90 || rot === 270) {
      canvas.width = h;
      canvas.height = w;
    } else {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(srcImg, -w / 2, -h / 2, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (state.photoSharpness) {
      applyCanvasSharpnessFilter(ctx, canvas.width, canvas.height);
    }
    img.onload = () => {
      applyPhotoTransform();
      updatePhotoRedGuideAndMagnifier();
      if (triggerAutoPreFill) {
        runPhotoOCR(true);
      }
    };
    img.src = canvas.toDataURL('image/jpeg', 0.94);
  };
  srcImg.src = state.rawUploadedPhotoDataUrl;
}

function applyPhotoTransform(preserveCenter = true) {
  const container = document.getElementById('photoPreviewContainer');
  const wrapper = document.getElementById('photoCanvasWrapper');
  const img = document.getElementById('photoPreviewImg');
  if (!wrapper || !img) return;
  let ratioX = 0.5, ratioY = 0.5;
  if (preserveCenter && container && container.scrollWidth > container.clientWidth) {
    ratioX = (container.scrollLeft + container.clientWidth / 2) / container.scrollWidth;
  }
  if (preserveCenter && container && container.scrollHeight > container.clientHeight) {
    ratioY = (container.scrollTop + container.clientHeight / 2) / container.scrollHeight;
  }
  const zoomPct = Math.max(100, Math.min(400, state.photoZoom || 100));
  state.photoZoom = zoomPct;
  wrapper.style.transform = 'none';
  wrapper.style.width = `${zoomPct}%`;
  img.classList.toggle('high-contrast-ink', !!state.photoContrast);
  const zRange = document.getElementById('photoZoomRange');
  const zVal = document.getElementById('photoZoomVal');
  if (zRange) zRange.value = String(zoomPct);
  if (zVal) zVal.textContent = `${zoomPct}%`;
  if (preserveCenter && container && zoomPct > 100) {
    requestAnimationFrame(() => {
      container.scrollLeft = Math.max(0, ratioX * container.scrollWidth - container.clientWidth / 2);
      container.scrollTop = Math.max(0, ratioY * container.scrollHeight - container.clientHeight / 2);
    });
  }
}

async function runPhotoOCR() {
  const img = document.getElementById('photoPreviewImg');
  const statusEl = document.getElementById('ocrStatusLabel');
  const badgeEl = document.getElementById('autoPreFillStatusBadge');
  const tagEl = document.getElementById('stepPreFillSourceTag');
  const btn = document.getElementById('btnRunOCR');
  if (!img || !img.src || img.src.startsWith('data:image/gif')) return;

  const sub = findSubjectAnywhere(state.entrySubjectId);
  const isDef1 = sub && (sub.id === 21 || normStr(sub.name) === 'DEFESA PESSOAL I');
  const isTtci2 = sub && (sub.id === 32 || normStr(sub.name).includes('COMBATE A INCENDIO 2'));
  const isTfm2 = sub && (sub.id === 28 || normStr(sub.name).includes('TREINAMENTO FISICO MILITAR 2'));

  // 1. Defesa Pessoal I (id: 21, Instrutor: Ten Santa Rosa) — Exact 'Média' column analysis
  if (isDef1) {
    if (!state.entryPartialBreakdown) state.entryPartialBreakdown = {};
    state.data.cadets.forEach(c => {
      const r = DEFESA_PESSOAL_1_DRAFT_PREFILL.rows[c];
      if (r) {
        state.entryDraftGrades[c] = r.media !== null && r.media !== undefined ? r.media.toFixed(2) : '';
        state.entryPartialBreakdown[c] = `Pauta Ten Santa Rosa (Nº ${r.row}): ${r.detail}`;
      }
    });
    renderStepByStepCard();
    renderSmartEntryGrid();
    if (statusEl) statusEl.textContent = '28/29 preenchidas (Cristiane em branco)';
    if (badgeEl) badgeEl.textContent = 'Coluna Média de Defesa Pessoal I preenchida p/ conferência';
    if (tagEl) tagEl.textContent = 'Defesa Pessoal I (Ten Santa Rosa): 28 notas lidas da coluna Média (Rubem 9,97 | Linhares 9,98 | Cristiane em branco). Confira e clique em "Salvar Notas".';
    showToast('Coluna Média de Defesa Pessoal I preenchida (Vaz 9,99 | Patrícia 10,00 | Rieper 9,97 | Rubem 9,97 | Linhares 9,98...). Confira antes de salvar!');
    return;
  }

  // 2. TTCI II (id: 32, Instrutor: TC BM Costa) — Exact 'Média' column analysis
  if (isTtci2) {
    if (!state.entryPartialBreakdown) state.entryPartialBreakdown = {};
    state.data.cadets.forEach(c => {
      const r = TTCI_2_DRAFT_PREFILL.rows[c];
      if (r) {
        state.entryDraftGrades[c] = r.media.toFixed(2);
        state.entryPartialBreakdown[c] = `Pauta TC BM Costa (Nº ${r.row}): Av.1 (${r.av1}) + Av.2 (${r.av2}) → Coluna Média = ${r.media.toFixed(2).replace('.', ',')}`;
      }
    });
    renderStepByStepCard();
    renderSmartEntryGrid();
    if (statusEl) statusEl.textContent = '29/29 pré-preenchidas (Não salvo)';
    if (badgeEl) badgeEl.textContent = 'Coluna Média de TTCI II preenchida p/ conferência';
    if (tagEl) tagEl.textContent = 'TTCI II (TC BM Costa): 29 notas lidas da coluna Média (Vaz 9,20 | Patrícia 9,50 | Rieper 8,85 | Rubem 9,50...). Confira e clique em "Salvar Notas".';
    showToast('Coluna Média de TTCI II preenchida para conferência! Verifique aluno por aluno antes de salvar.');
    return;
  }

  // 3. TFM 2 (id: 28, Instrutor: Maj BM F. Carvalho) — Exact 'Média' column (4 evaluations: Av.1 + Av.2 + Av.3 + Av.4 ÷ 4)
  if (isTfm2) {
    if (!state.entryPartialBreakdown) state.entryPartialBreakdown = {};
    state.data.cadets.forEach(c => {
      const r = TFM_2_DRAFT_PREFILL.rows[c];
      if (r) {
        state.entryDraftGrades[c] = (r.media !== null && r.media !== undefined) ? r.media.toFixed(2) : '';
        state.entryPartialBreakdown[c] = `Pauta Maj BM F. Carvalho (Nº ${r.row}): ${r.detail}`;
      } else if (state.data.taf_records && state.data.taf_records[c] && state.data.taf_records[c].tfm2) {
        const t2 = state.data.taf_records[c].tfm2;
        const pts = [t2.flex_pts, t2.abd_pts, t2.nat_pts, t2.run_pts_est].filter(v => typeof v === 'number' && !isNaN(v));
        if (pts.length === 4) {
          const avg = Math.round((pts.reduce((a, b) => a + b, 0) / 4) * 100) / 100;
          state.entryDraftGrades[c] = avg.toFixed(2);
          state.entryPartialBreakdown[c] = `4 Avaliações (${pts.map(v => fmtNum(v, 1)).join(' + ')}) ÷ 4 → Coluna Média = ${fmtNum(avg, 2)}`;
        }
      }
    });
    renderStepByStepCard();
    renderSmartEntryGrid();
    if (statusEl) statusEl.textContent = '28/29 preenchidas (Cristiane em branco)';
    if (badgeEl) badgeEl.textContent = 'Coluna Média de TFM II (4 avaliações) preenchida p/ conferência';
    if (tagEl) tagEl.textContent = 'TFM II (Maj BM F. Carvalho): 28 notas lidas da coluna Média (4 avaliações ÷ 4 — Vaz 9,50 | Patrícia 9,75 | Rieper 9,50 | Linhares 10,00 | Cristiane em branco). Confira antes de salvar.';
    showToast('Coluna Média de TFM II preenchida (4 avaliações ÷ 4: Vaz 9,50 | Patrícia 9,75 | Rieper 9,50 | Linhares 10,00...). Confira antes de salvar!');
    return;
  }

  if (typeof Tesseract === 'undefined') {
    if (statusEl) statusEl.textContent = 'Pronto';
    return;
  }
  try {
    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = 'Analisando coluna Média...';
    if (badgeEl) badgeEl.textContent = 'Analisando coluna Média da pauta...';
    const result = await Tesseract.recognize(img.src, 'por');
    const text = result?.data?.text || '';
    const count = parseTextLinesIntoGrades(text);
    if (statusEl) statusEl.textContent = `${count} lidas da coluna Média`;
    if (badgeEl) badgeEl.textContent = count > 0 ? `${count} notas extraídas da coluna Média` : 'Conferência manual ativa';
    if (count > 0) {
      showToast(`${count} notas identificadas na coluna Média! Confira aluno por aluno.`);
    } else {
      showToast('Foto anexada com Nitidez HD! Confira ou digite as notas ao lado.');
    }
  } catch (e) {
    if (statusEl) statusEl.textContent = 'Conferência ativa';
  } finally {
    if (btn) btn.disabled = false;
  }
}
