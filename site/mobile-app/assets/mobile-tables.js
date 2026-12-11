(() => {
  'use strict';

  function gridPositions(rows) {
    const occupied = rows.map(() => []);
    return rows.map((row, index) => {
      let column = 0;
      const groupRows = rows.slice(index).findIndex(next => next.parentElement !== row.parentElement);
      const available = groupRows < 0 ? rows.length - index : groupRows;
      return [...row.cells].map(cell => {
        const span = cell.colSpan;
        while (occupied[index].slice(column, column + span).some(Boolean)) column++;
        const first = column;
        const last = first + span;
        const height = Math.min(cell.rowSpan || available, available);
        for (let step = index; step < index + height; step++) {
          for (let slot = first; slot < last; slot++) occupied[step][slot] = true;
        }
        column = last;
        return {cell, first, last};
      });
    });
  }

  function headerRows(table, rows) {
    if (table.tHead?.rows.length) return [...table.tHead.rows];
    const hint = table.dataset.tableHeaders;
    const start = rows.findIndex(row => row.cells.length > 1);
    if (start < 0 || hint === 'none') return [];
    if (hint === 'first-row' || hint === 'first-two') {
      return rows.slice(start, start + (hint === 'first-two' ? 2 : 1));
    }
    const after = rows.slice(start);
    const firstData = after.findIndex(row => ![...row.cells].every(cell => cell.tagName === 'TH' && cell.scope !== 'row'));
    return firstData === -1 ? after : after.slice(0, firstData);
  }

  function headerText(cell) {
    const content = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    const fragments = [];
    for (let node = content.nextNode(); node; node = content.nextNode()) {
      fragments.push(node.textContent);
    }
    return fragments.join(' ').replace(/\s+/g, ' ').trim();
  }

  const tokenLabels = new Map([
    ['Валюта номинала', 'Валюта'],
    ['Периодичность выплат дохода по Токенам', 'Выплата дохода'],
    ['Доходность Токенов до погашения', 'Доходность'],
    ['Дата начала погашения Токенов', 'Начало погашения'],
    ['Дата погашения Токенов', 'Дата погашения'],
    ['Размер досрочного погашения токенов (оферта), периодичность', 'Досрочное погашение'],
  ]);

  function makeResponsive(table, index) {
    const rows = [...table.rows].filter(row => row.cells.length);
    if (!rows.length) return;
    const mapped = gridPositions(rows);
    const columns = mapped.reduce((max, parts) => Math.max(max, parts.at(-1).last), 0);
    const richRow = rows.length === 1 && columns > 1 && [...rows[0].cells].some(cell =>
      cell.querySelectorAll('p').length > 1 || cell.querySelector('img, picture'));
    if (columns <= 3 && !table.querySelector('[rowspan], [colspan]') && !richRow) return;

    const headings = new Set(headerRows(table, rows));
    const headers = mapped.flatMap((parts, row) => headings.has(rows[row]) ? parts : []);
    for (const [i, item] of headers.entries()) {
      item.label = headerText(item.cell);
      if (!item.cell.id) item.cell.id = 'mobile-table-' + index + '-heading-' + i;
    }

    table.classList.add('table-records');
    if (richRow) table.classList.add('table-rich-row');
    table.setAttribute('role', 'table');
    if (headers.length) table.dataset.columnLabels = '';
    for (const group of [table.tHead, ...table.tBodies, table.tFoot]) {
      group?.setAttribute('role', 'rowgroup');
    }
    for (const [index, row] of rows.entries()) {
      row.setAttribute('role', 'row');
      const parts = mapped[index];
      if (headings.has(row)) row.classList.add('table-column-headings');
      if (parts.length === 1 && parts[0].last === columns) row.classList.add('table-full-row');
      for (const {cell, first, last} of parts) {
        if (headings.has(row)) {
          cell.setAttribute('role', 'columnheader');
          continue;
        }
        if (cell.tagName === 'TH') cell.setAttribute('role', 'rowheader');
        else cell.setAttribute('role', 'cell');
        if (row.classList.contains('table-full-row')) continue;
        const matches = headers.filter(header => header.first < last && header.last > first);
        if (!matches.length) continue;
        if (!cell.hasAttribute('headers')) cell.setAttribute('headers', matches.map(header => header.cell.id).join(' '));
        const labels = [...new Set(matches.map(header => header.label).filter(Boolean))];
        const title = first === 0 && matches.some(header => header.first === 0 && header.last === 1);
        if (title) {
          cell.classList.add('table-record-title');
          cell.setAttribute('role', 'rowheader');
        }
        if (title && labels[0] !== '№' && labels[0] !== '#') continue;
        if (first === 1 && /^(Выпуск|Номер выпуска облигаци[ий])$/.test(labels[0] || '')) {
          cell.classList.add('table-record-name');
          continue;
        }
        if (!labels.length) continue;
        const label = document.createElement('span');
        label.className = 'table-cell-label';
        label.setAttribute('aria-hidden', 'true');
        if (labels[0]?.startsWith('лизинговый платеж в USD') && /^\d+$/.test(labels[1])) {
          label.textContent = labels[1] + ' мес. · USD с НДС';
        } else if (labels[0] === 'Эквивалент в валюте индексации') {
          const previous = headers.find(header => header.last === first)?.label;
          label.textContent = previous?.startsWith('Процентный доход') ? 'Доход в валюте индексации'
            : previous?.startsWith('Текущая стоимость') ? 'Стоимость в валюте индексации' : labels[0];
        } else {
          label.textContent = labels.map(name => document.body.dataset.page === 'tokens'
            ? tokenLabels.get(name) || name : name).join(' · ');
        }
        const value = document.createElement('div');
        value.className = 'table-cell-value';
        value.append(...cell.childNodes);
        cell.append(label, value);
        cell.classList.add('table-cell-labelled');
      }
    }
  }

  document.querySelectorAll('.table-frame > table').forEach(makeResponsive);
})();
