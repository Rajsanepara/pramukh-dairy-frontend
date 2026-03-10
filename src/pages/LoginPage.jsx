import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext.jsx';

const LoginPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'કાઇક ભૂલ થઇ છે');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex items-center justify-center bg-slate-50 px-4 py-6 safe-top">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-brand mb-2">
          પ્રમુખ ડેરી
        </h1>
        <p className="text-center text-slate-500 mb-4">
          {isRegister ? 'નવું એકાઉન્ટ બનાવો' : 'લોગિન કરો'}
        </p>
        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <div>
              <label className="block text-sm mb-1">નામ</label>
              <input
                type="text"
                className="w-full rounded-xl border px-3 py-2 text-base"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isRegister}
              />
            </div>
          )}
          <div>
            <label className="block text-sm mb-1">ઈમેલ</label>
            <input
              type="email"
              className="w-full rounded-xl border px-3 py-2 text-base"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">પાસવર્ડ</label>
            <input
              type="password"
              className="w-full rounded-xl border px-3 py-2 text-base"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand text-white rounded-xl py-2.5 mt-2 text-lg font-semibold"
          >
            {loading
              ? 'કૃપયા રાહ જુઓ...'
              : isRegister
                ? 'રજિસ્ટર'
                : 'લોગિન'}
          </button>
        </form>
        <button
          type="button"
          onClick={() => setIsRegister((v) => !v)}
          className="w-full text-sm text-center mt-3 text-brand"
        >
          {isRegister
            ? 'પહેલેથી એકાઉન્ટ છે? લોગિન કરો'
            : 'નવું એકાઉન્ટ બનાવો (માત્ર ૨ યુઝર)'}
        </button>
      </div>
    </div>
  );
};

export default LoginPage;

