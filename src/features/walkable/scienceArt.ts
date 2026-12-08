/** Gölge deneyinin görselleri: yükleme ve perdedeki silüetin bir kez hazırlanması. */
import { loadWalkableImage, getLoadedAsset, SCIENCE_ASSET_URLS } from './engine/assetLoader';

export interface ScienceArt {
  /** Kirpinin yumuşatılmış, tek renk silüeti (data URL). */
  silhouette: string;
  /** Silüetin yükseklik / genişlik oranı. */
  ratio: number;
}

const SILHOUETTE_WIDTH = 480;
const SILHOUETTE_COLOR = 'rgb(40, 35, 30)';
let prepared: ScienceArt | null = null;

/**
 * Şeffaflık kanalından silüet çıkarır. Yumuşatma burada bir kez yapılır;
 * sürükleme sırasında hazır görsel yalnız ölçeklenir.
 */
function buildSilhouette(image: HTMLImageElement): ScienceArt {
  const ratio = image.naturalHeight / image.naturalWidth;
  const width = SILHOUETTE_WIDTH;
  const height = Math.round(width * ratio);
  const makeCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas');
    return { canvas, context };
  };

  const flat = makeCanvas();
  flat.context.drawImage(image, 0, 0, width, height);
  flat.context.globalCompositeOperation = 'source-in';
  flat.context.fillStyle = SILHOUETTE_COLOR;
  flat.context.fillRect(0, 0, width, height);

  const soft = makeCanvas();
  soft.context.filter = 'blur(3px)';
  soft.context.drawImage(flat.canvas, 0, 0);
  return { silhouette: soft.canvas.toDataURL('image/png'), ratio };
}

export const preparedScienceArt = () => prepared;

/** Dört görselden biri yüklenemezse reddeder; ekran kodla çizilen görünümde kalır. */
export async function loadScienceArt(): Promise<ScienceArt> {
  if (prepared) return prepared;
  await Promise.all(Object.values(SCIENCE_ASSET_URLS).map(loadWalkableImage));
  const toy = getLoadedAsset(SCIENCE_ASSET_URLS.toy);
  if (!toy) throw new Error(SCIENCE_ASSET_URLS.toy);
  prepared = buildSilhouette(toy);
  return prepared;
}
