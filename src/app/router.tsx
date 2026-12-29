import { createBrowserRouter } from 'react-router';
import {
  CampusMapRoutePage,
  DesignSystemRoutePage,
  HomeRoutePage,
  JourneyRoutePage,
  LearningAreaRoutePage,
  MissionRoutePage,
  NotFoundRoutePage,
  SaltCrystalRoutePage,
  TeacherGuideRoutePage,
  WalkableCampusRoutePage,
} from '@/src/app/CampusPages';
import { SALT_CRYSTAL_ROUTE } from '@/src/data/saltCrystal';

/**
 * React Router tek kullanım modu: istemci tarafı createBrowserRouter.
 */
export const campusRouter = createBrowserRouter([
  { path: '/', element: <HomeRoutePage /> },
  { path: '/harita', element: <CampusMapRoutePage /> },
  { path: '/yuruyus', element: <WalkableCampusRoutePage /> },
  { path: '/alan/:id', element: <LearningAreaRoutePage /> },
  { path: '/gorev/:id', element: <MissionRoutePage /> },
  { path: '/yolculugum', element: <JourneyRoutePage /> },
  { path: SALT_CRYSTAL_ROUTE, element: <SaltCrystalRoutePage /> },
  { path: '/ogretmen', element: <TeacherGuideRoutePage /> },
  { path: '/tasarim-sistemi', element: <DesignSystemRoutePage /> },
  { path: '*', element: <NotFoundRoutePage /> },
]);
