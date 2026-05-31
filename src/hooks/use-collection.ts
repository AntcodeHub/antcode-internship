import { useEffect, useState } from "react";
import { onSnapshot, Query, DocumentReference } from "firebase/firestore";

export function useCollection<T>(q: Query) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as T[];

      setData(docs);
      setLoading(false);
    });

    return unsubscribe;
  }, [q]);

  return { data, loading };
}

export function useDocument<T>(ref: DocumentReference) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(ref, (snapshot) => {
      if (snapshot.exists()) {
        setData({
          id: snapshot.id,
          ...snapshot.data(),
        } as T);
      } else {
        setData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [ref]);

  return { data, loading };
}
