/** Both module formats can be loaded in the same document. Share only identical CSS. */
module.exports = function applyStyles(css, element) {
    const styles = element.ownerDocument.querySelectorAll('style[data-rlp-styles]');
    for (const other of styles) {
        if (other !== element && other.textContent === css) {
            element.remove();
            return;
        }
    }
    element.setAttribute('data-rlp-styles', '');
    element.textContent = css;
};
