import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA7QLyJ1BoFlebJQKVm_AJZ6pvk9v_XR9Y",
  authDomain: "freelancehub-34561.firebaseapp.com",
  projectId: "freelancehub-34561",
  storageBucket: "freelancehub-34561.firebasestorage.app",
  messagingSenderId: "1094863434037",
  appId: "1:1094863434037:web:e6a7a7b1fa63f2d6d41c7c",
  measurementId: "G-X9N9E0L72Z"
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
