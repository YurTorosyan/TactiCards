import { useEffect, useState } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { User, LogOut } from 'lucide-react';
import NewsFeed from '../components/NewsFeed';
import LoginPromptModal from '../components/LoginPromptModal';

export default function HomePage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const { user, signOut } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'news'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        items.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() ?? 0;
          const timeB = b.createdAt?.toMillis?.() ?? 0;
          return timeB - timeA;
        });
        setNews(items);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const handleLoginRequired = () => setShowLoginPrompt(true);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-white border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-950 text-white">
        Ошибка: {error}
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-center items-center bg-app min-h-screen p-0 sm:p-4">
        <div className="w-full max-w-[480px] md:max-w-[600px] h-screen md:h-[92vh] md:rounded-3xl md:shadow-2xl relative bg-black">
          {/* Хедер */}
          <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-5 py-3 bg-black/60 backdrop-blur-md">
            <h1 className="text-xl font-bold text-white tracking-wide">И ЧЕ?</h1>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/80 max-w-[120px] truncate">
                  {user.displayName || 'Пользователь'}
                </span>
                <button onClick={signOut} className="text-white/70 hover:text-white transition" title="Выйти">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLoginRequired}
                className="flex items-center gap-1.5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full px-4 py-1.5 text-sm transition"
              >
                <User size={16} />
                Войти
              </button>
            )}
          </div>
          <NewsFeed news={news} onLoginRequired={handleLoginRequired} />
        </div>
      </div>
      <LoginPromptModal isOpen={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} />
    </>
  );
}