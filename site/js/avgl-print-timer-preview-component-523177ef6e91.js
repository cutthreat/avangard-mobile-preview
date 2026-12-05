(function () {
    'use strict';

    if (typeof window.HTMLDialogElement?.prototype.showModal !== 'function') return;

    const primaryOrigins = new Set(['https://avangard.by', 'https://www.avangard.by']);
    let preview;

    function printURL(anchor) {
        let url;
        try {
            url = new URL(anchor.href);
        } catch {
            return null;
        }
        const sameSite = url.origin === location.origin ||
            (primaryOrigins.has(location.origin) && primaryOrigins.has(url.origin));
        return sameSite && url.pathname === '/print/' && /^\d+$/.test(url.searchParams.get('id') || '') &&
            !url.username && !url.password ? url : null;
    }

    function createPreview() {
        const componentStyle = document.createElement('style');
        componentStyle.dataset.componentCss = 'print';
        componentStyle.textContent = ".avgl-print-preview {\n    width: 762px;\n    max-width: calc(100% - 32px);\n    max-height: calc(100vh - 32px);\n    padding: 0;\n    border: 0;\n    border-radius: 8px;\n    background: #fff;\n    color: #14273c;\n}\n\n.avgl-print-preview::backdrop {\n    background: rgb(0 0 0 / 55%);\n}\n\n.avgl-print-preview > header {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 12px;\n    padding: 8px 12px;\n    border-bottom: 1px solid #d6dbe0;\n    background: #fff;\n    color: inherit;\n}\n\n.avgl-print-preview > header button {\n    min-height: 44px;\n    padding-inline: 12px;\n    font: inherit;\n    cursor: pointer;\n}\n\n.avgl-print-preview > iframe {\n    display: block;\n    width: 100%;\n    height: min(547px, calc(100vh - 100px));\n    height: min(547px, calc(100dvh - 100px));\n    border: 0;\n}\r\n";
        document.head.append(componentStyle);
        const dialog = document.createElement('dialog');
        dialog.className = 'avgl-print-preview';
        const toolbar = document.createElement('header');
        const heading = document.createElement('strong');
        const close = document.createElement('button');
        close.type = 'button';
        close.autofocus = true;
        const frame = document.createElement('iframe');
        toolbar.append(heading, close);
        dialog.append(toolbar, frame);
        document.body.append(dialog);

        const view = { dialog, heading, close, frame, opener: null };
        close.addEventListener('click', () => dialog.close());
        frame.addEventListener('load', () => {
            // Key events in the embedded document do not bubble to the dialog.
            if (!dialog.open) return;
            frame.contentDocument?.addEventListener('keydown', event => {
                if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
                event.preventDefault();
                dialog.close();
            });
        });
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) {
                dialog.close();
            }
        });
        dialog.addEventListener('close', () => {
            if (dialog.open) return;
            frame.removeAttribute('src');
            const opener = view.opener;
            view.opener = null;
            if (opener?.isConnected) opener.focus({ preventScroll: true });
        });
        return view;
    }

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const anchor = event.target.closest?.('a.iframe[href]');
        if (!anchor || anchor.hasAttribute('download')) return;
        const url = printURL(anchor);
        if (!url) return;

        preview ??= createPreview();
        if (preview.dialog.open) return;
        const english = /^en(?:-|$)/i.test(document.documentElement.lang) || /^\/eng(?:\/|$)/i.test(location.pathname);
        const title = english ? 'Print preview' : 'Версия для печати';
        preview.heading.textContent = title;
        preview.dialog.setAttribute('aria-label', title);
        preview.close.textContent = english ? 'Close' : 'Закрыть';
        preview.frame.title = title;
        try {
            preview.dialog.showModal();
        } catch {
            return;
        }
        preview.opener = anchor;
        preview.frame.src = url.href;
        event.preventDefault();
    });
}());
