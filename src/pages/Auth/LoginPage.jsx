import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) { navigate('/tickets', { replace: true }); return; }
    login().then(() => navigate('/tickets', { replace: true }));
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="h-screen w-screen bg-canvas" />;
}
