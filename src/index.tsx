import {useRef, type CSSProperties, type ReactNode} from 'react';

import styles from './styles.module.css';

export interface ReactLoaderPlaceholderProps {
    /** Cover and temporarily disable descendants marked with `data-react-loader-placeholder="true"`. */
    loading: boolean;
    /** Content that stays mounted while loading changes. */
    children: ReactNode;
    /** CSS background for the placeholders. Defaults to an animated gradient. */
    color?: string;
    /** Stop the background animation while keeping the placeholders visible. */
    disableAnimation?: boolean;
    /** Additional class applied to the wrapper only while loading. */
    className?: string;
    /** Inline styles applied to the wrapper only while loading. */
    style?: CSSProperties;
}

type WrapperStyle = CSSProperties & {
    '--react-loader-placeholder-background'?: string;
};

function isCovered(root: HTMLElement, target: EventTarget | null): target is HTMLElement {
    const view = root.ownerDocument.defaultView;
    return !!view && target instanceof view.HTMLElement
        && target.closest('[data-rlp-root]') === root
        && !!target.closest('[data-react-loader-placeholder="true"]')
        && view.getComputedStyle(target).visibility === 'hidden';
}

// WebKit may send native beforeinput to a hidden field after it loses focus.
const guardedEvents = ['focus', 'keydown', 'beforeinput', 'paste'];

function blockHiddenInput(this: HTMLElement, event: Event) {
    if (isCovered(this, event.target)) {
        event.preventDefault();
        event.stopPropagation();
        event.target.blur();
    }
}

/**
 * Displays loading placeholders over marked elements without remounting children.
 * The wrapper uses `display: contents` so its children retain their layout.
 *
 * @param props - Placeholder settings and content.
 */
const ReactLoaderPlaceholder = (props: ReactLoaderPlaceholderProps) => {
    const {loading, children, color, disableAnimation, className, style} = props;
    const wrapper = useRef<HTMLDivElement | null>(null);

    function attach(root: HTMLDivElement | null) {
        for (const type of guardedEvents) {
            wrapper.current?.removeEventListener(type, blockHiddenInput, true);
            root?.addEventListener(type, blockHiddenInput, true);
        }
        wrapper.current = root;
        if (root) {
            const active = root.ownerDocument.activeElement;
            if (isCovered(root, active)) active.blur();
        }
    }

    if (!loading) {
        return <div data-rlp-root="" style={{display: 'contents'}}>{children}</div>;
    }

    const classNames = [
        styles.container,
        className,
        disableAnimation && styles.withoutAnimation,
    ].filter(Boolean).join(' ');

    const wrapperStyle: WrapperStyle | undefined = color
        ? {...style, '--react-loader-placeholder-background': color}
        : style;

    return (
        <div data-rlp-root="" className={classNames} style={wrapperStyle} ref={attach}>
            {children}
        </div>
    );
};

export default ReactLoaderPlaceholder;
