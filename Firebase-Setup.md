================================================================================
           FIREBASE SETUP GUIDE - Rural Learning Hub Project
================================================================================

This guide will help you set up Firebase for the Rural Learning Hub project
step by step.

================================================================================
STEP 1: CREATE A FIREBASE PROJECT
================================================================================

1. Open your browser and go to: https://console.firebase.google.com/

2. Sign in with your Google account

3. Click "Add project" or "Create a project"

4. Enter project name: rural-learning-hub
   (Or any name you prefer)

5. Click "Continue"

6. Google Analytics Setup:
   - You can disable it for now (toggle OFF)
   - Click "Continue"

7. Wait for project creation to complete

8. Click "Continue" to go to your project dashboard

================================================================================
STEP 2: REGISTER YOUR WEB APP
================================================================================

1. In the Firebase Console, you'll see your project overview

2. Click the Web icon (</>)  to add a web app
   (It's in the center of the page, under "Get started by adding Firebase to your app")

3. Enter App nickname: rural-learning-hub

4. Firebase Hosting: Leave unchecked for now

5. Click "Register app"

6. You will see a code snippet with your Firebase configuration:

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef123456"
   };

7. COPY this configuration - you'll need it for the next step

8. Click "Continue to console"

================================================================================
STEP 3: UPDATE FIREBASE CONFIG IN YOUR PROJECT
================================================================================

1. Open the file: src/firebase.js

2. Replace the firebaseConfig object with YOUR values from Step 2

   Current location: d:\Sem 9 Project\rural-learning-hub\src\firebase.js

   The file should look like:

   import { initializeApp } from "firebase/app";
   import { getAuth } from "firebase/auth";
   import { getFirestore } from "firebase/firestore";

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY_HERE",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };

   const app = initializeApp(firebaseConfig);
   export const auth = getAuth(app);
   export const db = getFirestore(app);

================================================================================
STEP 4: ENABLE FIREBASE AUTHENTICATION
================================================================================

1. In Firebase Console, go to the left sidebar

2. Click "Build" to expand the menu

3. Click "Authentication"

4. Click "Get started"

5. Under "Sign-in providers", click on "Email/Password"

6. Toggle the first switch to "Enable"

7. Click "Save"

OPTIONAL - Enable Google Sign-in:
   a. Click "Add new provider"
   b. Select "Google"
   c. Toggle "Enable"
   d. Select your support email
   e. Click "Save"

================================================================================
STEP 5: SET UP FIRESTORE DATABASE
================================================================================

1. In Firebase Console, go to the left sidebar

2. Click "Build" > "Firestore Database"

3. Click "Create database"

4. Choose a location:
   - For India: Select "asia-south1 (Mumbai)"
   - Click "Next"

5. Start in "Test mode" (for development):
   - Select "Start in test mode"
   - Click "Create"

6. Wait for database to be provisioned

IMPORTANT: Test mode allows anyone to read/write for 30 days.
For production, you MUST update security rules!

================================================================================
STEP 6: (OPTIONAL) SET UP FIREBASE STORAGE
================================================================================

If you need to upload files (images, videos):

1. In Firebase Console, go to "Build" > "Storage"

2. Click "Get started"

3. Start in "Test mode"

4. Select the same location as Firestore

5. Click "Done"

6. Add to your src/firebase.js:

   import { getStorage } from "firebase/storage";
   export const storage = getStorage(app);

================================================================================
STEP 7: INSTALL DEPENDENCIES
================================================================================

Open your terminal/command prompt:

1. Navigate to project folder:
   cd "d:\Sem 9 Project\rural-learning-hub"

2. Install all dependencies:
   npm install

================================================================================
STEP 8: RUN THE PROJECT
================================================================================

Start the development server:

   npm run dev

The app will be available at: http://localhost:5173

================================================================================
STEP 9: (OPTIONAL) SET UP CLOUD FUNCTIONS
================================================================================

If you need server-side functions:

1. Install Firebase CLI globally:
   npm install -g firebase-tools

2. Login to Firebase:
   firebase login

3. Initialize functions in your project:
   firebase init functions

4. Navigate to functions folder:
   cd functions
   npm install

5. Deploy functions:
   firebase deploy --only functions

================================================================================
STEP 10: PRODUCTION SECURITY RULES
================================================================================

Before going live, update your Firestore security rules:

1. Go to Firebase Console > Firestore Database > Rules

2. Replace with proper rules. Example:

   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Users can only read/write their own data
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       
       // Courses readable by all authenticated users
       match /courses/{courseId} {
         allow read: if request.auth != null;
         allow write: if request.auth != null && 
                        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
       }
     }
   }

3. Click "Publish"

================================================================================
TROUBLESHOOTING
================================================================================

ERROR: "Firebase App not initialized"
   - Check if firebaseConfig values are correct
   - Make sure you copied all values from Firebase Console

ERROR: "Permission denied"
   - Check Firestore rules
   - Make sure Authentication is enabled
   - Verify user is logged in

ERROR: "Module not found: firebase"
   - Run: npm install firebase

ERROR: "Network error"
   - Check internet connection
   - Verify Firebase project exists
   - Check if project is not disabled

================================================================================
QUICK REFERENCE - FIREBASE CONSOLE LINKS
================================================================================

Firebase Console:     https://console.firebase.google.com/
Authentication:       https://console.firebase.google.com/project/YOUR_PROJECT/authentication
Firestore:            https://console.firebase.google.com/project/YOUR_PROJECT/firestore
Storage:              https://console.firebase.google.com/project/YOUR_PROJECT/storage
Hosting:              https://console.firebase.google.com/project/YOUR_PROJECT/hosting

================================================================================
PROJECT FILES OVERVIEW
================================================================================

Key files in your project:

1. src/firebase.js         - Firebase configuration and initialization
2. src/App.jsx             - Main application with routing
3. src/pages/Login.jsx     - Login page with Firebase Auth
4. src/pages/Signup.jsx    - Signup page with Firebase Auth
5. src/pages/ForgotPassword.jsx - Password reset functionality
6. src/utils/ProtectedRoute.jsx - Route protection for authenticated users

================================================================================
SUMMARY CHECKLIST
================================================================================

[ ] Step 1:  Create Firebase Project
[ ] Step 2:  Register Web App
[ ] Step 3:  Update firebase.js with your config
[ ] Step 4:  Enable Authentication (Email/Password)
[ ] Step 5:  Create Firestore Database
[ ] Step 6:  (Optional) Set up Storage
[ ] Step 7:  Run npm install
[ ] Step 8:  Run npm run dev
[ ] Step 9:  (Optional) Set up Cloud Functions
[ ] Step 10: Update security rules for production

================================================================================
                              END OF GUIDE
================================================================================
