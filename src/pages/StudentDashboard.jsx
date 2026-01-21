import React, { useState, useEffect } from "react";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc, collection, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { courseData } from "../data/courses";
import { quizzes } from "../data/quizzes";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function StudentDashboard() {
  const nav = useNavigate();
  const [user, setUser] = useState({ name: "Student", grade: "Class" });
  const [dynamicCourses, setDynamicCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Listen for Auth State
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Fetch User Data
        const userRef = doc(db, "students", currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUser({ ...userSnap.data(), uid: currentUser.uid });
        }
      } else {
        nav("/login");
      }
    });

    // 2. Real-time Listener for Courses
    const unsubscribeCourses = onSnapshot(collection(db, "courses"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDynamicCourses(fetched);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching courses:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeCourses();
    };
  }, [nav]);

  const calculateVideoProgress = (courseId, isStatic) => {
    const completed = user.completedLessons?.[courseId]?.length || 0;
    let total = 1;

    if (isStatic) {
        total = courseData[courseId]?.length || 1;
    } else {
        const course = dynamicCourses.find(c => c.id === courseId);
        // Count video lessons
        const videoCount = course?.lessons?.filter(l => l.type === 'video').length || 0;
        // If course has no video lessons, ensure total is at least 1 to avoid division by zero if needed,
        // but realistic total should be used.
        total = videoCount || 1; 
    }
    return Math.round((completed / total) * 100);
  };

  const calculateQuizProgress = (courseId) => {
    // This assumes quiz results are stored keyed by courseId
    const result = user.quizResults?.[courseId];
    if (!result) return 0;
    return Math.round((result.score / result.total) * 100); 
  };

  // 1. Prepare all courses list (Static + Dynamic)
  const staticSubjects = [
    { name: "Maths", key: "math", isStatic: true },
    { name: "Science", key: "science", isStatic: true },
    { name: "English", key: "english", isStatic: true },
    { name: "Computer", key: "computer", isStatic: true },
  ];

  const allCourses = [
      ...staticSubjects.map(sub => ({
          ...sub,
          id: sub.key,
          video: calculateVideoProgress(sub.key, true),
          quiz: calculateQuizProgress(sub.key)
      })),
      ...dynamicCourses.map(course => ({
          name: course.title,
          id: course.id,
          isStatic: false,
          video: calculateVideoProgress(course.id, false),
          quiz: calculateQuizProgress(course.id) // Assuming reuse of logic
      }))
  ];

  // 2. Calculate Stats
  const coursesEnrolled = allCourses.length;

  // Calculate Quizzes Available
  // Static Quizzes from ../data/quizzes.js
  const staticQuizzesCount = quizzes.length;

  // Dynamic Quizzes from Firestore courses
  let dynamicQuizzesCount = 0;
  dynamicCourses.forEach(c => {
      // Quizzes from 'lessons' array
      dynamicQuizzesCount += c.lessons?.filter(l => l.type === 'quiz').length || 0;
      // Quizzes from 'quizzes' array (if used in AddCourses)
      dynamicQuizzesCount += c.quizzes?.length || 0;
  });

  const totalQuizzes = staticQuizzesCount + dynamicQuizzesCount;

  // Overall Progress
  const totalProgress = allCourses.reduce((acc, curr) => acc + curr.video + curr.quiz, 0);
  const overallProgress = allCourses.length ? Math.round(totalProgress / (allCourses.length * 2)) : 0;

  // Helper for Pie Data
  const getPieData = (percentage) => [
    { name: 'Completed', value: percentage },
    { name: 'Remaining', value: 100 - percentage }
  ];
  const COLORS = ['#22c55e', '#e5e7eb']; // Green, Gray

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="min-h-screen flex bg-gray-100">

      {/* ------------------- SIDEBAR ------------------- */}
      <aside className="w-64 bg-white shadow-md p-6">
        <h2 className="text-2xl font-bold text-blue-600 mb-8">Student Panel</h2>

        <nav className="flex flex-col gap-4">
          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded">
            📊 Dashboard
          </button>

          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/my-courses")}>
              📚 My Courses
          </button>

          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/quiz")}>
            ❓ Quiz
          </button>

          <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded"
            onClick={() => nav("/progress")}>
            🎓 Progress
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

      {/* ------------------- MAIN CONTENT ------------------- */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome, {user.name} 👋</h1>
            <p className="text-gray-600">
              Here is your learning overview for today.
            </p>
          </div>
          
          <div 
            onClick={() => nav("/profile")}
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition-colors"
          >
            <div className="text-right hidden sm:block">
              <p className="font-bold text-sm text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.grade || "Student"}</p>
            </div>
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
              alt="Profile" 
              className="w-10 h-10 rounded-full border border-gray-200 bg-white"
            />
          </div>
        </div>

        {/* ------------------- PROGRESS CARDS ------------------- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="p-5 bg-white rounded-lg shadow">
            <h3 className="text-lg font-semibold">Courses Enrolled</h3>
            <p className="text-3xl font-bold text-blue-600">{coursesEnrolled}</p>
          </div>

          <div className="p-5 bg-white rounded-lg shadow">
            <h3 className="text-lg font-semibold">Quizzes Available</h3>
            <p className="text-3xl font-bold text-purple-600">{totalQuizzes}</p>
          </div>

          <div className="p-5 bg-white rounded-lg shadow flex flex-col items-center justify-center relative">
            <h3 className="text-lg font-semibold w-full text-left">Overall Progress</h3>
            <div className="h-32 w-full mt-2 relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={getPieData(overallProgress)}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={50}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                        >
                            {getPieData(overallProgress).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Percentage */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-gray-700">{overallProgress}%</span>
                </div>
            </div>
          </div>
        </div>

        {/* ------------------- COURSES LIST ------------------- */}
        <div className="bg-white p-6 rounded-lg shadow mb-10">
          <h2 className="text-xl font-bold mb-3">📘 Your Courses</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {allCourses.map((sub) => {
              const progressRef = Math.round((sub.video + sub.quiz) / 2);
              const data = getPieData(progressRef);
              
              return (
              <div
                key={sub.id}
                className="p-4 border rounded-md flex justify-between items-center"
              >
                <div className="flex items-center gap-4">
                    {/* Mini Pie Chart */}
                    <div className="w-12 h-12 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={15}
                                    outerRadius={22}
                                    startAngle={90}
                                    endAngle={-270}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div>
                      <p className="font-semibold capitalize">{sub.name}</p>
                      <p className="text-gray-500 text-sm">{progressRef}% Completed</p>
                    </div>
                </div>

                <button 
                  onClick={() => nav(`/course/${sub.isStatic ? sub.name.toLowerCase() : sub.id}`)}
                  className="px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  Continue
                </button>
              </div>
            )})}
          </div>
        </div>
      </main>
    </div>
  );
}
