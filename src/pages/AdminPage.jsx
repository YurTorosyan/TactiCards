import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from '../components/AdminDashboard';
import LoginPromptModal from '../components/LoginPromptModal';

export default function AdminPage() {
  const { isAdmin, user, loading, signOut } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-white border-t-transparent" />
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 p-4 sm:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-white">Админ‑панель</h1>
            <div className="flex items-center gap-4">
              {user && <span className="text-sm text-gray-300">{user.displayName || user.email}</span>}
              <Link to="/" className="text-blue-400 hover:underline">← На главную</Link>
            </div>
          </div>
          <AdminDashboard />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Доступ ограничен</h1>
      <p className="text-gray-400 mb-6">У вас нет прав администратора.</p>
      {user ? (
        <div className="flex gap-4">
          <button onClick={signOut} className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl transition">
            Выйти ({user.displayName || 'Пользователь'})
          </button>
          <Link to="/" className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl transition">
            Вернуться к новостям
          </Link>
        </div>
      ) : (
        <div className="flex gap-4">
          <button onClick={() => setShowLogin(true)} className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl transition">
            Войти как администратор
          </button>
          <Link to="/" className="bg-gray-600 hover:bg-gray-700 px-6 py-3 rounded-xl transition">
            На главную
          </Link>
        </div>
      )}
      <LoginPromptModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </div>
  );
}