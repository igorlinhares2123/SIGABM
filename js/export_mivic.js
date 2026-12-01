// =========================================================================
// MÓDULO: PLANILHA OFICIAL DE NOTAS NO PADRÃO MIVIC-CBMBA + HOMOLOGAÇÃO CE
// =========================================================================
window.SIGABM_ExportNotasMivic = (() => {
  const ROSTER_OFICIAL = [
    { num: '01', mat: '92163557', war: 'VAZ', full: 'ARTHUR AUGUSTO BONFIM VAZ' },
    { num: '02', mat: '92163558', war: 'PATRÍCIA', full: 'PATRÍCIA ARAUJO DAS MERCÊS' },
    { num: '03', mat: '92163571', war: 'RIEPER', full: 'RYAN LAGO ARAÚJO RIEPER' },
    { num: '04', mat: '30583372', war: 'RUBEM', full: 'RUBEM PEREIRA ARAUJO' },
    { num: '05', mat: '92049836', war: 'BEATRIZ', full: 'ANA BEATRIZ SANTOS SAMPAIO' },
    { num: '06', mat: '92163595', war: 'JULIANA', full: 'JULIANA MATOS LOPES MOTA' },
    { num: '07', mat: '92114097', war: 'LINHARES', full: 'IGOR ALVES LINHARES' },
    { num: '08', mat: '92114050', war: 'ALBUQUERQUE', full: 'LUÍS HENRIQUE SANTIAGO MONTE ALBUQUERQUE' },
    { num: '10', mat: '92163589', war: 'FERNANDA', full: 'FERNANDA LEAL SOUZA' },
    { num: '11', mat: '92163563', war: 'JULIO CESAR', full: 'JÚLIO CESAR FERREIRA DOS SANTOS JÚNIOR' },
    { num: '12', mat: '92163566', war: 'EMILY', full: 'EMILY JULIANE RODRIGUES ALVES DE MOURA' },
    { num: '13', mat: '92052157', war: 'RANIERY', full: 'YGOR RANIERY NASCIMENTO COSTA' },
    { num: '14', mat: '92114261', war: 'REGINALDO', full: 'REGINALDO OLIVEIRA CRUZ NETO' },
    { num: '15', mat: '92129056', war: 'FALCÃO', full: 'VINICIUS DOS SANTOS FALCÃO' },
    { num: '16', mat: '92163577', war: 'PORTO', full: 'RYAN PABLO BASTOS PORTO' },
    { num: '17', mat: '92163550', war: 'ADRIELE', full: 'ADRIELE MOTA DE OLIVEIRA SANTOS' },
    { num: '18', mat: '92069086', war: 'GABRIELA', full: 'GABRIELA SILVA LIMA' },
    { num: '19', mat: '92163584', war: 'ESDRAS', full: 'ESDRAS FERREIRA DE ALCANTARA' },
    { num: '20', mat: '896463781', war: 'FRANCLIN', full: 'FRANCLIN FAGUNDES DE OLIVEIRA' },
    { num: '21', mat: '92069327', war: 'SATURNINO', full: 'RAFAEL SATURNINO DOURADO' },
    { num: '22', mat: '92069130', war: 'GESSÉ', full: 'GESSÉ DE CRISTO ALMEIDA' },
    { num: '23', mat: '896426690', war: 'LOPES', full: 'ADAN CERQUEIRA LOPES' },
    { num: '24', mat: '92051807', war: 'CAIQUE', full: 'CAÍQUE CERQUEIRA SANTANA' },
    { num: '25', mat: '92163567', war: 'SILVA E SILVA', full: 'PABLO MIGUEL DA SILVA E SILVA' },
    { num: '26', mat: '92138801', war: 'EDUARDO', full: 'ARTHUR EDUARDO DOS SANTOS SOUZA' },
    { num: '27', mat: '92163593', war: 'GABRIEL', full: 'GABRIEL FIGUEIREDO GOES' },
    { num: '28', mat: '303977102', war: 'CRISTIANE', full: 'CRISTIANE FIGUEIREDO BARRETO PEREIRA' },
    { num: '29', mat: '896455746', war: 'BRENO', full: 'BRENO LOPES SOUZA' },
    { num: '30', mat: '92163552', war: 'LAVINIA', full: 'LAVÍNIA DA SILVA SOUZA' }
  ];

  function normKey(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();
  }

  function getCadetInfo(warName) {
    const nk = normKey(warName);
    const found = ROSTER_OFICIAL.find(r => normKey(r.war) === nk);
    if (found) return found;
    const idx = state.data.cadets.indexOf(warName);
    return { num: String(idx + 1).padStart(2, '0'), mat: '—', war: warName, full: warName };
  }

  function formatCadetHtml(fullName, warName) {
    const fn = String(fullName || '').trim();
    const wn = String(warName || '').trim();
    const escapedFn = fn.replace(/</g, '&lt;');
    if (!wn) return '<strong>CAD BM</strong> ' + escapedFn;
    const nFull = normKey(fn);
    const nWar = normKey(wn);
    const idx = nFull.indexOf(nWar);
    if (idx !== -1) {
      const before = fn.slice(0, idx).replace(/</g, '&lt;');
      const mid = fn.slice(idx, idx + wn.length).replace(/</g, '&lt;');
      const after = fn.slice(idx + wn.length).replace(/</g, '&lt;');
      return `<strong>CAD BM</strong> ${before}<strong>${mid}</strong>${after}`;
    }
    return `<strong>CAD BM</strong> ${escapedFn}`;
  }

  function getScopeData(scopeVal) {
    const prevScope = state.yearScope;
    state.yearScope = scopeVal;
    const standings = computeStandings(false);
    const subs = (scopeVal === '1'
      ? (state.data.subjects || [])
      : scopeVal === '2'
        ? (state.data.subjects_y2 || [])
        : scopeVal === '3'
          ? (state.data.subjects_y3 || [])
          : [...(state.data.subjects || []), ...(state.data.subjects_y2 || []), ...(state.data.subjects_y3 || [])]
    ).filter(s => s && s.completed);
    state.yearScope = prevScope;

    const yearLabel = scopeVal === '1' ? '1º ANO — CFOBM 2025'
      : scopeVal === '2' ? '2º ANO — CFOBM 2025'
      : scopeVal === '3' ? '3º ANO — CFOBM 2025'
      : 'GERAL (1º AO 3º ANO) — CFOBM 2025';
    return { standings, subs, yearLabel };
  }

  function getCrestUri(which) {
    if (typeof window.SIGABM_GetHdCrestB64 === 'function') {
      return 'data:image/jpeg;base64,' + window.SIGABM_GetHdCrestB64(which);
    }
    return which === 'cbmba' ? 'img/brasao_cbmba.png' : 'img/brasao_abm.png';
  }

  function openModal() {
    const sel = document.getElementById('mivicExportScopeSelect');
    if (sel) sel.value = state.yearScope || '1';
    const m = document.getElementById('modalMivicGradesExport');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
  }

  function closeModal() {
    const m = document.getElementById('modalMivicGradesExport');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
  }

  function buildMivicHeaderHtml(subtitleLine) {
    return `
      <table style="width:100%;border-collapse:collapse;border:1.5px solid #000000;margin-bottom:14px;background:#ffffff;">
        <tr>
          <td style="width:86px;text-align:center;vertical-align:middle;padding:8px;border:none;background:#ffffff;">
            <img src="${getCrestUri('cbmba')}" width="64" height="64" style="width:64px;height:64px;object-fit:contain;display:block;margin:0 auto;" />
          </td>
          <td style="text-align:center;vertical-align:middle;padding:8px 6px;border:none;background:#ffffff;font-family:Verdana,Geneva,Tahoma,sans-serif;font-size:10pt;font-weight:700;line-height:1.45;text-transform:uppercase;color:#000000;">
            <div>CORPO DE BOMBEIROS MILITAR DA BAHIA</div>
            <div>ACADEMIA DE BOMBEIROS MILITAR</div>
            <div>CURSO DE FORMAÇÃO DE OFICIAIS</div>
            <div>${subtitleLine} — TURMA ESPADARTES</div>
          </td>
          <td style="width:86px;text-align:center;vertical-align:middle;padding:8px;border:none;background:#ffffff;">
            <img src="${getCrestUri('abm')}" width="64" height="64" style="width:64px;height:64px;object-fit:contain;display:block;margin:0 auto;" />
          </td>
        </tr>
      </table>
    `;
  }

  function exportExcel() {
    const scopeVal = document.getElementById('mivicExportScopeSelect')?.value || state.yearScope || '1';
    const { standings, subs, yearLabel } = getScopeData(scopeVal);
    const todayStr = getTodayBRDateStr();
    const rankMap = {};
    standings.forEach(r => { rankMap[r.name] = r; });

    const totalCredits = subs.reduce((a, s) => a + (Number(s.credits) || 0), 0);
    const totalHours = Math.round(totalCredits * 15);
    const totalMatrixCols = 3 + subs.length + 3;

    const subHeaders = subs.map(s =>
      `<th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px 4px;text-align:center;font-size:8.5pt;">${String(s.name || '').replace(/</g, '&lt;')}<br/>(${s.credits} cr / ${Math.round((Number(s.credits)||0)*15)}h)</th>`
    ).join('');

    const matrixRows = state.data.cadets.map(cad => {
      const info = getCadetInfo(cad);
      const st = rankMap[cad] || { pos: '—', avg: 0, points: 0 };
      const cells = subs.map(s => {
        const g = s.grades && s.grades[cad];
        const txt = (g !== null && g !== undefined && !isNaN(Number(g))) ? fmtNum(Number(g), 2) : '—';
        return `<td style="border:1px solid #000;background:#ffffff;color:#000;padding:5px 4px;text-align:center;font-size:9pt;mso-number-format:'0\\.00';">${txt}</td>`;
      }).join('');
      return `
        <tr>
          <td style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;text-align:center;padding:5px;">${info.num}</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;text-align:center;padding:5px;mso-number-format:'\\@';">${info.mat}</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;text-align:left;padding:5px 7px;white-space:nowrap;">${formatCadetHtml(info.full, info.war)}</td>
          ${cells}
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${fmtNum(st.points, 2)}</td>
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${fmtNum(st.avg, 4)}</td>
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${st.pos}º</td>
        </tr>
      `;
    }).join('');

    const avgCells = subs.map(s => {
      const st = computeSubjectStats(s);
      return `<td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${st.count > 0 ? fmtNum(st.mean, 2) : '—'}</td>`;
    }).join('');
    const classAvg = standings.length > 0 ? standings.reduce((a, r) => a + r.avg, 0) / standings.length : 0;

    const rankRows = standings.map(r => {
      const info = getCadetInfo(r.name);
      return `
        <tr>
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${r.pos}º</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;text-align:center;padding:5px;">${info.num}</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;text-align:center;padding:5px;mso-number-format:'\\@';">${info.mat}</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;text-align:left;padding:5px 7px;">${formatCadetHtml(info.full, info.war)}</td>
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${fmtNum(r.avg, 4)}</td>
          <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:5px;">${fmtNum(r.points, 2)}</td>
          <td style="border:1px solid #000;background:#ffffff;color:#000;text-align:center;padding:5px;min-width:160px;">&nbsp;</td>
        </tr>
      `;
    }).join('');

    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8"><style>
  body { font-family: Verdana, Geneva, Tahoma, sans-serif; color: #000000; background: #ffffff; font-size: 9.5pt; }
  table { border-collapse: collapse; }
</style></head>
<body>
  <table style="width:100%;border-collapse:collapse;margin-bottom:22px;">
    <thead>
<tr>
  <th colspan="${totalMatrixCols}" style="border:1.5px solid #000000;background:#ffffff;color:#000000;text-align:center;padding:12px 8px;font-size:12pt;font-weight:700;line-height:1.5;">
    CORPO DE BOMBEIROS MILITAR DA BAHIA<br/>
    ACADEMIA DE BOMBEIROS MILITAR<br/>
    CURSO DE FORMAÇÃO DE OFICIAIS — ${yearLabel} — TURMA ESPADARTES
  </th>
</tr>
<tr>
  <th colspan="${totalMatrixCols}" style="border:1px solid #000000;background:#f3f4f6;color:#000000;text-align:center;padding:7px;font-size:10pt;font-weight:700;">
    MAPA GERAL DE NOTAS E CLASSIFICAÇÃO — ${subs.length} DISCIPLINAS | ${totalCredits} CRÉDITOS | ${totalHours}H — EMITIDO EM ${todayStr}
  </th>
</tr>
<tr>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px 4px;text-align:center;">Nº</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px 4px;text-align:center;">MATRÍCULA</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px 6px;text-align:left;">MILITAR</th>
  ${subHeaders}
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px 4px;text-align:center;">PONTOS</th>
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px 4px;text-align:center;">MÉDIA</th>
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px 4px;text-align:center;">CLASSIF.</th>
</tr>
    </thead>
    <tbody>
${matrixRows}
<tr>
  <td colspan="3" style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:right;padding:6px;">MÉDIA GERAL DA TURMA</td>
  ${avgCells}
  <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:6px;">—</td>
  <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:6px;">${fmtNum(classAvg, 4)}</td>
  <td style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;text-align:center;padding:6px;">—</td>
</tr>
    </tbody>
  </table>

  <table style="width:100%;border-collapse:collapse;">
    <thead>
<tr>
  <th colspan="7" style="border:1.5px solid #000000;background:#f3f4f6;color:#000000;text-align:center;padding:8px;font-size:10.5pt;font-weight:700;">
    QUADRO OFICIAL DE CLASSIFICAÇÃO FINAL — ${yearLabel}
  </th>
</tr>
<tr>
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px;text-align:center;">CLASSIF.</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px;text-align:center;">Nº</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px;text-align:center;">MATRÍCULA</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px;text-align:left;">MILITAR</th>
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px;text-align:center;">MÉDIA</th>
  <th style="border:1px solid #000;background:#f3f4f6;color:#000;font-weight:700;padding:6px;text-align:center;">PONTOS</th>
  <th style="border:1px solid #000;background:#ffffff;color:#000;font-weight:700;padding:6px;text-align:center;">ASSINATURA / CIENTE</th>
</tr>
    </thead>
    <tbody>${rankRows}</tbody>
  </table>
</body></html>`;

    const blob = new Blob(['\ufeff', docHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Planilha_Notas_CFOBM2025_${scopeVal === 'all' ? 'Geral' : scopeVal + 'Ano'}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    closeModal();
    showToast('Planilha Oficial baixada com sucesso.');
  }

  function exportPdf() {
    const scopeVal = document.getElementById('mivicExportScopeSelect')?.value || state.yearScope || '1';
    const { standings, subs, yearLabel } = getScopeData(scopeVal);
    const todayStr = getTodayBRDateStr();
    const totalCredits = subs.reduce((a, s) => a + (Number(s.credits) || 0), 0);
    const totalHours = Math.round(totalCredits * 15);
    const rankMap = {};
    standings.forEach(r => { rankMap[r.name] = r; });

    const win = window.open('', '_blank');
    if (!win) { showToast('Permita pop-ups para gerar o PDF.'); return; }

    const rankRows = standings.map(r => {
      const info = getCadetInfo(r.name);
      return `
        <tr>
          <td class="tot-cell">${r.pos}º</td>
          <td class="b-cell">${info.num}</td>
          <td>${info.mat}</td>
          <td class="left-cell">${formatCadetHtml(info.full, info.war)}</td>
          <td class="tot-cell">${fmtNum(r.avg, 4)}</td>
          <td class="tot-cell">${fmtNum(r.points, 2)}</td>
          <td style="width:115px;">&nbsp;</td>
        </tr>
      `;
    }).join('');

    // A4 Retrato (Vertical): fatiar disciplinas em blocos de 7 por folha vertical
    const chunkSize = 7;
    const matrixPages = [];
    for (let i = 0; i < subs.length; i += chunkSize) {
      const chunk = subs.slice(i, i + chunkSize);
      const isLastChunk = (i + chunkSize >= subs.length);
      const thCols = chunk.map(s =>
        `<th style="word-break:break-word;line-height:1.15;">${String(s.name || '').replace(/</g, '&lt;')}<br/><span style="font-size:6pt;font-weight:400;">(${s.credits} cr)</span></th>`
      ).join('');

      const rows = state.data.cadets.map(cad => {
        const info = getCadetInfo(cad);
        const st = rankMap[cad] || { pos: '—', avg: 0, points: 0 };
        const tds = chunk.map(s => {
          const g = s.grades && s.grades[cad];
          const txt = (g !== null && g !== undefined && !isNaN(Number(g))) ? fmtNum(Number(g), 2) : '—';
          return `<td>${txt}</td>`;
        }).join('');
        const tail = isLastChunk
          ? `<td class="tot-cell">${fmtNum(st.avg, 4)}</td><td class="tot-cell">${st.pos}º</td>`
          : '';
        return `
          <tr>
            <td class="b-cell">${info.num}</td>
            <td class="left-cell">${formatCadetHtml(info.full, info.war)}</td>
            ${tds}
            ${tail}
          </tr>
        `;
      }).join('');

      const meanTds = chunk.map(s => {
        const st = computeSubjectStats(s);
        return `<td class="tot-cell">${st.count > 0 ? fmtNum(st.mean, 2) : '—'}</td>`;
      }).join('');
      const classAvg = standings.length > 0 ? standings.reduce((a, r) => a + r.avg, 0) / standings.length : 0;
      const tailMean = isLastChunk
        ? `<td class="tot-cell">${fmtNum(classAvg, 4)}</td><td class="tot-cell">—</td>`
        : '';

      matrixPages.push(`
        <div class="page-break">
          ${buildMivicHeaderHtml(yearLabel)}
          <div class="doc-banner">MAPA DE NOTAS POR DISCIPLINA — FOLHA ${Math.floor(i / chunkSize) + 1} DE ${Math.ceil(subs.length / chunkSize)} (${todayStr})</div>
          <table class="mivic-table">
            <thead>
              <tr>
                <th style="width:22px;">Nº</th>
                <th style="text-align:left;padding-left:4px;width:185px;">MILITAR</th>
                ${thCols}
                ${isLastChunk ? '<th class="tot-cell" style="width:42px;">MÉDIA</th><th class="tot-cell" style="width:30px;">POS.</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr class="tot-row">
                <td colspan="2" style="text-align:right;padding-right:6px;">MÉDIA DA TURMA</td>
                ${meanTds}
                ${tailMean}
              </tr>
            </tbody>
          </table>
        </div>
      `);
    }

    win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Mapa Oficial de Notas — ${yearLabel}</title>
    <style>
      @page { size: A4 portrait; margin: 10mm 9mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      html, body { margin: 0; padding: 0; background: #ffffff; color: #000000; font-family: Verdana, Geneva, Tahoma, sans-serif; font-size: 7.2pt; }
      .doc-banner { text-align: center; font-weight: 700; text-transform: uppercase; font-size: 8.2pt; margin: 7px 0 7px; }
      .mivic-table { width: 100%; border-collapse: collapse; background: #ffffff; color: #000000; table-layout: fixed; }
      .mivic-table th, .mivic-table td { border: 1px solid #000000; padding: 3.2px 2.5px; text-align: center; vertical-align: middle; }
      .mivic-table thead th { background: #ffffff; font-weight: 700; font-size: 6.4pt; border-bottom: 1.5px solid #000000; }
      .mivic-table td.left-cell { text-align: left; padding-left: 4px; font-size: 6.6pt; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mivic-table td.b-cell { font-weight: 700; }
      .mivic-table th.tot-cell, .mivic-table td.tot-cell, .mivic-table tr.tot-row td { background: #f3f4f6; font-weight: 700; }
      .mivic-table tr.tot-row td { border-top: 1.5px solid #000000; }
      .page-break { page-break-before: always; }
      .sig-line { margin-top: 20px; text-align: center; font-size: 8pt; line-height: 1.45; }
    </style></head><body>
      <div>
        ${buildMivicHeaderHtml(yearLabel)}
        <div class="doc-banner">QUADRO OFICIAL DE CLASSIFICAÇÃO — ${yearLabel} (${subs.length} DISCIPLINAS | ${totalCredits} CRÉDITOS | ${totalHours}H) — ${todayStr}</div>
        <table class="mivic-table">
          <thead>
            <tr>
              <th class="tot-cell" style="width:38px;">POS.</th>
              <th style="width:24px;">Nº</th>
              <th style="width:62px;">MATRÍCULA</th>
              <th style="text-align:left;padding-left:4px;">MILITAR</th>
              <th class="tot-cell" style="width:52px;">MÉDIA</th>
              <th class="tot-cell" style="width:52px;">PONTOS</th>
              <th style="width:115px;">ASSINATURA</th>
            </tr>
          </thead>
          <tbody>${rankRows}</tbody>
        </table>
        <div class="sig-line">
          ____________________________________________________________<br/>
          <strong>COORDENAÇÃO DE ENSINO — ACADEMIA DE BOMBEIROS MILITAR</strong><br/>
          Simões Filho - BA, ${todayStr}
        </div>
      </div>
      ${matrixPages.join('')}
      <script>
        window.addEventListener('load', function() {
          setTimeout(function() { window.focus(); window.print(); }, 250);
        });
      <\/script>
    </body></html>`);
    win.document.close();
    closeModal();
  }

  function exportSimpleCsv() {
    const scopeVal = document.getElementById('mivicExportScopeSelect')?.value || state.yearScope || '1';
    const { standings } = getScopeData(scopeVal);
    let csv = 'POS;NUM;MATRICULA;MILITAR;MEDIA;PONTOS\n';
    standings.forEach(r => {
      const info = getCadetInfo(r.name);
      csv += `${r.pos};${info.num};${info.mat};CAD BM ${info.full};${fmtNum(r.avg, 4)};${fmtNum(r.points, 2)}\n`;
    });
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classificacao_cfobm2025_${scopeVal === 'all' ? 'geral' : scopeVal + 'ano'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    closeModal();
  }

  function toggleCeHomolog(subId) {
    if (!state.isAdminUnlocked) return;
    const sub = findSubjectAnywhere(subId);
    if (!sub) return;
    if (sub.ceStatus === 'homologado') {
      sub.ceStatus = '';
      sub.ceVerifiedBy = '';
      sub.ceVerifiedAt = '';
    } else {
      sub.ceStatus = 'homologado';
      sub.ceVerifiedBy = formatMilitaryFullBadge(state.currentUser || 'CE');
      sub.ceVerifiedAt = getTodayBRDateStr();
      sub.ceNote = '';
    }
    saveStateLocal();
    renderStatsTab();
    syncPushToCloud();
    showToast(sub.ceStatus === 'homologado' ? `${sub.name} homologada pela CE.` : `Homologação de ${sub.name} removida.`);
  }

  function flagCeIssue(subId) {
    if (!state.isAdminUnlocked) return;
    const sub = findSubjectAnywhere(subId);
    if (!sub) return;
    const note = prompt(`Descreva a inconsistência encontrada em ${sub.name} (ex: Conferir nota do nº 14 na ata):`, sub.ceNote || '');
    if (note === null) return;
    sub.ceStatus = 'inconsistencia';
    sub.ceNote = note.trim() || 'Inconsistência sinalizada pela CE para revisão.';
    sub.ceVerifiedBy = formatMilitaryFullBadge(state.currentUser || 'CE');
    sub.ceVerifiedAt = getTodayBRDateStr();
    saveStateLocal();
    renderStatsTab();
    syncPushToCloud();
    if (typeof pushSystemNotification === 'function') {
      pushSystemNotification('COORDENAÇÃO', `Revisão solicitada: ${sub.name}`, sub.ceNote, 'estatisticas', 'matriz');
    }
    showToast(`Inconsistência sinalizada em ${sub.name} e notificação enviada.`);
  }

  function handleRowAction(subId, selEl) {
    const act = selEl ? selEl.value : '';
    if (selEl) selEl.value = '';
    if (!act || !state.isAdminUnlocked) return;
    if (act === 'homolog') {
      toggleCeHomolog(subId);
    } else if (act === 'flag') {
      flagCeIssue(subId);
    } else if (act === 'reopen') {
      const sub = findSubjectAnywhere(subId);
      if (!sub) return;
      if (!confirm(`Deseja zerar as notas e reabrir "${sub.name}"?`)) return;
      Object.keys(sub.grades || {}).forEach(k => { sub.grades[k] = null; });
      sub.completed = false;
      sub.ceStatus = '';
      sub.ceNote = '';
      saveStateLocal();
      renderAll();
      syncPushToCloud();
      showToast(`${sub.name} reaberta.`);
    } else if (act === 'delete') {
      const sub = findSubjectAnywhere(subId);
      if (!sub) return;
      if (!confirm(`Excluir permanentemente a disciplina "${sub.name}"?`)) return;
      ['subjects', 'subjects_y2', 'subjects_y3'].forEach(k => {
        if (Array.isArray(state.data[k])) {
          state.data[k] = state.data[k].filter(x => x.id !== subId);
        }
      });
      saveStateLocal();
      renderAll();
      syncPushToCloud();
      showToast(`${sub.name} excluída.`);
    }
  }

  return { openModal, closeModal, exportExcel, exportPdf, exportSimpleCsv, toggleCeHomolog, flagCeIssue, handleRowAction };
})();
