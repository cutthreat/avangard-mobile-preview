(() => {
    'use strict';

    const field = document.querySelector('#ajaxSearch_input');
    if (!field || field.dataset.avglSuggestionsBound) return;
    const form = field.form;
    if (!form) return;
    field.dataset.avglSuggestionsBound = 'true';

    const english = document.documentElement.lang.toLowerCase() === 'en';
    const label = english ? 'Search suggestions' : 'Поисковые подсказки';
    const live = document.createElement('div');
    live.className = 'avgl-search-live';
    live.hidden = true;
    const list = document.createElement('ul');
    list.className = 'avgl-search-option-list';
    list.id = 'avgl-search-options';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', label);
    const status = document.createElement('p');
    status.className = 'avgl-search-status sr-only';
    status.setAttribute('role', 'status');
    live.append(list, status);
    form.insertAdjacentElement('afterend', live);

    field.setAttribute('role', 'combobox');
    field.setAttribute('aria-autocomplete', 'list');
    field.setAttribute('aria-controls', list.id);
    field.setAttribute('aria-expanded', 'false');
    field.autocomplete = 'off';

    let timer;
    let controller;
    let generation = 0;
    let choices = [];
    let active = -1;

    let quickIndex = null;
    let indexRequest = null;
    let indexExpiresAt = 0;
    const indexUrl = !english && safeRoute(form.dataset.avglSuggestionIndex);

    const indexStorageKey = 'avgl.search.public-dictionary.v1:' + indexUrl;

    function useQuickIndex(data) {
        if (!data || !Number.isSafeInteger(data.expiresAt) || !data.entries
            || typeof data.entries !== 'object' || Array.isArray(data.entries)) return false;

        const now = Date.now();
        const expiresAt = Math.min(data.expiresAt * 1000, now + 30_000);
        if (expiresAt <= now) return false;

        quickIndex = data.entries;
        indexExpiresAt = expiresAt;
        return true;
    }

    function readTabIndex() {
        try {
            const stored = window.sessionStorage.getItem(indexStorageKey);
            return Boolean(stored && stored.length <= 24576 && useQuickIndex(JSON.parse(stored)));
        } catch {
            return false;
        }
    }

    function saveTabIndex() {
        try {
            const snapshot = JSON.stringify({ expiresAt: Math.floor(indexExpiresAt / 1000), entries: quickIndex });
            if (snapshot.length <= 24576) window.sessionStorage.setItem(indexStorageKey, snapshot);
        } catch {
            // Storage permissions and quota must not affect the search box.
        }
    }

    function prepareQuickIndex() {
        if (!indexUrl || indexRequest || Date.now() < indexExpiresAt) return indexRequest;
        if (readTabIndex()) return null;

        quickIndex = null;
        indexRequest = fetch(indexUrl, { headers: { Accept: 'application/json' } })
            .then(response => response.ok ? response.json() : null)
            .then(data => {
                if (useQuickIndex(data)) saveTabIndex();
            })
            .catch(() => {})
            .finally(() => {
                if (!quickIndex) indexExpiresAt = Date.now() + 15_000;
                indexRequest = null;
            });
        return indexRequest;
    }

    function quickChoices(value) {
        const key = value.toLowerCase();
        if (!quickIndex || Date.now() >= indexExpiresAt || !Object.hasOwn(quickIndex, key)) return null;
        const data = quickIndex[key];
        if (!data || !Array.isArray(data.items) || !data.items.length || data.items.length > 4) return null;
        return data.items.every(item => item && safeRoute(item.path)
            && typeof item.title === 'string' && item.title.trim()) ? data : null;
    }

    function cancelPending() {
        window.clearTimeout(timer);
        timer = null;
        if (controller) controller.abort();
        controller = null;
        generation += 1;
    }

    function closeList() {
        choices = [];
        active = -1;
        live.hidden = true;
        list.replaceChildren();
        status.textContent = '';
        field.setAttribute('aria-expanded', 'false');
        field.removeAttribute('aria-activedescendant');
    }

    function fitList() {
        if (live.hidden) return;
        const viewport = window.visualViewport;
        const bottom = viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
        const room = bottom - list.getBoundingClientRect().top - 16;
        list.style.maxHeight = Math.max(44, Math.min(224, Math.floor(room))) + 'px';
    }

    function safeRoute(value) {
        if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
        try {
            const url = new URL(value, window.location.origin);
            if (url.origin !== window.location.origin) return null;
            return url.href;
        } catch {
            return null;
        }
    }

    function choose(index) {
        const option = choices[index];
        if (!option) return;
        cancelPending();
        window.location.assign(option.url);
    }

    function show(data) {
        closeList();
        if (!data || !Array.isArray(data.items)) return;
        for (const item of data.items.slice(0, 4)) {
            const url = safeRoute(item.path);
            if (url && typeof item.title === 'string' && item.title.trim()) {
                choices.push({ url, title: item.title, note: typeof item.kind === 'string' ? item.kind : '' });
            }
        }
        if (typeof data.correction === 'string' && data.correction.trim()) {
            const url = new URL(form.action, window.location.href);
            url.searchParams.set('search', data.correction);
            url.searchParams.set('advsearch', 'oneword');
            if (choices.length >= 4) choices.pop();
            choices.push({ url: url.href, title: english
                ? 'Search for “' + data.correction + '”' : 'Искать «' + data.correction + '»',
                note: english ? 'Keyboard layout suggestion' : 'Другая раскладка клавиатуры' });
        }
        if (!choices.length) return;
        choices.forEach((item, index) => {
            const option = document.createElement('li');
            option.id = 'avgl-search-option-' + index;
            option.className = 'avgl-search-option';
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', 'false');
            const title = document.createElement('span');
            title.textContent = item.title;
            option.append(title);
            if (item.note) {
                const note = document.createElement('small');
                note.textContent = item.note;
                option.append(note);
            }
            option.addEventListener('mousedown', event => event.preventDefault());
            option.addEventListener('click', () => choose(index));
            list.append(option);
        });
        live.hidden = false;
        field.setAttribute('aria-expanded', 'true');
        status.textContent = (english ? 'Suggestions: ' : 'Подсказок: ') + choices.length;
        fitList();
    }

    function fetchChoices(value, requestId) {
        if (requestId !== generation || document.activeElement !== field) return;
        controller = new AbortController();
        const url = new URL(form.action, window.location.href);
        url.search = '';
        url.searchParams.set('avgl_suggest', value);
        url.searchParams.set('language', english ? 'en' : 'ru');
        fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
            .then(response => response.ok ? response.json() : null)
            .then(data => {
                if (requestId === generation && document.activeElement === field) show(data);
            })
            .catch(() => {
                if (requestId === generation) closeList();
            });
    }

    function schedule() {
        cancelPending();
        closeList();
        const value = field.value.trim();
        if (value.length < 3 || value.length > 60) return;
        const pendingIndex = prepareQuickIndex();
        const immediate = quickChoices(value);
        if (immediate) {
            show(immediate);
            return;
        }

        const requestId = generation;
        timer = window.setTimeout(() => {
            timer = null;
            fetchChoices(value, requestId);
        }, 280);
        if (pendingIndex) {
            pendingIndex.then(() => {
                if (requestId !== generation || timer == null || document.activeElement !== field) return;
                const ready = quickChoices(value);
                if (ready) {
                    window.clearTimeout(timer);
                    timer = null;
                    show(ready);
                }
            });
        }
    }

    function highlight(index) {
        active = index;
        for (const [position, option] of Array.from(list.children).entries()) {
            option.setAttribute('aria-selected', String(position === active));
        }
        const option = list.children[active];
        field.setAttribute('aria-activedescendant', option.id);
        const bounds = list.getBoundingClientRect();
        const row = option.getBoundingClientRect();
        if (row.top < bounds.top) list.scrollTop -= bounds.top - row.top;
        else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
    }

    field.addEventListener('input', event => {
        if (!event.isComposing) schedule();
    });
    field.addEventListener('compositionstart', () => {
        cancelPending();
        closeList();
    });
    field.addEventListener('compositionend', schedule);
    field.addEventListener('focus', () => {
        prepareQuickIndex();
        schedule();
    });
    field.addEventListener('keydown', event => {
        if (event.isComposing) return;
        if (live.hidden) {
            if (event.key === 'Escape') cancelPending();
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            cancelPending();
            closeList();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            const next = active < 0 && direction < 0 ? choices.length - 1
                : Math.max(0, Math.min(choices.length - 1, active + direction));
            highlight(next);
        } else if (event.key === 'Enter' && active >= 0) {
            event.preventDefault();
            choose(active);
        }
    });
    field.addEventListener('blur', () => {
        cancelPending();
        // Some touch browsers dispatch blur before the click on an option.
        window.setTimeout(() => {
            if (document.activeElement !== field) closeList();
        }, 150);
    });
    document.addEventListener('pointerdown', event => {
        if (!live.contains(event.target) && !form.contains(event.target)) {
            cancelPending();
            closeList();
        }
    });
    window.addEventListener('resize', fitList);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitList);
    if (document.activeElement === field) {
        prepareQuickIndex();
        if (field.value.trim()) schedule();
    }
})();
