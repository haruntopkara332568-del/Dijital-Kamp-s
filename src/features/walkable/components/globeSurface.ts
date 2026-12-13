export interface GlobeVec3 {
  x: number;
  y: number;
  z: number;
}

export interface GlobeSurfaceHit {
  lonDeg: number;
  latDeg: number;
  dotLight: number;
}

/**
 * Ekrandaki küre yüzeyi normalini (nz ≥ 0 görünen yüz) enlem/boylama çevirir ve
 * ışıkla yaptığı açıyı verir. Dokunma ile klavye düğmeleri aynı hesabı kullanır.
 */
export function surfaceHitFromNormal(
  normal: GlobeVec3,
  rotY: number,
  rotX: number,
  light: GlobeVec3,
): GlobeSurfaceHit {
  const { x: nx, y: ny, z: nz } = normal;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const y1 = ny * cosX - nz * sinX;
  const z1 = ny * sinX + nz * cosX;
  const lx = nx * cosY + z1 * sinY;
  const lz = -nx * sinY + z1 * cosY;
  const ly = -y1;

  return {
    lonDeg: (Math.atan2(lx, lz) * 180) / Math.PI,
    latDeg: (Math.asin(Math.max(-1, Math.min(1, ly))) * 180) / Math.PI,
    dotLight: nx * light.x + ny * light.y + nz * light.z,
  };
}

/**
 * Görünen yüzde ışığa en çok bakan (side = 1) ya da ışıktan en uzak (side = -1) nokta.
 * Bu nokta görünen yüzün dışında kalıyorsa kenara yakın bir nokta seçilir.
 */
export function visibleNormalFacingLight(light: GlobeVec3, side: 1 | -1): GlobeVec3 {
  const target = { x: light.x * side, y: light.y * side, z: light.z * side };
  const minZ = 0.05;
  if (target.z >= minZ) {
    const len = Math.hypot(target.x, target.y, target.z) || 1;
    return { x: target.x / len, y: target.y / len, z: target.z / len };
  }
  const flat = Math.hypot(target.x, target.y) || 1;
  const scale = Math.sqrt(1 - minZ * minZ) / flat;
  return { x: target.x * scale, y: target.y * scale, z: minZ };
}
