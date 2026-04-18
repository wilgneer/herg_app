import { createContext, useContext, useState, useEffect } from 'react';
import {
  collection, query, where, onSnapshot,
  addDoc, deleteDoc, updateDoc, doc, arrayUnion,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const TimersContext = createContext(null);

export function TimersProvider({ userId, children }) {
  const [timers, setTimers] = useState([]);

  useEffect(() => {
    if (!userId) return;
    const q = query(collection(db, 'timers'), where('userId', '==', userId));
    const unsub = onSnapshot(q, (snap) => {
      setTimers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [userId]);

  const addTimer = (data) =>
    addDoc(collection(db, 'timers'), { ...data, userId });

  const deleteTimer = (id) =>
    deleteDoc(doc(db, 'timers', id));

  const pinTimer = (id, val) =>
    updateDoc(doc(db, 'timers', id), { pinned: val });

  const registerRelapse = (id) => {
    const now = new Date().toISOString();
    return updateDoc(doc(db, 'timers', id), { date: now, recaidas: arrayUnion(now) });
  };

  return (
    <TimersContext.Provider value={{ timers, addTimer, deleteTimer, pinTimer, registerRelapse }}>
      {children}
    </TimersContext.Provider>
  );
}

export const useTimers = () => useContext(TimersContext);
