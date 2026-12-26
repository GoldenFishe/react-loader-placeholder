import {useCallback, useRef} from 'react';

const marker = 'data-react-loader-placeholder';
const overlay = 'data-rlp-overlay';

/** Keep visual and native interaction state in sync, including children rendered later. */
function observeTargets(root: HTMLElement) {
    // Only undo inert when this instance added it.
    const ownsInert = new Map<Element, boolean>();

    function release(element: Element) {
        if (ownsInert.get(element)) {
            element.removeAttribute('inert');
        }
        element.removeAttribute(overlay);
        ownsInert.delete(element);
    }

    function sync() {
        const targets = root.querySelectorAll(`[${marker}="true"]`);

        for (const element of ownsInert.keys()) {
            if (element.getAttribute(marker) !== 'true' || element.closest('[data-rlp-root]') !== root) {
                release(element);
            }
        }

        for (const element of targets) {
            if (element.closest('[data-rlp-root]') !== root) {
                continue;
            }

            if (!ownsInert.has(element)) {
                element.setAttribute(overlay, '');
                ownsInert.set(element, false);
            }
            if (!element.hasAttribute('inert')) {
                element.setAttribute('inert', '');
                ownsInert.set(element, true);
            }
        }
    }

    const observer = new window.MutationObserver(sync);
    observer.observe(root, {subtree: true, childList: true, attributeFilter: [marker, 'inert']});
    sync();

    return () => {
        observer.disconnect();
        for (const element of ownsInert.keys()) {
            release(element);
        }
    };
}

/** Callback refs run during the DOM commit and are never invoked on the server. */
export function usePlaceholderRef() {
    const cleanup = useRef<(() => void) | undefined>(undefined);

    return useCallback((root: HTMLDivElement | null) => {
        cleanup.current?.();
        cleanup.current = root ? observeTargets(root) : undefined;
    }, []);
}
