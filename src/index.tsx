import type {CSSProperties, ReactElement, ReactNode} from 'react';

import styles from './placeholder.module.css';

export interface ReactLoaderPlaceholderProps {
    /** Show overlays on descendants marked with `data-react-loader-placeholder="true"`. */
    loading: boolean;
    /** Content rendered in both states. Changing loading can remount this subtree in 1.x. */
    children: ReactNode;
    /** CSS background for the placeholders. Defaults to an animated gradient. */
    color?: string;
    /** Stop the background animation while keeping the overlays visible. */
    disableAnimation?: boolean;
    /** Additional class applied to the loading wrapper. */
    className?: string;
    /** Inline styles applied to the loading wrapper. */
    style?: CSSProperties;
}

type WrapperStyle = CSSProperties & {
    '--background'?: string;
};

/**
 * Covers marked elements using their `::after` pseudo-element. If it is already
 * in use, mark a wrapper instead. The application controls focus and input.
 *
 * Version 1 renders a div only during loading. Changing loading can reset
 * child state. Keep persistent state above the placeholder.
 *
 * @param props - Placeholder settings and content.
 */
const ReactLoaderPlaceholder = (props: ReactLoaderPlaceholderProps): ReactElement => {
    const {loading, children, color, disableAnimation, className, style} = props;

    if (!loading) {
        return <>{children}</>;
    }

    const classNames = [
        styles.container,
        className,
        disableAnimation && styles.withoutAnimation,
    ].filter(Boolean).join(' ');

    const wrapperStyle: WrapperStyle | undefined = color
        ? {...style, '--background': color}
        : style;

    return (
        <div className={classNames} style={wrapperStyle}>
            {children}
        </div>
    );
};

export default ReactLoaderPlaceholder;
