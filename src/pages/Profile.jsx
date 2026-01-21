import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function Profile() {
  const nav = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [collectionName, setCollectionName] = useState("students"); // Default to students, but will detect

  const [user, setUser] = useState({
    name: "",
    email: "",
    grade: "",
    subject: "",
    grade: "",
    subject: "",
    school: "",
    pincode: "",
    bio: "",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Student"
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          // Try Student First
          let docRef = doc(db, "students", currentUser.uid);
          let docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
              setCollectionName("students");
          } else {
              // Try Teacher
              docRef = doc(db, "teachers", currentUser.uid);
              docSnap = await getDoc(docRef);
              if (docSnap.exists()) {
                  setCollectionName("teachers");
              }
          }

          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser(prev => ({
              ...prev,
              ...data,
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name || 'Student'}`
            }));
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        nav("/login");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [nav]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSave = async () => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const docRef = doc(db, collectionName, currentUser.uid);
        await updateDoc(docRef, {
          name: user.name,
          grade: user.grade || "",
          subject: user.subject || "",
          school: user.school,
          pincode: user.pincode || "147201",
          bio: user.bio
        });
        setIsEditing(false);
        alert("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => nav(-1)}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Back
        </button>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Cover / Header */}
          <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600"></div>

          <div className="px-8 pb-8">
            {/* Avatar */}
            <div className="relative -mt-16 mb-6 flex justify-between items-end">
              <img 
                src={user.avatar} 
                alt="Profile" 
                className="w-32 h-32 rounded-full border-4 border-white bg-white shadow-md"
              />
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  isEditing 
                    ? "bg-green-600 text-white hover:bg-green-700" 
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {isEditing ? "Save Changes" : "Edit Profile"}
              </button>
            </div>

            {/* Form / Details */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={user.name}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                )}
              </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                  <p className="text-gray-900 font-medium">{user.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    {user.role === "teacher" ? "Subject" : "Class / Grade"}
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name={user.role === "teacher" ? "subject" : "grade"}
                      value={user.role === "teacher" ? user.subject : user.grade}
                      onChange={handleChange}
                      placeholder={user.role === "teacher" ? "e.g. Mathematics" : "e.g. 10th Standard"}
                      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">
                      {user.role === "teacher" 
                        ? (user.subject || "Not set") 
                        : (user.grade || "Not set")}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Pincode</label>
                <p className="text-gray-900 font-medium">{user.pincode || "147201"}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">School Name</label>
                {isEditing ? (
                  <select
                    name="school"
                    value={user.school}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                     {[
                        "Select School...",
                        "Govt High School, Nabha",
                        "Ripudaman College, Nabha",
                        "Punjab Public School, Nabha",
                        "Modi Public School",
                        "High School for Girls, Nabha"
                      ].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                ) : (
                  <p className="text-gray-900 font-medium">{user.school || "Not set"}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Bio</label>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={user.bio}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Tell us about yourself..."
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                  ></textarea>
                ) : (
                  <p className="text-gray-700 leading-relaxed">{user.bio || "No bio added yet."}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
