import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { auth } from './firebaseConfig.js'

export const signup = (email, pw) => createUserWithEmailAndPassword(auth, email, pw)
export const login  = (email, pw) => signInWithEmailAndPassword(auth, email, pw)
export const logout = ()          => signOut(auth)
export const onAuth = (cb)        => onAuthStateChanged(auth, cb)
