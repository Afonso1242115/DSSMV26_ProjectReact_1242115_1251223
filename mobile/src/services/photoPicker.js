import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import { checkPhotoSize, photoResize } from '../utils/photo';

const options = { mediaTypes: ['images'], allowsMultipleSelection: false, quality: 1 };

// Converte a imagem escolhida numa cópia JPEG e mantém o original na galeria.
async function prepareSelection(result) {
    if (result.canceled) return null;
    const asset = result.assets?.[0];
    if (!asset?.uri) throw new Error('Não foi possível abrir a imagem.');
    const context = ImageManipulator.manipulate(asset.uri);
    let image;
    try {
        const size = photoResize(asset.width, asset.height);
        if (size) context.resize(size);
        image = await context.renderAsync();
        const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
        checkPhotoSize(new File(saved.uri).size);
        return saved.uri;
    } finally {
        image?.release();
        context.release();
    }
}

// O seletor do sistema dá acesso à imagem escolhida.
export async function chooseGalleryPhoto() {
    return prepareSelection(await ImagePicker.launchImageLibraryAsync(options));
}
