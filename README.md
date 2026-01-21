# Rural Learning Hub — Starter (Full package)

This starter includes:
- React + Vite + Tailwind UI for Signup/Login/Forgot
- Firebase auth wiring for signup, login, reset (replace firebase config in src/firebase.js)
- Simple protected routes and student/teacher pages
- Cloud Functions stub for Cloudinary upload (see functions folder)

## Setup
1. Install dependencies:

```bash
npm install
```

2. In `src/firebase.js` replace config with your Firebase project's values.
3. Start dev server:

```bash
npm run dev
```

4. Functions:

```
cd functions
npm install
```

## Notes
- This is a starter template. For production, secure Cloudinary keys using functions, add Firestore rules, and validate inputs.
