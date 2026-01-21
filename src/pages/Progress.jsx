import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseData } from "../data/courses";
import { auth, db } from "../firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function Progress() {
  const nav = useNavigate();
  const [videoProgress, setVideoProgress] = useState({});
  const [quizProgress, setQuizProgress] = useState({});
  const [dynamicCourses, setDynamicCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        // Fetch User Progress
        if (auth.currentUser) {
            const docRef = doc(db, "students", auth.currentUser.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              const data = docSnap.data();
              setVideoProgress(data.completedLessons || {});
              setQuizProgress(data.quizResults || {});
            }
        }

        // Fetch Dynamic Courses
        try {
            const querySnapshot = await getDocs(collection(db, "courses"));
            const fetched = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setDynamicCourses(fetched);
        } catch (error) {
            console.error("Error fetching courses:", error);
        } finally {
            setLoading(false);
        }
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchData();
      } else {
        nav("/login");
      }
    });
    return () => unsubscribe();
  }, [nav]);

  const calculateVideoProgress = (courseId, isStatic) => {
    const completed = videoProgress[courseId]?.length || 0;
    let total = 1;

    if (isStatic) {
        total = courseData[courseId]?.length || 1;
    } else {
        const course = dynamicCourses.find(c => c.id === courseId);
        const videoCount = course?.lessons?.filter(l => l.type === 'video').length || 0;
        total = videoCount || 1;
    }
    return Math.round((completed / total) * 100);
  };

  const calculateQuizProgress = (courseId) => {
    const result = quizProgress[courseId];
    if (!result) return 0;
    return Math.round((result.score / result.total) * 100);
  };

  // Static Subjects
  const staticSubjects = [
    { name: "Maths", key: "math", color: "bg-blue-500", hex: "#3b82f6", isStatic: true },
    { name: "Science", key: "science", color: "bg-green-500", hex: "#22c55e", isStatic: true },
    { name: "English", key: "english", color: "bg-yellow-500", hex: "#eab308", isStatic: true },
    { name: "Computer", key: "computer", color: "bg-purple-500", hex: "#a855f7", isStatic: true },
  ];

  // Dynamic Subjects (Assign random colors for now or cycle through)
  const dynamicSubjects = dynamicCourses.map((course, index) => {
      const colors = [
          { color: "bg-red-500", hex: "#ef4444" },
          { color: "bg-indigo-500", hex: "#6366f1" },
          { color: "bg-pink-500", hex: "#ec4899" },
          { color: "bg-teal-500", hex: "#14b8a6" }
      ];
      const colorObj = colors[index % colors.length];
      return {
          name: course.title,
          key: course.id,
          ...colorObj,
          isStatic: false
      };
  });

  const allSubjects = [...staticSubjects, ...dynamicSubjects].map(sub => ({
    ...sub,
    video: calculateVideoProgress(sub.key, sub.isStatic),
    quiz: calculateQuizProgress(sub.key)
  }));


  const avgScore = allSubjects.length > 0 ? Math.round(allSubjects.reduce((acc, curr) => acc + curr.quiz, 0) / allSubjects.length) : 0;
  const totalVideos = allSubjects.length > 0 ? allSubjects.reduce((acc, curr) => acc + curr.video, 0) / allSubjects.length : 0;
  
  // Calculate Active Courses (Progress > 0)
  const activeCoursesCount = allSubjects.filter(sub => sub.video > 0 || sub.quiz > 0).length;

  // Calculate Pie Chart Segments
  const totalQuizScore = allSubjects.reduce((acc, curr) => acc + curr.quiz, 0);
  let currentAngle = 0;
  const pieSegments = totalQuizScore === 0 ? "#e5e7eb 0% 100%" : allSubjects.map((sub) => {
    const percentage = (sub.quiz / totalQuizScore) * 100;
    const start = currentAngle;
    currentAngle += percentage;
    return `${sub.hex} ${start}% ${currentAngle}%`;
  }).join(", ");

  if (loading) return <div className="p-8">Loading progress...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => nav(-1)}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Back
        </button>

        <h1 className="text-3xl font-bold mb-8 text-gray-900">📈 My Learning Progress</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium uppercase">Average Quiz Score</h3>
            <p className="text-4xl font-bold text-indigo-600 mt-2">{avgScore}%</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium uppercase">Course Completion</h3>
            <p className="text-4xl font-bold text-green-600 mt-2">{Math.round(totalVideos)}%</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium uppercase">Active Courses</h3>
            <p className="text-4xl font-bold text-gray-800 mt-2">{activeCoursesCount}</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Video Progress Chart (Bar) */}
          <div className="bg-white p-8 rounded-xl shadow-sm">
            <h2 className="text-xl font-bold mb-6 text-gray-800">📺 Video Completion</h2>
            <div className="flex items-end justify-between h-64 space-x-4 overflow-x-auto">
              {allSubjects.map((sub) => (
                <div key={sub.name} className="flex flex-col items-center flex-1 h-full group min-w-[60px]">
                  <div className="relative w-full flex justify-center items-end h-full bg-gray-100 rounded-t-lg overflow-hidden">
                    <div 
                      className={`w-full ${sub.color} transition-all duration-1000 ease-out group-hover:opacity-90`}
                      style={{ height: `${sub.video}%` }}
                    ></div>
                    <span className="absolute bottom-2 text-white font-bold text-sm drop-shadow-md">
                      {sub.video}%
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-gray-600 truncate w-full text-center">{sub.name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quiz Performance Chart (Pie) */}
          <div className="bg-white p-8 rounded-xl shadow-sm flex flex-col items-center">
            <h2 className="text-xl font-bold mb-6 text-gray-800 w-full text-left">📝 Quiz Performance Distribution</h2>
            
            <div className="relative w-64 h-64 rounded-full shadow-inner"
              style={{ background: `conic-gradient(${pieSegments})` }}
            >
              {/* Inner Circle for Donut Effect (Optional, remove for full pie) */}
              <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-sm">
                <span className="text-gray-400 font-medium text-sm">Score Dist.</span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 mt-8 w-full">
              {allSubjects.map((sub) => (
                <div key={sub.name} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${sub.color}`}></div>
                  <span className="text-sm text-gray-600 font-medium">{sub.name} ({sub.quiz}%)</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
