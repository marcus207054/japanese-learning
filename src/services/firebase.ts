import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  Auth,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  Firestore,
} from 'firebase/firestore';
import { UserAccountProfile, UserProgress } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error(
      'Firebase keys are not configured yet. Add them to .env (see .env.example & FIREBASE_SETUP.md) or continue in Guest Mode.'
    );
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loadCloudProgress(uid: string): Promise<UserProgress | null> {
  if (!db) return null;
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProgress;
}

export async function saveCloudProgress(
  uid: string,
  progress: UserProgress,
  profile?: UserAccountProfile
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'users', uid);
  const merged: UserProgress = profile
    ? {
        ...progress,
        accountProfile: {
          ...progress.accountProfile,
          ...profile,
        },
      }
    : progress;
  // Firestore rejects any nested `undefined` field (e.g., MistakeItem.formKey / lastUserAnswer).
  // Strip all undefined keys recursively before writing!
  const sanitized = JSON.parse(JSON.stringify(merged)) as UserProgress;
  await setDoc(ref, sanitized);
}

export interface AdminUserRecord {
  uid: string;
  progress: UserProgress;
}

export async function listAllCloudUsers(): Promise<AdminUserRecord[]> {
  if (!db) {
    throw new Error('Firebase 尚未設定，無法讀取雲端用戶資料。');
  }
  const snap = await getDocs(collection(db, 'users'));
  const rows: AdminUserRecord[] = [];
  snap.forEach((docSnap) => {
    rows.push({
      uid: docSnap.id,
      progress: docSnap.data() as UserProgress,
    });
  });
  return rows.sort((a, b) => (b.progress.updatedAt || 0) - (a.progress.updatedAt || 0));
}

export async function adminSaveCloudUser(uid: string, progress: UserProgress): Promise<void> {
  if (!db) {
    throw new Error('Firebase 尚未設定。');
  }
  const ref = doc(db, 'users', uid);
  const sanitized = JSON.parse(
    JSON.stringify({
      ...progress,
      updatedAt: Date.now(),
    })
  ) as UserProgress;
  await setDoc(ref, sanitized);
}

export async function adminDeleteCloudUser(uid: string): Promise<void> {
  if (!db) {
    throw new Error('Firebase 尚未設定。');
  }
  await deleteDoc(doc(db, 'users', uid));
}
