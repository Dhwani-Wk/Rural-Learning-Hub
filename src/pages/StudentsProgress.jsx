import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { courseData } from "../data/courses"; // Static data

export default function StudentsProgress() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalLessons, setTotalLessons] = useState(0);
  const nav = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Calculate Total Lessons (Static + Dynamic)
        let total = 0;
        
        // Static
        Object.values(courseData).forEach(course => {
           total += course.length;
        });

        // Dynamic
        const coursesSnap = await getDocs(collection(db, "courses"));
        coursesSnap.forEach(doc => {
            const data = doc.data();
            const lessonCount = (data.lessons?.length || 0) + (data.quizzes?.length || 0);
            total += lessonCount;
        });
        
        setTotalLessons(total);

        // 2. Fetch Students
        const querySnapshot = await getDocs(collection(db, "students"));
        
        const fetchedStudents = querySnapshot.docs.map(doc => {
             const data = doc.data();
             const completedMap = data.completedLessons || {};
             let completedCount = 0;
             
             Object.values(completedMap).forEach(lessons => {
                 if (Array.isArray(lessons)) {
                     completedCount += lessons.length;
                 }
             });

             return {
                 id: doc.id,
                 name: data.name || "Unknown Student",
                 grade: data.grade || "N/A",
                 completedCount
             };
        });

        setStudents(fetchedStudents);

      } catch (error) {
        console.error("Error fetching data:", error);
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

  if (loading) return <div className="p-8">Loading student data...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">All Students Progress</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {students.map(student => {
            const completed = student.completedCount;
            // Prevent division by zero if totalLessons is 0 (though unlikely)
            const total = totalLessons || 1; 
            const percentage = Math.round((completed / total) * 100);
            const remaining = total - completed;

            const data = [
                { name: 'Completed', value: completed },
                { name: 'Remaining', value: remaining > 0 ? remaining : 0 },
            ];
            
            const COLORS = ['#0088FE', '#E5E7EB']; // Blue for completed, Gray for remaining

            return (
                <div key={student.id} className="bg-white border rounded-lg shadow-sm p-6 flex flex-col items-center">
                    <div className="w-full mb-4">
                        <h3 className="font-bold text-lg">{student.name}</h3>
                        <p className="text-sm text-gray-500">{student.grade}</p>
                    </div>

                    <div className="w-48 h-48 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Centered Percentage */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                            <span className="text-xl font-bold text-gray-700">{percentage}%</span>
                        </div>
                    </div>
                    
                    <div className="mt-4 flex gap-4 text-sm">
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span>Completed</span>
                        </div>
                         <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                            <span>Remaining</span>
                        </div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
}
