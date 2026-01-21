import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

export default function TeacherDashboard() {
  const [teacher, setTeacher] = useState({ name: "Teacher", email: "" });
  const [showProfile, setShowProfile] = useState(false);
  const location = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "teachers", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setTeacher({ ...docSnap.data(), email: user.email });
        } else {
          setTeacher(prev => ({ ...prev, email: user.email }));
        }
      } else {
        nav("/login");
      }
    });
    return () => unsub();
  }, [nav]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await signOut(auth);
    nav("/login");
  };

  return (
    <div className="min-h-screen flex bg-gray-100">

      {/* ------------------- SIDEBAR ------------------- */}
      <aside className="w-64 bg-white shadow-md p-6">
        <h2 className="text-2xl font-bold text-blue-600 mb-8">Teacher Panel</h2>

        {/* Dashboard */}
        <nav className="flex flex-col gap-4">
          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/teacher")}>
            📊 Dashboard
          </button>

          {/* Add Course */}
          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/teacher/add-course")}>
            📚 Add Courses
          </button>

          {/* Manage Content */}
          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/teacher/manage-content")}>
            ⚙ Manage Content
          </button>

          {/* All Students Progress */}
          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/teacher/students-progress")}>
            🎓 All Students Progress
          </button>

          <button
            onClick={() => {
              signOut(auth);
              nav("/login");
            }}
            className="flex items-center gap-3 p-2 text-red-500 hover:bg-red-100 rounded mt-10"
          >
            🚪 Logout
          </button>
        </nav>
      </aside>

      {/* -------------------- MAIN CONTENT AREA -------------------- */}
      <div className="flex-1 p-6">

        {/* TOP BAR */}
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-semibold">Welcome, {teacher.name} 👋</h1>

          {/* PROFILE DROPDOWN */}
          <div
            onClick={() => nav("/profile")}
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition-colors"
          >
            <div className="text-right hidden sm:block">
              <p className="font-bold text-sm text-gray-900">{teacher.name}</p>
              <p className="text-xs text-gray-500">Teacher</p>
            </div>
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${teacher.name}`}
              alt="Profile"
              className="w-10 h-10 rounded-full border border-gray-200 bg-white"
            />
          </div>
        </header>

      
        {/* PAGE CONTENT */}
        <div className="bg-white shadow rounded-lg p-6">
          <Outlet context={{ teacher }} />
        </div>

      </div>
 </div>
);
}