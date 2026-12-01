// =========================================================================
// TAB 4: TESTE FÍSICO — TAF (ÍNDICES, PACE CORRIDA/NATAÇÃO, CHECK-IN)
// =========================================================================
let stopwatchInterval = null;
let stopwatchElapsedMs = 0;
let stopwatchRunning = false;
let stopwatchLaps = [];

function setTafSubMode(subMode) {
  state.tafSubMode = subMode;
  if (typeof savePersistentSession === 'function') savePersistentSession();
  const tafSel = document.getElementById('tafSubModeSelect');
  if (tafSel) tafSel.value = subMode;
  const mapViews = {
    indices: 'tafSubviewIndices',
    hall: 'tafSubviewHall',
    pace: 'tafSubviewPace',
    treinos: 'tafSubviewTreinos',
    tabelas: 'tafSubviewTabelas'
  };
  const mapLabels = {
    indices: '1. Meus Resultados',
    hall: '2. Hall da Fama',
    pace: '3. Pace',
    treinos: '4. Metas e Treinos',
    tabelas: '5. Índices do TAF'
  };
  Object.keys(mapViews).forEach(k => {
    const el = document.getElementById(mapViews[k]);
    if (el) el.classList.toggle('hidden', k !== subMode);
  });
  document.querySelectorAll('.taf-sub-btn').forEach(btn => {
    const k = btn.getAttribute('data-tafsub');
    const isAct = k === subMode;
    btn.className = isAct
      ? 'taf-sub-btn py-2 px-3 rounded-xl font-bold text-xs bg-[#DA291C] text-white border-2 border-[#DA291C] shadow-xs text-left flex items-center justify-between transition'
      : 'taf-sub-btn py-2 px-3 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-900 border-2 border-slate-300 text-left flex items-center justify-between transition';
    btn.innerHTML = isAct
      ? `<span>${mapLabels[k]}</span><span class="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">Ativo</span>`
      : `<span>${mapLabels[k]}</span><span class="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700 text-[10px]">Abrir</span>`;
  });
  document.querySelectorAll('.side-sub-taf-btn').forEach(btn => {
    const k = btn.getAttribute('data-sidesubtaf');
    const isAct = k === subMode;
    btn.className = isAct
      ? 'side-sub-taf-btn w-full text-left px-2.5 py-1.5 rounded-md text-[11px] font-bold text-[#DA291C] bg-red-50 transition block truncate'
      : 'side-sub-taf-btn w-full text-left px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition block truncate';
  });
}


// =========================================================================
// APÊNDICE K (PLANO GERAL DE ENSINO 2025 - ABM / CFOBM): TODOS OS 14 TESTES E 6 FAIXAS ETÁRIAS
// =========================================================================
const PGE_AGE_BANDS = [
  'até 24 anos',
  '25 a 30 anos',
  '31 a 37 anos',
  '38 a 44 anos',
  '45 a 51 anos',
  'a partir de 52 anos'
];

const PGE_APENDICE_K_TESTS = [
  {
    id: 1,
    code: 'Teste 1',
    title: 'Teste 1 — Flexão de Cotovelos (1º, 2º e 3º Ano — 1ª VC)',
    years: ['y1', 'y2', 'y3'],
    unit: 'repetições (sem limite de tempo, execução contínua)',
    protocol: 'Masculino: 4 apoios (mãos e pés no solo). Feminino: 6 apoios (mãos, joelhos e pés no solo). Flexão até 90° entre braço e antebraço. Substitutivo: Teste 9 (Barra Dinâmica Masc. / Barra Estática Fem.).',
    bands: {
      'até 24 anos':        { M: ['≥ 50','45','40','35','30','25','20','15','10','5','< 5'], F: ['≥ 50','45','40','35','30','25','20','15','10','5','< 5'] },
      '25 a 30 anos':       { M: ['≥ 37','35','32','28','24','20','16','12','8','4','< 4'], F: ['≥ 37','35','32','28','24','20','16','12','8','4','< 4'] },
      '31 a 37 anos':       { M: ['≥ 34','32','30','28','24','20','16','12','8','4','< 4'], F: ['≥ 34','32','30','28','24','20','16','12','8','4','< 4'] },
      '38 a 44 anos':       { M: ['≥ 31','28','25','22','19','16','13','10','7','4','< 4'], F: ['≥ 31','28','25','22','19','16','13','10','7','4','< 4'] },
      '45 a 51 anos':       { M: ['≥ 28','26','24','21','18','15','12','9','6','3','< 3'],  F: ['≥ 28','26','24','21','18','15','12','9','6','3','< 3'] },
      'a partir de 52 anos':{ M: ['≥ 25','23','21','19','17','15','12','9','6','3','< 3'],  F: ['≥ 25','23','21','19','17','15','12','9','6','3','< 3'] }
    }
  },
  {
    id: 2,
    code: 'Teste 2',
    title: 'Teste 2 — Abdominal em 1 Minuto (1º, 2º e 3º Ano — 1ª VC)',
    years: ['y1', 'y2', 'y3'],
    unit: 'repetições em 1 minuto',
    protocol: 'Decúbito dorsal, joelhos a 90°, antebraços cruzados no peito com mãos nos ombros, elevando o tronco até os cotovelos tocarem as coxas. Substitutivo: Teste 10 (Flutuação Vertical).',
    bands: {
      'até 24 anos':        { M: ['≥ 55','52','49','46','43','40','37','34','31','28','< 28'], F: ['≥ 50','47','44','41','38','35','32','29','26','23','< 23'] },
      '25 a 30 anos':       { M: ['≥ 50','47','44','41','38','35','32','29','26','23','< 23'], F: ['≥ 45','42','39','36','33','30','27','24','21','18','< 18'] },
      '31 a 37 anos':       { M: ['≥ 50','47','44','41','38','35','32','29','26','23','< 23'], F: ['≥ 45','42','39','36','33','30','27','24','21','18','< 18'] },
      '38 a 44 anos':       { M: ['≥ 45','42','39','36','33','30','27','24','21','18','< 18'], F: ['≥ 40','37','34','31','28','25','22','19','16','13','< 13'] },
      '45 a 51 anos':       { M: ['≥ 40','37','34','31','28','25','22','19','16','13','< 13'], F: ['≥ 35','32','29','26','23','20','17','14','11','8','< 8'] },
      'a partir de 52 anos':{ M: ['≥ 35','32','29','26','23','20','17','14','11','8','< 8'],   F: ['≥ 30','27','24','21','18','15','12','9','6','3','< 3'] }
    }
  },
  {
    id: 3,
    code: 'Teste 3',
    title: 'Teste 3 — Natação de 50 Metros (1º Ano CFOBM — 2ª VC)',
    years: ['y1'],
    unit: 'segundos (qualquer estilo, saída no interior da piscina)',
    protocol: 'Deslocamento líquido de 50m sem apoiar nas raias, bordas laterais ou fundo. Substitutivo: Teste 11 (Corrida de 50m).',
    bands: {
      'até 24 anos':        { M: ['≤ 30s','36s','42s','48s','54s','60s','66s','72s','78s','84s','> 84s'],     F: ['≤ 40s','48s','56s','64s','72s','80s','88s','96s','104s','112s','> 112s'] },
      '25 a 30 anos':       { M: ['≤ 30s','36s','42s','48s','54s','60s','66s','72s','78s','84s','> 84s'],     F: ['≤ 40s','48s','56s','64s','72s','80s','88s','96s','104s','112s','> 112s'] },
      '31 a 37 anos':       { M: ['≤ 40s','48s','56s','64s','72s','80s','88s','96s','104s','112s','> 112s'], F: ['≤ 50s','60s','70s','80s','90s','100s','110s','120s','130s','140s','> 140s'] },
      '38 a 44 anos':       { M: ['≤ 40s','48s','56s','64s','72s','80s','88s','96s','104s','112s','> 112s'], F: ['≤ 50s','60s','70s','80s','90s','100s','110s','120s','130s','140s','> 140s'] },
      '45 a 51 anos':       { M: ['≤ 50s','60s','70s','80s','90s','100s','110s','120s','130s','140s','> 140s'], F: ['≤ 50s','60s','70s','80s','90s','100s','110s','120s','130s','140s','> 140s'] },
      'a partir de 52 anos':{ M: ['≤ 50s','60s','70s','80s','90s','100s','110s','120s','130s','140s','> 140s'], F: ['≤ 60s','70s','80s','90s','100s','110s','120s','130s','140s','150s','> 150s'] }
    }
  },
  {
    id: 4,
    code: 'Teste 4',
    title: 'Teste 4 — Corrida de 2.400 Metros (1º Ano CFOBM — VF)',
    years: ['y1'],
    unit: 'minutos e segundos (6 voltas de 400m)',
    protocol: 'Corrida de 2.400m em pista de atletismo sem parar de correr. Substitutivo: Teste 12 (Natação em 12 minutos).',
    bands: {
      'até 24 anos':        { M: ['≤ 10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','> 14:30'], F: ['≤ 12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','> 16:30'] },
      '25 a 30 anos':       { M: ['≤ 11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','> 15:30'], F: ['≤ 13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','> 17:30'] },
      '31 a 37 anos':       { M: ['≤ 12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','> 16:30'], F: ['≤ 14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','> 18:30'] },
      '38 a 44 anos':       { M: ['≤ 13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','> 17:30'], F: ['≤ 15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','> 19:30'] },
      '45 a 51 anos':       { M: ['≤ 14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','> 18:30'], F: ['≤ 16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','> 20:30'] },
      'a partir de 52 anos':{ M: ['≤ 15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','> 19:30'], F: ['≤ 17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30','> 21:30'] }
    }
  },
  {
    id: 5,
    code: 'Teste 5',
    title: 'Teste 5 — Natação de 75 Metros (2º Ano CFOBM — 2ª VC)',
    years: ['y2'],
    unit: 'segundos (piscina de 25m ou maior)',
    protocol: 'Deslocamento líquido de 75 metros em qualquer estilo. Substitutivo: Teste 13 (Corrida de 75m).',
    bands: {
      'até 24 anos':        { M: ['≤ 66s','74s','82s','90s','98s','106s','114s','122s','130s','138s','> 138s'], F: ['≤ 77s','85s','93s','101s','109s','117s','125s','133s','141s','149s','> 149s'] },
      '25 a 30 anos':       { M: ['≤ 66s','74s','82s','90s','98s','106s','114s','122s','130s','138s','> 138s'], F: ['≤ 77s','85s','93s','101s','109s','117s','125s','133s','141s','149s','> 149s'] },
      '31 a 37 anos':       { M: ['≤ 77s','85s','93s','101s','109s','117s','125s','133s','141s','149s','> 149s'], F: ['≤ 88s','96s','104s','112s','120s','128s','136s','144s','152s','160s','> 160s'] },
      '38 a 44 anos':       { M: ['≤ 77s','85s','93s','101s','109s','117s','125s','133s','141s','149s','> 149s'], F: ['≤ 88s','96s','104s','112s','120s','128s','136s','144s','152s','160s','> 160s'] },
      '45 a 51 anos':       { M: ['≤ 88s','96s','104s','112s','120s','128s','136s','144s','152s','160s','> 160s'], F: ['≤ 88s','96s','104s','112s','120s','128s','136s','144s','152s','160s','> 160s'] },
      'a partir de 52 anos':{ M: ['≤ 88s','96s','104s','112s','120s','128s','136s','144s','152s','160s','> 160s'], F: ['≤ 96s','104s','112s','120s','128s','136s','144s','152s','160s','168s','> 168s'] }
    }
  },
  {
    id: 6,
    code: 'Teste 6',
    title: 'Teste 6 — Corrida de 3.200 Metros (2º Ano CFOBM — VF)',
    years: ['y2'],
    unit: 'minutos e segundos (8 voltas de 400m)',
    protocol: 'Corrida de 3.200m em pista de atletismo. Substitutivo: Teste 12 (Natação em 12 minutos).',
    bands: {
      'até 24 anos':        { M: ['≤ 13:20','13:50','14:20','14:50','15:20','15:50','16:20','16:50','17:20','17:50','> 17:50'], F: ['≤ 16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','> 20:30'] },
      '25 a 30 anos':       { M: ['≤ 14:40','15:10','15:40','16:10','16:40','17:10','17:40','18:10','18:40','19:10','> 19:10'], F: ['≤ 17:20','17:50','18:20','18:50','19:20','19:50','20:20','20:50','21:20','21:50','> 21:50'] },
      '31 a 37 anos':       { M: ['≤ 16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','> 20:30'], F: ['≤ 18:40','19:10','19:40','20:10','20:40','21:10','21:40','22:10','22:40','23:10','> 23:10'] },
      '38 a 44 anos':       { M: ['≤ 17:20','17:50','18:20','18:50','19:20','19:50','20:20','20:50','21:20','21:50','> 21:50'], F: ['≤ 20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','24:30','> 24:30'] },
      '45 a 51 anos':       { M: ['≤ 18:40','19:10','19:40','20:10','20:40','21:10','21:40','22:10','22:40','23:10','> 23:10'], F: ['≤ 21:20','21:50','22:20','22:50','23:20','23:50','24:20','24:50','25:20','25:50','> 25:50'] },
      'a partir de 52 anos':{ M: ['≤ 20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','24:30','> 24:30'], F: ['≤ 22:40','23:10','23:40','24:10','24:40','25:10','25:40','26:10','26:40','27:10','> 27:10'] }
    }
  },
  {
    id: 7,
    code: 'Teste 7',
    title: 'Teste 7 — Natação de 100 Metros (3º Ano CFOBM — 2ª VC)',
    years: ['y3'],
    unit: 'minutos e segundos (piscina de 25m ou maior)',
    protocol: 'Deslocamento líquido de 100 metros em qualquer estilo. Substitutivo: Teste 14 (Corrida de 100m).',
    bands: {
      'até 24 anos':        { M: ['≤ 1:30','1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','> 3:00'], F: ['≤ 1:30','1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','> 3:00'] },
      '25 a 30 anos':       { M: ['≤ 1:30','1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','> 3:00'], F: ['≤ 1:30','1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','> 3:00'] },
      '31 a 37 anos':       { M: ['≤ 1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','> 3:10'], F: ['≤ 1:40','1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','> 3:10'] },
      '38 a 44 anos':       { M: ['≤ 1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','> 3:20'], F: ['≤ 1:50','2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','> 3:20'] },
      '45 a 51 anos':       { M: ['≤ 2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','3:30','> 3:30'], F: ['≤ 2:00','2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','3:30','> 3:30'] },
      'a partir de 52 anos':{ M: ['≤ 2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','3:30','3:40','> 3:40'], F: ['≤ 2:10','2:20','2:30','2:40','2:50','3:00','3:10','3:20','3:30','3:40','> 3:40'] }
    }
  },
  {
    id: 8,
    code: 'Teste 8',
    title: 'Teste 8 — Corrida de 4.000 Metros (3º Ano CFOBM — VF)',
    years: ['y3'],
    unit: 'minutos e segundos (10 voltas de 400m)',
    protocol: 'Corrida de 4.000m em pista de atletismo. Substitutivo: Teste 12 (Natação em 12 minutos).',
    bands: {
      'até 24 anos':        { M: ['≤ 16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','> 21:00'], F: ['≤ 18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','> 23:00'] },
      '25 a 30 anos':       { M: ['≤ 17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00','> 22:00'], F: ['≤ 19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','> 24:00'] },
      '31 a 37 anos':       { M: ['≤ 18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','> 23:00'], F: ['≤ 20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','24:30','25:00','> 25:00'] },
      '38 a 44 anos':       { M: ['≤ 19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','> 24:00'], F: ['≤ 21:30','22:00','22:30','23:00','23:30','24:00','24:30','25:00','25:30','26:00','> 26:00'] },
      '45 a 51 anos':       { M: ['≤ 20:30','21:00','21:30','22:00','22:30','23:00','23:30','24:00','24:30','25:00','> 25:00'], F: ['≤ 22:30','23:00','23:30','24:00','24:30','25:00','25:30','26:00','26:30','27:00','> 27:00'] },
      'a partir de 52 anos':{ M: ['≤ 21:30','22:00','22:30','23:00','23:30','24:00','24:30','25:00','25:30','26:00','> 26:00'], F: ['≤ 23:30','24:00','24:30','25:00','25:30','26:00','26:30','27:00','27:30','28:00','> 28:00'] }
    }
  },
  {
    id: 9,
    code: 'Teste 9 (Subst. Teste 1)',
    title: 'Teste 9 — Barra Dinâmica (Masc: repetições) / Barra Estática (Fem: segundos)',
    years: ['subst'],
    unit: 'repetições (Masc) / segundos em isometria (Fem)',
    protocol: 'Substitui o Teste 1 (Flexão de Cotovelos). Pegada pronada biacromial, queixo acima da barra.',
    bands: {
      'até 24 anos':        { M: ['≥ 12','11','10','9','8','7','6','5','4','3','≤ 2'],   F: ['≥ 40s','36-39s','32-35s','28-31s','24-27s','20-23s','16-19s','12-15s','8-11s','4-7s','< 4s'] },
      '25 a 30 anos':       { M: ['≥ 11','10','9','8','7','6','5','4','3','2','≤ 1'],   F: ['≥ 40s','36-39s','32-35s','28-31s','24-27s','20-23s','16-19s','12-15s','8-11s','4-7s','< 4s'] },
      '31 a 37 anos':       { M: ['≥ 10','9','8','7','6','5','4','3','2','1','0'],     F: ['≥ 35s','31,3-34s','28-31,2s','24,3-27s','21-24,2s','17,3-20s','14-17,2s','10,3-13s','7-10,2s','3,3-6s','< 3,3s'] },
      '38 a 44 anos':       { M: ['≥ 8','7','6','5','4','3','2','1','—','—','0'],      F: ['≥ 30s','27-29s','24-26s','21-23s','18-20s','15-17s','12-14s','9-11s','—','—','< 9s'] },
      '45 a 51 anos':       { M: ['≥ 6','5','4','3','2','1','—','—','—','—','0'],      F: ['≥ 25s','22,3-24s','20-22,2s','17,3-19s','15-17,2s','12,5-14s','—','—','—','—','< 12,5s'] },
      'a partir de 52 anos':{ M: ['≥ 4','3','2','1','—','—','—','—','—','—','0'],      F: ['≥ 20s','17,3-19s','15-17,2s','12,3-14s','—','—','—','—','—','—','< 12,3s'] }
    }
  },
  {
    id: 10,
    code: 'Teste 10 (Subst. Teste 2)',
    title: 'Teste 10 — Flutuação Vertical (Substitui Abdominal em 1 min)',
    years: ['subst'],
    unit: 'minutos em flutuação vertical (piscina > 2m de profundidade)',
    protocol: 'Substitui o Teste 2 (Abdominal em 1 min). Manter-se flutuando na vertical, sem apoio e com o queixo acima da linha da água.',
    bands: {
      'até 24 anos':        { M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] },
      '25 a 30 anos':       { M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] },
      '31 a 37 anos':       { M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] },
      '38 a 44 anos':       { M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] },
      '45 a 51 anos':       { M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] },
      'a partir de 52 anos':{ M: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'], F: ['≥ 40m','35m','30m','25m','20m','15m','10m','5m','4m','3m','< 3m'] }
    }
  },
  {
    id: 11,
    code: 'Teste 11 (Subst. Teste 3)',
    title: 'Teste 11 — Corrida de 50 Metros (Substitui Natação 50m no 1º Ano)',
    years: ['subst'],
    unit: 'segundos e décimos (tiro máximo de 50m)',
    protocol: 'Substitui o Teste 3 (Natação de 50m) no 1º Ano mediante relatório médico (ex.: Rubem TFM II = 7,25s → Nota 9,0).',
    bands: {
      'até 24 anos':        { M: ['≤ 6,8s','7,0s','7,2s','7,4s','7,6s','7,8s','8,0s','8,2s','8,4s','8,6s','> 8,6s'], F: ['≤ 8,0s','8,2s','8,4s','8,6s','8,8s','9,0s','9,2s','9,4s','9,6s','9,8s','> 9,8s'] },
      '25 a 30 anos':       { M: ['≤ 7,0s','7,2s','7,4s','7,6s','7,8s','8,0s','8,2s','8,4s','8,6s','8,8s','> 8,8s'], F: ['≤ 8,2s','8,4s','8,6s','8,8s','9,0s','9,2s','9,4s','9,6s','9,8s','10,0s','> 10,0s'] },
      '31 a 37 anos':       { M: ['≤ 7,2s','7,4s','7,6s','7,8s','8,0s','8,2s','8,4s','8,6s','8,8s','9,0s','> 9,0s'], F: ['≤ 8,4s','8,6s','8,8s','9,0s','9,2s','9,4s','9,6s','9,8s','10,0s','10,2s','> 10,2s'] },
      '38 a 44 anos':       { M: ['≤ 7,4s','7,6s','7,8s','8,0s','8,2s','8,4s','8,6s','8,8s','9,0s','9,2s','> 9,2s'], F: ['≤ 8,6s','8,8s','9,0s','9,2s','9,4s','9,6s','9,8s','10,0s','10,2s','10,4s','> 10,4s'] },
      '45 a 51 anos':       { M: ['≤ 7,6s','7,8s','8,0s','8,2s','8,4s','8,6s','8,8s','9,0s','9,2s','9,4s','> 9,4s'], F: ['≤ 8,8s','9,0s','9,2s','9,4s','9,6s','9,8s','10,0s','10,2s','10,4s','10,6s','> 10,6s'] },
      'a partir de 52 anos':{ M: ['≤ 7,8s','8,0s','8,2s','8,4s','8,6s','8,8s','9,0s','9,2s','9,4s','9,6s','> 9,6s'], F: ['≤ 9,0s','9,2s','9,4s','9,6s','9,8s','10,0s','10,2s','10,4s','10,6s','10,8s','> 10,8s'] }
    }
  },
  {
    id: 12,
    code: 'Teste 12 (Subst. Testes 4, 6 e 8)',
    title: 'Teste 12 — Natação em 12 Minutos (Substitui Corrida 2.400m / 3.200m / 4.000m)',
    years: ['subst'],
    unit: 'metros nadados em 12 minutos',
    protocol: 'Substitui os Testes 4 (2.400m), 6 (3.200m) e 8 (4.000m) nos 1º, 2º e 3º Anos.',
    bands: {
      'até 24 anos':        { M: ['≥ 700m','650m','600m','550m','500m','450m','400m','350m','300m','250m','< 250m'], F: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'] },
      '25 a 30 anos':       { M: ['≥ 700m','650m','600m','550m','500m','450m','400m','350m','300m','250m','< 250m'], F: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'] },
      '31 a 37 anos':       { M: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'], F: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'] },
      '38 a 44 anos':       { M: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'], F: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'] },
      '45 a 51 anos':       { M: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'], F: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'] },
      'a partir de 52 anos':{ M: ['≥ 600m','550m','500m','450m','400m','350m','300m','250m','200m','150m','< 150m'], F: ['≥ 500m','450m','400m','350m','300m','250m','200m','150m','100m','50m','< 50m'] }
    }
  },
  {
    id: 13,
    code: 'Teste 13 (Subst. Teste 5)',
    title: 'Teste 13 — Corrida de 75 Metros (Substitui Natação 75m no 2º Ano)',
    years: ['subst'],
    unit: 'segundos e décimos (tiro máximo de 75m)',
    protocol: 'Substitui o Teste 5 (Natação de 75m) no 2º Ano do CFOBM.',
    bands: {
      'até 24 anos':        { M: ['≤ 10,2s','10,5s','10,8s','11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','> 12,9s'], F: ['≤ 10,8s','11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','> 13,5s'] },
      '25 a 30 anos':       { M: ['≤ 10,5s','10,8s','11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','> 13,2s'], F: ['≤ 11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','> 13,8s'] },
      '31 a 37 anos':       { M: ['≤ 10,8s','11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','> 13,5s'], F: ['≤ 11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','> 14,1s'] },
      '38 a 44 anos':       { M: ['≤ 11,1s','11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','> 13,8s'], F: ['≤ 11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','14,4s','> 14,4s'] },
      '45 a 51 anos':       { M: ['≤ 11,4s','11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','> 14,1s'], F: ['≤ 12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','14,4s','14,7s','> 14,7s'] },
      'a partir de 52 anos':{ M: ['≤ 11,7s','12,0s','12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','14,4s','> 14,4s'], F: ['≤ 12,3s','12,6s','12,9s','13,2s','13,5s','13,8s','14,1s','14,4s','14,7s','15,0s','> 15,0s'] }
    }
  },
  {
    id: 14,
    code: 'Teste 14 (Subst. Teste 7)',
    title: 'Teste 14 — Corrida de 100 Metros (Substitui Natação 100m no 3º Ano)',
    years: ['subst'],
    unit: 'segundos e décimos (tiro máximo de 100m)',
    protocol: 'Substitui o Teste 7 (Natação de 100m) no 3º Ano do CFOBM.',
    bands: {
      'até 24 anos':        { M: ['≤ 13,6s','14,0s','14,4s','14,8s','15,2s','15,6s','16,0s','16,4s','16,8s','17,2s','> 17,2s'], F: ['≤ 16,0s','16,4s','16,8s','17,2s','17,6s','18,0s','18,4s','18,8s','19,2s','19,6s','> 19,6s'] },
      '25 a 30 anos':       { M: ['≤ 14,0s','14,4s','14,8s','15,2s','15,6s','16,0s','16,4s','16,8s','17,2s','17,6s','> 17,6s'], F: ['≤ 16,4s','16,8s','17,2s','17,6s','18,0s','18,4s','18,8s','19,2s','19,6s','20,0s','> 20,0s'] },
      '31 a 37 anos':       { M: ['≤ 14,4s','14,8s','15,2s','15,6s','16,0s','16,4s','16,8s','17,2s','17,6s','18,0s','> 18,0s'], F: ['≤ 16,8s','17,2s','17,6s','18,0s','18,4s','18,8s','19,2s','19,6s','20,0s','20,4s','> 20,4s'] },
      '38 a 44 anos':       { M: ['≤ 14,8s','15,2s','15,6s','16,0s','16,4s','16,8s','17,2s','17,6s','18,0s','18,4s','> 18,4s'], F: ['≤ 17,2s','17,6s','18,0s','18,4s','18,8s','19,2s','19,6s','20,0s','20,4s','20,8s','> 20,8s'] },
      '45 a 51 anos':       { M: ['≤ 15,2s','15,6s','16,0s','16,4s','16,8s','17,2s','17,6s','18,0s','18,4s','18,8s','> 18,8s'], F: ['≤ 17,6s','18,0s','18,4s','18,8s','19,2s','19,6s','20,0s','20,4s','20,8s','21,2s','> 21,2s'] },
      'a partir de 52 anos':{ M: ['≤ 15,6s','16,0s','16,4s','16,8s','17,2s','17,6s','18,0s','18,4s','18,8s','19,2s','> 19,2s'], F: ['≤ 18,0s','18,4s','18,8s','19,2s','19,6s','20,0s','20,4s','20,8s','21,2s','21,6s','> 21,6s'] }
    }
  }
];

function renderPgeTafTables() {
  const box = document.getElementById('pgeTafTablesContainer');
  const substBox = document.getElementById('pgeTafSubstTablesContainer');
  if (!box) return;
  const scope = document.getElementById('pgeTafScopeSelect')?.value || 'y1';
  const ageFilter = document.getElementById('pgeTafAgeSelect')?.value || 'all';
  const activeCad = state.viewMode === 'focus'
    ? (state.currentUser || 'LINHARES')
    : (document.getElementById('tafActiveCadetSelect')?.value || state.currentUser || 'LINHARES');
  const cadetTaf = (state.data.taf_records && state.data.taf_records[activeCad]) || null;
  const cadetBand = cadetTaf ? cadetTaf.age_band : '31 a 37 anos';

  const mainTests = PGE_APENDICE_K_TESTS.filter(t => !t.years.includes('subst') && (scope === 'all_main' || t.years.includes(scope)));
  const substTests = PGE_APENDICE_K_TESTS.filter(t => t.years.includes('subst'));
  const bandsToShow = ageFilter === 'all' ? PGE_AGE_BANDS : [ageFilter];
  const ptsLabels = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

  // Toggle 1-column vs 2-column grid depending on whether all 6 age bands are shown side-by-side
  box.className = bandsToShow.length === 1 ? 'grid grid-cols-1 lg:grid-cols-2 gap-3.5' : 'space-y-3.5';
  if (substBox) substBox.className = bandsToShow.length === 1 ? 'grid grid-cols-1 lg:grid-cols-2 gap-3.5' : 'space-y-3.5';

  const buildTableCardHtml = (test) => {
    const cleanTitle = test.title.replace(/\s*\([^)]*\)\s*$/, '');
    if (bandsToShow.length === 1) {
      const bName = bandsToShow[0];
      const bData = test.bands[bName];
      return `
        <div class="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
          <div class="bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-white truncate">${cleanTitle}</span>
            <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-bold text-[10px] shrink-0">${bName}</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse clean-table text-xs">
              <thead>
                <tr>
                  <th class="w-20 text-center">Nota</th>
                  <th class="text-center">Masculino</th>
                  <th class="text-center">Feminino</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 mono-num">
                ${ptsLabels.map((pt, idx) => `
                  <tr class="${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}">
                    <td class="text-center font-extrabold ${pt === 10 ? 'text-slate-950' : (pt === 0 ? 'text-[#DA291C]' : 'text-slate-800')}">${pt},0</td>
                    <td class="text-center font-semibold text-slate-900">${bData.M[idx]}</td>
                    <td class="text-center font-semibold text-slate-900">${bData.F[idx]}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div class="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
        <div class="bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-white">${cleanTitle}</span>
          <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-[10px] shrink-0">6 Faixas Etárias</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse clean-table text-[11px]">
            <thead>
              <tr>
                <th class="text-center">Nota</th>
                ${PGE_AGE_BANDS.map(b => `<th class="text-center ${b === cadetBand ? 'bg-slate-200 text-slate-950' : ''}">${b}<br/><span class="text-[9px] font-normal text-slate-500">Masc | Fem</span></th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 mono-num">
              ${ptsLabels.map((pt, idx) => `
                <tr class="${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}">
                  <td class="text-center font-extrabold text-slate-900">${pt},0</td>
                  ${PGE_AGE_BANDS.map(b => {
                    const cellM = test.bands[b].M[idx];
                    const cellF = test.bands[b].F[idx];
                    const same = cellM === cellF;
                    return `<td class="text-center ${b === cadetBand ? 'bg-slate-100 font-extrabold text-slate-950' : 'text-slate-800'}">${same ? cellM : `${cellM} <span class="text-slate-400">|</span> ${cellF}`}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  box.innerHTML = mainTests.map(buildTableCardHtml).join('');
  if (substBox) {
    substBox.innerHTML = substTests.map(buildTableCardHtml).join('');
  }
}

function renderTafTab(keepDropdownSelection = false) {
  const isFocus = state.viewMode === 'focus';
  const selWrap = document.getElementById('tafCadetSelectorWrapper');
  const sel = document.getElementById('tafActiveCadetSelect');
  if (selWrap) {
    selWrap.classList.toggle('hidden', isFocus);
  }
  const loggedCad = getEffectiveCadetForView();
  if (sel && sel.options.length === 0) {
    const sorted = [...state.data.cadets].sort((a, b) => a.localeCompare(b));
    sorted.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = `CAD BM ${c}`;
      if (c === loggedCad) opt.selected = true;
      sel.appendChild(opt);
    });
  }
  if (sel && !keepDropdownSelection) {
    sel.value = loggedCad;
  }
  const activeCad = isFocus
    ? loggedCad
    : ((keepDropdownSelection && sel?.value) ? sel.value : loggedCad);
  if (sel) sel.value = activeCad;

  const taf = (state.data.taf_records && state.data.taf_records[activeCad]) || null;
  const cardsBox = document.getElementById('tafMainCardsContainer');
  const evoBox = document.getElementById('tafPersonalEvolutionBar');

  if (taf && cardsBox) {
    const t1 = taf.tfm1;
    const t2 = taf.tfm2;

    const t2PtsArr = [t2.flex_pts, t2.abd_pts, t2.nat_pts, t2.run_pts_est].filter(v => v !== null && v !== undefined && !isNaN(v));
    const t2AvgStr = t2PtsArr.length === 4
      ? `Média (4 Testes): ${fmtNum(t2PtsArr.reduce((a, b) => a + Number(b), 0) / 4, 2)}`
      : `Parcial (${t2PtsArr.length}/4 testes)`;

    cardsBox.innerHTML = `
      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 pb-1.5">
          <div>
            <span class="font-extrabold text-slate-900 text-xs block">TFM I (1º Semestre — 1º Ano)</span>
            <span class="text-[10px] font-bold text-slate-500">Faixa Etária (PGE Item 7.2): ${taf.age_band} | Nasc.: ${taf.birth}</span>
          </div>
          <span class="px-2.5 py-0.5 rounded bg-[#1e3a8a] text-white font-bold mono-num text-xs">Média Final: ${fmtNum(t1.final_avg, 2)}</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">1. Flexão</span>
            <span class="font-extrabold text-slate-950 mono-num">${t1.flex_reps !== null && t1.flex_reps !== undefined ? t1.flex_reps + ' repetições' : 'Ata'}</span>
            <span class="block text-[10px] text-[#1e3a8a] font-bold mono-num mt-0.5">Nota: ${fmtNum(t1.flex_pts, 1)}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">2. Abdominal</span>
            <span class="font-extrabold text-slate-950 mono-num">${t1.abd_reps !== null && t1.abd_reps !== undefined ? t1.abd_reps + ' repetições' : 'Ata'}</span>
            <span class="block text-[10px] text-[#1e3a8a] font-bold mono-num mt-0.5">Nota: ${fmtNum(t1.abd_pts, 1)}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">3. Natação 50m</span>
            <span class="font-extrabold text-slate-950 mono-num">${t1.nat_time}</span>
            <span class="block text-[10px] text-[#1e3a8a] font-bold mono-num mt-0.5">Nota: ${fmtNum(t1.nat_pts, 1)}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">4. Corrida 2.400m</span>
            <span class="font-extrabold text-slate-950 mono-num">${t1.run_time}</span>
            <span class="block text-[10px] text-[#1e3a8a] font-bold mono-num mt-0.5">Nota: ${fmtNum(t1.run_pts, 1)}</span>
          </div>
        </div>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 pb-1.5">
          <div>
            <span class="font-extrabold text-slate-950 text-xs block">TFM II (2º Semestre — 1º Ano)</span>
            <span class="text-[10px] font-bold text-slate-500">Faixa Etária (PGE Item 7.2): ${taf.age_band} | 4 Testes Oficiais</span>
          </div>
          <span class="px-2.5 py-0.5 rounded bg-emerald-800 text-white font-bold mono-num text-xs">${t2AvgStr}</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">1. Flexão (21/07)</span>
            <span class="font-extrabold text-slate-950 mono-num">${t2.flex_reps !== null && t2.flex_reps !== undefined ? t2.flex_reps + ' repetições' : '—'}</span>
            <span class="block text-[10px] text-emerald-800 font-bold mono-num mt-0.5">${t2.flex_pts !== null && t2.flex_pts !== undefined ? 'Nota: ' + fmtNum(t2.flex_pts, 1) : 'Pendente'}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">2. Abdom. (21/07)</span>
            <span class="font-extrabold text-slate-950 mono-num">${t2.abd_reps !== null && t2.abd_reps !== undefined ? t2.abd_reps + ' repetições' : '—'}</span>
            <span class="block text-[10px] text-emerald-800 font-bold mono-num mt-0.5">${t2.abd_pts !== null && t2.abd_pts !== undefined ? 'Nota: ' + fmtNum(t2.abd_pts, 1) : 'Pendente'}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">3. Natação (16/09)</span>
            <span class="font-extrabold text-slate-950 mono-num">${t2.nat_time || '—'}</span>
            <span class="block text-[10px] text-emerald-800 font-bold mono-num mt-0.5">${t2.nat_pts !== null && t2.nat_pts !== undefined ? 'Nota: ' + fmtNum(t2.nat_pts, 1) : 'Pendente'}</span>
          </div>
          <div class="bg-white p-2.5 rounded-lg border border-slate-200">
            <span class="text-[10px] text-slate-600 font-semibold block">4. Corrida (26/10)</span>
            <span class="font-extrabold text-slate-950 mono-num">${t2.run_time || '—'}</span>
            <span class="block text-[10px] text-emerald-800 font-bold mono-num mt-0.5">${t2.run_pts_est !== null && t2.run_pts_est !== undefined ? 'Nota: ' + fmtNum(t2.run_pts_est, 1) : 'Pendente'}</span>
          </div>
        </div>
      </div>
    `;

    if (evoBox) {
      evoBox.innerHTML = `
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Flexão (TFM I → II)</span>
          <span class="font-extrabold text-slate-900 mono-num block">${t1.flex_reps ?? 'Ata'} (${fmtNum(t1.flex_pts, 1)}) → ${t2.flex_reps ?? '—'} (${t2.flex_pts !== null ? fmtNum(t2.flex_pts, 1) : '—'})</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Abdominal (TFM I → II)</span>
          <span class="font-extrabold text-slate-900 mono-num block">${t1.abd_reps ?? 'Ata'} (${fmtNum(t1.abd_pts, 1)}) → ${t2.abd_reps ?? '—'} (${t2.abd_pts !== null ? fmtNum(t2.abd_pts, 1) : '—'})</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Natação 50m (TFM I → II)</span>
          <span class="font-extrabold text-slate-900 mono-num block">${t1.nat_time} (${fmtNum(t1.nat_pts, 1)}) → ${t2.nat_time || '—'} (${t2.nat_pts !== null ? fmtNum(t2.nat_pts, 1) : '—'})</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="text-[10px] font-bold uppercase text-slate-500 block">Corrida 2.400m (TFM I → II)</span>
          <span class="font-extrabold text-slate-900 mono-num block">${t1.run_time} (${fmtNum(t1.run_pts, 1)}) → ${t2.run_time || '—'} (${t2.run_pts_est !== null ? fmtNum(t2.run_pts_est, 1) : '—'})</span>
        </div>
      `;
    }
  }

  // Sync default age bracket on first open of PGE tables to the active cadet's age band
  const ageSel = document.getElementById('pgeTafAgeSelect');
  if (ageSel && !state.pgeAgeManuallyChanged && taf && taf.age_band) {
    ageSel.value = taf.age_band;
  }

  renderHallOfFameTaf();
  renderPgeTafTables();
  updateRunPaceCalculator();
  updateSwimPaceCalculator();
  renderTafWeeklyCheckin(activeCad);
}

const FEMALE_CADETS_SET = new Set(['PATRÍCIA', 'BEATRIZ', 'JULIANA', 'FERNANDA', 'EMILY', 'ADRIELE', 'GABRIELA', 'CRISTIANE', 'LAVINIA']);

function renderHallOfFameTaf() {
  const grid = document.getElementById('tafHallOfFameGrid');
  if (!grid || !state.data.taf_records) return;
  const genderFilter = state.hallGenderFilter || 'all';

  const parseSec = (val) => {
    if (!val || String(val).includes('Pendente') || String(val).includes('Ata') || String(val).includes('Subst.')) return null;
    const clean = String(val).trim().replace('s', '').replace(',', '.');
    if (clean.includes(':')) {
      const [m, sec] = clean.split(':');
      return parseFloat(m) * 60 + parseFloat(sec);
    }
    const n = parseFloat(clean);
    return isNaN(n) ? null : n;
  };

  const buildGenderSectionHtml = (targetGender, sectionTitle) => {
    const runEntries = [];
    const swimEntries = [];
    const flexEntries = [];
    const abdEntries = [];

    Object.keys(state.data.taf_records).forEach((cad, cadIdx) => {
      const rec = state.data.taf_records[cad];
      const isFem = rec.gender ? rec.gender === 'F' : FEMALE_CADETS_SET.has(cad);
      const gCode = isFem ? 'F' : 'M';
      if (gCode !== targetGender) return;

      const ord = rec.ord || (cadIdx + 1);
      const t1 = rec.tfm1 || {};
      const t2 = rec.tfm2 || {};

      const r1 = parseSec(t1.run_time);
      if (r1 !== null) runEntries.push({ cadet: cad, val: r1, mainNum: t1.run_time, unitLabel: '', podText: t1.run_time, sem: 'TFM I', recDate: '20/03/2026', semOrder: 1, ord, pauta: 'https://drive.google.com/file/d/18pgFYOubRAdI-ZVG9KWobg8UAZ2tEYcR/view?usp=drivesdk' });
      const r2 = parseSec(t2.run_time);
      if (r2 !== null) runEntries.push({ cadet: cad, val: r2, mainNum: t2.run_time, unitLabel: '', podText: t2.run_time, sem: 'TFM II', recDate: '26/10/2026', semOrder: 2, ord, pauta: 'https://drive.google.com/file/d/1KpJDkkx1zU8qO1kwQvAmpFJckii8ZP41/view?usp=drivesdk' });

      const n1 = parseSec(t1.nat_time);
      if (n1 !== null) swimEntries.push({ cadet: cad, val: n1, mainNum: t1.nat_time, unitLabel: '', podText: t1.nat_time, sem: 'TFM I', recDate: '10/02/2026', semOrder: 1, ord, pauta: 'https://drive.google.com/file/d/10IxniWz-9uuTxYBMNWOctOcwih4-deSu/view?usp=drivesdk' });
      const n2 = parseSec(t2.nat_time);
      if (n2 !== null) swimEntries.push({ cadet: cad, val: n2, mainNum: t2.nat_time, unitLabel: '', podText: t2.nat_time, sem: 'TFM II', recDate: '16/09/2026', semOrder: 2, ord, pauta: 'https://drive.google.com/file/d/1TxvrCyg4hex2Ioq-Bs44nZWHjkNYH5ob/view?usp=drivesdk' });

      const f1 = t1.flex_reps !== null && t1.flex_reps !== undefined ? Number(t1.flex_reps) : null;
      if (f1 !== null) flexEntries.push({ cadet: cad, val: f1, mainNum: String(f1), unitLabel: 'repetições', podText: `${f1} repetições`, sem: 'TFM I', recDate: '05/12/2025', semOrder: 1, ord, pauta: 'https://drive.google.com/file/d/1P5PLdf9Zv58-bn3-yISAdJjjsaz5s-A3/view?usp=drivesdk' });
      const f2 = t2.flex_reps !== null && t2.flex_reps !== undefined ? Number(t2.flex_reps) : null;
      if (f2 !== null) flexEntries.push({ cadet: cad, val: f2, mainNum: String(f2), unitLabel: 'repetições', podText: `${f2} repetições`, sem: 'TFM II', recDate: '21/07/2026', semOrder: 2, ord, pauta: 'https://drive.google.com/file/d/1-kf6_B-7h8sI3-NrOnO2yLtr7LIc7b9l/view?usp=drivesdk' });

      const a1 = t1.abd_reps !== null && t1.abd_reps !== undefined ? Number(t1.abd_reps) : null;
      if (a1 !== null) abdEntries.push({ cadet: cad, val: a1, mainNum: String(a1), unitLabel: 'repetições', podText: `${a1} repetições`, sem: 'TFM I', recDate: '05/12/2025', semOrder: 1, ord, pauta: 'https://drive.google.com/file/d/1P5PLdf9Zv58-bn3-yISAdJjjsaz5s-A3/view?usp=drivesdk' });
      const a2 = t2.abd_reps !== null && t2.abd_reps !== undefined ? Number(t2.abd_reps) : null;
      if (a2 !== null) abdEntries.push({ cadet: cad, val: a2, mainNum: String(a2), unitLabel: 'repetições', podText: `${a2} repetições`, sem: 'TFM II', recDate: '21/07/2026', semOrder: 2, ord, pauta: 'https://drive.google.com/file/d/1-kf6_B-7h8sI3-NrOnO2yLtr7LIc7b9l/view?usp=drivesdk' });
    });

    runEntries.sort((a, b) => a.val - b.val || a.semOrder - b.semOrder || a.ord - b.ord);
    swimEntries.sort((a, b) => a.val - b.val || a.semOrder - b.semOrder || a.ord - b.ord);
    flexEntries.sort((a, b) => b.val - a.val || a.semOrder - b.semOrder || a.ord - b.ord);
    abdEntries.sort((a, b) => b.val - a.val || a.semOrder - b.semOrder || a.ord - b.ord);

    const categories = [
      {
        title: 'Flexão de Braços',
        list: flexEntries,
        ata1: 'https://drive.google.com/file/d/1P5PLdf9Zv58-bn3-yISAdJjjsaz5s-A3/view?usp=drivesdk',
        date1: '05/12/2025',
        ata2: 'https://drive.google.com/file/d/1-kf6_B-7h8sI3-NrOnO2yLtr7LIc7b9l/view?usp=drivesdk',
        date2: '21/07/2026'
      },
      {
        title: 'Abdominal',
        list: abdEntries,
        ata1: 'https://drive.google.com/file/d/1P5PLdf9Zv58-bn3-yISAdJjjsaz5s-A3/view?usp=drivesdk',
        date1: '05/12/2025',
        ata2: 'https://drive.google.com/file/d/1-kf6_B-7h8sI3-NrOnO2yLtr7LIc7b9l/view?usp=drivesdk',
        date2: '21/07/2026'
      },
      {
        title: 'Natação 50m',
        list: swimEntries,
        ata1: 'https://drive.google.com/file/d/10IxniWz-9uuTxYBMNWOctOcwih4-deSu/view?usp=drivesdk',
        date1: '10/02/2026',
        ata2: 'https://drive.google.com/file/d/1TxvrCyg4hex2Ioq-Bs44nZWHjkNYH5ob/view?usp=drivesdk',
        date2: '16/09/2026'
      },
      {
        title: 'Corrida 2.400m',
        list: runEntries,
        ata1: 'https://drive.google.com/file/d/18pgFYOubRAdI-ZVG9KWobg8UAZ2tEYcR/view?usp=drivesdk',
        date1: '20/03/2026',
        ata2: 'https://drive.google.com/file/d/1KpJDkkx1zU8qO1kwQvAmpFJckii8ZP41/view?usp=drivesdk',
        date2: '26/10/2026'
      }
    ];

    const cardsHtml = categories.map(cat => {
      const champ = cat.list[0];
      const second = cat.list[1];
      const third = cat.list[2];
      if (!champ) return '';
      return `
        <div class="hall-monument-card flex flex-col justify-between bg-white">
          <div class="bg-white text-[#DA291C] px-4 py-2.5 border-t-4 border-t-[#DA291C] border-b border-slate-200 flex items-center justify-between gap-2 relative">
            <h4 class="text-xs sm:text-sm font-bold uppercase tracking-wide text-[#DA291C] truncate">${cat.title}</h4>
            <div class="relative shrink-0 hall-ata-dropdown">
              <button type="button" class="hall-ata-toggle-btn px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider cursor-pointer transition shadow-xs">
                Atas ▾
              </button>
              <div class="hall-ata-menu hidden absolute right-0 top-full mt-1.5 w-48 bg-white border border-slate-300 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-slate-100 text-slate-900">
                <button type="button" data-ata-url="${cat.ata1}" data-ata-title="Ata ${cat.title} — TFM I (${cat.date1})" class="hall-ata-item w-full text-left px-3 py-2 text-[11px] font-bold text-slate-800 hover:bg-red-50 hover:text-[#DA291C] cursor-pointer block transition">
                  Ata TFM I (${cat.date1})
                </button>
                <button type="button" data-ata-url="${cat.ata2}" data-ata-title="Ata ${cat.title} — TFM II (${cat.date2})" class="hall-ata-item w-full text-left px-3 py-2 text-[11px] font-bold text-slate-800 hover:bg-red-50 hover:text-[#DA291C] cursor-pointer block transition">
                  Ata TFM II (${cat.date2})
                </button>
              </div>
            </div>
          </div>

          <div class="p-4 flex flex-col sm:flex-row items-center gap-4">
            <div class="relative shrink-0">
              <img src="${getPhotoSrc(champ.cadet)}" alt="${champ.cadet}" class="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-[#DA291C] shadow-md ring-2 ring-amber-400" />
              <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider shadow">
                1º Lugar
              </span>
            </div>

            <div class="flex-1 text-center sm:text-left space-y-2 min-w-0 w-full">
              <h5 class="text-base sm:text-lg font-extrabold text-slate-950 truncate">CAD BM ${champ.cadet}</h5>

              <div class="hall-plaque-3d rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div class="flex items-baseline gap-1.5">
                  <span class="text-xl sm:text-2xl font-extrabold text-amber-300 mono-num leading-none">${champ.mainNum}</span>
                  ${champ.unitLabel ? `<span class="text-xs font-semibold text-amber-200/90 tracking-normal">${champ.unitLabel}</span>` : ''}
                </div>
                <div class="text-right leading-tight shrink-0">
                  <span class="px-2 py-0.5 rounded bg-white/10 text-white font-bold text-[10px] mono-num inline-block">${champ.sem}</span>
                  <span class="block text-[10px] font-semibold text-slate-300 mono-num mt-0.5">${champ.recDate}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="px-4 py-2.5 bg-slate-200/75 border-t border-slate-300 grid grid-cols-2 gap-2 text-[11px]">
            ${second ? `
              <div class="flex items-center gap-2 min-w-0">
                <img src="${getPhotoSrc(second.cadet)}" alt="${second.cadet}" class="w-6 h-6 rounded-full object-cover border border-slate-400 shrink-0" />
                <div class="min-w-0 leading-tight">
                  <span class="font-extrabold text-slate-900 block truncate">2º ${second.cadet}</span>
                  <span class="font-bold text-[#DA291C] mono-num text-[10px] block">${second.podText}</span>
                  <span class="text-[9.5px] font-semibold text-slate-600 mono-num block">${second.sem} (${second.recDate})</span>
                </div>
              </div>
            ` : ''}
            ${third ? `
              <div class="flex items-center gap-2 min-w-0 border-l border-slate-300 pl-2">
                <img src="${getPhotoSrc(third.cadet)}" alt="${third.cadet}" class="w-6 h-6 rounded-full object-cover border border-slate-400 shrink-0" />
                <div class="min-w-0 leading-tight">
                  <span class="font-extrabold text-slate-900 block truncate">3º ${third.cadet}</span>
                  <span class="font-bold text-slate-800 mono-num text-[10px] block">${third.podText}</span>
                  <span class="text-[9.5px] font-semibold text-slate-600 mono-num block">${third.sem} (${third.recDate})</span>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-3.5">
        <div class="bg-slate-900 text-white border-l-4 border-[#DA291C] rounded-xl px-4 py-2.5 flex items-center justify-between shadow-sm">
          <h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">${sectionTitle}</h4>
          <span class="px-2.5 py-0.5 rounded bg-white/10 text-amber-300 text-[10px] font-bold uppercase tracking-wider">${targetGender === 'M' ? 'Efetivo Masculino' : 'Efetivo Feminino'}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${cardsHtml}
        </div>
      </div>
    `;
  };

  const sections = [];
  if (genderFilter === 'all' || genderFilter === 'M') {
    sections.push(buildGenderSectionHtml('M', 'Quadro de Recordes Masculino'));
  }
  if (genderFilter === 'all' || genderFilter === 'F') {
    sections.push(buildGenderSectionHtml('F', 'Quadro de Recordes Feminino'));
  }
  grid.innerHTML = sections.join('');
  grid.querySelectorAll('.hall-ata-toggle-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wrap = btn.closest('.hall-ata-dropdown');
      const menu = wrap && wrap.querySelector('.hall-ata-menu');
      if (!menu) return;
      const wasOpen = !menu.classList.contains('hidden');
      grid.querySelectorAll('.hall-ata-menu').forEach(m => m.classList.add('hidden'));
      if (!wasOpen) menu.classList.remove('hidden');
    });
  });
  grid.querySelectorAll('.hall-ata-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const url = item.getAttribute('data-ata-url');
      const title = item.getAttribute('data-ata-title') || 'Ata Oficial TAF';
      grid.querySelectorAll('.hall-ata-menu').forEach(m => m.classList.add('hidden'));
      if (url) openPautaViewer(title, url);
    });
  });
  if (!window.__sigabmHallOutsideClickBound) {
    window.__sigabmHallOutsideClickBound = true;
    document.addEventListener('click', () => {
      document.querySelectorAll('#tafHallOfFameGrid .hall-ata-menu').forEach(m => m.classList.add('hidden'));
    });
  }
}

// =========================================================================
// CALCULADORAS DE PACE (CORRIDA/NATAÇÃO) E CONTROLE DE TREINOS / CHECK-IN
// =========================================================================
function formatSecToMinSec(totalSeconds) {
  const sec = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateRunPaceCalculator() {
  const dist = parseFloat(document.getElementById('runCalcDistInput')?.value || '2400');
  const mins = parseFloat(document.getElementById('runCalcTimeMinInput')?.value || '9');
  const secs = parseFloat(document.getElementById('runCalcTimeSecInput')?.value || '20');
  const paceDisplay = document.getElementById('runCalcPaceDisplay');
  const metricsBar = document.getElementById('runCalcMetricsBar');
  const splitsGrid = document.getElementById('runLapSplitsGrid');
  if (!paceDisplay || !metricsBar || !splitsGrid) return;

  const totalSec = Math.max(1, (isNaN(mins) ? 0 : mins) * 60 + (isNaN(secs) ? 0 : secs));
  const distKm = Math.max(0.1, (isNaN(dist) ? 2400 : dist) / 1000);
  const paceSecPerKm = totalSec / distKm;
  const speedKmh = (distKm / (totalSec / 3600));
  const secPer400m = totalSec / (dist / 400);

  paceDisplay.textContent = `${formatSecToMinSec(paceSecPerKm)} /km | ${fmtNum(speedKmh, 1)} km/h`;

  const totalLapsExact = dist / 400;

  metricsBar.innerHTML = `
    <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
      <span class="text-[10px] font-bold uppercase text-slate-500 block">Ritmo por Volta (400m)</span>
      <span class="font-extrabold text-slate-950 mono-num text-sm">${formatSecToMinSec(secPer400m)}</span>
    </div>
    <div class="p-2 rounded-lg bg-slate-50 border border-slate-200">
      <span class="text-[10px] font-bold uppercase text-slate-500 block">Voltas na Pista (400m)</span>
      <span class="font-extrabold text-slate-950 mono-num text-sm">${fmtNum(totalLapsExact, 1)} volta(s)</span>
    </div>
  `;

  const totalLaps = Math.min(12, Math.max(1, Math.ceil(dist / 400)));
  const lapCards = [];
  for (let i = 1; i <= totalLaps; i++) {
    const lapDist = Math.min(dist, i * 400);
    const lapTimeSec = (lapDist / dist) * totalSec;
    lapCards.push(`
      <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
        <span class="font-bold text-slate-800">${i}ª Volta (${lapDist}m)</span>
        <span class="font-extrabold text-[#DA291C] mono-num">${formatSecToMinSec(lapTimeSec)}</span>
      </div>
    `);
  }
  splitsGrid.innerHTML = lapCards.join('');
}

function updateSwimPaceCalculator() {
  const dist = parseFloat(document.getElementById('swimCalcDistInput')?.value || '50');
  const mins = parseFloat(document.getElementById('swimCalcTimeMinInput')?.value || '0');
  const secs = parseFloat(document.getElementById('swimCalcTimeSecInput')?.value || '35');
  const resGrid = document.getElementById('swimCalcResultsGrid');
  const splitsList = document.getElementById('swimSplitsList');
  if (!resGrid || !splitsList) return;

  const cleanDist = Math.max(25, isNaN(dist) ? 50 : dist);
  const cleanSec = Math.max(1, (isNaN(mins) ? 0 : mins) * 60 + (isNaN(secs) ? 0 : secs));
  const pace100 = (cleanSec / cleanDist) * 100;
  const pace50 = (cleanSec / cleanDist) * 50;
  const pace25 = (cleanSec / cleanDist) * 25;

  resGrid.innerHTML = `
    <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
      <span class="text-[10px] font-bold uppercase text-slate-500 block">Pace / 100m</span>
      <span class="font-extrabold text-[#1e3a8a] mono-num text-sm">${formatSecToMinSec(pace100)}</span>
    </div>
    <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
      <span class="text-[10px] font-bold uppercase text-slate-500 block">Pace / 50m</span>
      <span class="font-extrabold text-slate-950 mono-num text-sm">${formatSecToMinSec(pace50)}</span>
    </div>
    <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
      <span class="text-[10px] font-bold uppercase text-slate-500 block">Passagem 25m</span>
      <span class="font-extrabold text-slate-950 mono-num text-sm">${formatSecToMinSec(pace25)}</span>
    </div>
  `;

  const stepM = cleanDist > 200 ? Math.max(50, Math.round(cleanDist / 8 / 25) * 25) : 25;
  const numSplits = Math.min(8, Math.max(1, Math.ceil(cleanDist / stepM)));
  const poolCards = [];
  for (let i = 1; i <= numSplits; i++) {
    const dPool = Math.min(cleanDist, i * stepM);
    const tPool = (dPool / cleanDist) * cleanSec;
    poolCards.push(`
      <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
        <span class="font-bold text-slate-800">${dPool}m</span>
        <span class="font-extrabold text-[#1e3a8a] mono-num">${formatSecToMinSec(tPool)}</span>
      </div>
    `);
  }
  splitsList.innerHTML = poolCards.join('');
}

let stravaVolumeChartInstance = null;

function getSharedPlatoonFeed() {
  const defaultFeed = [
    { id: 'f1', cadet: 'LINHARES', date: '07/11', type: 'Corrida', dist: 5.0, unit: 'km', duration: '19:45', pace: '3:57 /km', text: 'Treino de ritmo para o TAF II' },
    { id: 'f2', cadet: 'RANIERY', date: '06/11', type: 'Corrida', dist: 4.8, unit: 'km', duration: '21:10', pace: '4:24 /km', text: 'Tiros de 400m na pista da ABM' },
    { id: 'f3', cadet: 'VAZ', date: '05/11', type: 'Natação', dist: 600, unit: 'm', duration: '11:20', pace: '56,6s /50m', text: 'Séries de 50m livre c/ virada rápida' }
  ];
  try {
    const raw = localStorage.getItem('sigabm_shared_platoon_feed_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return defaultFeed;
}

function saveSharedPlatoonFeed(feed) {
  try {
    localStorage.setItem('sigabm_shared_platoon_feed_v1', JSON.stringify(feed.slice(0, 40)));
  } catch (e) {}
  syncPushToCloud(true);
}

function getTafCheckinData(cadetName) {
  const key = `sigabm_taf_checkin_${cadetName}`;
  const defaultData = {
    goal: 5,
    days: {
      seg: { done: false, type: 'Corrida' },
      ter: { done: false, type: 'Natação' },
      qua: { done: false, type: 'Calistenia' },
      qui: { done: false, type: 'Corrida' },
      sex: { done: false, type: 'Natação' },
      sab: { done: false, type: 'Simulado TAF' },
      dom: { done: false, type: 'Recuperação' }
    },
    notes: []
  };
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultData, ...parsed, days: { ...defaultData.days, ...(parsed.days || {}) } };
    }
  } catch (e) {}
  return defaultData;
}

function saveTafCheckinData(cadetName, data) {
  try {
    localStorage.setItem(`sigabm_taf_checkin_${cadetName}`, JSON.stringify(data));
  } catch (e) {}
  syncPushToCloud(true);
}

function collectAllTafCheckins() {
  const map = {};
  state.data.cadets.forEach(c => {
    try {
      const raw = localStorage.getItem(`sigabm_taf_checkin_${c}`);
      if (raw) map[c] = JSON.parse(raw);
    } catch (e) {}
  });
  return map;
}

function restoreAllTafCheckins(map) {
  if (!map || typeof map !== 'object') return;
  Object.keys(map).forEach(c => {
    try {
      if (map[c]) {
        localStorage.setItem(`sigabm_taf_checkin_${c}`, JSON.stringify(map[c]));
      }
    } catch (e) {}
  });
}

function renderTafWeeklyCheckin(cadetName) {
  const grid = document.getElementById('tafWeeklyCheckinGrid');
  const goalSel = document.getElementById('tafWeeklyGoalSelect');
  const badge = document.getElementById('tafCheckinProgressBadge');
  const notesBox = document.getElementById('tafSavedNotesList');
  const feedBox = document.getElementById('platoonSharedWorkoutsFeed');
  if (!grid) return;

  const data = getTafCheckinData(cadetName);
  if (goalSel) goalSel.value = String(data.goal || 5);

  const dayLabels = [
    { key: 'seg', label: 'Segunda' },
    { key: 'ter', label: 'Terça' },
    { key: 'qua', label: 'Quarta' },
    { key: 'qui', label: 'Quinta' },
    { key: 'sex', label: 'Sexta' },
    { key: 'sab', label: 'Sábado' },
    { key: 'dom', label: 'Domingo' }
  ];
  const modalities = ['Corrida', 'Natação', 'Calistenia', 'Simulado TAF', 'Operacional'];

  const doneCount = dayLabels.filter(d => data.days[d.key]?.done).length;
  if (badge) {
    badge.textContent = `${doneCount}/${data.goal} concluídos`;
    badge.className = doneCount >= data.goal
      ? 'px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-extrabold mono-num'
      : 'px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 font-extrabold mono-num';
  }

  grid.innerHTML = dayLabels.map(d => {
    const st = data.days[d.key] || { done: false, type: 'Corrida' };
    return `
      <div class="p-2.5 rounded-xl border-2 transition flex flex-col justify-between gap-2 ${
        st.done ? 'border-emerald-600 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
      }">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-slate-900">${d.label}</span>
          <button type="button" data-check-day="${d.key}" class="taf-day-toggle-btn px-2 py-0.5 rounded font-bold text-[10px] transition ${
            st.done ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
          }">
            ${st.done ? '✓ Feito' : 'Marcar'}
          </button>
        </div>
        <select data-mod-day="${d.key}" aria-label="Modalidade ${d.label}" class="taf-day-mod-select bg-white border border-slate-300 rounded px-1.5 py-1 text-[11px] font-semibold text-slate-800">
          ${modalities.map(m => `<option value="${m}" ${st.type === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.taf-day-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dk = btn.getAttribute('data-check-day');
      const curr = getTafCheckinData(cadetName);
      curr.days[dk].done = !curr.days[dk].done;
      saveTafCheckinData(cadetName, curr);
      renderTafWeeklyCheckin(cadetName);
    });
  });

  grid.querySelectorAll('.taf-day-mod-select').forEach(selEl => {
    selEl.addEventListener('change', (e) => {
      const dk = e.target.getAttribute('data-mod-day');
      const curr = getTafCheckinData(cadetName);
      curr.days[dk].type = e.target.value;
      saveTafCheckinData(cadetName, curr);
    });
  });

  // Compute Strava-like Volume KPIs from permanent workout log
  const workouts = Array.isArray(data.notes) ? data.notes : [];
  let weekRunKm = 0;
  let monthRunKm = 0;
  let monthSwimM = 0;

  workouts.forEach((w, idx) => {
    const wType = w.type || 'Corrida';
    const wDist = parseFloat(w.dist || 0);
    if (!isNaN(wDist) && wDist > 0) {
      if (wType === 'Corrida') {
        monthRunKm += wDist;
        if (idx < 7) weekRunKm += wDist;
      } else if (wType === 'Natação') {
        monthSwimM += wDist;
      }
    }
  });

  const elWeekKm = document.getElementById('stravaRunWeekKm');
  const elMonthKm = document.getElementById('stravaRunMonthKm');
  const elSwimM = document.getElementById('stravaSwimMonthM');
  const elTotalW = document.getElementById('stravaTotalWorkoutsCount');
  if (elWeekKm) elWeekKm.textContent = `${fmtNum(weekRunKm, 1)} km`;
  if (elMonthKm) elMonthKm.textContent = `${fmtNum(monthRunKm, 1)} km`;
  if (elSwimM) elSwimM.textContent = `${Math.round(monthSwimM)} m`;
  if (elTotalW) elTotalW.textContent = `${workouts.length} treino(s)`;

  // Render Volume Bar Chart (#stravaVolumeChart)
  const chartCanvas = document.getElementById('stravaVolumeChart');
  if (chartCanvas && typeof Chart !== 'undefined') {
    if (stravaVolumeChartInstance) stravaVolumeChartInstance.destroy();
    const runWorkouts = workouts.filter(w => (w.type || 'Corrida') === 'Corrida' && parseFloat(w.dist) > 0).slice(0, 8).reverse();
    const labels = runWorkouts.length > 0 ? runWorkouts.map(w => w.date) : ['Sem 1', 'Sem 2', 'Sem 3', 'Atual'];
    const values = runWorkouts.length > 0 ? runWorkouts.map(w => Number(parseFloat(w.dist).toFixed(1))) : [0, 0, 0, 0];

    stravaVolumeChartInstance = new Chart(chartCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Corrida (km)',
          data: values,
          backgroundColor: '#DA291C',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, ticks: { font: { size: 10 }, color: '#475569' } },
          x: { ticks: { font: { size: 10, weight: '600' }, color: '#1e293b' } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }

  if (notesBox) {
    if (workouts.length === 0) {
      notesBox.innerHTML = `<div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-center">Nenhum treino registrado ainda. Use o formulário acima para lançar seu primeiro treino.</div>`;
    } else {
      notesBox.innerHTML = workouts.map((n, idx) => `
        <div class="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-200 gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-1.5 py-0.5 rounded bg-red-50 text-[#DA291C] font-extrabold mono-num text-[10px]">${n.date}</span>
              <span class="font-extrabold text-slate-950">${n.type || 'Treino'}</span>
              ${n.dist ? `<span class="font-bold text-[#1e3a8a] mono-num">| ${fmtNum(n.dist, n.type === 'Corrida' ? 1 : 0)} ${n.unit || 'km'}</span>` : ''}
              ${n.duration ? `<span class="text-slate-600 mono-num">(${n.duration}${n.pace ? ' | ' + n.pace : ''})</span>` : ''}
            </div>
            ${n.text ? `<p class="text-[11px] text-slate-700 mt-0.5 truncate">${n.text}</p>` : ''}
          </div>
          <button type="button" data-del-note="${idx}" class="del-taf-note-btn text-slate-400 hover:text-red-600 font-bold text-xs px-1 shrink-0">✕</button>
        </div>
      `).join('');
      notesBox.querySelectorAll('.del-taf-note-btn').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-del-note'), 10);
          const curr = getTafCheckinData(cadetName);
          curr.notes.splice(idx, 1);
          saveTafCheckinData(cadetName, curr);
          renderTafWeeklyCheckin(cadetName);
        });
      });
    }
  }

  if (feedBox) {
    const feed = getSharedPlatoonFeed();
    feedBox.innerHTML = feed.map(item => `
      <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5">
        <img src="${getPhotoSrc(item.cadet)}" alt="${item.cadet}" class="w-8 h-8 rounded-full object-cover border border-slate-300 shrink-0 mt-0.5" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-1">
            <span class="font-extrabold text-slate-950 text-xs">CAD BM ${item.cadet}</span>
            <span class="text-[10px] font-bold text-slate-500 mono-num">${item.date}</span>
          </div>
          <div class="text-xs font-bold text-[#DA291C] mono-num mt-0.5">
            ${item.type}: ${fmtNum(item.dist, item.unit === 'km' ? 1 : 0)} ${item.unit} ${item.duration ? `em ${item.duration}` : ''} ${item.pace ? `(${item.pace})` : ''}
          </div>
          ${item.text ? `<p class="text-[11px] text-slate-700 mt-0.5">${item.text}</p>` : ''}
        </div>
      </div>
    `).join('');
  }
}
