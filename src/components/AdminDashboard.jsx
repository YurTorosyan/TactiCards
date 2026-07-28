import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Loader2 } from 'lucide-react';

const defaultImage = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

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
  const [publishLoading, setPublishLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!form.title || !form.question || !form.optionA || !form.optionB) {
      alert('Заполните обязательные поля: заголовок, вопрос и оба варианта');
      return;
    }
    setPublishLoading(true);
    setSuccess('');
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
    } catch (err) {
      console.error(err);
      alert('Ошибка при публикации');
    } finally {
      setPublishLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 text-white p-6 rounded-3xl shadow-xl">
      <h2 className="text-2xl font-bold mb-6">Добавить новость</h2>
      <form onSubmit={handlePublish} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Заголовок *</label>
          <input name="title" value={form.title} onChange={handleChange} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Краткое описание</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={2} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Детали</label>
          <textarea name="details" value={form.details} onChange={handleChange} rows={4} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Вопрос «И ЧЕ?» *</label>
          <input name="question" value={form.question} onChange={handleChange} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-1">Вариант А *</label>
            <input name="optionA" value={form.optionA} onChange={handleChange} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-1">Вариант Б *</label>
            <input name="optionB" value={form.optionB} onChange={handleChange} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Ссылка на картинку</label>
          <input name="image" value={form.image} onChange={handleChange} className="w-full bg-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {success && (
          <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-300 rounded-xl p-3 text-sm">{success}</div>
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