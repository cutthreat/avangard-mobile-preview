(function () {
    'use strict';

    const root = document.getElementById('mycarousel');
    const track = root?.querySelector(':scope > ul');
    if (!track || root.classList.contains('avgl-native-carousel')) return;
    const componentStyle = document.createElement('style');
    componentStyle.dataset.componentCss = 'carousel';
    componentStyle.textContent = "#mycarousel.avgl-native-carousel {\r\n    box-sizing: border-box;\r\n    min-width: 0;\r\n    max-width: 100%;\r\n    width: 100%;\r\n}\r\n\r\n#mycarousel.avgl-native-carousel > ul {\r\n    display: flex;\r\n    position: relative;\r\n    box-sizing: border-box;\r\n    width: 100%;\r\n    max-width: 100%;\r\n    height: auto;\r\n    overflow-x: auto;\r\n    scrollbar-width: none;\r\n    margin: 0;\r\n    padding: 0;\r\n    list-style: none;\r\n    scroll-behavior: auto;\r\n    scroll-snap-type: x proximity;\r\n    overscroll-behavior-inline: contain;\r\n}\r\n\r\n#mycarousel.avgl-native-carousel > ul::-webkit-scrollbar {\r\n    display: none;\r\n}\r\n\r\n#mycarousel.avgl-native-carousel > ul > li {\r\n    box-sizing: border-box;\r\n    float: none;\r\n    flex: 0 0 clamp(150px, 12.5%, 163px);\r\n    width: auto;\r\n    min-width: 0;\r\n    scroll-snap-align: start;\r\n}\r\n\r\n#mycarousel .avgl-native-carousel-controls {\r\n    display: flex;\r\n    flex-wrap: wrap;\r\n    justify-content: flex-end;\r\n    align-items: center;\r\n    gap: 6px;\r\n    margin-block: 0 6px;\r\n}\r\n\r\n#mycarousel .avgl-native-carousel-controls button {\r\n    min-height: 44px;\r\n    min-width: 44px;\r\n    padding: 0 10px;\r\n    border: 1px solid currentColor;\r\n    border-radius: 4px;\r\n    background: transparent;\r\n    color: inherit;\r\n    font: inherit;\r\n    cursor: pointer;\r\n}\r\n\r\n#mycarousel .avgl-native-carousel-controls button:focus-visible {\r\n    outline: 2px solid currentColor;\r\n    outline-offset: 2px;\r\n}\r\n";
    document.head.append(componentStyle);
    const cards = [...track.children].filter(node => node.tagName === 'LI');
    root.classList.add('avgl-native-carousel');
    if (cards.length < 2) return;

    const english = /^en(?:-|$)/i.test(document.documentElement.lang);
    const labels = english
        ? { region: 'Available for leasing', previous: 'Previous cards', next: 'Next cards',
            pause: 'Pause rotation', start: 'Start rotation' }
        : { region: 'Предлагаем в лизинг', previous: 'Предыдущие карточки', next: 'Следующие карточки',
            pause: 'Остановить прокрутку', start: 'Запустить прокрутку' };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toolbar = document.createElement('div');
    toolbar.className = 'avgl-native-carousel-controls';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', labels.region);
    root.setAttribute('aria-roledescription', english ? 'carousel' : 'карусель');

    function button(label, glyph) {
        const control = document.createElement('button');
        control.type = 'button';
        control.setAttribute('aria-label', label);
        control.textContent = glyph || label;
        toolbar.append(control);
        return control;
    }

    const rotation = button(labels.pause);
    const previous = button(labels.previous, '‹');
    const next = button(labels.next, '›');
    root.prepend(toolbar);

    let rotating = !reduced.matches;
    let hovering = false;
    let pointerIntent = null;
    let timer;

    function move(direction) {
        const left = track.scrollLeft;
        const max = Math.max(0, track.scrollWidth - track.clientWidth);
        if (max <= 1) return;
        const origin = track.getBoundingClientRect().left + track.clientLeft;
        const positions = cards.map(card => card.getBoundingClientRect().left - origin + left);
        let target;
        if (direction > 0) {
            target = left >= max - 1 ? 0 : positions.find(position => position > left + 1) ?? max;
        } else {
            target = left <= 1 ? max : positions.reverse().find(position => position < left - 1) ?? 0;
        }
        track.scrollTo({ left: Math.max(0, Math.min(max, target)), behavior: reduced.matches ? 'auto' : 'smooth' });
    }

    function schedule() {
        window.clearTimeout(timer);
        const label = rotating ? labels.pause : labels.start;
        rotation.setAttribute('aria-label', label);
        rotation.textContent = label;
        if (!rotating || hovering || document.hidden || track.scrollWidth <= track.clientWidth + 1) return;
        timer = window.setTimeout(() => {
            move(1);
            schedule();
        }, 5000);
    }

    function stop() {
        rotating = false;
        schedule();
    }

    rotation.addEventListener('pointerdown', () => { pointerIntent = rotating; });
    rotation.addEventListener('pointercancel', () => { pointerIntent = null; });
    rotation.addEventListener('click', event => {
        const wasRotating = event.detail > 0 && pointerIntent !== null ? pointerIntent : rotating;
        pointerIntent = null;
        rotating = !wasRotating;
        schedule();
    });
    previous.addEventListener('click', () => { stop(); move(-1); });
    next.addEventListener('click', () => { stop(); move(1); });
    root.addEventListener('focusin', event => {
        if (!root.contains(event.relatedTarget)) stop();
        const link = event.target?.closest('a[href]');
        if (!link || !track.contains(link)) return;
        window.requestAnimationFrame(() => {
            if (document.activeElement !== link) return;
            const anchor = link.getBoundingClientRect();
            const left = track.getBoundingClientRect().left + track.clientLeft;
            const right = left + track.clientWidth;
            const offset = anchor.left < left ? anchor.left - left : Math.max(0, anchor.right - right);
            if (Math.abs(offset) < 1) return;
            const limit = track.scrollWidth - track.clientWidth;
            track.scrollTo({ left: Math.max(0, Math.min(limit, track.scrollLeft + offset)), behavior: 'auto' });
        });
    });
    root.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') { hovering = true; schedule(); }
    });
    root.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') { hovering = false; schedule(); }
    });
    track.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch') stop();
    });
    reduced.addEventListener('change', () => { if (reduced.matches) stop(); });
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('resize', schedule);
    schedule();
}());
