import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAYzAP156CLGoSguk5orExWlBkO-AX524o",
  authDomain: "resume-project-f6fd8.firebaseapp.com",
  projectId: "resume-project-f6fd8",
  storageBucket: "resume-project-f6fd8.firebasestorage.app",
  messagingSenderId: "129539305847",
  appId: "1:129539305847:web:dc594678e3e1ddaed17172",
  measurementId: "G-BT4Z0476R7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });