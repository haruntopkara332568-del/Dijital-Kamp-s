import type { ComponentType } from 'react';
import { BookOpenText, Columns3, DoorOpen, Droplet, Ear, LayoutGrid, PanelTop, PenLine, Speech } from 'lucide-react';
import type { MosqueStopIcon } from '@/src/data/mosque';
import { MosqueDomeIcon, MosqueMinaretIcon } from './MosqueTeachingPanel';

// Durak simgeleri tek yerden gelir; kapanış haritası da aynı simgeleri kullanır.
export const MOSQUE_STOP_ICONS: Record<MosqueStopIcon, ComponentType<{ className?: string }>> = {
  gate: DoorOpen, drop: Droplet, columns: Columns3, ear: Ear, compass: PanelTop, speech: Speech,
  book: BookOpenText, light: MosqueDomeIcon, tile: LayoutGrid, pen: PenLine, sound: MosqueMinaretIcon,
};
