import { LIFT_ROOMS } from '@/src/data/liftRooms';
import { preloadWalkableImages } from './assetLoader';

export function preloadWorkshop() {
  return preloadWalkableImages([LIFT_ROOMS.production_workshop.image]);
}
