import { createContext, useContext, useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const CommunityContext = createContext(null);

export function CommunityProvider({ userId, children }) {
  const [cards, setCards] = useState([]);

  useEffect(() => {
    if (!userId) return;
    // Lê todos os cards públicos em tempo real
    const unsub = onSnapshot(collection(db, 'community'), snap => {
      setCards(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [userId]);

  const shareCard = (data) =>
    addDoc(collection(db, 'community'), {
      ...data,
      userId,
      sharedAt: new Date().toISOString(),
    });

  const unshareCard = (id) => deleteDoc(doc(db, 'community', id));

  const myCards  = cards.filter(c => c.userId === userId);
  const isShared = (type, title) =>
    myCards.some(c => c.type === type && c.title === title);
  const getMyCard = (type, title) =>
    myCards.find(c => c.type === type && c.title === title) || null;

  return (
    <CommunityContext.Provider value={{ cards, myCards, shareCard, unshareCard, isShared, getMyCard }}>
      {children}
    </CommunityContext.Provider>
  );
}

export const useCommunity = () => useContext(CommunityContext);
