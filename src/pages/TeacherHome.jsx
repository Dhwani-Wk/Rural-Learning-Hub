import React from "react";
import { useOutletContext } from "react-router-dom";

export default function TeacherHome() {
  const { teacher } = useOutletContext();

  return (
    <>
      <h3 className="text-3xl font-semibold mb-6">
        Hi {teacher.name} Here You can Add Courses & Quiz and also see Students Progress 👋
      </h3>
      <div className="bg-white shadow rounded-lg p-6">
        <img
          src="https://media.craiyon.com/2025-08-25/HmjNzHuPRtiV0cBLPlFotA.webp"
          alt="Teacher dashboard illustration"
          className="w-full h-auto rounded-lg"
        />
      </div>
    </>
  );
}
