import React from "react";
import { useNavigate } from "react-router-dom";
import { quizzes } from "../data/quizzes";

export default function Quiz() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => nav("/dashboard")}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Back
        </button>

        <h1 className="text-3xl font-bold mb-8 text-gray-900">❓ Available Quizzes</h1>

        <div className="grid gap-6">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow flex justify-between items-center"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900">{q.title}</h2>
                <p className="text-gray-600">{q.questions.length} Questions</p>
              </div>
              <button 
                onClick={() => nav(`/quiz/${q.id}`)}
                className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors"
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
