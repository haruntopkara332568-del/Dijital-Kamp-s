// Pannellum 2.5.7 (MIT) için projede kullanılan kısmın tür tanımı.
// Kütüphane `window.pannellum` olarak yüklenir.

export interface PannellumHotSpot {
  id?: string;
  pitch: number;
  yaw: number;
  cssClass?: string;
  createTooltipFunc?: (hotSpotDiv: HTMLDivElement, args: unknown) => void;
  createTooltipArgs?: unknown;
}

export interface PannellumSceneConfig {
  type: 'equirectangular';
  panorama: string;
  yaw?: number;
  pitch?: number;
  hfov?: number;
  hotSpots?: PannellumHotSpot[];
  /** Kısmi (düz fotoğraf) görsel: yatay ve dikey kapsama açısı. */
  haov?: number;
  vaov?: number;
  vOffset?: number;
  minYaw?: number;
  maxYaw?: number;
  minPitch?: number;
  maxPitch?: number;
  minHfov?: number;
  maxHfov?: number;
  avoidShowingBackground?: boolean;
}

export interface PannellumConfig extends Partial<PannellumSceneConfig> {
  default?: Record<string, unknown>;
  scenes?: Record<string, PannellumSceneConfig>;
  autoLoad?: boolean;
  showControls?: boolean;
  showFullscreenCtrl?: boolean;
  showZoomCtrl?: boolean;
  keyboardZoom?: boolean;
  mouseZoom?: boolean;
  doubleClickZoom?: boolean;
  draggable?: boolean;
  compass?: boolean;
  minHfov?: number;
  maxHfov?: number;
  minPitch?: number;
  maxPitch?: number;
  friction?: number;
  orientationOnByDefault?: boolean;
  autoRotate?: number;
  crossOrigin?: string;
  backgroundColor?: [number, number, number];
  strings?: Record<string, string>;
}

export interface PannellumViewer {
  addScene(id: string, config: PannellumSceneConfig): PannellumViewer;
  loadScene(id: string, pitch?: number, yaw?: number, hfov?: number): PannellumViewer;
  getScene(): string;
  getConfig(): { scenes?: Record<string, PannellumSceneConfig> };
  getHfov(): number;
  setHfov(hfov: number, animated?: number | boolean): PannellumViewer;
  getYaw(): number;
  getPitch(): number;
  setYaw(yaw: number, animated?: number | boolean): PannellumViewer;
  isOrientationSupported(): boolean;
  isOrientationActive(): boolean;
  startOrientation(): void;
  stopOrientation(): void;
  mouseEventToCoords(event: MouseEvent): [number, number];
  on(event: string, listener: (event?: MouseEvent) => void): PannellumViewer;
  resize(): void;
  destroy(): void;
}

declare global {
  interface Window {
    pannellum?: { viewer(container: HTMLElement, config: PannellumConfig): PannellumViewer };
  }
}
