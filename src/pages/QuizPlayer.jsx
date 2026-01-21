import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizzes } from "../data/quizzes";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

export default function QuizPlayer() {
  const { id } = useParams();
  const nav = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);

  useEffect(() => {
    const foundQuiz = quizzes.find((q) => q.id === parseInt(id));
    if (foundQuiz) {
      setQuiz(foundQuiz);
    } else {
      // Handle quiz not found
      alert("Quiz not found!");
      nav("/quiz");
    }
  }, [id, nav]);

  const saveResult = async (finalScore) => {
    if (auth.currentUser && quiz) {
      try {
        const userRef = doc(db, "students", auth.currentUser.uid);
        await setDoc(userRef, {
          quizResults: {
            [quiz.subject]: {
              score: finalScore,
              total: quiz.questions.length,
              timestamp: new Date().toISOString()
            }
          }
        }, { merge: true });
        console.log("Quiz result saved!");
      } catch (error) {
        console.error("Error saving quiz result:", error);
      }
    }
  };

  const handleAnswerOptionClick = (selectedAnswer) => {
    let newScore = score;
    if (selectedAnswer === quiz.questions[currentQuestion].correctAnswer) {
      newScore = score + 1;
      setScore(newScore);
    }

    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < quiz.questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowScore(true);
      saveResult(newScore);
    }
  };

  if (!quiz) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-2xl">
        {showScore ? (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Quiz Completed! 🎉</h2>
            <p className="text-xl mb-6">
              You scored <span className="text-indigo-600 font-bold">{score}</span> out of{" "}
              {quiz.questions.length}
            </p>
            <button
              onClick={() => nav("/quiz")}
              className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
            >
              Back to Quizzes
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-800">{quiz.title}</h1>
                <span className="text-gray-500 text-sm">
                  Question {currentQuestion + 1}/{quiz.questions.length}
                </span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-medium text-gray-900 mb-6">
                {quiz.questions[currentQuestion].question}
              </h2>
              <div className="grid gap-4">
                {quiz.questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerOptionClick(option)}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:bg-indigo-50 hover:border-indigo-300 transition-colors"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
