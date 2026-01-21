import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Signup from './pages/Signup'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import StudentHome from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import TeacherHome from "./pages/TeacherHome";

import ProtectedRoute from './utils/ProtectedRoute'
import StudentDashboard from "./pages/StudentDashboard";
import MyCourses from "./pages/MyCourses";
import CourseDetails from "./pages/CourseDetails";
import Quiz from "./pages/Quiz";
import QuizPlayer from "./pages/QuizPlayer";
import Progress from "./pages/Progress";
import Profile from "./pages/Profile";
import AddCourses from "./pages/AddCourses";
import ManageContent from "./pages/ManageContent";
import StudentsProgress from "./pages/StudentsProgress";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/student" element={<ProtectedRoute role="student"><StudentHome /></ProtectedRoute>} />
      <Route
        path="/teacher"
        element={
          <ProtectedRoute role="teacher">
            <TeacherDashboard />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherHome />} />
        <Route path="add-course" element={<AddCourses />} />
        <Route path="manage-content" element={<ManageContent />} />
        <Route path="students-progress" element={<StudentsProgress />} />
        <Route path="edit-course/:courseId" element={<AddCourses />} />
      </Route>
      
      {/* <Route path="/teacher" element={<ProtectedRoute role="teacher"><TeacherDashboard /></ProtectedRoute>} />
      <Route path="/add-course" element={<ProtectedRoute role="teacher"><AddCourses /></ProtectedRoute>} /> */}

      <Route path="/dashboard" element={<StudentDashboard />} />
      <Route path="/my-courses" element={<MyCourses />} />
      <Route path="/course/:courseId" element={<CourseDetails />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/quiz/:id" element={<QuizPlayer />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/profile" element={<Profile />} />


    </Routes>
  )
}