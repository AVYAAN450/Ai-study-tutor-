/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ChatTutor from './pages/ChatTutor';
import PhotoSolver from './pages/PhotoSolver';
import StudyPlanner from './pages/StudyPlanner';
import PracticeTests from './pages/PracticeTests';
import NotesGenerator from './pages/NotesGenerator';
import FocusMode from './pages/FocusMode';
import VideoTutor from './pages/VideoTutor';
import StudyBuddy from './pages/StudyBuddy';
import NeuralAnalysis from './pages/NeuralAnalysis';

export default function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="chat" element={<ChatTutor />} />
            <Route path="homework" element={<PhotoSolver />} />
            <Route path="planner" element={<StudyPlanner />} />
            <Route path="practice" element={<PracticeTests />} />
            <Route path="notes" element={<NotesGenerator />} />
            <Route path="focus" element={<FocusMode />} />
            <Route path="video" element={<VideoTutor />} />
            <Route path="buddy" element={<StudyBuddy />} />
            <Route path="analysis" element={<NeuralAnalysis />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  );
}
