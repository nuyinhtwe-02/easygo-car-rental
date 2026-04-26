import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import {
  MdOutlineBookmark,
  MdPayment,
  MdOutlineAssignmentReturn,
  MdWarningAmber,
  MdNotifications,
} from 'react-icons/md';

const NotificationBell = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const dropRef = useRef(null);
  const eventSourceRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDrop, setShowDrop] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
    connectSSE();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShowDrop(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const connectSSE = () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const url = `http://localhost:8080/api/notifications/stream?token=${token}`;

    const es = new EventSource(url);

    // es.addEventListener('connected', () => {
    //   console.log('🔔 SSE connected');
    // });

    es.addEventListener('notification', (e) => {
      console.log('RAW notification received:', e.data);

      const n = JSON.parse(e.data);

      // Add to top of list
      setNotifications((prev) => [n, ...prev]);

      // Increment badge
      setUnreadCount((prev) => prev + 1);

      // Play sound
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {});

      // Show toast
      toast(n.title, {
        icon: getIcon(n.type),
        duration: 5000,
        style: {
          borderLeft: '4px solid #3b82f6',
          paddingLeft: '12px',
        },
      });
    });

    es.onerror = (err) => {
      es.close();
      console.log('SSE reconnecting in 5s...');
      console.error('SSE error:', err);
      setTimeout(connectSSE, 5000);
    };

    eventSourceRef.current = es;
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/notifications');
      console.log('Fetched notifications:', res.data); // ← add this
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to fetch:', error); // ← add this
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/api/notifications/unread-count');
      setUnreadCount(res.data.count);
    } catch {
      // silent
    }
  };

  const handleBellClick = () => {
    setShowDrop((prev) => !prev);
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      toast.error('Failed');
    }
  };

  const handleClick = async (n) => {
    // Mark as read
    if (!n.isRead) {
      try {
        await api.put(`/api/notifications/${n.id}/read`);
        setUnreadCount((prev) => Math.max(0, prev - 1));
        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
      } catch {
        // silent
      }
    }

    // Navigate
    if (n.referenceId) {
      if (isAdmin) {
        if (n.type?.includes('BOOKING')) navigate('/admin/bookings');
        else if (n.type?.includes('PAYMENT')) navigate('/admin/payments');
        else if (n.type?.includes('RETURN')) navigate('/admin/returns');
      } else {
        if (n.type?.includes('BOOKING')) navigate('/my-bookings');
        else if (n.type?.includes('PAYMENT')) navigate('/my-payments');
        else if (n.type?.includes('RETURN')) navigate('/my-returns');
      }
    }
    setShowDrop(false);
  };

  const getIcon = (type) => {
    if (type?.includes('BOOKING')) return <MdOutlineBookmark className='text-blue-500' size={18} />;
    if (type?.includes('PAYMENT')) return <MdPayment className='text-green-500' size={18} />;
    if (type?.includes('RETURN')) return <MdOutlineAssignmentReturn className='text-orange-500' size={18} />;
    if (type?.includes('LATE_FEE')) return <MdWarningAmber className='text-red-500' size={18} />;
    return <MdNotifications className='text-gray-500' size={18} />;
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const diff = new Date() - new Date(dateStr);
    const m = Math.floor(diff / 60000);
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    if (h < 24) return `${h}h ago`;
    return `${d}d ago`;
  };

  return (
    <div className='relative' ref={dropRef}>
      {/* Bell */}
      <button onClick={handleBellClick} className='relative rounded-lg p-2 transition duration-200 hover:bg-gray-100'>
        <svg
          className='h-6 w-6 text-gray-600'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 17h5l-1.405-1.405A2.032
                             2.032 0 0118 14.158V11a6.002
                             6.002 0 00-4-5.659V5a2 2 0
                             10-4 0v.341C7.67 6.165 6 8.388
                             6 11v3.159c0 .538-.214
                             1.055-.595 1.436L4 17h5m6
                             0v1a3 3 0 11-6 0v-1m6 0H9'
          />
        </svg>

        {/* Badge */}
        {unreadCount > 0 && (
          <span className='absolute -right-1 -top-1 flex h-5 min-w-5 animate-bounce items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white'>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {showDrop && (
        <div className='absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl'>
          {/* Header */}
          <div className='flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3'>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-semibold text-gray-800'>Notifications</span>
              {unreadCount > 0 && (
                <span className='rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600'>
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className='text-xs text-blue-600 hover:underline'>
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className='max-h-96 overflow-y-auto'>
            {loading ? (
              <div className='p-6 text-center text-sm text-gray-400'>Loading...</div>
            ) : notifications.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>
                {/* <div className='mb-2 text-4xl'>🔔</div> */}
                <p className='text-sm'>No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleClick(n)}
                  className={`w-full border-b border-gray-50 px-4 py-3 text-left transition duration-150 hover:bg-gray-50 ${
                    !n.isRead ? 'border-l-2 border-l-blue-400 bg-blue-50' : 'bg-white'
                  }`}
                >
                  <div className='flex gap-3'>
                    <span className='mt-0.5 flex-shrink-0 text-lg'>{getIcon(n.type)}</span>
                    <div className='min-w-0 flex-1'>
                      <div className='flex justify-between gap-1'>
                        <p
                          className={`truncate text-sm font-medium leading-tight ${
                            !n.isRead ? 'text-gray-900' : 'text-gray-600'
                          }`}
                        >
                          {n.title}
                        </p>
                        {!n.isRead && <div className='mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500' />}
                      </div>
                      <p className='mt-0.5 line-clamp-2 text-xs text-gray-500'>{n.message}</p>
                      <p className='mt-1 text-xs text-gray-400'>{formatTime(n.createdAt)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className='border-t border-gray-100 bg-gray-50 px-4 py-2 text-center'>
              <p className='text-xs text-gray-400'>{notifications.length} total notifications</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
