/**
 * Firebase configuration — reads ONLY from Vite environment variables.
 *
 * DO NOT invent or hardcode Firebase config here. Until Reduan creates a
 * Firebase project and supplies real values (see backend/SETUP_GUIDE.md),
 * `firebaseEnabled` is false and the app runs in clearly-labelled DEMO mode:
 * registration and prayer records are stored only in the browser
 * (localStorage) and Google Sign-In is disabled.
 *
 * Required variables (set in GitHub Actions Variables / .env, never committed):
 *   VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID,
 *   VITE_FIREBASE_APP_ID, VITE_FIREBASE_MESSAGING_SENDER_ID (optional),
 *   VITE_FIREBASE_STORAGE_BUCKET (optional), VITE_API_URL (Apps Script web app)
 */

export interface FirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  appId?: string;
  messagingSenderId?: string;
  storageBucket?: string;
}

export const firebaseConfig: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
};

/** True only when the minimum Firebase config is present. */
export const firebaseEnabled: boolean = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId,
);

/** Apps Script backend URL (empty until Reduan deploys it himself — see SETUP_GUIDE.md). */
export const apiUrl: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export const backendEnabled: boolean = apiUrl.length > 0;
