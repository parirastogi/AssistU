import React from 'react';
import { PracticePage } from '../pages/college/PracticePage';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ProfilePage } from '../pages/ProfilePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminAssessmentsPage } from '../pages/college/AdminAssessmentsPage';
import { CreateAssessmentPage } from '../pages/college/CreateAssessmentPage';
import { AssessmentResultsPage } from '../pages/college/AssessmentResultsPage';
import { TakeAssessmentPage } from '../pages/college/TakeAssessmentPage';
import { DsaLibraryPage } from '../pages/dsa/DsaLibraryPage';
import { DsaWorkspacePage } from '../pages/dsa/DsaWorkspacePage';
import { PracticeListPage } from '../pages/practice/PracticeListPage';
import { ProblemWorkspacePage } from '../pages/practice/ProblemWorkspacePage';
import { MockInterviewSetupPage } from '../pages/mock-interview/MockInterviewSetupPage';
import { MockInterviewRoomPage } from '../pages/mock-interview/MockInterviewRoomPage';
import { MockInterviewResultsPage } from '../pages/mock-interview/MockInterviewResultsPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Public / Student Assessment Link Route (accessible directly via shared link) */}
      <Route path="/test/:testCode" element={<TakeAssessmentPage />} />
      <Route path="/college/practice/:testCode" element={<PracticePage />} />

      {/* Coding Practice Routes */}
      <Route path="/practice" element={<PracticeListPage />} />
      <Route path="/practice/:slug" element={<ProblemWorkspacePage />} />

      {/* Protected Routes wrapped with DashboardLayout */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* DSA Prompting Round Routes */}
        <Route path="/dsa" element={<DsaLibraryPage />} />
        <Route path="/dsa/workspace/:sessionId" element={<DsaWorkspacePage />} />

        {/* AI Mock Interview Routes */}
        <Route path="/mock-interview" element={<MockInterviewSetupPage />} />
        <Route path="/mock-interview/session/:sessionId" element={<MockInterviewRoomPage />} />
        <Route path="/mock-interview/results/:sessionId" element={<MockInterviewResultsPage />} />

        {/* College Assessment Routes */}
        <Route path="/college/admin" element={<AdminAssessmentsPage />} />
        <Route path="/college/create" element={<CreateAssessmentPage />} />
        <Route path="/college/assessment/:id/results" element={<AssessmentResultsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};
