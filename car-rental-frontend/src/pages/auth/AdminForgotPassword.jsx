import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const AdminForgotPassword = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/admin/forgot-password', { email });
      toast.success('OTP sent to your email!.');
      navigate('/admin/reset-password', { state: { email } });
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        // validation errors - show first field error
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        // runtime/general errors
        toast.error(data?.error || 'Failed to send OTP.');
      }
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
            className='text-2xl font-bold
                                   text-gray-800'
          >
            Forgot Password
          </h1>
          <p className='text-gray-500 mt-2 text-sm'>
            Enter your email to receive OTP
          </p>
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='admin@carrental.com'
              required
              className='w-full px-4 py-2.5
                                       border border-gray-300
                                       rounded-lg
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500'
            />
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
            {loading ? 'Sending...' : 'Send OTP'}
          </button>

          <div className='text-center'>
            <a
              href='/admin/login'
              className='text-sm text-blue-600
                                      hover:underline'
            >
              Back to Login
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminForgotPassword;
