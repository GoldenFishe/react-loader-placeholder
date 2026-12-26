import type {CSSProperties, ReactNode} from 'react';

import {usePlaceholderRef} from './usePlaceholderRef';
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

/**
 * Displays loading placeholders over marked elements without remounting children.
 * The wrapper uses `display: contents` so its children retain their layout.
 *
 * @param props - Placeholder settings and content.
 */
const ReactLoaderPlaceholder = (props: ReactLoaderPlaceholderProps) => {
    const {loading, children, color, disableAnimation, className, style} = props;

    const ref = usePlaceholderRef();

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
        <div data-rlp-root="" ref={ref} className={classNames} style={wrapperStyle}>
            {children}
        </div>
    );
};

export default ReactLoaderPlaceholder;
