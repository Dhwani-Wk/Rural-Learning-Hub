import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { collection, addDoc, doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate, useParams } from "react-router-dom";

export default function TeacherUpload() {
  const nav = useNavigate();
  const { courseId } = useParams();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");

  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    if (courseId) {
      const fetchCourse = async () => {
        const docRef = doc(db, "courses", courseId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title);
          setDescription(data.description);
          setThumbnail(data.thumbnail);
          setLessons(data.lessons || []);
          setQuizzes(data.quizzes || []);
        }
      };
      fetchCourse();
    }
  }, [courseId]);

  // Add lesson
  const addLesson = () => {
    setLessons([
      ...lessons,
      { id: Date.now(), title: "", type: "video", content: "" }
    ]);
  };

  // Add quiz
  const addQuiz = () => {
    setQuizzes([
      ...quizzes,
      {
        id: Date.now(),
        title: "",
        questions: [{ q: "", options: ["", "", "", ""], answer: "" }]
      }
    ]);
  };

  // Delete lesson
  const deleteLesson = (index) => {
    const updated = [...lessons];
    updated.splice(index, 1);
    setLessons(updated);
  };

  // Delete quiz
  const deleteQuiz = (index) => {
    const updated = [...quizzes];
    updated.splice(index, 1);
    setQuizzes(updated);
  };

  const saveCourse = async () => {
    const courseData = {
      title,
      description,
      thumbnail,
      createdBy: auth.currentUser.uid,
      lessons,
      quizzes,
      updatedAt: Date.now()
    };

    if (courseId) {
      await updateDoc(doc(db, "courses", courseId), courseData);
      alert("Course updated successfully!");
    } else {
      await addDoc(collection(db, "courses"), { ...courseData, createdAt: Date.now() });
      alert("Course uploaded successfully!");
    }

    nav("/teacher/manage-content");
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button onClick={() => nav("/teacher/manage-content")} className="text-blue-600 mb-4">
        ← Back
      </button>

      <h1 className="text-3xl font-bold mb-6">{courseId ? "✏️ Edit Course" : "📤 Upload Course"}</h1>

      <div className="space-y-6">
        
        {/* Course Title */}
        <input
          placeholder="Course Title"
          className="w-full p-3 border rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Description */}
        <textarea
          placeholder="Course Description"
          className="w-full p-3 border rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Thumbnail URL */}
        <input
          placeholder="Thumbnail Image URL"
          className="w-full p-3 border rounded"
          value={thumbnail}
          onChange={(e) => setThumbnail(e.target.value)}
        />

        {/* ADD LESSONS */}
        <div>
          <h2 className="text-xl font-semibold mb-2">📚 Lessons</h2>
          <button
            onClick={addLesson}
            className="bg-green-600 text-white px-4 py-2 rounded mb-4"
          >
            + Add Lesson
          </button>

          {lessons.map((lesson, index) => (
            <div key={lesson.id} className="p-4 bg-gray-100 border rounded mb-4 relative">
              <button 
                onClick={() => deleteLesson(index)}
                className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold"
              >
                ✕
              </button>
              
              <input
                placeholder="Lesson Title"
                className="w-full p-2 border rounded mb-2"
                value={lesson.title}
                onChange={(e) => {
                  const updated = [...lessons];
                  updated[index].title = e.target.value;
                  setLessons(updated);
                }}
              />

              <select
                className="w-full p-2 border rounded mb-2"
                value={lesson.type}
                onChange={(e) => {
                  const updated = [...lessons];
                  updated[index].type = e.target.value;
                  setLessons(updated);
                }}
              >
                <option value="video">Video</option>
                <option value="text">Text</option>
                <option value="quiz">Quiz</option>
              </select>

              <input
                placeholder="Video URL or Text Content"
                className="w-full p-2 border rounded"
                value={lesson.content}
                onChange={(e) => {
                  const updated = [...lessons];
                  updated[index].content = e.target.value;
                  setLessons(updated);
                }}
              />
            </div>
          ))}
        </div>

        {/* ADD QUIZ */}
        <div>
          <h2 className="text-xl font-semibold mb-2">❓ Quizzes</h2>

          <button
            onClick={addQuiz}
            className="bg-yellow-600 text-white px-4 py-2 rounded mb-4"
          >
            + Add Quiz
          </button>

          {quizzes.map((quiz, qi) => (
            <div key={quiz.id} className="p-4 bg-gray-100 border rounded mb-4 relative">
              <button 
                onClick={() => deleteQuiz(qi)}
                className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold"
              >
                ✕
              </button>
              
              <input
                placeholder="Quiz Title"
                className="w-full p-2 border rounded mb-4"
                value={quiz.title}
                onChange={(e) => {
                  const updated = [...quizzes];
                  updated[qi].title = e.target.value;
                  setQuizzes(updated);
                }}
              />

              {/* Questions */}
              {quiz.questions.map((q, i) => (
                <div key={i} className="mb-4">
                  <input
                    placeholder="Question"
                    className="w-full p-2 border rounded mb-2"
                    value={q.q}
                    onChange={(e) => {
                      const updated = [...quizzes];
                      updated[qi].questions[i].q = e.target.value;
                      setQuizzes(updated);
                    }}
                  />

                  {q.options.map((opt, oi) => (
                    <input
                      key={oi}
                      placeholder={`Option ${oi + 1}`}
                      className="w-full p-2 border rounded mb-1"
                      value={opt}
                      onChange={(e) => {
                        const updated = [...quizzes];
                        updated[qi].questions[i].options[oi] = e.target.value;
                        setQuizzes(updated);
                      }}
                    />
                  ))}

                  <input
                    placeholder="Correct Answer"
                    className="w-full p-2 border rounded mb-2"
                    value={q.answer}
                    onChange={(e) => {
                      const updated = [...quizzes];
                      updated[qi].questions[i].answer = e.target.value;
                      setQuizzes(updated);
                    }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* SAVE BUTTON */}
        <button
          onClick={saveCourse}
          className="bg-indigo-600 text-white px-6 py-3 rounded-md w-full mt-6 hover:bg-indigo-700"
        >
          {courseId ? "Update Course" : "Save Course"}
        </button>
      </div>
    </div>
  );
}