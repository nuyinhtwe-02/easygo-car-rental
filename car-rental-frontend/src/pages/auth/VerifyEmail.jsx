import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation, useAsyncError } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    otp: '',
  });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/customer/verify-email', formData);
      toast.success('Email verified.You can now login.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-gray-100'>
      <div className='w-full max-w-md rounded-2xl bg-white p-8 shadow-lg'>
        <div className='mb-8 text-center'>
          <h1 className='text-2xl font-bold text-gray-800'>Verify Your Email</h1>
          <p className='mt-2 text-sm text-gray-500'>
            We sent an OTP to <span className='font-medium text-gray-700'>{formData.email}</span>
          </p>
        </div>
        <form onSubmit={handleSubmit} className='space-y-5'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Email Address</label>
            <input
              type='email'
              name='email'
              value={formData.email}
              readOnly
              className='w-full cursor-not-allowed rounded-lg border border-gray-300 bg-gray-100 px-4 py-2.5'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>OTP Code</label>
            <input
              type='text'
              name='otp'
              value={formData.otp}
              onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
              placeholder='Enter 6-digit OTP'
              maxLength={6}
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            className='w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition duration-200 hover:bg-blue-700 disabled:opacity-50'
          >
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>

          <p className='text-center text-sm text-gray-500'>
            Didn't receive OTP?{' '}
            <a href='/register' className='text-blue-600 hover:underline'>
              Register again
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default VerifyEmail;
