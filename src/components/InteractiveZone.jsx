import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function InteractiveZone({
  newsId,
  question,
  optionA,
  optionB,
  votesA,
  votesB,
  voted,          // от родителя (оптимистичный флаг)
  user,
  onVoteSuccess,
  onLoginRequired,
}) {
  const [hasVoted, setHasVoted] = useState(false);
  const [localVotesA, setLocalVotesA] = useState(votesA);
  const [localVotesB, setLocalVotesB] = useState(votesB);

  // Проверка, голосовал ли пользователь ранее
  useEffect(() => {
    if (!user) return;
    const checkVote = async () => {
      const voteRef = doc(db, 'news', newsId, 'votes', user.uid);
      const voteDoc = await getDoc(voteRef);
      if (voteDoc.exists()) setHasVoted(true);
    };
    checkVote();
  }, [newsId, user]);

  // Если проголосовал ранее, сообщаем родителю
  useEffect(() => {
    if (hasVoted) onVoteSuccess?.();
  }, [hasVoted, onVoteSuccess]);

  useEffect(() => {
    setLocalVotesA(votesA);
    setLocalVotesB(votesB);
  }, [votesA, votesB]);

  const total = localVotesA + localVotesB;
  const percentA = total === 0 ? 50 : (localVotesA / total) * 100;
  const percentB = total === 0 ? 50 : (localVotesB / total) * 100;

  const handleVote = async (option) => {
    if (!user) {
      onLoginRequired?.();
      return;
    }
    if (hasVoted || voted) return;

    try {
      const newsRef = doc(db, 'news', newsId);
      const voteRef = doc(db, 'news', newsId, 'votes', user.uid);

      await runTransaction(db, async (transaction) => {
        const newsDoc = await transaction.get(newsRef);
        if (!newsDoc.exists()) throw 'Новость не найдена';

        const existingVote = await transaction.get(voteRef);
        if (existingVote.exists()) throw 'Вы уже голосовали';

        const data = newsDoc.data();
        const vA = data.votesA || 0;
        const vB = data.votesB || 0;
        if (option === 'A') {
          transaction.update(newsRef, { votesA: vA + 1 });
        } else {
          transaction.update(newsRef, { votesB: vB + 1 });
        }
        transaction.set(voteRef, { option, createdAt: serverTimestamp() });
      });

      setHasVoted(true);
      onVoteSuccess?.();
    } catch (err) {
      console.error('Ошибка голосования:', err);
    }
  };

  if (hasVoted || voted) {
    return (
      <div className="w-full">
        <p className="text-base font-semibold text-white mb-3">{question}</p>
        <div className="flex h-10 w-full rounded-full overflow-hidden bg-white/5 backdrop-blur-sm border border-white/10">
          <div
            className="h-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm transition-all duration-700 ease-out"
            style={{ width: `${percentA}%` }}
          >
            {Math.round(percentA)}%
          </div>
          <div
            className="h-full bg-rose-500 flex items-center justify-center text-white font-bold text-sm transition-all duration-700 ease-out"
            style={{ width: `${percentB}%` }}
          >
            {Math.round(percentB)}%
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-400 px-2">
          <span>{optionA}</span>
          <span>{optionB}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <p className="text-base font-semibold text-white mb-3">{question}</p>
      <div className="flex gap-3">
        <button
          onClick={() => handleVote('A')}
          className="flex-1 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold hover:bg-white/20 transition"
        >
          {optionA}
        </button>
        <button
          onClick={() => handleVote('B')}
          className="flex-1 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold hover:bg-white/20 transition"
        >
          {optionB}
        </button>
      </div>
    </div>
  );
}