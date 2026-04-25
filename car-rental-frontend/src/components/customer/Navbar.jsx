import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Browse', path: '/browse' },
    { label: 'My Bookings', path: '/my-bookings' },
    { label: 'Payments', path: '/my-payments' },
    { label: 'Returns', path: '/my-returns' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className='sticky top-0 z-40 border-b border-gray-100 bg-white/90 px-6 py-3 shadow-sm backdrop-blur-md'>
      <div className='mx-auto flex max-w-7xl items-center justify-between'>
        <button onClick={() => navigate('/browse')} className='flex items-center gap-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600'>
            <svg
              xmlns='http://www.w3.org/2000/svg'
              className='h-4 w-4 text-white'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M8 17h8M8 17H5l-2-5 2-1 1-3h10l1 3 2 1-2 5h-3M8 17v2m8-2v2'
              />
            </svg>
          </div>
          <span className='text-lg font-bold tracking-tight text-gray-900'>
            EasyGo <span className='text-blue-600'>Rentals</span>
          </span>
        </button>

        <div className='hidden items-center gap-1 md:flex'>
          {navLinks.map(({ label, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                isActive(path) ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className='relative flex items-center justify-center gap-1'>
          <NotificationBell isAdmin={false} />

          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className='flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 transition hover:bg-gray-100'
          >
            {user?.profileImage ? (
              <img
                src={`http://localhost:8080${user.profileImage}`}
                alt='profile'
                className='h-8 w-8 rounded-full object-cover ring-2 ring-blue-100'
              />
            ) : (
              <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white'>
                {user?.fullName?.[0]?.toUpperCase()}
              </div>
            )}
            <div className='hidden text-left md:block'>
              <p className='text-sm font-semibold text-gray-800'>{user?.fullName}</p>
              <p className='text-xs text-gray-400'>Customer</p>
            </div>
            <svg
              xmlns='http://www.w3.org/2000/svg'
              className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
            </svg>
          </button>

          {showDropdown && (
            <div className='absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg'>
              <div className='border-b border-gray-100 px-4 py-3'>
                <p className='text-sm font-semibold text-gray-800'>{user?.fullName}</p>
                <p className='truncate text-xs text-gray-400'>{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  navigate('/profile');
                  setShowDropdown(false);
                }}
                className='flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50'
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  className='h-4 w-4 text-gray-400'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                  />
                </svg>
                My Profile
              </button>
              {/* <button
                onClick={() => {
                  navigate('/my-bookings');
                  setShowDropdown(false);
                }}
                className='flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 md:hidden'
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  className='h-4 w-4 text-gray-400'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'
                  />
                </svg>
                My Bookings
              </button> */}
              <div className='border-t border-gray-100'>
                <button
                  onClick={handleLogout}
                  className='flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50'
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    className='h-4 w-4'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1'
                    />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
