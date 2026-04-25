import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import NotificationBell from '../common/NotificationBell';

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  // const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/admin/login');
  };

  return (
    <div className='flex items-center justify-between bg-white px-6 py-4 shadow-sm'>
      <h2 className='text-xl font-semibold text-gray-800'>{title}</h2>

      <div className='flex items-center gap-4'>
        {/* {user.profileImage ? (
          <img
            src={`http://localhost:8080${user?.profileImage}`}
            alt='profile'
            className='h-9 w-9 rounded-full border-2 border-blue-100 object-cover'
          />
        ) : (
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600'>
            {user?.fullName?.[0]?.toUpperCase()}
          </div>
        )} */}
        <div className='relative flex items-center justify-center gap-1'>
          <NotificationBell isAdmin={true} />
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className='flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 transition hover:bg-gray-100'
          >
            {user?.profileImage ? (
              <img
                src={`http://localhost:8080${user?.profileImage}`}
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
              <p className='text-xs text-gray-400'>{user?.role}</p>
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
                  navigate('/admin/profile');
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
              <button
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
              </button>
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

        {/* <div className='text-right'>
          <p className='text-sm font-medium text-gray-800'>{user?.fullName}</p>
          <span className='text-xs text-blue-600'>{user?.role}</span>
        </div>

        <button onClick={handleLogout} className='text-sm text-red-500 hover:text-red-700'>
          Logout
        </button> */}
      </div>
    </div>
  );
};

export default Navbar;
