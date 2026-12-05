/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Sidebar } from './components/common/Sidebar';
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { ToastContainer } from './components/common/ToastContainer';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { CareerMatch } from './pages/CareerMatch';
import { CareerDetail } from './pages/CareerDetail';
import { SkillGap } from './pages/SkillGap';
import { Roadmap } from './pages/Roadmap';
import { InterviewCoach } from './pages/InterviewCoach';
import { Opportunities } from './pages/Opportunities';
import { ExperiaAI } from './pages/ExperiaAI';
import { PlacementReadiness } from './pages/PlacementReadiness';
import { Settings } from './pages/Settings';
import { AndroidLaunchHub } from './pages/AndroidLaunchHub';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { NotFound } from './pages/NotFound';

// Layout wrapper for authenticated/dashboard routes
const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B132B] text-[#0B1C30] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* Desktop Collapsible Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        <Navbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Global Toast Alerts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Standalone Marketing & Auth Flows */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />

          {/* Core Experia Application Shell */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/resume" element={<ResumeAnalyzer />} />
            <Route path="/career" element={<CareerMatch />} />
            <Route path="/career/:id" element={<CareerDetail />} />
            <Route path="/skills" element={<SkillGap />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/interview" element={<InterviewCoach />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/ai" element={<ExperiaAI />} />
            <Route path="/placement" element={<PlacementReadiness />} />
            <Route path="/android-launch" element={<AndroidLaunchHub />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
