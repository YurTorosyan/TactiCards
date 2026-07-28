import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InteractiveZone from './InteractiveZone';
import FullDetailsOverlay from './FullDetailsOverlay';
import CommentsBottomSheet from './CommentsBottomSheet';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

export default function NewsCard({ news, onLoginRequired }) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [voted, setVoted] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const { user } = useAuth();

  const [liveData, setLiveData] = useState(news);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'news', news.id), (docSnap) => {
      if (docSnap.exists()) {
        setLiveData({ id: docSnap.id, ...docSnap.data() });
      }
    });
    return () => unsub();
  }, [news.id]);

  // Блокировка скролла при открытии оверлеев
  useEffect(() => {
    if (isDetailsOpen || isCommentsOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isDetailsOpen, isCommentsOpen]);

  const handleVoteSuccess = () => setVoted(true);

  // Защита от отсутствующих полей
  const bgImage = liveData.image || DEFAULT_IMAGE;
  const title = liveData.title || 'Без заголовка';
  const description = liveData.description || '';
  const question = liveData.question || 'Вопрос не задан';
  const optionA = liveData.optionA || 'Вариант А';
  const optionB = liveData.optionB || 'Вариант Б';
  const votesA = liveData.votesA || 0;
  const votesB = liveData.votesB || 0;

  return (
    <div
      className="h-full w-full snap-start relative bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      <div className="relative z-10 h-full flex flex-col justify-end px-6 pb-8">
        <h2 className="text-2xl font-black tracking-tight text-white leading-tight">{title}</h2>
        <p className="text-sm text-gray-200/80 mt-2">{description}</p>
        <button
          onClick={() => setIsDetailsOpen(true)}
          className="mt-3 self-start text-sm font-medium text-blue-400 underline underline-offset-4 decoration-blue-400/50 hover:text-blue-300 transition"
        >
          Подробнее
        </button>
        <div className="mt-5">
          <InteractiveZone
            newsId={liveData.id}
            question={question}
            optionA={optionA}
            optionB={optionB}
            votesA={votesA}
            votesB={votesB}
            voted={voted}
            user={user}
            onVoteSuccess={handleVoteSuccess}
            onLoginRequired={onLoginRequired}
          />
        </div>
      </div>

      {voted && (
        <button
          onClick={() => setIsCommentsOpen(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-gray-900/80 hover:bg-gray-800 rounded-full p-3 shadow-lg transition"
        >
          <MessageCircle size={28} className="text-white" />
        </button>
      )}

      <FullDetailsOverlay
        isOpen={isDetailsOpen}
        title={title}
        details={liveData.details || liveData.fullText || 'Нет подробностей'}
        onClose={() => setIsDetailsOpen(false)}
      />

      {isCommentsOpen && (
        <CommentsBottomSheet
          newsId={liveData.id}
          user={user}
          onClose={() => setIsCommentsOpen(false)}
          onLoginRequired={onLoginRequired}
        />
      )}
    </div>
  );
}