import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const AdminResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/auth/admin/reset-password', formData);
      toast.success('Password reset successfully!.');
      navigate('/admin/login');
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        // validation errors - show first field error
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        // runtime/general errors
        toast.error(data?.error || 'Failed to reset password.');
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
        <div className='text-center mb-8'>
          <h1
            className='text-2xl font-bold
                                   text-gray-800'
          >
            Reset Password
          </h1>
          <p className='text-gray-500 mt-2 text-sm'>
            Enter OTP from your email
          </p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-5'>
          {/* Email */}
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
              readOnly
              className='w-full px-4 py-2.5
             border border-gray-300
             rounded-lg
             bg-gray-100        
             cursor-not-allowed'
            />
          </div>

          {/* OTP */}
          <div>
            <label
              className='block text-sm
                                         font-medium
                                         text-gray-700 mb-1'
            >
              OTP Code
            </label>
            <input
              type='text'
              name='otp'
              value={formData.otp}
              onChange={handleChange}
              placeholder='Enter 6-digit OTP'
              maxLength={6}
              required
              className='w-full px-4 py-2.5
                                       border border-gray-300
                                       rounded-lg
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500
                                       tracking-widest
                                       text-center text-lg'
            />
          </div>

          {/* New Password */}
          <div>
            <label
              className='block text-sm
                                         font-medium
                                         text-gray-700 mb-1'
            >
              New Password
            </label>
            <input
              type='password'
              name='newPassword'
              value={formData.newPassword}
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

          {/* Confirm Password */}
          <div>
            <label
              className='block text-sm
                                         font-medium
                                         text-gray-700 mb-1'
            >
              Confirm Password
            </label>
            <input
              type='password'
              name='confirmPassword'
              value={formData.confirmPassword}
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
            {loading ? 'Resetting...' : 'Reset Password'}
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

export default AdminResetPassword;
