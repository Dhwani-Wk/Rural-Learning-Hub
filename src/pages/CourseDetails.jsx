import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { courseData } from "../data/courses";
import { auth, db } from "../firebase";
import { doc, updateDoc, arrayUnion, setDoc, getDoc } from "firebase/firestore";

export default function CourseDetails() {
  const { courseId } = useParams();
  const nav = useNavigate();

  const [title, setTitle] = useState(courseId);
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);

  useEffect(() => {
    // Check if it's a static course
    if (courseData[courseId]) {
      setTitle(courseId); // Or a proper name mapping if available
      setLessons(courseData[courseId]);
    } else {
      // Fetch from Firestore
      const fetchCourse = async () => {
        try {
          const docRef = doc(db, "courses", courseId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setTitle(data.title);
            setLessons(data.lessons || []);
          }
        } catch (error) {
          console.error("Error fetching course:", error);
        }
      };
      fetchCourse();
    }
  }, [courseId]);

  const handleVideoEnd = async () => {
    if (auth.currentUser && activeLesson) {
      try {
        const userRef = doc(db, "students", auth.currentUser.uid);
        await setDoc(userRef, {
          completedLessons: {
            [courseId]: arrayUnion(activeLesson.id)
          }
        }, { merge: true });
        console.log("Lesson marked as completed!");
        alert("Lesson marked as completed!");
      } catch (error) {
        console.error("Error updating progress:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex justify-center">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-sm overflow-hidden flex flex-col h-[80vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <button
          onClick={() => nav("/my-courses")}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Back
        </button>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">Explore the lessons and quizzes for this subject.</p>
        </div>

        {/* Content Body */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar - Lesson List */}
          <div className="w-1/3 border-r border-gray-100 overflow-y-auto bg-gray-50/50">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                onClick={() => setActiveLesson(lesson)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-colors flex justify-between items-center group ${
                  activeLesson?.id === lesson.id ? "bg-indigo-50" : "hover:bg-gray-50"
                }`}
              >
                <span className={`font-medium ${activeLesson?.id === lesson.id ? "text-indigo-700" : "text-gray-700"}`}>
                  {lesson.title}
                </span>
                
                {/* Type Badge */}
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  lesson.type === 'video' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {lesson.type === 'video' ? 'Video' : 'Quiz'}
                </span>
              </div>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex-1 bg-white p-8 flex items-center justify-center">
            {activeLesson ? (
              <div className="w-full h-full flex flex-col">
                <h2 className="text-xl font-bold mb-6 text-gray-800">{activeLesson.title}</h2>
                
                {activeLesson.type === 'video' ? (
                  (() => {
                    const videoUrl = activeLesson.content || activeLesson.url;
                    const getYouTubeId = (url) => {
                      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
                      const match = url?.match(regExp);
                      return (match && match[2].length === 11) ? match[2] : null;
                    };

                    const youtubeId = getYouTubeId(videoUrl);

                    if (youtubeId) {
                      return (
                        <div className="flex-1 bg-black rounded-lg overflow-hidden relative">
                          <iframe
                            width="100%"
                            height="100%"
                            src={`https://www.youtube.com/embed/${youtubeId}`}
                            title={activeLesson.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="absolute top-0 left-0 w-full h-full"
                          ></iframe>
                        </div>
                      );
                    } else {
                      return (
                        <div className="flex-1 bg-black rounded-lg overflow-hidden relative">
                          <video 
                            src={videoUrl} 
                            controls 
                            className="w-full h-full object-contain"
                            onEnded={handleVideoEnd}
                          />
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-dashed border-gray-300 p-8 text-center">
                    <div className="text-6xl mb-4">❓</div>
                    <h3 className="text-xl font-semibold mb-2">Ready to test your knowledge?</h3>
                    <p className="text-gray-500 mb-6">This quiz contains {activeLesson.questions} questions.</p>
                    <button 
                      onClick={() => nav(`/quiz/${activeLesson.id}`)}
                      className="bg-indigo-600 text-white px-8 py-3 rounded-md hover:bg-indigo-700 transition shadow-sm"
                    >
                      Start Quiz
                    </button>
                  </div>
                )}

                {/* Mark as Completed Button for Video/Text */}
                {/* {activeLesson.type !== 'quiz' && (
                    <div className="mt-4 flex justify-end">
                        <button
                            onClick={handleVideoEnd}
                            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition flex items-center gap-2"
                        >
                            ✅ Mark as Completed
                        </button>
                    </div>
                )} */}
              </div>
            ) : (
              <div className="text-center text-gray-400">
                <p className="text-lg">Select a lesson to start learning</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
