# Firebase Setup Guide (Free Spark Plan)

Kotoba Dojo works **out-of-the-box in Guest Mode** using browser Local Storage. To enable **Google Sign-In** and **Cloud Firestore Sync** across devices:

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (Free Spark Plan).
2. In **Build → Authentication → Sign-in method**, enable **Google**.
3. In **Build → Firestore Database**, create a database in **Production mode** and apply these security rules so users can only read/write their own progress:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
4. In **Project Settings → General → Your apps**, register a **Web app (`</>`)** and copy the `firebaseConfig` values.
5. Duplicate `.env.example` as `.env` in the project root and paste your keys.
6. Restart the Vite dev server (`npm run dev`). The **Sign in with Google** button will automatically connect and migrate any existing Guest progress to your cloud profile!
