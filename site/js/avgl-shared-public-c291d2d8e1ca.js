(function () {
    'use strict';

    function init() {
        const container = document.getElementById('mainContainer');
        const content = document.getElementById('content-wrap');
        const banner = document.getElementById('topBanner');
        const left = document.getElementById('l_column');
        const right = document.getElementById('r_column');
        const rightContents = document.createDocumentFragment();
        let columnsMoved = false;

        function layout() {
            const desktop = document.documentElement.clientWidth > 991;
            if (desktop && container) {
                const width = Number.parseInt(getComputedStyle(container).width, 10);
                if (content && width >= 440) content.style.width = Math.floor(width - 440) + 'px';
                if (banner && width >= 220) banner.style.width = Math.floor(width - 220) + 'px';
            } else if (!desktop) {
                if (content) content.style.width = '';
                if (banner) banner.style.width = '';
            }

            if (!left || !right || left === right) return;
            if (!desktop && !columnsMoved) {
                rightContents.append(...right.childNodes);
                right.append(...left.childNodes);
                left.style.display = 'none';
                right.style.display = 'block';
                columnsMoved = true;
            } else if (desktop && columnsMoved) {
                left.append(...right.childNodes);
                right.append(rightContents);
                left.style.display = 'block';
                right.style.display = 'none';
                columnsMoved = false;
            }
        }

        layout();
        if (container || (left && right)) window.addEventListener('resize', layout);

        document.querySelectorAll('.navbar-toggle[href^="#"]').forEach(button => {
            const panel = document.getElementById(button.getAttribute('href').slice(1));
            if (!panel) return;
            button.setAttribute('aria-controls', panel.id);

            button.addEventListener('click', () => {
                const open = getComputedStyle(panel).display === 'none';
                panel.style.display = open ? 'block' : 'none';
                button.classList.toggle('collapsed', !open);
                button.setAttribute('aria-expanded', String(open));
            });
        });

        function reveal(element) {
            if (!element || getComputedStyle(element).display !== 'none') return;
            element.style.display = '';
            if (getComputedStyle(element).display === 'none') element.style.display = 'block';
            if (!element.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            const style = getComputedStyle(element);
            element.animate([
                { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', overflow: 'hidden' },
                { height: style.height, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom,
                    marginTop: style.marginTop, marginBottom: style.marginBottom, overflow: 'hidden' }
            ], { duration: 200, easing: 'ease-in-out' });
        }

        for (const [selector, delay] of [['.mission', 2000], ['.strategy', 4000], ['.target', 6000]]) {
            const blocks = document.querySelectorAll(selector);
            if (blocks.length) window.setTimeout(() => blocks.forEach(reveal), delay);
        }

        document.querySelectorAll('div.leftmenu1 p, div.p').forEach(element => {
            element.style.display = 'none';
        });
        document.querySelectorAll('div.leftmenu1 a, ul.list li a.link').forEach(link => {
            link.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();
                reveal(link.nextElementSibling);
            });
        });

        document.querySelectorAll('.top-mob').forEach(item => {
            item.addEventListener('click', () => {
                if (item.closest('.wrapper-mobile') && document.documentElement.classList.contains('mobile-menu-ux-loaded')) return;
                item.querySelectorAll('.sub-menu').forEach(submenu => submenu.classList.toggle('active'));
            });
        });

        document.querySelectorAll('.lizing-calc').forEach(root => {
            const trigger = root.querySelector('button[data-avgl-mini-disclosure="1"]');
            if (!trigger) {
                root.addEventListener('click', () => {
                    root.querySelectorAll('.beaty-calc').forEach(panel => panel.classList.toggle('active'));
                });
                return;
            }
            const panel = document.getElementById(trigger.getAttribute('aria-controls'));
            if (!panel || !root.contains(panel)) return;
            function setExpanded(open) {
                panel.hidden = !open;
                panel.classList.toggle('active', open);
                trigger.setAttribute('aria-expanded', String(open));
            }
            setExpanded(!panel.hidden && panel.classList.contains('active'));
            trigger.addEventListener('click', event => {
                event.preventDefault();
                setExpanded(trigger.getAttribute('aria-expanded') !== 'true');
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
}());


(function () {
    'use strict';

    function bindScheduleFocus() {
        const modal = document.getElementById('lfScheduleModal');
        const dialog = modal?.querySelector('.lf-schedule-modal-box[role="dialog"]');
        if (!dialog) return;

        const controls = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]';
        let opener = null;

        document.addEventListener('click', (event) => {
            if (modal.getAttribute('aria-hidden') === 'true') {
                opener = event.target.closest?.('.lf-schedule-btn') || null;
            }
        }, true);

        new MutationObserver(() => {
            if (!opener || modal.getAttribute('aria-hidden') !== 'true') return;
            const trigger = opener;
            opener = null;
            const focused = document.activeElement;
            if (trigger.isConnected && (focused === document.body || dialog.contains(focused))) {
                trigger.focus();
            }
        }).observe(modal, { attributes: true, attributeFilter: ['aria-hidden'] });

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Tab' || event.defaultPrevented ||
                modal.getAttribute('aria-hidden') === 'true' || !dialog.getClientRects().length) return;

            const tabbable = [...dialog.querySelectorAll(controls)].filter(element =>
                element.tabIndex >= 0 && !element.matches(':disabled') &&
                !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
                element.getClientRects().length && getComputedStyle(element).visibility === 'visible'
            );
            const first = tabbable[0];
            const last = tabbable[tabbable.length - 1];
            if (!first) return;

            const focused = document.activeElement;
            const edge = event.shiftKey ? first : last;
            if (!dialog.contains(focused) || focused === edge) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindScheduleFocus, { once: true });
    } else {
        bindScheduleFocus();
    }
}());

(function () {
    'use strict';

    const windowSelector = '.b24-window-popup';
    const consultationLauncher = 'span > script[data-b24-form^="click/68/"] + b > button.button';
    const launcherSelector = [
        consultationLauncher,
        'button.b24-form-click-btn-44',
        'button.b24-form-click-btn-66',
        'button.b24-form-click-btn-82',
        'button.b24-form-click-btn-92',
        'button.b24-form-click-btn-94',
        '#avgl-lease-category-grid .avgl-category-action[role="button"]',
    ].join(', ');
    const formSelector = '.b24-form-wrapper form';
    const fieldSelector = '[data-testid^="crm-agreement-field-"]';
    const checkboxSelector = 'input[type="checkbox"][data-testid^="crm-agreement-checkbox-"]';
    const declineSelector = 'button[data-testid="crm-agreement-popup-reject-btn"]';
    const tabSelector = 'a[href], input, button, select, textarea, [tabindex]';
    const attributes = ['class', 'style', 'hidden', 'aria-hidden', 'inert'];
    const openDialogs = [];
    let cancelOpening;

    function visible(element) {
        return element?.isConnected && element.getClientRects().length > 0 &&
            !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
            getComputedStyle(element).visibility === 'visible';
    }

    function currentDialog() {
        return openDialogs[openDialogs.length - 1];
    }

    function agreementWindow(window) {
        return Boolean(window.querySelector(declineSelector));
    }

    function keepFocusInside(event) {
        if (event.key !== 'Tab' || event.defaultPrevented) return;
        const popup = currentDialog();
        if (!visible(popup)) return;
        if (!agreementWindow(popup) && Array.from(document.querySelectorAll(windowSelector)).some(
            window => visible(window) && agreementWindow(window)
        )) return;

        const stops = Array.from(popup.querySelectorAll(tabSelector)).filter(
            control => control.tabIndex >= 0 && !control.matches(':disabled') && visible(control)
        );
        if (!stops.length) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        const active = document.activeElement;
        if (popup.contains(active) && active !== (event.shiftKey ? first : last)) return;
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
    }


    function nameCategoryFields(popup) {
        for (const container of popup.querySelectorAll('.b24-form-control-container')) {
            const field = container.querySelector('input, textarea');
            const caption = container.querySelector('label.b24-form-control-label');
            if (!field || !caption || !field.id || caption.htmlFor !== field.id) continue;
            if (!['text', 'tel', 'email', 'textarea'].includes(field.type)) continue;
            if (field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby')) continue;
            const name = caption.textContent.replace(/\s+/g, ' ').replace(/\s*\*\s*$/, '').trim();
            if (name) field.setAttribute('aria-label', name);
        }
    }

    const fieldAttributes = ['id', 'for', 'type', 'aria-label', 'aria-labelledby'];

    function manageDialog(popup, opener, restoreTarget) {
        const previous = currentDialog();
        const agreement = agreementWindow(popup);
        const categoryForm = !agreement && opener.matches('#avgl-lease-category-grid .avgl-category-action[role="button"]');
        if (categoryForm) nameCategoryFields(popup);
        const heading = popup.querySelector(agreement ? '.b24-window-popup-title' : '.b24-form-header-title');
        const title = heading?.textContent.trim();
        if (!popup.hasAttribute('role')) popup.setAttribute('role', 'dialog');
        if (title && !popup.hasAttribute('aria-label') && !popup.hasAttribute('aria-labelledby')) {
            popup.setAttribute('aria-label', title);
        }
        previous?.setAttribute('aria-modal', 'false');
        popup.setAttribute('aria-modal', 'true');
        openDialogs.push(popup);
        if (openDialogs.length === 1) document.addEventListener('keydown', keepFocusInside, true);

        if (agreement) {
            const scroller = popup.querySelector('.b24-window-scrollable');
            if (scroller && scroller.scrollHeight > scroller.clientHeight && !scroller.hasAttribute('tabindex')) {
                scroller.setAttribute('tabindex', '0');
            }
        }
        const active = document.activeElement;
        const close = popup.querySelector('button.b24-window-close');
        if ((active === opener || active === document.body) && visible(close) && !close.disabled) {
            close.focus({ preventScroll: true });
        }

        const observer = new MutationObserver(records => {
            if (visible(popup)) {
                if (categoryForm && records.some(record => record.type === 'childList' || fieldAttributes.includes(record.attributeName))) {
                    nameCategoryFields(popup);
                }
                return;
            }
            observer.disconnect();
            const wasCurrent = popup === currentDialog();
            openDialogs.splice(openDialogs.indexOf(popup), 1);
            if (!openDialogs.length) document.removeEventListener('keydown', keepFocusInside, true);
            if (!wasCurrent) return;
            currentDialog()?.setAttribute('aria-modal', 'true');
            const focus = document.activeElement;
            if (focus === document.body || focus === document.documentElement || popup.contains(focus)) {
                const target = restoreTarget();
                if (visible(target) && !target.disabled) target.focus({ preventScroll: true });
            }
        });
        observer.observe(popup, {
            attributes: true, attributeFilter: categoryForm ? [...attributes, ...fieldAttributes] : attributes,
            childList: categoryForm, subtree: categoryForm
        });
        for (let parent = popup.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
            observer.observe(parent, { childList: true, attributes: true, attributeFilter: attributes });
        }
        observer.observe(document.body, { childList: true });
    }

    function watchOpening(matches, opener, restoreTarget, onTimeout) {
        cancelOpening?.();
        const previous = new Set(Array.from(document.querySelectorAll(windowSelector)).filter(visible));
        const observer = new MutationObserver(() => {
            const popup = Array.from(document.querySelectorAll(windowSelector)).find(
                window => !previous.has(window) && visible(window) && matches(window)
            );
            if (!popup) return;
            cancelOpening();
            manageDialog(popup, opener, restoreTarget);
        });
        const timeout = window.setTimeout(() => {
            cancelOpening?.();
            onTimeout?.();
        }, 5000);
        cancelOpening = () => {
            observer.disconnect();
            window.clearTimeout(timeout);
            cancelOpening = null;
        };
        observer.observe(document.body, {
            subtree: true, childList: true, attributes: true, attributeFilter: attributes
        });
    }

    function showConsultationFallback(opener) {
        if (!visible(opener)) return;
        const mount = opener.parentElement;
        if (mount.nextElementSibling?.classList.contains('avgl-b24-consultation-fallback')) return;
        const hint = document.createElement('span');
        hint.className = 'avgl-b24-fallback avgl-b24-consultation-fallback';
        hint.setAttribute('role', 'status');
        hint.style.display = 'block';
        hint.style.marginBlock = '0.6em';
        hint.textContent = 'Форма не открылась. Попробуйте ещё раз или ';
        const link = document.createElement('a');
        link.href = '/home/company/contacts/#FeedBackForm';
        link.textContent = 'свяжитесь с нами';
        hint.append(link, '.');
        mount.after(hint);
    }

    document.addEventListener('click', event => {
        if (event.defaultPrevented) return;
        const opener = event.target.closest?.(launcherSelector);
        if (opener && !opener.disabled) {
            const consultation = opener.matches(consultationLauncher);
            watchOpening(popup => {
                if (agreementWindow(popup) || !popup.querySelector(formSelector)) return false;
                const hint = consultation ? opener.parentElement?.nextElementSibling : null;
                if (hint?.classList.contains('avgl-b24-consultation-fallback')) hint.remove();
                return true;
            }, opener, () => opener, consultation ? () => showConsultationFallback(opener) : undefined);
            return;
        }
        const field = event.target.closest?.(fieldSelector);
        if (!field || !event.target.closest('label')) return;
        const input = field.querySelector(checkboxSelector);
        const form = input?.closest(formSelector);
        if (!form || input.disabled) return;
        watchOpening(agreementWindow, input, () => visible(input) ? input : Array.from(form.querySelectorAll(checkboxSelector)).find(
            control => control.dataset.testid === input.dataset.testid && visible(control)
        ));
    }, true);
}());

(function () {
    'use strict';

    const known = new Set(['click/44', 'click/66', 'click/82', 'click/92', 'click/94', 'inline/46']);
    const groups = new Map();
    document.querySelectorAll('script[data-b24-form]').forEach(marker => {
        const key = marker.getAttribute('data-b24-form').split('/').slice(0, 2).join('/');
        if (!known.has(key)) return;
        if (!groups.has(key)) groups.set(key, { markers: [], hint: null });
        const parent = marker.parentElement;
        if (parent) groups.get(key).markers.push({ marker, parent });
    });
    if (!groups.size) return;

    function visible(element) {
        return element?.isConnected && element.getClientRects().length > 0 &&
            !element.closest('[hidden], [aria-hidden="true"], [inert]') && getComputedStyle(element).visibility === 'visible';
    }

    function ready(key, group) {
        const [mode, id] = key.split('/');
        if (mode === 'click') {
            return Array.from(document.getElementsByClassName('b24-form-click-btn-' + id)).some(visible);
        }
        return group.markers.some(({ parent }) => Array.from(parent.querySelectorAll('.b24-form-wrapper form')).some(visible));
    }

    function fallback(key) {
        const hint = document.createElement('span');
        hint.className = 'avgl-b24-fallback';
        hint.dataset.form = key;
        hint.setAttribute('role', 'status');
        hint.style.display = 'block';
        hint.style.marginBlock = '0.6em';
        const link = document.createElement('a');
        const en = document.documentElement.lang.toLowerCase().startsWith('en');
        hint.textContent = en ? 'The form is temporarily unavailable. ' : 'Форма временно недоступна. ';
        link.href = en ? '/eng/45/83/#FeedBackFormEng' : '/home/company/contacts/#FeedBackForm';
        link.textContent = en ? 'Contact us' : 'Связаться с нами';
        hint.append(link, '.');
        return hint;
    }

    function refresh() {
        for (const [key, group] of groups) {
            if (ready(key, group)) {
                if (group.hint?.isConnected && !group.hint.contains(document.activeElement)) group.hint.remove();
                continue;
            }
            if (group.hint?.isConnected && visible(group.hint)) continue;

            const mount = group.markers.find(({ marker, parent }) => marker.isConnected && visible(parent));
            if (!mount) continue;
            if (!group.hint) group.hint = fallback(key);
            if (mount.marker.nextElementSibling !== group.hint) mount.marker.after(group.hint);
        }
    }

    window.setTimeout(() => {
        if (Array.from(groups).every(([key, group]) => ready(key, group))) return;
        let scheduled = false;
        const update = () => {
            if (scheduled) return;
            scheduled = true;
            requestAnimationFrame(() => {
                scheduled = false;
                refresh();
            });
        };
        const observer = new MutationObserver(update);
        const parents = new Set(Array.from(groups.values()).flatMap(group => group.markers.map(item => item.parent)));
        parents.forEach(parent => observer.observe(parent, { childList: true, subtree: true }));
        document.addEventListener('click', update);
        document.addEventListener('focusout', update);
        window.addEventListener('resize', update);
        refresh();
    }, 7500);
}());
