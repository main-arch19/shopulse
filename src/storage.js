import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore'
import { db } from './firebaseConfig.js'

export const get = async (userId, key) => {
  const snap = await getDoc(doc(db, 'users', userId, 'data', key))
  return snap.exists() ? snap.data().value : null
}

export const set = async (userId, key, value) =>
  setDoc(doc(db, 'users', userId, 'data', key), { value, updatedAt: new Date() })

export const remove = async (userId, key) =>
  deleteDoc(doc(db, 'users', userId, 'data', key))
