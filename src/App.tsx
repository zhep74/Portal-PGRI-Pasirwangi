import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'admin'>('landing');
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));

  useEffect(() => {
    if (token) {
      setView('admin');
    }
  }, [token]);

  const handleLoginSuccess = (userToken: string, username: string) => {
    localStorage.setItem('admin_token', userToken);
    setToken(userToken);
    setView('admin');
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
    setView('landing');
  };

  return (
    <>
      {view === 'landing' && <LandingPage onGoToLogin={() => setView('login')} />}
      {view === 'login' && (
        <Login 
          onLoginSuccess={handleLoginSuccess} 
          onBackToLanding={() => setView('landing')} 
        />
      )}
      {view === 'admin' && token && (
        <AdminPanel token={token} onLogout={handleLogout} />
      )}
    </>
  );
}
