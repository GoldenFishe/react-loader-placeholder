import type {AnimationEvent, CSSProperties, ReactNode, SyntheticEvent} from 'react';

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

/** Older engines can keep focus inside content that just became hidden. */
function releaseHiddenFocus(event: SyntheticEvent<HTMLDivElement>) {
    const {activeElement: active, defaultView: view} = event.currentTarget.ownerDocument;
    if (!view || !(active instanceof view.HTMLElement) || active.closest('[data-rlp-root]') !== event.currentTarget) {
        return;
    }

    if (!active.closest('[data-react-loader-placeholder="true"]') || view.getComputedStyle(active).visibility !== 'hidden') {
        return;
    }

    // Keyboard input can arrive before the browser dispatches animationstart.
    event.preventDefault();
    event.stopPropagation();
    active.blur();
}

function onAnimationStart(event: AnimationEvent<HTMLDivElement>) {
    if (event.animationName === styles.releaseFocus) {
        releaseHiddenFocus(event);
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
        <div
            data-rlp-root=""
            className={classNames}
            style={wrapperStyle}
            onAnimationStartCapture={onAnimationStart}
            onKeyDownCapture={releaseHiddenFocus}
            onBeforeInputCapture={releaseHiddenFocus}
            onPasteCapture={releaseHiddenFocus}
        >
            {children}
        </div>
    );
};

export default ReactLoaderPlaceholder;
