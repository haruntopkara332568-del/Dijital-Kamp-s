export type RobotCommand = 'forward' | 'turnRight' | 'turnLeft';

export type RobotDirection = 'up' | 'right' | 'down' | 'left';

export interface GridCoord {
  x: number;
  y: number;
}

export interface RobotLevelConfig {
  cols: number;
  rows: number;
  start: GridCoord;
  startDirection: RobotDirection;
  bench: GridCoord;
  goal: GridCoord;
  minStripSlots: number;
  maxCommands: number;
}

export interface RobotCommandMeta {
  id: RobotCommand;
  label: string;
  shortLabel: string;
  slotDescription: string;
}

export const SOFTWARE_ENGINEER_LEVEL: RobotLevelConfig = {
  cols: 5,
  rows: 5,
  start: { x: 1, y: 4 },
  startDirection: 'up',
  bench: { x: 1, y: 2 },
  goal: { x: 2, y: 1 },
  minStripSlots: 10,
  maxCommands: 16,
};

export const ROBOT_COMMANDS: readonly RobotCommandMeta[] = [
  {
    id: 'forward',
    label: 'Bir kare ilerle',
    shortLabel: 'İlerle',
    slotDescription: 'Bir kare ilerle',
  },
  {
    id: 'turnRight',
    label: 'Sağa dön',
    shortLabel: 'Sağa',
    slotDescription: 'Sağa dön',
  },
  {
    id: 'turnLeft',
    label: 'Sola dön',
    shortLabel: 'Sola',
    slotDescription: 'Sola dön',
  },
] as const;

export const ROBOT_COMMAND_LABELS: Record<RobotCommand, string> = {
  forward: 'Bir kare ilerle',
  turnRight: 'Sağa dön',
  turnLeft: 'Sola dön',
};

export const ROBOT_DIRECTION_LABELS: Record<RobotDirection, string> = {
  up: 'Yukarı',
  right: 'Sağa',
  down: 'Aşağı',
  left: 'Sola',
};

export const SOFTWARE_ENGINEER_TEXT = {
  sceneTitle: 'Yazılım Mühendisi · Kampüs robotunu programla',
  careerTitle: 'Yazılım Mühendisi',
  transitionMessage: 'Kampüs avlusundaki robot alanına gidiyorsun…',
  loadingLabel: 'Robot etkinlik alanı hazırlanıyor…',
  /** Sahne açılınca mühendisin ilk sözü; ardından openingLine okunur. */
  welcomeLine: 'Hoş geldin, ben yazılım mühendisiyim. Seninle birlikte yazılım yaparak robotu hedefe ulaştıracağız.',
  openingLine: 'Kitap kolisini atölyeye ulaştıracak robotu sen programla.',
  workshopTitle: 'Tasarım Atölyesi',
  startLabel: 'Başlangıç',
  goalLabel: 'Hedef',
  benchLabel: 'Ahşap bank',
  robotLabel: 'Kitap taşıyan robot',
  commandStripLabel: 'Komut şeridi',
  commandCardsLabel: 'Komut kartları',
  emptySlotLabel: 'Boş komut yeri',
  runButton: 'Çalıştır',
  runningButton: 'Çalışıyor…',
  undoButton: 'Geri al',
  resetButton: 'Sıfırla',
  retryButton: 'Yeniden dene',
  deleteCommandButton: 'Sil',
  closeEditorButton: 'Kapat',
  slotEditorTitle: (index: number) => `${index + 1}. komutu değiştir veya sil`,
  slotButtonLabel: (index: number, commandLabel: string, isStopped: boolean) =>
    `${index + 1}. komut: ${commandLabel}${isStopped ? ' — robot bu komutta durdu' : ''}. Değiştirmek veya silmek için dokun.`,
  runningStepAnnouncement: (index: number, commandLabel: string) =>
    `${index + 1}. komut: ${commandLabel}`,
  outcomes: {
    bench: 'Robot bankta durdu. Hangi komut onu buraya getirdi?',
    edge: 'Robot kenarda durdu.',
    end: 'Robot yolun sonunda durdu. Atölyeye ulaşmak için komut ekleyebilirsin.',
    goal: "Robot koliyi Tasarım Atölyesi'ne ulaştırdı.",
  },
  liveAnnouncements: {
    bench: 'Robot bankta durdu',
    edge: 'Robot kenarda durdu',
    end: 'Robot yolun sonunda durdu',
    goal: 'Koli teslim edildi',
    emptyRun: 'Önce komut şeridine komut ekle',
  },
  stoppedBadgeLabel: 'Durdu',
  activeBadgeLabel: 'Şimdi',
  gridAriaLabel: 'Beşe beş kampüs avlusu robot ızgarası',
} as const;
