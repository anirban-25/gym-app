
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Your web app's Firebase configuration
const clientCredentials = {
  apiKey: "AIzaSyAhIMtgSbLptI1LMxvHa1JBIJfQU7a20_Y",
  authDomain: "gym-app-22383.firebaseapp.com",
  projectId: "gym-app-22383",
  storageBucket: "gym-app-22383.firebasestorage.app",
  messagingSenderId: "642359960203",
  appId: "1:642359960203:web:d8602331ab8092b3d4aa8e"
};


if (!getApps().length) {
  initializeApp(clientCredentials)
}

export const auth = getAuth()
export const db = getFirestore()