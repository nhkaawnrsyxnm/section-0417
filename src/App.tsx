import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ArchivePortalPage } from './pages/ArchivePortalPage';
import { Bbs1996Page } from './pages/Bbs1996Page';
import { CommunityPostPage } from './pages/CommunityPostPage';
import { LegacyWebmailPage } from './pages/LegacyWebmailPage';
import { Portal1998Page } from './pages/Portal1998Page';

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/post/90421" replace />} />
        <Route path="/post/90421" element={<CommunityPostPage />} />
        <Route path="/archive" element={<ArchivePortalPage />} />
        <Route path="/bbs1996" element={<Bbs1996Page />} />
        <Route path="/portal1998" element={<Portal1998Page />} />
        <Route path="/mail" element={<LegacyWebmailPage />} />
        <Route path="*" element={<Navigate to="/post/90421" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
