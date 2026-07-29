import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Loader2, Sparkles } from 'lucide-react';

const defaultImage = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

// Если фронтенд тоже на Vercel, оставьте '/api/parse-news'
// Если фронтенд на Firebase или другом домене, укажите полный URL:
const API_URL = 'https://ваш-проект.vercel.app/api/parse-news';

export default function AdminDashboard() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    details: '',
    question: '',
    optionA: '',
    optionB: '',
    image: defaultImage,
  });
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);       // AI загрузка
  const [publishLoading, setPublishLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAutoFill = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Ошибка ${res.status}`);
      }

      const data = await res.json();
      setForm(prev => ({
        ...prev,
        title: data.title || '',
        description: data.description || '',
        details: data.details || '',
        question: data.question || '',
        optionA: data.optionA || '',
        optionB: data.optionB || '',
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!form.title || !form.question || !form.optionA || !form.optionB) {
      alert('Заполните обязательные поля: заголовок, вопрос и оба варианта');
      return;
    }
    setPublishLoading(true);
    setError('');
    try {
      await addDoc(collection(db, 'news'), {
        title: form.title,
        description: form.description,
        details: form.details,
        image: form.image,
        question: form.question,
        optionA: form.optionA,
        optionB: form.optionB,
        votesA: 0,
        votesB: 0,
        createdAt: serverTimestamp(),
      });
      setSuccess('Новость успешно опубликована!');
      setForm({
        title: '', description: '', details: '', question: '',
        optionA: '', optionB: '', image: defaultImage,
      });
      setUrl('');
    } catch (err) {
      console.error(err);
      setError('Ошибка при публикации');
    } finally {
      setPublishLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 text-white p-6 rounded-3xl shadow-xl">
      <h2 className="text-2xl font-bold mb-6">Добавить новость</h2>

      {/* Блок автозаполнения */}
      <div className="mb-6 p-4 bg-zinc-800 rounded-2xl border border-zinc-700">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Импорт из URL (включая Telegram)
        </label>
        <div className="flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://sports.ru/... или https://t.me/..."
            className="flex-1 bg-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder-gray-500"
          />
          <button
            onClick={handleAutoFill}
            disabled={loading || !url.trim()}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 px-5 py-3 rounded-xl font-semibold text-sm transition"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Sparkles size={18} />
            )}
            {loading ? 'Заполняю...' : 'Автозаполнить'}
          </button>
        </div>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>

      {/* Форма редактирования */}
      <form onSubmit={handlePublish} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Заголовок *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Введите заголовок"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Краткое описание</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={2}
            className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Краткая выжимка..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Детали</label>
          <textarea
            name="details"
            value={form.details}
            onChange={handleChange}
            rows={4}
            className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Подробный текст..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Вопрос «И ЧЕ?» *</label>
          <input
            name="question"
            value={form.question}
            onChange={handleChange}
            className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Провокационный вопрос..."
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-1">Вариант А *</label>
            <input
              name="optionA"
              value={form.optionA}
              onChange={handleChange}
              className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ответ А"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-1">Вариант Б *</label>
            <input
              name="optionB"
              value={form.optionB}
              onChange={handleChange}
              className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Ответ Б"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Ссылка на картинку</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="URL обложки"
          />
        </div>

        {success && (
          <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-300 rounded-xl p-3 text-sm">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={publishLoading}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition disabled:opacity-60"
        >
          {publishLoading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Публикация...
            </>
          ) : (
            'Опубликовать новость'
          )}
        </button>
      </form>
    </div>
  );
}