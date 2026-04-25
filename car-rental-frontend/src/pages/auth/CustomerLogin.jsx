import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CustomerLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/api/auth/customer/login', formData);
      const { token, ...userData } = response.data;
      login(token, userData);
      toast.success('Welcome back!');
      navigate('/browse');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className='min-h-screen bg-gray-100
                        flex items-center justify-center'
    >
      <div
        className='bg-white rounded-2xl shadow-lg
                            p-8 w-full max-w-md'
      >
        {/* Header */}
        <div className='text-center mb-8'>
          <h1
            className='text-3xl font-bold
                                   text-gray-800'
          >
            Car Rental
          </h1>
          <p className='text-gray-500 mt-2'>Welcome back!</p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-5'>
          <div>
            <label
              className='block text-sm
                                         font-medium
                                         text-gray-700 mb-1'
            >
              Email Address
            </label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              placeholder='you@gmail.com'
              required
              className='w-full px-4 py-2.5
                                       border border-gray-300
                                       rounded-lg
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500'
            />
          </div>

          <div>
            <label
              className='block text-sm
                                         font-medium
                                         text-gray-700 mb-1'
            >
              Password
            </label>
            <input
              type='password'
              name='password'
              value={formData.password}
              onChange={handleChange}
              placeholder='••••••••'
              required
              className='w-full px-4 py-2.5
                                       border border-gray-300
                                       rounded-lg
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500'
            />
          </div>

          <div className='text-right'>
            <a
              href='/forgot-password'
              className='text-sm text-blue-600
                                      hover:underline'
            >
              Forgot Password?
            </a>
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-600
                                   hover:bg-blue-700
                                   text-white font-semibold
                                   py-2.5 rounded-lg
                                   transition duration-200
                                   disabled:opacity-50'
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p
            className='text-center text-sm
                                  text-gray-600'
          >
            Don't have an account?{' '}
            <a
              href='/register'
              className='text-blue-600
                                      hover:underline
                                      font-medium'
            >
              Register
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default CustomerLogin;
