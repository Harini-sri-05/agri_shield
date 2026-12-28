/* =====================================================================
   AgriShield — Firebase Configuration (Single Config File)
   Replace every placeholder below with your project's Web app config
   from Firebase Console:
     Project settings -> General -> Your apps -> Web app (</>)
   ===================================================================== */

export const firebaseConfig = {
  apiKey: "AIzaSyDB34WDVFYM5t_408LeJj8Q3J_1PX-Gmvw",
  authDomain: "agri-shield-2027.firebaseapp.com",
  projectId: "agri-shield-2027",
  storageBucket: "agri-shield-2027.firebasestorage.app",
  messagingSenderId: "43594978112",
  appId: "1:43594978112:web:1f9839131c163a4b33a0a5"
};

/**
 * Returns true only when all placeholder values have been replaced.
 */
export function isFirebaseConfigured() {
  const required = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId
  ];
  return required.every(
    (val) => typeof val === "string" && val.trim().length > 0 && !val.includes("YOUR_")
  );
}
