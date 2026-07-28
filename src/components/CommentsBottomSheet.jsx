import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export default function CommentsBottomSheet({ newsId, user, onClose, onLoginRequired }) {
  const [activeTab, setActiveTab] = useState('for'); // 'for' | 'against'
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'news', newsId, 'comments'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setComments(items);
    });
    return () => unsub();
  }, [newsId]);

  const filtered = comments.filter((c) => c.side === activeTab || c.type === activeTab);

  const handleSend = async () => {
    if (!newComment.trim()) return;
    if (!user) {
      onLoginRequired?.();
      return;
    }
    try {
      await addDoc(collection(db, 'news', newsId, 'comments'), {
        author: user.displayName || 'Аноним',
        text: newComment.trim(),
        side: activeTab,
        createdAt: serverTimestamp(),
      });
      setNewComment('');
      inputRef.current?.focus();
    } catch (error) {
      console.error('Ошибка отправки:', error);
    }
  };

  return (
    <div className="absolute inset-0 z-50">
      <div className="absolute inset-0 bg-black/60 z-10" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 h-[70%] bg-gray-900 rounded-t-3xl z-20 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h3 className="text-lg font-bold text-white">Комментарии</h3>
          <button onClick={onClose} className="text-white hover:text-gray-400">
            <X size={24} />
          </button>
        </div>

        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('for')}
            className={`flex-1 py-3 text-center font-medium text-sm ${
              activeTab === 'for' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-gray-400'
            }`}
          >
            Мнения ЗА
          </button>
          <button
            onClick={() => setActiveTab('against')}
            className={`flex-1 py-3 text-center font-medium text-sm ${
              activeTab === 'against' ? 'text-rose-400 border-b-2 border-rose-400' : 'text-gray-400'
            }`}
          >
            Мнения ПРОТИВ
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {filtered.length === 0 && <p className="text-gray-400 text-sm text-center">Пока нет комментариев</p>}
          {filtered.map((c) => (
            <div key={c.id} className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold text-sm">
                {c.author?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="text-white text-sm font-semibold">{c.author}</p>
                <p className="text-gray-300 text-sm mt-0.5">{c.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-800 flex gap-3 items-center">
          <textarea
            ref={inputRef}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Ваше мнение..."
            rows={1}
            className="flex-1 bg-gray-800 text-white text-sm rounded-xl px-4 py-3 resize-none outline-none placeholder-gray-500"
          />
          <button
            onClick={handleSend}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            Отпр.
          </button>
        </div>
      </div>
    </div>
  );
}