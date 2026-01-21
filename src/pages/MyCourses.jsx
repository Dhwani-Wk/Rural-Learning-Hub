import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseData } from "../data/courses";
import { auth, db } from "../firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function MyCourses() {
  const nav = useNavigate();
  const [progressData, setProgressData] = useState({});

  // Static courses
  const staticCourses = [
    {
      id: "math",
      name: "Mathematics",
      image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=600",
    },
    {
      id: "science",
      name: "Science",
      image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=600",
    },
    {
      id: "english",
      name: "English",
      image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    },
    {
      id: "computer",
      name: "Computer Basics",
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&q=80&w=600",
    },
  ];

  const [courses, setCourses] = useState(staticCourses);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "courses"));
        const fetchedCourses = querySnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().title,
          image: doc.data().thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600",
          lessons: doc.data().lessons,
          quizzes: doc.data().quizzes
        }));
        
        // Merge static and fetched courses, ensuring no duplicates if fetched again
        setCourses([...staticCourses, ...fetchedCourses]);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    fetchCourses();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "students", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProgressData(data.completedLessons || {});
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const getProgress = (courseKey) => {
    const completed = progressData[courseKey]?.length || 0;
    
    // Find course in state to get total lessons
    const course = courses.find(c => c.id === courseKey);
    
    let total = 1;
    if (course) {
        if (courseData[courseKey]) {
            // Static
            total = courseData[courseKey].length;
        } else {
             // Dynamic - count videos + quizzes
             total = (course.lessons?.length || 0) + (course.quizzes?.length || 0) || 1;
        }
    }
    
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => nav("/dashboard")}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Back
        </button>
        <h1 className="text-3xl font-bold mb-8 text-gray-900">📚 My Courses</h1>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((c) => {
            const progress = getProgress(c.id);
            return (
              <div
                key={c.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col"
              >
                {/* Course Image */}
                <div className="h-48 overflow-hidden bg-gray-200">
                  <img
                    src={c.image}
                    alt={c.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Card Content */}
                <div className="p-6 flex flex-col flex-grow">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    {c.name}
                  </h2>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="mt-auto">
                    <button
                      onClick={() => nav(`/course/${c.id}`)}
                      className="w-max bg-indigo-600 text-white text-sm font-medium px-6 py-2.5 rounded-md hover:bg-indigo-700 transition-colors"
                    >
                      View Course
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
