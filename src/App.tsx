/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ToastProvider } from './components/Toast';
import { Home } from './views/Home';
import { PromptDetails } from './views/PromptDetails';
import { Bookmarks } from './views/Bookmarks';
import { RecentlyViewed } from './views/RecentlyViewed';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="min-h-screen bg-white text-neutral-900 font-sans selection:bg-blue-200">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/prompt/:id" element={<PromptDetails />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
              <Route path="/recent" element={<RecentlyViewed />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}

