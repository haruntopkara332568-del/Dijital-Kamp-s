/** WebXR'ın bu köşede kullanılan kısmının türleri; TypeScript'in tarayıcı türlerinde henüz yoktur. */
export interface XrTransform {
  matrix: Float32Array;
  inverse: XrTransform;
  position: { x: number; y: number; z: number };
}
export interface XrView { projectionMatrix: Float32Array; transform: XrTransform }
export interface XrPose { transform: XrTransform }
export interface XrLayer {
  framebuffer: WebGLFramebuffer | null;
  getViewport: (view: XrView) => { x: number; y: number; width: number; height: number } | null;
}
export interface XrInputSource {
  targetRayMode: string;
  gamepad?: { axes: readonly number[] } | null;
}
export interface XrHitTestSource { cancel: () => void }
export interface XrFrame {
  getViewerPose: (space: object) => (XrPose & { views: readonly XrView[] }) | null | undefined;
  getHitTestResults: (source: XrHitTestSource) => readonly { getPose: (space: object) => XrPose | null | undefined }[];
}
export interface XrSession extends EventTarget {
  inputSources: Iterable<XrInputSource>;
  updateRenderState: (state: { baseLayer: XrLayer }) => void;
  requestReferenceSpace: (type: 'viewer' | 'local') => Promise<object>;
  requestHitTestSource: (options: { space: object; entityTypes?: readonly ('plane' | 'point')[] }) => Promise<XrHitTestSource>;
  requestAnimationFrame: (callback: (time: number, frame: XrFrame) => void) => number;
  end: () => Promise<void>;
}
export interface XrSystem {
  isSessionSupported: (mode: 'immersive-ar') => Promise<boolean>;
  requestSession: (mode: 'immersive-ar', options: object) => Promise<XrSession>;
}
export type XrLayerConstructor = new (session: XrSession, gl: WebGLRenderingContext) => XrLayer;

export function xrSystem(): XrSystem | undefined {
  return (navigator as Navigator & { xr?: XrSystem }).xr;
}
