/** `tuz-kristali.glb` dosyasını okur. Dosyayı `scripts/tuz-kristali-modeli.py` ürettiği için yalnız onun yapısı desteklenir. */
export interface CrystalPart {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array;
  color: readonly [number, number, number, number];
  textured: boolean;
}

export interface CrystalModel {
  parts: CrystalPart[];
  /** Yüz dokusu (PNG). */
  texture: Uint8Array;
}

interface Gltf {
  meshes: { primitives: { attributes: Record<string, number>; indices: number; material: number }[] }[];
  materials: { pbrMetallicRoughness: { baseColorFactor: [number, number, number, number]; baseColorTexture?: object } }[];
  accessors: { bufferView: number }[];
  bufferViews: { byteOffset: number; byteLength: number }[];
  images: { bufferView: number }[];
}

export function parseCrystalModel(file: ArrayBuffer): CrystalModel {
  const header = new DataView(file);
  if (header.getUint32(0, true) !== 0x46546c67) throw new Error('Kristal modeli okunamadı.');
  const jsonLength = header.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, jsonLength))) as Gltf;
  const binaryStart = 28 + jsonLength;
  const bytes = (view: number) => {
    const { byteOffset, byteLength } = gltf.bufferViews[view];
    return file.slice(binaryStart + byteOffset, binaryStart + byteOffset + byteLength);
  };
  const floats = (accessor: number) => new Float32Array(bytes(gltf.accessors[accessor].bufferView));

  return {
    parts: gltf.meshes.map(({ primitives: [{ attributes, indices, material }] }) => {
      const { baseColorFactor, baseColorTexture } = gltf.materials[material].pbrMetallicRoughness;
      return {
        positions: floats(attributes.POSITION),
        normals: floats(attributes.NORMAL),
        uvs: floats(attributes.TEXCOORD_0),
        indices: new Uint16Array(bytes(gltf.accessors[indices].bufferView)),
        color: baseColorFactor,
        textured: baseColorTexture !== undefined,
      };
    }),
    texture: new Uint8Array(bytes(gltf.images[0].bufferView)),
  };
}
