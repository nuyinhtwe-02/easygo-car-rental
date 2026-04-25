import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });

  const [licenseFront, setLicenseFront] = useState(null);
  const [licenseBack, setLicenseBack] = useState(null);
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password != formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!licenseFront || !licenseBack) {
      toast.error('Please upload both license images');
      return;
    }
    setLoading(true);
    try {
      const formPayload = new FormData();
      formPayload.append('data', new Blob([JSON.stringify(formData)], { type: 'application/json' }));
      formPayload.append('licenseFrontImage', licenseFront);
      formPayload.append('licenseBackImage', licenseBack);
      console.log(licenseBack + licenseFront);
      await api.post('/api/auth/customer/register', formPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('OTP sent to your email!.');
      navigate('/verify-email', { state: { email: formData.email } });
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data?.error || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className='flex min-h-screen items-center justify-center bg-gray-100'>
      <div className='w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg'>
        <div className='mb-8 text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Create Account</h1>
          <p className='text-gray-500'>Join EasyGo Rentals today</p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-2'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Full Name</label>
            <input
              type='text'
              name='fullName'
              value={formData.fullName}
              onChange={handleChange}
              placeholder='Full Name'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Email Address</label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              placeholder='you@gmail.com'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Phone Number</label>
            <input
              type='text'
              name='phone'
              value={formData.phone}
              onChange={handleChange}
              placeholder='Phone Number'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Address</label>
            <input
              type='text'
              name='address'
              value={formData.address}
              onChange={handleChange}
              placeholder='Address'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Password</label>
            <input
              type='password'
              name='password'
              value={formData.password}
              onChange={handleChange}
              placeholder='••••••••'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Confirm Password</label>
            <input
              type='password'
              name='confirmPassword'
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder='••••••••'
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>License Front Image</label>
            <input
              type='file'
              accept='image/*'
              onChange={(e) => setLicenseFront(e.target.files[0])}
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700 focus:outline-none'
            />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>License Back Image</label>
            <input
              type='file'
              accept='image/*'
              onChange={(e) => setLicenseBack(e.target.files[0])}
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-1.5 text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700 focus:outline-none'
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            className='mt-2 w-full rounded-lg bg-blue-600 py-1.5 font-semibold text-white transition duration-200 hover:bg-blue-700 disabled:opacity-50'
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
          <p className='text-center text-sm text-gray-600'>
            Already have an account?{' '}
            <a href='/login' className='font-medium text-blue-600 hover:underline'>
              Login
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
