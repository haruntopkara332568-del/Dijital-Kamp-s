import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { CampusProviders } from '@/src/app/CampusProviders';
import { campusRouter } from '@/src/app/router';
import '@/src/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CampusProviders>
      <RouterProvider router={campusRouter} />
    </CampusProviders>
    {/* Vercel Web Analytics: ziyaret sayısı yalnız Vercel panelinde görünür; sitede bir şey göstermez, çerez kullanmaz. */}
    <Analytics />
  </React.StrictMode>,
);
