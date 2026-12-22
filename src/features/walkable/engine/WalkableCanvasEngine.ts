import type {
  CharacterDirection,
  InteractiveZone,
  NpcCharacter,
  NpcPatrolPhase,
  PlayerCharacter,
  Position,
  SceneObstacle,
  WalkableSceneConfig,
} from '../types';
import { drawCharacter } from './characterRenderer';
import { findPath, DEFAULT_HITBOX, hasLineOfSight, isPositionBlocked, nearestReachablePoint, SCENE_EDGE } from './pathfinding';
import { FEET_OFFSET, ringActivatesAgainstWall } from '@/src/data/interactionPoints';
import { drawZoneDebug, drawZoneRings, isDebugView } from './interactionRings';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';
import { canStartInteraction } from './interactionKeys';

const NPC_APPROACH_REPATH_DISTANCE = 24;
const COMPANION_REPLAN_DISTANCE = 18;
const COMPANION_CLEARANCE = 32;
const COMPANION_BEHIND = 42;
const COMPANION_SIDE = 42;
const DIRECTION_VECTORS: Record<CharacterDirection, Position> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};

type NpcApproach = { destination: Position | null; waypoints: Position[] };
type NpcFollow = {
  plannedAt: Position | null;
  direction: CharacterDirection;
  playerWasMoving: boolean;
  waypoints: Position[];
};

export interface EngineCallbacks {
  onActiveZoneChange: (zone: InteractiveZone | null) => void;
  onSpaceZoneChange?: (zone: InteractiveZone | null) => void;
  onPositionChange?: (pos: Position) => void;
  onDirectionalMove?: (vx: number, vy: number) => boolean;
  onUnreachableTarget?: (pos: Position) => void;
  /** Öğrencinin dokunarak yöneldiği halka; vazgeçince, durunca ya da varınca `null`. */
  onWalkTargetChange?: (zone: InteractiveZone | null) => void;
  onCustomRender?: (ctx: CanvasRenderingContext2D, camera: Position) => void;
  /**
   * Katmanlı ve Derinlik Sıralı (Y-Sorting) Çizim Desteği:
   * 1. onRenderBackground: Zemin, yollar, arka plan surları ve zemin mozaikleri.
   * 2. onRenderEntities: Binalar, ağaçlar, şadırvan haznesi, banklar ve oyuncu karakteri (Y eksenine göre sıralı).
   * 3. onRenderForeground: Ön plan yaprak saçağı, atmosferik ışık demetleri vb.
   */
  onRenderBackground?: (ctx: CanvasRenderingContext2D, camera: Position) => void;
  onRenderEntities?: (
    ctx: CanvasRenderingContext2D,
    player: PlayerCharacter,
    camera: Position,
    npc?: NpcCharacter | null,
  ) => void;
  onRenderForeground?: (ctx: CanvasRenderingContext2D, camera: Position) => void;
  onNpcProximityChange?: (state: {
    inRange: boolean;
    screenPos: Position | null;
    studentScreenPos?: Position | null;
  }) => void;
}

/** Otomatik yürüyüşte köşelerden bırakılan pay (px); sahne `pathClearance` ile değiştirebilir. */
const DEFAULT_PATH_CLEARANCE = 4;
const MAX_PATH_RETRIES = 12;
/** Ekranın bu oranda kenarına dokunmak, sahne o yönde sürüyorsa karakteri biraz daha ileri yürütür. */
const EDGE_TAP_SHARE = 0.12;
const EDGE_TAP_WALK = 120;

export class WalkableCanvasEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: WalkableSceneConfig;
  private callbacks: EngineCallbacks;

  public player: PlayerCharacter;
  public npc: NpcCharacter | null = null;
  public camera: Position = { x: 0, y: 0 };
  public zoom: number = 1;

  private keysDown: Set<string> = new Set();
  private virtualMovement: Position = { x: 0, y: 0 };
  private pathWaypoints: Position[] = [];
  private currentWaypointIndex: number = 0;
  /** Köşeye değince yolun kaç kez yeniden çizildiği; her yeni hedefte sıfırlanır. */
  private pathRetries: number = 0;
  /** Dokunarak ya da Kampüs Rehberi'nden seçilip yürünmekte olan halka. */
  private walkTargetZone: InteractiveZone | null = null;
  private activeZone: InteractiveZone | null = null;
  private activeSpaceZone: InteractiveZone | null = null;

  private npcConfig: NonNullable<WalkableSceneConfig['npc']> | null = null;
  private npcPatrolPhase: NpcPatrolPhase = 'moving_left';
  private npcPauseTimerMs: number = 0;
  private npcInRange: boolean = false;
  private npcApproach: NpcApproach | null = null;
  private npcFollow: NpcFollow | null = null;
  private isNpcTalking: boolean = false;
  private npcEncounterLocked: boolean = false;
  private lastNpcScreenPos: Position | null = null;
  private lastStudentScreenPos: Position | null = null;
  private walkToDoorState: {
    target: Position;
    portalThresholdY: number;
    onArrived: () => void;
    arrived: boolean;
  } | null = null;
  private walkTogetherState: {
    playerTarget: Position;
    npcTarget: Position;
    onArrived: () => void;
    arrived: boolean;
  } | null = null;
  private scriptedWalkState: {
    waypoints: Position[];
    index: number;
    endDirection: CharacterDirection;
    onArrived: () => void;
    arrived: boolean;
  } | null = null;
  private cameraFocus: { x: number; y: number; zoomMultiplier: number } | null = null;
  private cameraTween: {
    fromZoom: number;
    fromX: number;
    fromY: number;
    startMs: number;
    durationMs: number;
  } | null = null;

  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private isInputDisabled: boolean = false;
  private animFrameId: number | null = null;
  private lastTime: number = 0;

  private readonly reducedMotion: MediaQueryList | undefined;

  constructor(
    canvas: HTMLCanvasElement,
    config: WalkableSceneConfig,
    callbacks: EngineCallbacks,
    initialPosition?: Position,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context oluşturulamadı.');
    }
    this.ctx = context;
    this.config = config;
    this.reducedMotion = typeof window !== 'undefined'
      ? reducedMotionQuery()
      : undefined;
    this.callbacks = callbacks ?? {};

    const spawnX = initialPosition?.x ?? config.playerSpawn.x;
    const spawnY = initialPosition?.y ?? config.playerSpawn.y;

    this.player = {
      x: spawnX,
      y: spawnY,
      width: 22,
      height: 28,
      direction: 'down',
      state: 'idle',
      speed: 160, // piksel / saniye
      walkFrame: 0,
      grade: 4,
    };

    if (config.npc) {
      this.npcConfig = config.npc;
      const initialDirection =
        config.npcInitialDirection ?? config.npc.patrol?.initialDirection ?? 'up';
      this.npcPatrolPhase =
        config.npc.patrol?.initialDirection === 'right' ? 'moving_right' : 'moving_left';
      this.npc = {
        id: config.npc.id,
        name: config.npc.name,
        x: config.npc.startPosition.x,
        y: config.npc.startPosition.y,
        width: config.npc.width,
        height: config.npc.height,
        direction: initialDirection,
        state: 'idle',
        speed: config.npc.speed,
        walkFrame: 0,
        visible: config.isNpcVisible ? config.isNpcVisible() : true,
      };
    }

    if (this.npc && config.npcFollowsPlayer) {
      this.npcFollow = { plannedAt: null, direction: this.player.direction, playerWasMoving: false, waypoints: [] };
    }

    this.setupListeners();
    this.updateCamera(true);
  }

  private setupListeners() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  public destroy() {
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      // Sekme arka plandayken rAF döngüsünü durdurarak CPU tüketimini sıfırla
      if (this.animFrameId !== null) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }
    } else {
      // Sekme tekrar öne geldiğinde delta sıçramalarını önleyerek güvenle devam et
      if (this.isRunning && !this.isPaused && this.animFrameId === null) {
        this.lastTime = performance.now();
        this.animFrameId = requestAnimationFrame(this.loop);
      }
    }
  };

  /**
   * Oyun motorunu duraklatır (Örn: Akıllı Tahta veya modal açıldığında).
   * Animasyon döngüsünü tamamen durdurur (cancelAnimationFrame) ve basılı tuşları temizler.
   */
  public pause() {
    this.isPaused = true;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.keysDown.clear();
    this.virtualMovement = { x: 0, y: 0 };
    this.clearPath();
    this.player.state = 'idle';
    this.player.walkFrame = 0;
    this.render();
  }

  /**
   * Duraklatılan motoru güvenli biçimde yeniden etkinleştirir.
   * Animasyon döngüsünü zaman sıçraması (delta spike) olmadan yeniden başlatır.
   */
  public resume() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.lastTime = performance.now(); // Büyük delta sıçramalarını önle
    if (this.isRunning && this.animFrameId === null) {
      this.animFrameId = requestAnimationFrame(this.loop);
    }
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  public setInputDisabled(disabled: boolean) {
    this.isInputDisabled = disabled;
    if (disabled) {
      this.keysDown.clear();
      this.virtualMovement = { x: 0, y: 0 };
      this.clearPath();
      this.player.state = 'idle';
      this.player.walkFrame = 0;
    }
  }

  public getInputDisabled(): boolean {
    return this.isInputDisabled;
  }

  public isAnimFrameActive(): boolean {
    return this.animFrameId !== null;
  }

  public getPosition(): Position {
    return { x: this.player.x, y: this.player.y };
  }

  public setPosition(pos: Position) {
    this.player.x = Math.max(SCENE_EDGE.x, Math.min(this.config.width - SCENE_EDGE.x, pos.x));
    this.player.y = Math.max(SCENE_EDGE.y, Math.min(this.config.height - SCENE_EDGE.y, pos.y));
    this.updateCamera(true);
    this.checkInteractiveZones();
  }

  /**
   * Ekran boyutu değiştiğinde canvas boyutunu, ölçeği (zoom) ve kamerayı günceller.
   */
  public updateDimensions(width: number, height: number) {
    const cover = this.config.cameraFrame?.fit === 'cover';
    this.canvas.width = Math.max(cover ? 1 : 320, width);
    this.canvas.height = Math.max(cover ? 1 : 240, height);
    this.updateCamera(true);
    this.checkNpcProximity();
    if (this.isRunning) {
      this.render();
    }
  }

  /**
   * NPC konuşma durumunu ayarlar; konuşma sırasında NPC durur ve öğrenciye döner.
   */
  public setNpcTalking(talking: boolean) {
    this.isNpcTalking = talking;
    if (!this.npc) return;

    if (talking) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.faceNpcTowardPlayer();
    } else if (!this.npcEncounterLocked) {
      if (this.npcPatrolPhase === 'moving_left') {
        this.npc.direction = 'left';
      } else if (this.npcPatrolPhase === 'moving_right') {
        this.npc.direction = 'right';
      }
    }

    if (this.isRunning) {
      this.render();
    }
  }

  public startEncounterApproach() {
    if (this.npc && !this.npcEncounterLocked && !this.npcApproach) {
      this.npcApproach = { destination: null, waypoints: [] };
    }
  }

  /**
   * Karşılaşma başladığında iki karakteri durdurur, yüzlerini birbirine döndürür
   * ve öğrenci kontrollerini kilitler.
   */
  public startEncounterFacing() {
    this.npcApproach = null;
    this.npcEncounterLocked = true;
    this.walkToDoorState = null;
    this.walkTogetherState = null;
    this.isNpcTalking = true;
    this.setInputDisabled(true);

    if (this.npc) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.faceNpcTowardPlayer();
    }
    this.facePlayerTowardNpc();
    this.checkNpcProximity();

    if (this.isRunning) {
      this.render();
    }
  }

  /**
   * İç mekânda öğrenci ve Alex'i yan yana kısa bir mesafe birlikte ilerletir;
   * hedeflere ulaşınca callback çağırır.
   */
  public startWalkTogether(
    playerTarget: Position,
    npcTarget: Position,
    onArrived: () => void,
  ) {
    this.npcApproach = null;
    this.walkToDoorState = null;
    this.npcEncounterLocked = true;
    this.isNpcTalking = false;
    this.setInputDisabled(true);
    this.clearPath();
    this.player.state = 'walk';
    if (this.npc && this.npc.visible) {
      this.npc.state = 'walk';
    }
    this.walkTogetherState = {
      playerTarget,
      npcTarget,
      onArrived,
      arrived: false,
    };
  }

  /**
   * Diyaloglar bitince öğrenciyi hedef kapıya yürütür, turisti de sabit ofsetle takip ettirir.
   */
  public startWalkToDoor(target: Position, portalThresholdY: number, onArrived: () => void) {
    this.npcEncounterLocked = true;
    this.isNpcTalking = false;
    this.setInputDisabled(true);

    // Sağ/sol cephe duvar köşelerine (y <= portalThresholdY) takılmamak için önce kapı önü merkez
    // eksenine (x = target.x, y >= portalThresholdY + 28), ardından kapı içine (target) yürü.
    const approachY = Math.max(portalThresholdY + 28, Math.min(this.player.y, portalThresholdY + 68));
    if (Math.abs(this.player.x - target.x) > 12 || this.player.y > portalThresholdY + 24) {
      this.pathWaypoints = [{ x: target.x, y: approachY }, target];
    } else {
      this.pathWaypoints = [target];
    }
    this.currentWaypointIndex = 0;
    this.player.state = 'walk';
    if (this.npc && this.npc.visible) {
      this.npc.state = 'walk';
      this.npc.speed = this.player.speed;
    }
    this.walkToDoorState = {
      target,
      portalThresholdY,
      onArrived,
      arrived: false,
    };
  }

  /**
   * Mevcut A* yol bulmayla öğrenciyi hedef noktaya yürütür (yürürken oyuncu kontrolü kilitlenir).
   */
  public startScriptedWalk(
    target: Position,
    endDirection: CharacterDirection,
    onArrived: () => void,
  ) {
    this.setInputDisabled(true);
    this.clearPath();
    const clearance = this.config.pathClearance ?? 0;
    const hitbox = clearance > 0
      ? {
          width: DEFAULT_HITBOX.width + clearance * 2,
          height: DEFAULT_HITBOX.height + clearance * 2,
          offsetY: DEFAULT_HITBOX.offsetY - clearance,
        }
      : DEFAULT_HITBOX;
    const path = findPath({ x: this.player.x, y: this.player.y }, target, this.config, hitbox)
      ?? findPath({ x: this.player.x, y: this.player.y }, target, this.config, DEFAULT_HITBOX)
      ?? [target];
    this.scriptedWalkState = {
      waypoints: path,
      index: 0,
      endDirection,
      onArrived,
      arrived: false,
    };
  }

  public cancelScriptedWalk() {
    this.scriptedWalkState = null;
  }

  /**
   * Kamerayı sahne içinde belirli bir noktaya yumuşakça yakınlaştırır veya normal hâline döndürür.
   * prefers-reduced-motion açıksa geçiş anlıktır.
   */
  public setCameraFocus(
    focus: { x: number; y: number; zoomMultiplier: number } | null,
    durationMs = 600,
  ) {
    const reduced =
      typeof window !== 'undefined' &&
      reducedMotionQuery().matches;
    this.cameraFocus = focus;
    if (reduced || durationMs <= 0) {
      this.cameraTween = null;
      this.updateCamera(true);
    } else {
      this.cameraTween = {
        fromZoom: this.zoom,
        fromX: this.camera.x,
        fromY: this.camera.y,
        startMs: performance.now(),
        durationMs,
      };
    }
    if (this.isRunning) {
      this.render();
    }
  }

  /** Ekran (client) koordinatlarını mevcut kamera ve ölçeğe göre sahne dünya koordinatına çevirir. */
  public clientToWorld(clientX: number, clientY: number): Position {
    const rect = this.canvas.getBoundingClientRect();
    const canvasX = ((clientX - rect.left) / Math.max(1, rect.width)) * this.canvas.width;
    const canvasY = ((clientY - rect.top) / Math.max(1, rect.height)) * this.canvas.height;
    return {
      x: canvasX / this.zoom + this.camera.x,
      y: canvasY / this.zoom + this.camera.y,
    };
  }

  /**
   * Karşılaşma durumunu sıfırlar ve kontrolleri/devriyeyi normale döndürür.
   */
  public stopEncounterControl() {
    this.npcApproach = null;
    if (this.npc) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
    }
    this.npcEncounterLocked = false;
    this.walkToDoorState = null;
    this.walkTogetherState = null;
    if (this.npcFollow) {
      this.npcFollow.plannedAt = null;
      this.npcFollow.waypoints = [];
      this.npcFollow.playerWasMoving = false;
      this.npcFollow.direction = this.player.direction;
    }
    this.npcInRange = false;
    this.lastNpcScreenPos = null;
    this.lastStudentScreenPos = null;
    this.setNpcTalking(false);
    this.setInputDisabled(false);
  }

  /**
   * Öğrenci ve NPC'nin tuval üzerindeki ekran koordinatlarını (balon yerleşimi için) döndürür.
   */
  public getEntityScreenPositions(): { student: Position | null; npc: Position | null } {
    return {
      student: this.computeWorldEntityScreenPos(this.player.x, this.player.y, 67),
      npc:
        this.npc && this.npc.visible
          ? this.computeWorldEntityScreenPos(this.npc.x, this.npc.y, this.npc.height)
          : null,
    };
  }

  public updateWalkableArea(area: readonly Position[], obstacles?: SceneObstacle[]) {
    this.config.walkableArea = area;
    if (obstacles) this.config.obstacles = obstacles;
    this.clearPath();
  }

  /**
   * Etkileşim bölgelerini günceller ve mevcut aktif bölgeyi yeniler.
   */
  public updateInteractiveZones(zones: InteractiveZone[]) {
    this.config.interactiveZones = zones;
    this.checkInteractiveZones();
  }

  /**
   * Sahne engellerini dinamik olarak günceller (ör. köşk kapısı açıldığında iç mekânı yürüyüşe açar).
   */
  public updateObstacles(obstacles: SceneObstacle[]) {
    this.config.obstacles = obstacles;
  }

  /**
   * Çocuk bir etkinliğin, diyaloğun veya konuşma balonunun ortasında mı (mola kartı bu sırada ertelenir):
   * motor duraklatılmış, girdi kilitli, bir karakter konuşuyor ya da birlikte yürünüyor.
   */
  public isBusyForBreak(): boolean {
    return this.isPaused || this.isInputDisabled || this.isNpcTalking || this.walkTogetherState !== null;
  }

  private isInputFocused(): boolean {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable) return true;
    // Ok tuşlarını kendisi kullanan bir grup (ör. meslek seçimi) odaktayken yürüme tuşları ona bırakılır
    return typeof el.closest === 'function' && el.closest('[data-captures-arrow-keys]') !== null;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    // Modal açıkken veya metin kutusundayken girdileri işleme
    if (this.isPaused || this.isInputDisabled || this.isInputFocused()) return;

    const key = e.key.toLowerCase();

    // Etkileşim tuşları E, Enter ve Boşluk (Konuşma balonu açıkken Boşluk konuşma balonuna kalır;
    // odak düğme, form alanı veya diyalogdayken Enter/Boşluk o öğenin kendi işine bırakılır).
    const zone = key === ' ' && this.callbacks.onSpaceZoneChange ? this.activeSpaceZone : this.activeZone;
    const canInteract = canStartInteraction({
      key,
      interactionKey: zone?.interactionKey,
      npcTalking: this.isNpcTalking,
      focusTarget: document.activeElement,
    });
    if (zone && canInteract) {
      e.preventDefault();
      if (!e.repeat || (!zone.interactionKey && !this.config.ignoreInteractionKeyRepeat)) zone.action();
      return;
    }

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
      e.preventDefault();
      this.keysDown.add(key);
      // Klavye hareketine başlandığında otomatik yol bulma rotası iptal edilir
      this.clearPath();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    if (this.isPaused || this.isInputDisabled) return;
    const key = e.key.toLowerCase();
    this.keysDown.delete(key);
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.isPaused || this.isInputDisabled || e.button !== 0) return; // Yalnızca sol tık ve aktif durumda

    const rect = this.canvas.getBoundingClientRect();
    const rectW = rect.width || this.canvas.width || 800;
    const rectH = rect.height || this.canvas.height || 600;

    // CSS ölçekleme (Responsive / devicePixelRatio) oranlarını hesaba kat
    const scaleX = rectW > 0 ? this.canvas.width / rectW : 1;
    const scaleY = rectH > 0 ? this.canvas.height / rectH : 1;

    const clickX = (e.clientX - (rect.left || 0)) * scaleX;
    const clickY = (e.clientY - (rect.top || 0)) * scaleY;

    // Ekran koordinatını kamera ölçeği (zoom) ve kaydırmasıyla dünya koordinatına çevir
    const { zoom, offsetX, offsetY } = this.getRenderTransform();
    const worldX = (clickX - offsetX) / zoom;
    const worldY = (clickY - offsetY) / zoom;
    const clickedPosition = { x: worldX, y: worldY - FEET_OFFSET };
    const tapped = this.config.interactiveZones.find((zone) =>
      (zone.walkTarget || zone.ring) && (zone.tapArea
        ? zone.tapArea(clickedPosition)
        : zone.canInteractAt?.(clickedPosition) !== false &&
          zone.distanceTo && zone.distanceTo(clickedPosition) <= zone.radius),
    );
    if (tapped) {
      this.walkToZone(tapped);
    } else {
      // Ayaklar dokunulan yere basar; kapalı bir yere dokunulduysa en yakın açık noktaya yürünür.
      this.walkNear(this.pastScreenEdge(clickedPosition, clickX, clickY), { x: worldX, y: worldY });
    }
  };

  /**
   * Hedefi ekranın dışında kalan öğrenci kenara dokunarak o yöne yürür. Yalnız dokunulan yerden düz
   * gidilebilen açık zeminde ve sahnenin görünmeyen kısmı kadar ilerletir.
   */
  private pastScreenEdge(target: Position, clickX: number, clickY: number): Position {
    const { zoom, offsetX, offsetY } = this.getRenderTransform();
    const { width, height, obstacles, walkableArea, walkableMask } = this.config;
    const push = (click: number, view: number, offset: number, size: number) => {
      if (click > view * (1 - EDGE_TAP_SHARE)) return Math.min(EDGE_TAP_WALK, Math.max(0, (size * zoom + offset - view) / zoom));
      if (click < view * EDGE_TAP_SHARE) return -Math.min(EDGE_TAP_WALK, Math.max(0, -offset / zoom));
      return 0;
    };
    const dx = push(clickX, this.canvas.width, offsetX, width);
    const dy = push(clickY, this.canvas.height, offsetY, height);
    if (dx === 0 && dy === 0) return target;
    for (let share = 1; share > 0; share -= 0.2) {
      const point = { x: target.x + dx * share, y: target.y + dy * share };
      if (hasLineOfSight(target, point, obstacles, width, height, DEFAULT_HITBOX, 6, walkableArea, walkableMask)) return point;
    }
    return target;
  }

  /** Halkanın ortasına yürütür. Kampüs Rehberi'nde seçilen bina da bu yolla açılır. */
  public walkToZone(zone: InteractiveZone | string) {
    if (this.isPaused || this.isInputDisabled) return;
    const next = typeof zone === 'string' ? this.config.interactiveZones.find(({ id }) => id === zone) : zone;
    const target = next?.walkTarget ?? (next?.ring ? { x: next.ring.x, y: next.ring.y - FEET_OFFSET } : undefined);
    if (!next || !target) return;
    if (this.planPath(target)) {
      this.setWalkTargetZone(next);
    } else {
      this.callbacks.onUnreachableTarget?.(target);
    }
  }

  private setWalkTargetZone(zone: InteractiveZone | null) {
    if (this.walkTargetZone?.id === zone?.id) return;
    this.walkTargetZone = zone;
    this.callbacks.onWalkTargetChange?.(zone);
  }

  /** Dokunulan yere, orası kapalıysa ulaşılabilen en yakın noktaya yürür. */
  private walkNear(target: Position, tapped: Position) {
    this.setWalkTargetZone(null);
    if (this.planPath(target)) return;
    const nearest = nearestReachablePoint(this.getPosition(), target, this.config);
    if (nearest && this.planPath(nearest)) return;
    this.callbacks.onUnreachableTarget?.(tapped);
  }

  /**
   * Karakteri A* yol bulma algoritmasıyla engellerin etrafından hedefe yönlendirir.
   */
  public navigateWalkToTarget(targetX: number, targetY: number) {
    this.setWalkTargetZone(null);
    if (!this.planPath({ x: targetX, y: targetY })) {
      this.callbacks.onUnreachableTarget?.({ x: targetX, y: targetY });
    }
  }

  /** Hedefe yol çizer; yol yoksa eski yolu bozmadan `false` döner. */
  private planPath(goal: Position): boolean {
    const path = this.computePath(goal);
    if (!path) return false;
    this.pathWaypoints = path;
    this.currentWaypointIndex = 0;
    this.pathRetries = 0;
    return true;
  }

  private computePath(goal: Position): Position[] | null {
    // Sahne sınırları dışındaysa sınıra çek
    const target = {
      x: Math.max(SCENE_EDGE.x, Math.min(this.config.width - SCENE_EDGE.x, goal.x)),
      y: Math.max(SCENE_EDGE.y, Math.min(this.config.height - SCENE_EDGE.y, goal.y)),
    };
    const origin = { x: this.player.x, y: this.player.y };
    // Köşelerden pay bırakılır; dar geçitte veya duvar dibindeki hedefte paysız yol denenir.
    const clearance = this.config.pathClearance ?? DEFAULT_PATH_CLEARANCE;
    const path = findPath(origin, target, this.config, {
      width: DEFAULT_HITBOX.width + clearance * 2,
      height: DEFAULT_HITBOX.height + clearance * 2,
      offsetY: DEFAULT_HITBOX.offsetY - clearance,
    }) ?? findPath(origin, target, this.config, DEFAULT_HITBOX);
    return path && path.length > 0 ? path : null;
  }

  /**
   * Testler ve doğrudan hedefleme için rota belirleme.
   */
  public setTarget(x: number, y: number) {
    this.navigateWalkToTarget(x, y);
  }

  public getPathWaypoints(): readonly Position[] {
    return this.pathWaypoints;
  }

  public clearPath() {
    this.pathWaypoints = [];
    this.currentWaypointIndex = 0;
    this.setWalkTargetZone(null);
  }

  public setVirtualDirection(vx: number, vy: number) {
    if (this.isPaused || this.isInputDisabled) return;
    this.virtualMovement = { x: vx, y: vy };
    if (vx !== 0 || vy !== 0) {
      this.clearPath();
    }
  }

  /**
   * Oyuncunun aktif hareketini, sanal yönlendirmesini ve hedeflerini sıfırlar.
   */
  public stopMoving() {
    this.player.state = 'idle';
    this.virtualMovement = { x: 0, y: 0 };
    this.clearPath();
  }

  public triggerActiveInteraction(key?: 'space') {
    if (this.isPaused || this.isInputDisabled) return;
    const zone = key === 'space' ? this.activeSpaceZone : this.activeZone;
    zone?.action();
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.render();
    if (this.animFrameId === null) {
      this.animFrameId = requestAnimationFrame(this.loop);
    }
  }

  private loop = (currentTime: number) => {
    if (!this.isRunning || this.isPaused) {
      this.animFrameId = null;
      return;
    }

    const delta = Math.min((currentTime - this.lastTime) / 1000, 0.1); // Maksimum 100ms delta
    this.lastTime = currentTime;

    this.update(delta);
    this.render();

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(delta: number) {
    if (this.walkToDoorState && !this.walkToDoorState.arrived) {
      this.updateWalkToDoor(delta);
      return;
    }

    if (this.walkTogetherState && !this.walkTogetherState.arrived) {
      this.updateWalkTogether(delta);
      return;
    }

    if (this.scriptedWalkState && !this.scriptedWalkState.arrived) {
      this.updateScriptedWalk(delta);
      return;
    }

    if (this.isInputDisabled) {
      this.player.state = 'idle';
      this.player.walkFrame = 0;
      this.updateCamera();
      this.checkNpcProximity();
      return;
    }

    let vx = 0;
    let vy = 0;
    let remaining = Infinity;
    let arrivedZone: InteractiveZone | null = null;

    // 1. Klavye kontrolleri
    if (this.keysDown.has('arrowleft') || this.keysDown.has('a')) vx -= 1;
    if (this.keysDown.has('arrowright') || this.keysDown.has('d')) vx += 1;
    if (this.keysDown.has('arrowup') || this.keysDown.has('w')) vy -= 1;
    if (this.keysDown.has('arrowdown') || this.keysDown.has('s')) vy += 1;

    // 2. Sanal dokunmatik kontroller
    if (vx === 0 && vy === 0) {
      vx = this.virtualMovement.x;
      vy = this.virtualMovement.y;
    }

    if (this.callbacks.onDirectionalMove?.(vx, vy)) return;

    // 3. Otomatik yol bulma rotasını takip et
    if (vx === 0 && vy === 0 && this.currentWaypointIndex < this.pathWaypoints.length) {
      const target = this.pathWaypoints[this.currentWaypointIndex];
      const dx = target.x - this.player.x;
      const dy = target.y - this.player.y;
      const dist = Math.hypot(dx, dy);

      // Ara noktalara tam varılır: erken dönmek köşeye çarptırıyordu.
      const isLast = this.currentWaypointIndex === this.pathWaypoints.length - 1;
      if (dist < (isLast ? 6 : 1)) {
        // Ara noktaya ulaşıldı, bir sonrakine geç
        this.currentWaypointIndex++;
        if (this.currentWaypointIndex >= this.pathWaypoints.length) {
          arrivedZone = this.walkTargetZone;
          this.clearPath();
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
        remaining = dist;
      }
    }

    // Çapraz hareket hızını normalleştir (Diagonal speed clamp)
    const len = Math.hypot(vx, vy);
    if (len > 0) {
      // Yavaş bir karede uzun adım ara noktayı aşmasın.
      const speed = delta > 0 ? Math.min(this.player.speed, remaining / delta) : this.player.speed;
      vx = (vx / len) * speed;
      vy = (vy / len) * speed;

      this.player.state = 'walk';
      this.player.walkFrame += delta * 6.5; // Adım ritmi (Aşama 4.5: Yürüyüş hızıyla tam senkron)

      // Yön belirleme (Aşama 4.5: Çapraz hareketlerde yön titremesini önleyen histerezis eşiği)
      const absX = Math.abs(vx);
      const absY = Math.abs(vy);
      if (absX > absY * 1.15) {
        this.player.direction = (vx > 0 ? 'right' : 'left') as CharacterDirection;
      } else if (absY > absX * 1.15) {
        this.player.direction = (vy > 0 ? 'down' : 'up') as CharacterDirection;
      }
    } else {
      this.player.state = 'idle';
      this.player.walkFrame = 0;
    }

    // 4. Çarpışma algılama ve hareket uygulama
    const { x: previousX, y: previousY } = this.player;
    this.movePlayerWithCollision(vx * delta, vy * delta);
    const playerMoved = this.player.x !== previousX || this.player.y !== previousY;

    // 5. Kamera, NPC hareketi ve etkileşim bölgelerini güncelle
    this.updateCamera();
    this.updateNpc(delta, playerMoved);
    this.checkInteractiveZones();

    if (this.callbacks.onPositionChange) {
      this.callbacks.onPositionChange({ x: this.player.x, y: this.player.y });
    }

    if (arrivedZone?.enterOnArrival && this.activeZone?.id === arrivedZone.id) this.activeZone.action();
  }

  private updateWalkToDoor(delta: number) {
    const walkState = this.walkToDoorState;
    if (!walkState || walkState.arrived) return;

    let vx = 0;
    let vy = 0;
    while (this.currentWaypointIndex < this.pathWaypoints.length) {
      const waypoint = this.pathWaypoints[this.currentWaypointIndex];
      const dx = waypoint.x - this.player.x;
      const dy = waypoint.y - this.player.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 6) {
        this.player.x = waypoint.x;
        this.player.y = waypoint.y;
        this.currentWaypointIndex++;
      } else {
        vx = dx / dist;
        vy = dy / dist;
        break;
      }
    }

    const len = Math.hypot(vx, vy);
    if (len > 0) {
      const stepDist = this.player.speed * delta;
      const nextX = this.player.x + (vx / len) * stepDist;
      const nextY = this.player.y + (vy / len) * stepDist;

      this.player.state = 'walk';
      this.player.walkFrame += delta * 6.5;

      const absX = Math.abs(vx);
      const absY = Math.abs(vy);
      if (absX > absY * 1.15) {
        this.player.direction = (vx > 0 ? 'right' : 'left') as CharacterDirection;
      } else if (absY > absX * 1.15) {
        this.player.direction = (vy > 0 ? 'down' : 'up') as CharacterDirection;
      }

      // Rotayı silmeden güvenli eksen kaydırmalı ilerleme
      if (!this.checkObstacleCollision(nextX, this.player.y)) {
        this.player.x = Math.max(SCENE_EDGE.x, Math.min(this.config.width - SCENE_EDGE.x, nextX));
      }
      if (!this.checkObstacleCollision(this.player.x, nextY)) {
        this.player.y = Math.max(SCENE_EDGE.y, Math.min(this.config.height - SCENE_EDGE.y, nextY));
      } else if (this.player.y <= walkState.portalThresholdY + 12) {
        this.player.y = Math.max(walkState.portalThresholdY + 14, this.player.y);
      }
    } else {
      this.player.state = 'idle';
      this.player.walkFrame = 0;
      this.player.direction = 'up';
    }

    // Turisti öğrenciyle aynı hızda, ~1 öğrenci boyu ofsetle kapı merkez eksenine ve eşiğine yürüt
    const npcGoalY = walkState.target.y + 36;
    if (this.npc && this.npc.visible) {
      this.npc.speed = this.player.speed;
      const doorX = walkState.target.x;
      const thresholdY = walkState.portalThresholdY;

      let followTarget: Position;
      if (Math.abs(this.npc.x - doorX) > 14 && this.npc.y > thresholdY + 10) {
        followTarget = {
          x: doorX,
          y: Math.max(thresholdY + 34, Math.min(this.npc.y, thresholdY + 72)),
        };
      } else {
        followTarget = {
          x: doorX,
          y: Math.max(npcGoalY, this.player.y + 36),
        };
      }

      const ndx = followTarget.x - this.npc.x;
      const ndy = followTarget.y - this.npc.y;
      const ndist = Math.hypot(ndx, ndy);
      const step = this.player.speed * delta;

      if (ndist > 4 && step > 0) {
        const moveRatio = Math.min(1, step / ndist);
        const nextNpcX = this.npc.x + ndx * moveRatio;
        const nextNpcY = this.npc.y + ndy * moveRatio;

        const currentDistToPlayer = Math.hypot(this.npc.x - this.player.x, this.npc.y - this.player.y);
        const nextDistToPlayer = Math.hypot(nextNpcX - this.player.x, nextNpcY - this.player.y);
        if (nextDistToPlayer >= 36 || nextDistToPlayer >= currentDistToPlayer) {
          this.npc.x = nextNpcX;
          this.npc.y = nextNpcY;
          this.npc.state = 'walk';
          this.npc.walkFrame += delta * 6.5;

          const absNX = Math.abs(ndx);
          const absNY = Math.abs(ndy);
          if (absNX > absNY * 1.15) {
            this.npc.direction = ndx >= 0 ? 'right' : 'left';
          } else if (absNY > absNX * 1.15) {
            this.npc.direction = ndy >= 0 ? 'down' : 'up';
          }
        } else {
          this.npc.state = 'walk';
          this.npc.walkFrame += delta * 4.5;
        }
      } else {
        this.npc.state = 'idle';
        this.npc.walkFrame = 0;
        this.npc.direction = 'up';
      }
    }

    this.updateCamera();
    this.checkNpcProximity();
    if (this.callbacks.onPositionChange) {
      this.callbacks.onPositionChange({ x: this.player.x, y: this.player.y });
    }

    const playerReached =
      Math.hypot(walkState.target.x - this.player.x, walkState.target.y - this.player.y) <= 12;
    const npcReached =
      !this.npc ||
      !this.npc.visible ||
      Math.hypot(walkState.target.x - this.npc.x, npcGoalY - this.npc.y) <= 24;

    if (playerReached && npcReached) {
      this.player.state = 'idle';
      this.player.walkFrame = 0;
      this.player.direction = 'up';
      if (this.npc) {
        this.npc.state = 'idle';
        this.npc.walkFrame = 0;
        this.npc.direction = 'up';
      }
      walkState.arrived = true;
      this.walkToDoorState = null;
      walkState.onArrived();
    }
  }

  private updateWalkTogether(delta: number) {
    const walkState = this.walkTogetherState;
    if (!walkState || walkState.arrived) return;

    const strollSpeed = 100;
    const step = strollSpeed * delta;

    // 1. Öğrenciyi hedef noktaya yürüt
    const pDx = walkState.playerTarget.x - this.player.x;
    const pDy = walkState.playerTarget.y - this.player.y;
    const pDist = Math.hypot(pDx, pDy);
    const playerReached = pDist <= step || pDist <= 3;

    if (playerReached) {
      this.player.x = walkState.playerTarget.x;
      this.player.y = walkState.playerTarget.y;
      this.player.state = 'idle';
      this.player.walkFrame = 0;
    } else {
      this.player.x += (pDx / pDist) * step;
      this.player.y += (pDy / pDist) * step;
      this.player.state = 'walk';
      this.player.walkFrame += delta * 6.5;
      this.player.direction =
        Math.abs(pDx) >= Math.abs(pDy) ? (pDx >= 0 ? 'right' : 'left') : pDy >= 0 ? 'down' : 'up';
    }

    // 2. Alex'i yanındaki hedef noktaya yürüt
    let npcReached = true;
    if (this.npc && this.npc.visible) {
      const nDx = walkState.npcTarget.x - this.npc.x;
      const nDy = walkState.npcTarget.y - this.npc.y;
      const nDist = Math.hypot(nDx, nDy);
      npcReached = nDist <= step || nDist <= 3;

      if (npcReached) {
        this.npc.x = walkState.npcTarget.x;
        this.npc.y = walkState.npcTarget.y;
        this.npc.state = 'idle';
        this.npc.walkFrame = 0;
      } else {
        this.npc.x += (nDx / nDist) * step;
        this.npc.y += (nDy / nDist) * step;
        this.npc.state = 'walk';
        this.npc.walkFrame += delta * 5.2;
        this.npc.direction =
          Math.abs(nDx) >= Math.abs(nDy) ? (nDx >= 0 ? 'right' : 'left') : nDy >= 0 ? 'down' : 'up';
      }
    }

    this.updateCamera();
    this.checkNpcProximity();

    if (playerReached && npcReached) {
      walkState.arrived = true;
      this.walkTogetherState = null;
      walkState.onArrived();
    }
  }

  private updateScriptedWalk(delta: number) {
    const walkState = this.scriptedWalkState;
    if (!walkState || walkState.arrived) return;

    const target = walkState.waypoints[walkState.index];
    if (!target) {
      walkState.arrived = true;
      this.scriptedWalkState = null;
      this.player.state = 'idle';
      this.player.walkFrame = 0;
      this.player.direction = walkState.endDirection;
      walkState.onArrived();
      return;
    }

    const dx = target.x - this.player.x;
    const dy = target.y - this.player.y;
    const dist = Math.hypot(dx, dy);
    const step = this.player.speed * delta;

    if (dist <= step || dist <= 4) {
      this.player.x = target.x;
      this.player.y = target.y;
      walkState.index += 1;
      if (walkState.index >= walkState.waypoints.length) {
        walkState.arrived = true;
        this.scriptedWalkState = null;
        this.player.state = 'idle';
        this.player.walkFrame = 0;
        this.player.direction = walkState.endDirection;
        this.updateCamera();
        walkState.onArrived();
        return;
      }
    } else {
      this.player.x += (dx / dist) * step;
      this.player.y += (dy / dist) * step;
      this.player.state = 'walk';
      this.player.walkFrame += delta * 6.5;
      this.player.direction =
        Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
    }

    this.updateCamera();
  }

  private movePlayerWithCollision(dx: number, dy: number) {
    if (dx === 0 && dy === 0) return;
    if (this.pathWaypoints.length > 0) {
      this.followPathStep(dx, dy);
      return;
    }

    // X ekseninde hareket denemesi
    const targetX = this.player.x + dx;
    if (!this.checkObstacleCollision(targetX, this.player.y) && !this.isCompanionBlockingPlayer(targetX, this.player.y)) {
      this.player.x = Math.max(SCENE_EDGE.x, Math.min(this.config.width - SCENE_EDGE.x, targetX));
    }

    // Y ekseninde hareket denemesi (duvar boyunca kayma / sliding)
    const targetY = this.player.y + dy;
    if (!this.checkObstacleCollision(this.player.x, targetY) && !this.isCompanionBlockingPlayer(this.player.x, targetY)) {
      this.player.y = Math.max(SCENE_EDGE.y, Math.min(this.config.height - SCENE_EDGE.y, targetY));
    }
  }

  /**
   * Çizilen yolda bir adım. Karakter köşeye değerse yol silinmez: engel boyunca kayar ve hedefe bulunduğu
   * yerden yeni yol çizilir. Yalnız ilerleme olanağı kalmazsa durur.
   */
  private followPathStep(dx: number, dy: number) {
    const { x, y } = this.player;
    const canStand = (nextX: number, nextY: number) =>
      !this.checkObstacleCollision(nextX, nextY) && !this.isCompanionBlockingPlayer(nextX, nextY);
    const hitsObstacle = this.checkObstacleCollision(x + dx, y + dy);
    if (canStand(x + dx, y + dy)) this.placePlayer(x + dx, y + dy);
    else if (canStand(x + dx, y)) this.placePlayer(x + dx, y);
    else if (canStand(x, y + dy)) this.placePlayer(x, y + dy);
    // Yanındaki arkadaşı yol verene kadar bekleyen karakterin yolu aynı kalır.
    if (!hitsObstacle) return;

    const retries = this.pathRetries + 1;
    const goal = this.pathWaypoints[this.pathWaypoints.length - 1];
    if (retries > MAX_PATH_RETRIES || !this.planPath(goal)) {
      this.clearPath();
      return;
    }
    this.pathRetries = retries;
  }

  private placePlayer(x: number, y: number) {
    this.player.x = Math.max(SCENE_EDGE.x, Math.min(this.config.width - SCENE_EDGE.x, x));
    this.player.y = Math.max(SCENE_EDGE.y, Math.min(this.config.height - SCENE_EDGE.y, y));
  }

  private isCompanionBlockingPlayer(x: number, y: number): boolean {
    if (!this.npcFollow || !this.npc?.visible) return false;
    const separation = Math.hypot(x - this.npc.x, y - this.npc.y);
    return separation < COMPANION_CLEARANCE &&
      separation < Math.hypot(this.player.x - this.npc.x, this.player.y - this.npc.y);
  }

  /** Halka duvara yaslanma denetimi için tek kez oluşturulur (her kare yeni işlev üretilmez). */
  private readonly isBlockedAt = (x: number, y: number) => this.checkObstacleCollision(x, y);

  private checkObstacleCollision(x: number, y: number): boolean {
    const { obstacles, width, height, walkableArea, walkableMask } = this.config;
    return isPositionBlocked(x, y, obstacles, width, height, DEFAULT_HITBOX, walkableArea, walkableMask);
  }

  private calculateZoom(): number {
    const w = this.canvas.width || 800;
    const h = this.canvas.height || 600;
    const frame = this.config.cameraFrame;
    if (frame?.fit === 'cover') return Math.max(w / frame.width, h / frame.height);
    if (frame) return Math.min(w / frame.width, h / frame.height);
    const minZoom = w >= 1024 ? 0.85 : 1;
    return Math.max(minZoom, w / this.config.width, h / this.config.height);
  }

  private computeTargetCameraForZoom(zoom: number): Position {
    const viewportW = this.canvas.width / zoom;
    const viewportH = this.canvas.height / zoom;
    const maxCamX = Math.max(0, this.config.width - viewportW);
    const maxCamY = Math.max(0, this.config.height - viewportH);

    if (this.cameraFocus) {
      return {
        x: Math.max(0, Math.min(maxCamX, this.cameraFocus.x - viewportW / 2)),
        y: Math.max(0, Math.min(maxCamY, this.cameraFocus.y - viewportH / 2)),
      };
    }

    const frame = this.config.cameraFrame;
    if (frame?.fit === 'cover') {
      return {
        x: Math.max(0, Math.min(this.config.width - viewportW, this.player.x - viewportW * 0.65)),
        y: Math.max(0, Math.min(this.config.height - viewportH, this.player.y - viewportH * (frame.coverAnchorY ?? 0.65))),
      };
    }
    if (frame) {
      return {
        x: this.frameCameraAxis(frame.x + frame.width / 2, viewportW, this.player.x, this.config.width, 34, 34),
        y: this.frameCameraAxis(frame.y + frame.height / 2, viewportH, this.player.y, this.config.height, 68, 30),
      };
    }

    const targetCamX = Math.max(0, Math.min(maxCamX, this.player.x - viewportW / 2));

    let targetCamY: number;
    if (maxCamY > 0 && maxCamY <= 160) {
      const northThreshold = this.config.height * 0.35;
      const midNorthThreshold = this.config.height * 0.5;
      const southThreshold = this.config.height * 0.82;
      const maxWalkSouth = this.config.height * 0.92;
      const baseCamY = maxCamY * 0.22;

      if (this.player.y <= northThreshold) {
        targetCamY = 0;
      } else if (this.player.y <= midNorthThreshold) {
        const t = (this.player.y - northThreshold) / (midNorthThreshold - northThreshold);
        targetCamY = baseCamY * t;
      } else if (this.player.y <= southThreshold) {
        targetCamY = baseCamY;
      } else {
        const t = Math.min(1, (this.player.y - southThreshold) / (maxWalkSouth - southThreshold));
        targetCamY = baseCamY + (maxCamY - baseCamY) * t;
      }
      targetCamY = Math.max(0, Math.min(maxCamY, targetCamY));
    } else {
      targetCamY = Math.max(0, Math.min(maxCamY, this.player.y - viewportH / 2));
    }
    return { x: targetCamX, y: targetCamY };
  }

  private updateCamera(instant: boolean = false) {
    const baseZoom = this.calculateZoom();
    const targetZoom = this.cameraFocus ? baseZoom * this.cameraFocus.zoomMultiplier : baseZoom;
    const targetCam = this.computeTargetCameraForZoom(targetZoom);

    if (this.cameraTween && !instant) {
      const elapsed = performance.now() - this.cameraTween.startMs;
      const raw = Math.max(0, Math.min(1, elapsed / this.cameraTween.durationMs));
      // easeInOutCubic
      const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      this.zoom = this.cameraTween.fromZoom + (targetZoom - this.cameraTween.fromZoom) * t;
      this.camera.x = this.cameraTween.fromX + (targetCam.x - this.cameraTween.fromX) * t;
      this.camera.y = this.cameraTween.fromY + (targetCam.y - this.cameraTween.fromY) * t;
      if (raw >= 1) {
        this.cameraTween = null;
      }
      return;
    }

    this.zoom = targetZoom;
    this.moveCameraTo(targetCam.x, targetCam.y, instant || Boolean(this.cameraFocus));
  }

  private frameCameraAxis(
    focus: number, viewport: number, player: number, world: number, leading: number, trailing: number,
  ): number {
    if (viewport >= world) return (world - viewport) / 2;
    const centered = focus - viewport / 2;
    const following = Math.max(player - viewport + trailing, Math.min(player - leading, centered));
    return Math.max(0, Math.min(world - viewport, following));
  }

  private moveCameraTo(x: number, y: number, instant: boolean) {
    if (instant) {
      this.camera.x = x;
      this.camera.y = y;
    } else {
      // Yumuşak kamera süzülmesi (Smooth camera lerp)
      const lerp = 0.12;
      this.camera.x += (x - this.camera.x) * lerp;
      this.camera.y += (y - this.camera.y) * lerp;
    }
  }

  private faceNpcTowardPlayer() {
    if (!this.npc) return;
    const dx = this.player.x - this.npc.x;
    const dy = this.player.y - this.npc.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.npc.direction = dx >= 0 ? 'right' : 'left';
    } else {
      this.npc.direction = dy >= 0 ? 'down' : 'up';
    }
  }

  private facePlayerTowardNpc() {
    if (!this.npc) return;
    const dx = this.npc.x - this.player.x;
    const dy = this.npc.y - this.player.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.player.direction = dx >= 0 ? 'right' : 'left';
    } else {
      this.player.direction = dy >= 0 ? 'down' : 'up';
    }
  }

  private getRenderTransform() {
    const zoom = this.zoom || 1;
    if (this.config.cameraFrame?.fit === 'cover') {
      return { zoom, offsetX: -this.camera.x * zoom, offsetY: -this.camera.y * zoom };
    }
    if (this.config.cameraFrame) {
      return { zoom, offsetX: -Math.round(this.camera.x * zoom), offsetY: -Math.round(this.camera.y * zoom) };
    }
    const offsetX = Math.min(
      0,
      Math.max(this.canvas.width - this.config.width * zoom, -Math.round(this.camera.x * zoom)),
    );
    const offsetY = Math.min(
      0,
      Math.max(this.canvas.height - this.config.height * zoom, -Math.round(this.camera.y * zoom)),
    );
    return { zoom, offsetX, offsetY };
  }

  private computeWorldEntityScreenPos(worldX: number, worldY: number, spriteHeight: number): Position {
    const { zoom, offsetX, offsetY } = this.getRenderTransform();
    const canvasX = worldX * zoom + offsetX;
    const canvasY = (worldY + 18 - spriteHeight) * zoom + offsetY;
    const rect = this.canvas.getBoundingClientRect?.();
    const scaleX = rect && rect.width > 0 && this.canvas.width > 0 ? rect.width / this.canvas.width : 1;
    const scaleY = rect && rect.height > 0 && this.canvas.height > 0 ? rect.height / this.canvas.height : 1;
    return {
      x: Math.round(canvasX * scaleX),
      y: Math.round(canvasY * scaleY),
    };
  }

  private computeNpcScreenPos(): Position | null {
    if (!this.npc || !this.npc.visible) return null;
    return this.computeWorldEntityScreenPos(this.npc.x, this.npc.y, this.npc.height);
  }

  private checkNpcProximity() {
    if (!this.npc || !this.npcConfig) return;

    if (!this.npc.visible) {
      if (this.npcInRange || this.lastNpcScreenPos !== null) {
        this.npcInRange = false;
        this.lastNpcScreenPos = null;
        this.lastStudentScreenPos = null;
        this.callbacks.onNpcProximityChange?.({ inRange: false, screenPos: null, studentScreenPos: null });
      }
      return;
    }

    const wasInRange = this.npcInRange;
    if (!this.npcEncounterLocked) {
      const dist = Math.hypot(this.player.x - this.npc.x, this.player.y - this.npc.y);
      if (!this.npcInRange && dist <= this.npcConfig.interactionEnterRadius) {
        this.npcInRange = true;
      } else if (this.npcInRange && dist > this.npcConfig.interactionExitRadius) {
        this.npcInRange = false;
      }
    }

    const screenPos = this.computeNpcScreenPos();
    const studentScreenPos = this.computeWorldEntityScreenPos(this.player.x, this.player.y, 67);
    const activeTracking = this.npcInRange || this.npcEncounterLocked;
    const posChanged =
      activeTracking &&
      ((screenPos !== null &&
        (this.lastNpcScreenPos === null ||
          Math.abs(screenPos.x - this.lastNpcScreenPos.x) >= 1 ||
          Math.abs(screenPos.y - this.lastNpcScreenPos.y) >= 1)) ||
        this.lastStudentScreenPos === null ||
        Math.abs(studentScreenPos.x - this.lastStudentScreenPos.x) >= 1 ||
        Math.abs(studentScreenPos.y - this.lastStudentScreenPos.y) >= 1);

    if (wasInRange !== this.npcInRange || posChanged) {
      this.lastNpcScreenPos = screenPos;
      this.lastStudentScreenPos = studentScreenPos;
      this.callbacks.onNpcProximityChange?.({
        inRange: this.npcInRange,
        screenPos,
        studentScreenPos,
      });
    }
  }

  private updateNpcApproach(npc: NpcCharacter, approach: NpcApproach, radius: number, delta: number) {
    const player = this.getPosition();
    if (Math.hypot(player.x - npc.x, player.y - npc.y) <= radius) {
      npc.state = 'idle';
      npc.walkFrame = 0;
      return;
    }

    const destination = approach.destination;
    if (!destination || Math.hypot(player.x - destination.x, player.y - destination.y) >= NPC_APPROACH_REPATH_DISTANCE) {
      approach.destination = player;
      approach.waypoints = findPath(npc, player, this.config) ?? [];
    }

    this.walkNpcPath(npc, approach.waypoints, delta);
  }

  private planCompanionPath(npc: NpcCharacter, player: Position, direction: CharacterDirection): Position[] {
    const forward = DIRECTION_VECTORS[direction];
    const right = { x: -forward.y, y: forward.x };
    const dx = npc.x - player.x;
    const dy = npc.y - player.y;
    const side = dx * right.x + dy * right.y >= 0 ? 1 : -1;
    const behind = { x: player.x - forward.x * COMPANION_BEHIND, y: player.y - forward.y * COMPANION_BEHIND };
    const distance = Math.max(1, Math.hypot(dx, dy));
    const stepAside = {
      x: player.x + dx / distance * COMPANION_BEHIND,
      y: player.y + dy / distance * COMPANION_BEHIND,
    };
    const candidates = [side, -side, 0].map((offset) => ({
      x: behind.x + right.x * offset * COMPANION_SIDE,
      y: behind.y + right.y * offset * COMPANION_SIDE,
    }));
    candidates.push(stepAside);

    // Alex öğrencinin ayak hizasından geçmeden yanına veya arkasına dolaşır.
    const studentObstacle = {
      id: 'companion-student', name: 'Öğrenci',
      x: player.x - 22, y: player.y - 22 + DEFAULT_HITBOX.offsetY, width: 44, height: 44,
    };
    const config = { ...this.config, obstacles: [...this.config.obstacles, studentObstacle] };
    for (const target of candidates) {
      const path = findPath(npc, target, config);
      if (path) return path;
    }
    return [];
  }

  private updateNpcFollow(npc: NpcCharacter, follow: NpcFollow, delta: number, playerMoved: boolean) {
    const { x, y, direction } = this.player;
    const turnOrStop = follow.direction !== direction || (follow.playerWasMoving && !playerMoved);
    const needsPath = !follow.plannedAt || Math.hypot(x - follow.plannedAt.x, y - follow.plannedAt.y) >= COMPANION_REPLAN_DISTANCE;
    if ((this.player.state === 'walk' || follow.playerWasMoving) && (turnOrStop || needsPath)) {
      follow.plannedAt = { x, y };
      follow.direction = direction;
      follow.waypoints = this.planCompanionPath(npc, follow.plannedAt, direction);
    }
    follow.playerWasMoving = playerMoved;
    this.walkNpcPath(npc, follow.waypoints, delta, true);
  }

  private walkNpcPath(npc: NpcCharacter, waypoints: Position[], delta: number, keepSpace = false) {
    const target = waypoints[0];
    if (!target) {
      npc.state = 'idle';
      npc.walkFrame = 0;
      return;
    }

    const dx = target.x - npc.x;
    const dy = target.y - npc.y;
    const distance = Math.hypot(dx, dy);
    if (keepSpace && waypoints.length === 1 && distance <= 4) {
      waypoints.shift();
      npc.state = 'idle';
      npc.walkFrame = 0;
      return;
    }

    const step = npc.speed * delta;
    const amount = distance <= step ? 1 : step / distance;
    const nextX = npc.x + dx * amount;
    const nextY = npc.y + dy * amount;
    if (keepSpace) {
      const separation = Math.hypot(nextX - this.player.x, nextY - this.player.y);
      const currentSeparation = Math.hypot(npc.x - this.player.x, npc.y - this.player.y);
      if (this.checkObstacleCollision(nextX, nextY) ||
          (separation < COMPANION_CLEARANCE && separation < currentSeparation)) {
        npc.state = 'idle';
        npc.walkFrame = 0;
        return;
      }
    }

    npc.x = nextX;
    npc.y = nextY;
    if (distance <= step) waypoints.shift();
    npc.direction = Math.abs(dx) >= Math.abs(dy)
      ? (dx >= 0 ? 'right' : 'left')
      : (dy >= 0 ? 'down' : 'up');
    npc.state = 'walk';
    npc.walkFrame += delta * 4.5;
  }

  private updateNpc(delta: number, playerMoved: boolean) {
    if (!this.npc || !this.npcConfig) return;

    if (this.config.isNpcVisible) {
      this.npc.visible = this.config.isNpcVisible();
    }

    if (!this.npc.visible) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.checkNpcProximity();
      return;
    }

    if (this.isNpcTalking || this.npcEncounterLocked) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.faceNpcTowardPlayer();
      this.checkNpcProximity();
      return;
    }

    if (this.npcApproach) {
      this.updateNpcApproach(this.npc, this.npcApproach, this.npcConfig.interactionEnterRadius, delta);
      this.checkNpcProximity();
      return;
    }

    if (this.npcFollow) {
      this.updateNpcFollow(this.npc, this.npcFollow, delta, playerMoved);
      return;
    }

    const patrol = this.npcConfig.patrol;
    if (!patrol) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.checkNpcProximity();
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      reducedMotionQuery().matches;

    if (prefersReducedMotion) {
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.checkNpcProximity();
      return;
    }

    const { minX, maxX, endpointPauseMs } = patrol;

    if (this.npcPatrolPhase === 'moving_left') {
      this.npc.direction = 'left';
      this.npc.state = 'walk';
      this.npc.walkFrame += delta * 4.5;
      this.npc.x -= this.npc.speed * delta;
      if (this.npc.x <= minX) {
        this.npc.x = minX;
        this.npc.state = 'idle';
        this.npc.walkFrame = 0;
        this.npcPatrolPhase = 'pausing_left';
        this.npcPauseTimerMs = endpointPauseMs;
      }
    } else if (this.npcPatrolPhase === 'pausing_left') {
      this.npc.direction = 'left';
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.npcPauseTimerMs -= delta * 1000;
      if (this.npcPauseTimerMs <= 0) {
        this.npcPauseTimerMs = 0;
        this.npcPatrolPhase = 'moving_right';
      }
    } else if (this.npcPatrolPhase === 'moving_right') {
      this.npc.direction = 'right';
      this.npc.state = 'walk';
      this.npc.walkFrame += delta * 4.5;
      this.npc.x += this.npc.speed * delta;
      if (this.npc.x >= maxX) {
        this.npc.x = maxX;
        this.npc.state = 'idle';
        this.npc.walkFrame = 0;
        this.npcPatrolPhase = 'pausing_right';
        this.npcPauseTimerMs = endpointPauseMs;
      }
    } else {
      this.npc.direction = 'right';
      this.npc.state = 'idle';
      this.npc.walkFrame = 0;
      this.npcPauseTimerMs -= delta * 1000;
      if (this.npcPauseTimerMs <= 0) {
        this.npcPauseTimerMs = 0;
        this.npcPatrolPhase = 'moving_left';
      }
    }

    this.checkNpcProximity();
  }

  private checkInteractiveZones() {
    let nearest: InteractiveZone | null = null;
    let nearestSpace: InteractiveZone | null = null;
    let minDist = Infinity;
    let minSpaceDist = Infinity;

    for (const zone of this.config.interactiveZones) {
      if (zone.canInteractAt?.(this.player) === false) continue;
      let dist = zone.distanceTo?.(this.player) ?? Math.hypot(this.player.x - zone.x, this.player.y - zone.y);
      if (dist > zone.radius && zone.ring && ringActivatesAgainstWall(zone.ring, this.player, this.isBlockedAt)) dist = 0;
      const isSpace = this.callbacks.onSpaceZoneChange !== undefined && zone.interactionKey === 'space';
      const previous = isSpace ? this.activeSpaceZone : this.activeZone;
      const radius = previous?.id === zone.id ? zone.exitRadius ?? zone.radius : zone.radius;
      if (dist > radius) continue;
      if (isSpace && dist < minSpaceDist) {
        nearestSpace = zone;
        minSpaceDist = dist;
      } else if (!isSpace && dist < minDist) {
        nearest = zone;
        minDist = dist;
      }
    }

    if (nearest?.id !== this.activeZone?.id || nearest?.prompt !== this.activeZone?.prompt) {
      this.activeZone = nearest;
      this.callbacks.onActiveZoneChange(nearest);
    }
    if (nearestSpace?.id !== this.activeSpaceZone?.id || nearestSpace?.prompt !== this.activeSpaceZone?.prompt) {
      this.activeSpaceZone = nearestSpace;
      this.callbacks.onSpaceZoneChange?.(nearestSpace);
    }
  }

  private drawRings(ctx: CanvasRenderingContext2D) {
    if (!this.config.interactiveZones.some((zone) => zone.ring)) return;
    drawZoneRings(ctx, this.config.interactiveZones, this.player, this.reducedMotion?.matches ? 0 : performance.now(), this.isBlockedAt);
  }

  private drawPathOverlay(ctx: CanvasRenderingContext2D) {
    if (this.pathWaypoints.length > 0 && this.currentWaypointIndex < this.pathWaypoints.length) {
      const finalTarget = this.pathWaypoints[this.pathWaypoints.length - 1];

      ctx.save();
      // Rota çizgisi yalnız ?debug=1 ile görünür; hedef noktası her zaman görünür.
      if (isDebugView()) {
        ctx.beginPath();
        ctx.moveTo(this.player.x, this.player.y + 12);
        for (let i = this.currentWaypointIndex; i < this.pathWaypoints.length; i++) {
          ctx.lineTo(this.pathWaypoints[i].x, this.pathWaypoints[i].y + 12);
        }
        ctx.strokeStyle = '#0e768a';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
      }

      // Hedef halkası
      ctx.beginPath();
      ctx.arc(finalTarget.x, finalTarget.y + 12, 7, 0, Math.PI * 2);
      ctx.strokeStyle = '#a66414';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.restore();
    }
  }

  private render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.npc && this.config.isNpcVisible) {
      this.npc.visible = this.config.isNpcVisible();
    }

    ctx.save();
    // Kamerayı ve sahne en-boy oranını koruyan tam ekran ölçeğini (zoom) uygula
    const { zoom, offsetX, offsetY } = this.getRenderTransform();
    ctx.translate(offsetX, offsetY);
    if (zoom !== 1) {
      ctx.scale(zoom, zoom);
    }

    if (this.callbacks.onRenderEntities) {
      // 1. Zemin ve Arka Plan Katmanı
      if (this.callbacks.onRenderBackground) {
        this.callbacks.onRenderBackground(ctx, this.camera);
      }

      // 2. Etkileşim halkaları ve navigasyon göstergesi (zemin üzerinde, varlıkların altında)
      if (!this.config.ringsInEntityLayer) this.drawRings(ctx);
      this.drawPathOverlay(ctx);

      // 3. Y-Sorting Varlıklar ve Karakter Katmanı
      this.callbacks.onRenderEntities(ctx, this.player, this.camera, this.npc);
      if (isDebugView()) drawZoneDebug(ctx, this.config.interactiveZones, FEET_OFFSET);

      // 4. Ön Plan / Sinematik Çerçeve Katmanı
      if (this.callbacks.onRenderForeground) {
        this.callbacks.onRenderForeground(ctx, this.camera);
      }
    } else {
      // Geriye dönük uyumluluk modu (onCustomRender + drawCharacter)
      if (this.callbacks.onCustomRender) {
        this.callbacks.onCustomRender(ctx, this.camera);
      }

      this.drawRings(ctx);
      this.drawPathOverlay(ctx);

      // Karakteri çiz
      drawCharacter(ctx, this.player);
    }

    ctx.restore();
  }
}
