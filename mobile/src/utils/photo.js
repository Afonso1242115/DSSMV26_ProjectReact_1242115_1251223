export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_SIDE = 1280;

// Só reduz o lado maior para manter as proporções da fotografia.
export function photoResize(width, height) {
    if (Math.max(width, height) <= MAX_SIDE) return null;
    return width >= height ? { width: MAX_SIDE } : { height: MAX_SIDE };
}

// Verifica o ficheiro convertido antes de o carregar em memória.
export function checkPhotoSize(size) {
    if (!Number.isSafeInteger(size) || size <= 0) throw new Error('A fotografia está vazia ou indisponível.');
    if (size > MAX_PHOTO_BYTES) throw new Error('A fotografia deve ter até 5 MiB.');
}
