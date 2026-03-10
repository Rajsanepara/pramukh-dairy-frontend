import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext.jsx';

const Layout = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const titleMap = {
    '/daily': 'પ્રમુખ ડેરી',
    '/clients': 'ગ્રાહક યાદી',
    '/billing': 'માસિક બિલ',
    '/analytics': 'અહેવાલ'
  };

  const title = titleMap[location.pathname] || 'પ્રમુખ ડેરી';

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col bg-slate-50">
      <header className="bg-brand text-white py-3 px-4 flex items-center justify-between safe-top">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg sm:text-xl font-bold truncate">{title}</h1>
          {user && (
            <p className="text-xs opacity-90 mt-0.5 truncate">
              User: {user.name}
            </p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="text-sm bg-white/10 px-3 py-2 rounded-full shrink-0 touch-manipulation"
        >
          લોગ આઉટ
        </button>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden main-pb px-3 sm:px-4 pt-3">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around py-2 text-xs pb-safe">
        <NavLink
          to="/daily"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center px-4 py-2 min-h-[44px] touch-manipulation ${
              isActive ? 'text-brand font-semibold' : 'text-slate-500'
            }`
          }
        >
          <span>દૈનિક</span>
        </NavLink>
        <NavLink
          to="/clients"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center px-4 py-2 min-h-[44px] touch-manipulation ${
              isActive ? 'text-brand font-semibold' : 'text-slate-500'
            }`
          }
        >
          <span>ગ્રાહક</span>
        </NavLink>
        <NavLink
          to="/billing"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center px-4 py-2 min-h-[44px] touch-manipulation ${
              isActive ? 'text-brand font-semibold' : 'text-slate-500'
            }`
          }
        >
          <span>બિલ</span>
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center px-4 py-2 min-h-[44px] touch-manipulation ${
              isActive ? 'text-brand font-semibold' : 'text-slate-500'
            }`
          }
        >
          <span>અહેવાલ</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Layout;

