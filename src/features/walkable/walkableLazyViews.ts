import { lazy } from 'react';
import { preloadScienceAssets } from './engine/assetLoader';

/**
 * Yürünebilir kampüsün tembel yüklenen sahne katmanları ve ön yükleyicileri (D-032).
 * WalkableCampusView.tsx'ten taşındı; davranış değişmedi.
 */
export const ObservatoryArchitecturalLabels = lazy(() => import('./components/ObservatoryClassroomOverlay').then((module) => ({ default: module.ObservatoryArchitecturalLabels })));
export const ObservatoryStationCard = lazy(() => import('./components/ObservatoryClassroomOverlay').then((module) => ({ default: module.ObservatoryStationCard })));
export const TelescopeView = lazy(() => import('./components/TelescopeView'));
export const SAMANYOLU_STATION_ID = 'observatory-area-galaxies-space';
export const SKY_PAINTER_STATION_ID = 'observatory-area-stars-constellations';
export const SOLAR_SYSTEM_STATION_ID = 'observatory-area-solar-system';
export const TELESCOPE_STATION_ID = 'observatory-telescope';
export const EarthSunMoonModal = lazy(() => import('./components/EarthSunMoonModal').then((module) => ({ default: module.EarthSunMoonModal })));
export const PressReaderPanel = lazy(() => import('@/src/features/press-club/PressReaderPanel'));
// Harimdeki durak panelleri yalnız bir durak açılınca indirilir (G13: ilk yükü küçültür).
export const loadMosqueHallActivities = () => import('./components/MosqueHallActivities');
export const MosqueStopActivities = lazy(() => loadMosqueHallActivities().then((module) => ({ default: module.MosqueStopActivities })));
export const SkyPainterModal = lazy(() => import('./components/SkyPainterModal').then((module) => ({ default: module.SkyPainterModal })));
export const DiscoveryCareerLayer = lazy(() => import('./components/DiscoveryCareerModal').then((module) => ({ default: module.DiscoveryCareerLayer })));
export const DiscoveryCareerModal = lazy(() => import('./components/DiscoveryCareerModal').then((module) => ({ default: module.DiscoveryCareerModal })));
export const PilotApronOverlay = lazy(() => import('./components/PilotApronOverlay').then((module) => ({ default: module.PilotApronOverlay })));
export const PilotCockpit = lazy(() => import('./components/PilotCockpit').then((module) => ({ default: module.PilotCockpit })));
const loadTrafficOfficer = () => import('./components/TrafficOfficerExperience');
export const TrafficOfficerExperience = lazy(() => loadTrafficOfficer().then((module) => ({ default: module.TrafficOfficerExperience })));

const loadScienceExperiment = () => import('./components/ScienceExperimentView');
export const ScienceExperimentView = lazy(() => loadScienceExperiment().then((module) => ({ default: module.ScienceExperimentView })));
export function preloadScienceExperiment() {
  void loadScienceExperiment().catch(() => {});
  void preloadScienceAssets();
}

export function preloadTrafficOfficer() {
  void loadTrafficOfficer().then((module) => module.preloadTrafficOfficer()).catch(() => {});
}
export const loadSoftwareEngineer = () => import('./components/SoftwareEngineerExperience');
export const SoftwareEngineerExperience = lazy(() => loadSoftwareEngineer().then((module) => ({ default: module.SoftwareEngineerExperience })));
export const loadMarineBiologist = () => import('./components/MarineBiologistExperience');
export const MarineBiologistExperience = lazy(() => loadMarineBiologist().then((module) => ({ default: module.MarineBiologistExperience })));
export const ArchitectExperienceView = lazy(() => import('./components/ArchitectExperienceView').then((module) => ({ default: module.ArchitectExperienceView })));
export const GobeklitepeOverlay = lazy(() => import('./components/GobeklitepeOverlay').then((module) => ({ default: module.GobeklitepeOverlay })));
export const VeterinaryClinicOverlay = lazy(() => import('./components/VeterinaryClinicOverlay').then((module) => ({ default: module.VeterinaryClinicOverlay })));
export const loadDoctorVisitOverlay = () => import('./components/DoctorVisitOverlay');
export const DoctorVisitOverlay = lazy(() => loadDoctorVisitOverlay().then((module) => ({ default: module.DoctorVisitOverlay })));
export const GradeBoardModal = lazy(() => import('./components/GradeBoardModal').then((module) => ({ default: module.GradeBoardModal })));
export const TableStationModal = lazy(() => import('./components/TableStationModal').then((module) => ({ default: module.TableStationModal })));
export const loadWorkshopTablePanel = () => import('./components/WorkshopTablePanel');
export const SaltCrystalPanel = lazy(() => import('@/src/features/salt-crystal/SaltCrystalPanel').then((module) => ({ default: module.SaltCrystalPanel })));
export const WorkshopTablePanel = lazy(() => loadWorkshopTablePanel().then((module) => ({ default: module.WorkshopTablePanel })));
