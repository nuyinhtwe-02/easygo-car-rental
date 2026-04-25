import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ active }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Categories', path: '/admin/categories' },
    { label: 'Brands', path: '/admin/brands' },
    { label: 'Models', path: '/admin/models' },
    { label: 'Variants', path: '/admin/variants' },
    { label: 'Cars', path: '/admin/cars' },
    { label: 'Bookings', path: '/admin/bookings' },
    { label: 'Payments', path: '/admin/payments' },
    { label: 'Returns', path: '/admin/returns' },
    { label: 'Customers', path: '/admin/customers' },
    { label: 'Profile', path: '/admin/profile' },

    ,
  ];
  const adminItem = { label: 'Admins', path: '/admin/admins' };
  return (
    <div className='text-gray fixed flex min-h-screen w-64 flex-col bg-white shadow'>
      <div className='p-1.5 text-center shadow-sm'>
        <h1 className='text-xl'>EasyGo Rentals</h1>
        <p className='mt-1 text-xs text-gray-400'>Admin Portal</p>
      </div>
      <nav className='flex-1 space-y-1 p-3'>
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => {
              console.log(user?.role || 'role null');
              navigate(item.path);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition duration-200 ${active === item.label ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-blue-200'}`}
          >
            {/* <span>{ie} </span> */}
            <span className='text-sm font-medium'>{item.label}</span>
          </button>
        ))}
        {user?.role === 'SUPER_ADMIN' && (
          <button
            key={adminItem.path}
            onClick={() => {
              console.log(user?.role || 'role null');
              navigate(adminItem.path);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition duration-200 ${active === adminItem.label ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-blue-200'}`}
          >
            {/* <span>{ie} </span> */}
            <span className='text-sm font-medium'>{adminItem.label}</span>
          </button>
        )}
      </nav>
    </div>
  );
};
export default Sidebar;
