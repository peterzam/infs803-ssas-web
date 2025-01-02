// src/AppRoutes.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import App from './App';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard'; // create a dummy Dashboard page for now
import UserPage from './pages/UserPage';
import AttendanceReportPage from './pages/AttendanceReportPage';
import SearchUserPage from './pages/SearchUserPage';
import StudentPage from './pages/StudentPage';
import SearchStudentPage from './pages/SearchStudentPage';
import GenerateQrPage from './pages/GenerateQrPage';
import ShowQrPage from './pages/ShowQrPage';
import AttendancePage from './pages/AttendancePage';
import ValidateQrPage from './pages/ValidateQrPage';
import AttendanceSuccessPage from './pages/AttendanceSuccessPage';
import AttendanceErrorPage from './pages/AttendanceErrorPage';
import SearchProgramYearCoursesPage from './pages/SearchProgramYearCoursesPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/pub/show/Qr" element={<ShowQrPage />} />
      <Route path="/pub/attendance" element={<AttendancePage />} />
      <Route path="/pub/attendanceSuccess" element={<AttendanceSuccessPage />} />
      <Route path="/pub/attendanceError" element={<AttendanceErrorPage />} />
      <Route path="/pub/validateQr/:sessionId" element={<ValidateQrPage />} />
      <Route element={<App />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/adminManager/createUser" element={<UserPage />} />
        <Route path="/adminManager/searchUser" element={<SearchUserPage />} />
        <Route path="/adminManager/createStudent" element={<StudentPage />} />
        <Route path="/adminManager/searchStudent" element={<SearchStudentPage />} />
        <Route path="/adminManager/generateQr" element={<GenerateQrPage />} />
        <Route path="/adminManager/searchProgramYearCourses" element={<SearchProgramYearCoursesPage />} />
        <Route path="/reportManager/attendanceReport" element={<AttendanceReportPage />} />
        {/* Add more protected pages here */}
      </Route>
    </Routes>
  );
};

export default AppRoutes;
