import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage"; 

const firebaseConfig = {
  apiKey: "AIzaSyA7d32oAk62Ct1szD9QJVMUPG1RfGxPe70",
  authDomain: "bumpnq.firebaseapp.com",
  databaseURL: "https://bumpnq-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "bumpnq",
  storageBucket: "bumpnq.firebasestorage.app",
  messagingSenderId: "672006437167",
  appId: "1:672006437167:web:96e7a3b297e288461dc9da"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const storage = getStorage(app); 
