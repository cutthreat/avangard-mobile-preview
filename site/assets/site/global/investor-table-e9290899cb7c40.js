(function () {
    'use strict';

    const path = window.location.pathname.replace(/\/+$/, '');
    if (!['/home/investors/bonds', '/home/investors/tokens'].includes(path)) return;

    const tabs = document.querySelector('#content-wrap .tabs');
    if (!tabs) return;

    const shortLabels = new Map([
        ['#', 'Номер'],
        ['номер выпуска облигаций', 'Выпуск'],
        ['номер выпуска токенов', 'Выпуск'],
        ['валюта номинала', 'Валюта'],
        ['периодичность выплаты дохода по облигациям', 'Выплата дохода'],
        ['периодичность выплат дохода по токенам', 'Выплата дохода'],
        ['номинальная доходность облигации', 'Номинальная доходность'],
        ['доходность токенов до погашения', 'Доходность до погашения'],
        ['дата начала погашения облигаций', 'Начало погашения'],
        ['дата начала погашения токенов', 'Начало погашения'],
        ['дата погашения токенов', 'Дата погашения'],
        ['погашение облигаций', 'Погашение'],
        ['размер досрочного погашения облигаций (оферта), периодичность', 'Досрочное погашение (оферта)'],
        ['размер досрочного погашения токенов (оферта), периодичность', 'Досрочное погашение (оферта)']
    ]);

    const layouts = new Map();
    const mobileViewport = window.matchMedia('(max-width: 920px)');
    // The widest live heading needs 643 px across all its columns without splitting words.
    const minTableWidth = 660;

    function updateLayout({ table, width }) {
        table.classList.toggle('avgl-investor-cards', mobileViewport.matches || (width > 0 && width < minTableWidth));
    }

    function syncVisiblePanels() {
        for (const [panel, layout] of layouts) {
            const width = panel.getBoundingClientRect().width;
            if (!width) continue;
            const style = window.getComputedStyle(panel);
            layout.width = width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth)
                - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            updateLayout(layout);
        }
    }

    for (const panel of tabs.querySelectorAll(':scope > :is(#content-1, #content-2)')) {
        const tables = panel.querySelectorAll('table.z-table');
        if (tables.length !== 1) continue;
        const table = tables[0];
        const [heading, ...issues] = [...table.rows];
        if (!heading || !issues.length || table.classList.contains('avgl-investor-table')) continue;

        const headers = [...heading.cells];
        const names = headers.map(cell => cell.textContent.trim().replace(/\s+/g, ' '));
        const simpleCell = cell => cell.colSpan === 1 && cell.rowSpan === 1;
        if (headers.length < 2 || !names.every(Boolean) || !headers.every(simpleCell) ||
            !issues.every(row => row.cells.length === headers.length && [...row.cells].every(simpleCell))) continue;

        for (const cell of headers) {
            let header = cell;
            if (cell.tagName === 'TD') {
                header = document.createElement('th');
                for (const { name, value } of cell.attributes) header.setAttribute(name, value);
                header.classList.add('avgl-investor-column-cell');
                header.append(...cell.childNodes);
                cell.replaceWith(header);
            }
            header.setAttribute('scope', 'col');
        }

        for (const issue of issues) {
            for (const [index, cell] of [...issue.cells].entries()) {
                let label = cell.querySelector(':scope > .avgl-bond-value-label');
                if (!label) {
                    label = document.createElement('span');
                    label.className = 'avgl-bond-value-label';
                    cell.prepend(label);
                }
                const name = names[index];
                label.setAttribute('aria-hidden', 'true');
                label.dataset.label = (shortLabels.get(name.toLowerCase()) || name.replace(/:$/, '')) + ':';
            }
        }

        heading.classList.add('avgl-investor-columns');
        table.classList.add('avgl-investor-table');
        layouts.set(panel, { table, width: 0 });
        tabs.classList.add('avgl-investor-tabs');
    }

    if (!tabs.classList.contains('avgl-investor-tabs')) return;
    syncVisiblePanels();

    const popupSelector = '.b24-widget-button-wrapper > .b24-widget-button-popup';
    const page = document.documentElement;
    let popup = null;
    let queued = false;
    const sizes = new ResizeObserver(entries => {
        for (const { target, contentRect } of entries) {
            const layout = layouts.get(target);
            if (layout && contentRect.width > 0) {
                layout.width = contentRect.width;
                updateLayout(layout);
            }
        }
        scheduleGreetingCheck();
    });
    sizes.observe(tabs);
    for (const panel of layouts.keys()) sizes.observe(panel);
    mobileViewport.addEventListener('change', syncVisiblePanels);
    tabs.addEventListener('change', syncVisiblePanels);

    function checkGreeting() {
        queued = false;
        const current = document.querySelector(popupSelector);
        if (current !== popup) {
            if (popup) sizes.unobserve(popup);
            popup = current;
            if (popup) sizes.observe(popup);
        }
        const table = tabs.getBoundingClientRect();
        const greeting = popup?.getBoundingClientRect();
        const intersects = greeting && greeting.width > 0 && greeting.height > 0 &&
            Math.max(0, table.left, greeting.left) < Math.min(page.clientWidth, table.right, greeting.right) &&
            Math.max(0, table.top, greeting.top) < Math.min(page.clientHeight, table.bottom, greeting.bottom);
        page.classList.toggle('avgl-investor-greeting-overlap', Boolean(intersects));
    }

    function scheduleGreetingCheck() {
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(checkGreeting);
    }

    // Bitrix mounts and resizes the greeting after the rest of the page.
    new MutationObserver(scheduleGreetingCheck).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', scheduleGreetingCheck, { passive: true });
    window.addEventListener('resize', scheduleGreetingCheck, { passive: true });
    scheduleGreetingCheck();
}());
