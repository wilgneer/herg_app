import { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  collection, query, where, onSnapshot,
  addDoc, deleteDoc, updateDoc, doc, arrayUnion, arrayRemove,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const HabitsContext = createContext(null);

export function HabitsProvider({ userId, children }) {
  const [habits, setHabits] = useState([]);
  const habitsRef = useRef(habits);
  useEffect(() => { habitsRef.current = habits; }, [habits]);

  useEffect(() => {
    if (!userId) return;
    const q = query(collection(db, 'habits'), where('userId', '==', userId));
    const unsub = onSnapshot(q, (snap) => {
      setHabits(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [userId]);

  const addHabit = (data) =>
    addDoc(collection(db, 'habits'), {
      ...data,
      userId,
      done:   [],
      missed: [],
      createdAt: new Date().toISOString(),
    });

  const deleteHabit = (id) => deleteDoc(doc(db, 'habits', id));

  const pinHabit = (id, val) =>
    updateDoc(doc(db, 'habits', id), { pinned: val });

  /**
   * Toggle cycle: empty → done → missed → done → missed ...
   * Looks up current state from the habits ref to avoid stale closures.
   */
  const toggleHabit = (id, key) => {
    const habit = habitsRef.current.find(h => h.id === id);
    if (!habit) return;

    const done   = new Set([...(habit.done || []), ...(habit.completed || [])]);
    const missed = new Set(habit.missed || []);

    if (done.has(key)) {
      // done → missed
      return updateDoc(doc(db, 'habits', id), {
        missed: arrayUnion(key),
        done:   arrayRemove(key),
      });
    }
    if (missed.has(key)) {
      // missed → done
      return updateDoc(doc(db, 'habits', id), {
        done:   arrayUnion(key),
        missed: arrayRemove(key),
      });
    }
    // empty → done (first mark)
    return updateDoc(doc(db, 'habits', id), {
      done:   arrayUnion(key),
      missed: arrayRemove(key),
    });
  };

  return (
    <HabitsContext.Provider value={{ habits, addHabit, deleteHabit, pinHabit, toggleHabit }}>
      {children}
    </HabitsContext.Provider>
  );
}

export const useHabits = () => useContext(HabitsContext);
