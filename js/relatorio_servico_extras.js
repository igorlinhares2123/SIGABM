// =========================================================================
// MÓDULO: EXTRAS DO RELATÓRIO DE SERVIÇO (COLAGEM INTELIGENTE E BARRA RÁPIDA)
// =========================================================================
(function () {
  function cleanSpaces(str) {
    return String(str || '')
      .replace(/[\u00A0\u2007\u202F]/g, ' ')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/\r\n?/g, '\n');
  }

  function normalizeBoldMarkers(text) {
    // Convert WhatsApp single-asterisk *word* (not bullet '* ') to **word**
    return text.replace(/(^|[\s(\[])\*(?!\s)([^\*\n]+?)(?<!\s)\*(?=[\s.,;:!?)\]]|$)/g, '$1**$2**')
               .replace(/\*{4,}/g, '**');
  }

  function htmlToCleanReportText(htmlStr) {
    const div = document.createElement('div');
    div.innerHTML = htmlStr;
    div.querySelectorAll('style, script, meta, link, title, xml, o\\:p').forEach(el => el.remove());

    function walk(node) {
      if (node.nodeType === 3) {
        return cleanSpaces(node.nodeValue || '');
      }
      if (node.nodeType !== 1) return '';
      const tag = node.tagName.toUpperCase();
      if (tag === 'BR') return '\n';

      let inner = '';
      for (let i = 0; i < node.childNodes.length; i++) {
        inner += walk(node.childNodes[i]);
      }

      const styleAttr = (node.getAttribute('style') || '').toLowerCase();
      const fwMatch = styleAttr.match(/font-weight\s*:\s*([^;]+)/);
      const fwVal = fwMatch ? fwMatch[1].trim() : '';
      const isBold = (tag === 'B' || tag === 'STRONG' || fwVal === 'bold' || fwVal === 'bolder' || (parseInt(fwVal, 10) >= 600));

      if (isBold && inner.trim()) {
        const lead = inner.match(/^\s*/)[0];
        const trail = inner.match(/\s*$/)[0];
        const core = inner.trim();
        if (!core.startsWith('**') || !core.endsWith('**')) {
          inner = lead + '**' + core.replace(/\*\*/g, '') + '**' + trail;
        }
      }

      if (tag === 'LI') {
        const cleanedLi = inner.replace(/^\s*[•▪❖➢●○–—\-*]+\s*/, '').trim();
        return cleanedLi ? ('\n• ' + cleanedLi + '\n') : '';
      }
      if (tag === 'P' || tag === 'DIV' || tag === 'TR' || /^H[1-6]$/.test(tag)) {
        return '\n' + inner + '\n';
      }
      if (tag === 'TD' || tag === 'TH') {
        return inner + ' ';
      }
      return inner;
    }

    return cleanPastedPlainText(walk(div), true);
  }

  function cleanPastedPlainText(raw, fromHtml) {
    let txt = cleanSpaces(raw);
    if (!fromHtml) {
      txt = normalizeBoldMarkers(txt);
    }
    const rawLines = txt.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim());
    const merged = [];

    const bulletRe = /^[•▪❖➢●○–—\-*]\s+/;
    const listStartRe = /^([•▪❖➢●○–—\-*]\s+|\d+[.)-]\s+|[a-zA-Z][.)]\s+|[IVXLCDM]+\)\s+)/;
    const endsSentenceRe = /[.;:!?]$/;

    for (let i = 0; i < rawLines.length; i++) {
      let line = rawLines[i];
      if (!line) {
        if (merged.length > 0 && merged[merged.length - 1] !== '') merged.push('');
        continue;
      }
      // Normalize any bullet char at start to standard "• "
      if (bulletRe.test(line)) {
        line = '• ' + line.replace(bulletRe, '').trim();
      }

      if (merged.length > 0) {
        const prev = merged[merged.length - 1];
        const prevIsBlank = prev === '';
        const currStartsList = listStartRe.test(line);
        const prevEndsSentence = endsSentenceRe.test(prev.replace(/\*\*$/g, ''));
        // Smart PDF line-wrap rejoin: if previous line didn't finish a sentence and current isn't a new list item
        if (!fromHtml && !prevIsBlank && !currStartsList && !prevEndsSentence && prev.length >= 25) {
          merged[merged.length - 1] = prev + ' ' + line;
          continue;
        }
      }
      merged.push(line);
    }

    return merged.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function autoGrow(ta) {
    if (!ta) return;
    ta.style.height = 'auto';
    const nextH = Math.max(68, Math.min(ta.scrollHeight + 4, 340));
    ta.style.height = nextH + 'px';
  }

  function insertAtCursor(ta, text) {
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const val = ta.value || '';
    const before = val.slice(0, start);
    const after = val.slice(end);
    // Avoid double bullet "• • " when pasting into a line that already starts with "• "
    let toInsert = text;
    if (before.endsWith('• ') && toInsert.startsWith('• ')) {
      toInsert = toInsert.slice(2);
    }
    ta.value = before + toInsert + after;
    const newPos = start + toInsert.length;
    ta.selectionStart = ta.selectionEnd = newPos;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    autoGrow(ta);
  }

  function wrapSelectionBold(ta) {
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const val = ta.value || '';
    const sel = val.slice(start, end);
    if (!sel) {
      insertAtCursor(ta, '**texto**');
      ta.selectionStart = start + 2;
      ta.selectionEnd = start + 7;
      ta.focus();
      return;
    }
    const trimmed = sel.trim();
    const lead = sel.match(/^\s*/)[0];
    const trail = sel.match(/\s*$/)[0];
    let replacement;
    if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length >= 4) {
      replacement = lead + trimmed.slice(2, -2) + trail;
    } else {
      replacement = lead + '**' + trimmed + '**' + trail;
    }
    ta.value = val.slice(0, start) + replacement + val.slice(end);
    ta.selectionStart = start;
    ta.selectionEnd = start + replacement.length;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.focus();
  }

  function attachQuickBar(ta) {
    if (!ta || ta.dataset.rsEnhanced === '1') return;
    ta.dataset.rsEnhanced = '1';

    const bar = document.createElement('div');
    bar.className = 'rs-quick-bar';
    bar.innerHTML =
      '<button type="button" data-act="militar" title="Inserir militar da ABM (@)">+ Militar</button>' +
      '<button type="button" data-act="frase" title="Inserir frase pronta de serviço (/)">+ Frase Pronta</button>' +
      '<button type="button" data-act="bold" title="Aplicar ou remover negrito no texto selecionado"><strong>N</strong> Negrito</button>';

    bar.addEventListener('mousedown', function (e) {
      e.preventDefault(); // Keep textarea focus
    });
    bar.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      ta.focus();
      if (act === 'militar') {
        insertAtCursor(ta, '@');
        ta.dispatchEvent(new KeyboardEvent('keyup', { key: '@', bubbles: true }));
      } else if (act === 'frase') {
        insertAtCursor(ta, '/');
        ta.dispatchEvent(new KeyboardEvent('keyup', { key: '/', bubbles: true }));
      } else if (act === 'bold') {
        wrapSelectionBold(ta);
      }
    });

    ta.parentNode.insertBefore(bar, ta);

    ta.addEventListener('focus', function () {
      document.querySelectorAll('#rsAppRoot .rs-quick-bar.visible').forEach(b => {
        if (b !== bar) b.classList.remove('visible');
      });
      bar.classList.add('visible');
      autoGrow(ta);
    });

    ta.addEventListener('input', function () {
      autoGrow(ta);
    });

    ta.addEventListener('paste', function (e) {
      const cd = e.clipboardData || window.clipboardData;
      if (!cd) return;
      const htmlData = cd.getData('text/html');
      const plainData = cd.getData('text/plain');
      if (!htmlData && !plainData) return;

      e.preventDefault();
      const cleaned = (htmlData && /<(b|strong|li|p|div|span)[^>]*>/i.test(htmlData))
        ? htmlToCleanReportText(htmlData)
        : cleanPastedPlainText(plainData, false);
      insertAtCursor(ta, cleaned);
    });

    autoGrow(ta);
  }

  function initRsEnhancements() {
    const root = document.getElementById('rsAppRoot');
    if (!root) return;
    root.querySelectorAll('textarea.bullet-input').forEach(attachQuickBar);
  }

  window.SIGABM_RelatorioSmartPaste = {
    cleanPastedPlainText,
    htmlToCleanReportText,
    init: initRsEnhancements
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRsEnhancements);
  } else {
    initRsEnhancements();
  }
})();
