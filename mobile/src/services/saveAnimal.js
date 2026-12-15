// Guarda a fotografia antes de ligar o caminho à ficha do animal.
export async function persistAnimal(api, upload, id, body, options = {}) {
    const { requestId, photoUri, removePhoto, previousPath = null } = options;
    if (id === null && requestId && await api.createdWith(requestId)) return;
    let change;
    if (photoUri) change = { previous: previousPath, next: await upload(photoUri) };
    else if (removePhoto) change = { previous: previousPath, next: null };
    if (id === null) await api.create(body, requestId, change?.next ?? null);
    else await api.update(id, body, change);
}
