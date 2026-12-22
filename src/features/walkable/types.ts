import type { StudentCharacterId } from '@/src/data/studentCharacters';
import type { SceneNpcConfig } from '@/src/data/sultanhaniNpc';
import type { GradeLevel } from '@/src/types/campus';

export type CharacterDirection = 'down' | 'up' | 'left' | 'right';
export type CharacterState = 'idle' | 'walk';
export type NpcPatrolPhase = 'moving_left' | 'pausing_left' | 'moving_right' | 'pausing_right';

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  vx: number;
  vy: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RingFacing = 'up' | 'down' | 'left' | 'right';

/** Zemindeki etkileşim halkası; x/y dünya koordinatında halkanın merkezidir. */
export interface InteractionRing {
  x: number;
  y: number;
  size: 'large' | 'small';
  /** Şevronun baktığı kapı veya nesne yönü. */
  facing: RingFacing;
  /** Halkanın altındaki zemin yazısı (Keşif salonu). */
  label?: string;
}

export interface InteractiveZone {
  id: string;
  name: string;
  prompt: string;
  x: number;
  y: number;
  radius: number;
  /** Titremeyi önlemek için isteğe bağlı çıkış eşiği (histerezis) */
  exitRadius?: number;
  action: () => void;
  interactionKey?: 'space' | 'e';
  buttonLabel?: string;
  hintOnly?: boolean;
  distanceTo?: (position: Position) => number;
  /** Limits the side and rear approach independently of distance hysteresis. */
  canInteractAt?: (position: Position) => boolean;
  walkTarget?: Position;
  /** Etkin etkileşim noktasının halkası. Kilitli veya henüz yapılmamış noktada verilmez. */
  ring?: InteractionRing;
  /** Halkanın anlık görünürlüğü (ör. diyalog sürerken gizlenir). */
  ringVisible?: () => boolean;
  /** Dokunulunca walkTarget'a yürünecek alan; verilmezse etkileşim alanı kullanılır. */
  tapArea?: (position: Position) => boolean;
  /**
   * Giriş kapısı: öğrenci kapıya dokunarak geldiyse varınca kendiliğinden girer. Klavyeyle ya da yön
   * tuşlarıyla gelen öğrenci düğmeye veya E tuşuna basar; kapının önünden geçen istemeden girmez.
   */
  enterOnArrival?: boolean;
  targetScene?: 'courtyard' | 'classroom' | 'smart-board' | 'sultanhani_inner' | 'sultanhani_square' | 'discovery_classroom' | 'discovery_moon';
}

export interface SceneObstacle extends BoundingBox {
  /** İsteğe bağlı, saat yönünde tanımlanmış dışbükey ayak izi. */
  polygon?: readonly Position[];
  id: string;
  name: string;
}

export interface WalkableSceneConfig {
  width: number;
  height: number;
  playerSpawn: Position;
  obstacles: SceneObstacle[];
  /** Halkaları motor yerine sahnenin derinlik katmanı çizer (avlu). */
  ringsInEntityLayer?: boolean;
  /** Saat yönündeki dışbükey yürüyüş alanı. Karakterin çarpışma kutusu bütünüyle içeride kalır. */
  walkableArea?: readonly Position[];
  /** İsteğe bağlı çokgen yürünebilir alan maskesi (dış sınır çokgeni ve iç engel boşlukları). */
  walkableMask?: {
    outer: readonly Position[];
    holes?: readonly (readonly Position[])[];
  };
  /** Önemli oda öğelerini aynı oranda gösteren kamera kadrajı. */
  cameraFrame?: BoundingBox & { fit?: 'cover'; coverAnchorY?: number };
  interactiveZones: InteractiveZone[];
  ignoreInteractionKeyRepeat?: boolean;
  pathClearance?: number;
  npc?: Omit<SceneNpcConfig, 'scene'> & { scene: SceneNpcConfig['scene'] | 'discovery_vet' | 'discovery_pilot' };
  npcInitialDirection?: CharacterDirection;
  npcFollowsPlayer?: boolean;
  isNpcVisible?: () => boolean;
}

export interface PlayerCharacter {
  characterId?: StudentCharacterId;
  x: number;
  y: number;
  width: number;
  height: number;
  direction: CharacterDirection;
  state: CharacterState;
  speed: number;
  walkFrame: number;
  grade: GradeLevel;
}

export interface NpcCharacter {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  direction: CharacterDirection;
  state: CharacterState;
  speed: number;
  walkFrame: number;
  visible: boolean;
}
