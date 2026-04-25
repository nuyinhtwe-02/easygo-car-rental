import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const AdminVerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailFromUrl = searchParams.get('email') || '';

  const [formData, setFormData] = useState({ email: emailFromUrl, otp: '' });
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/admins/verify-and-create', formData);
      setVerified(true);
      toast.success('Account verified! Check your email for login credentials.');
      // setTimeout(() => {
      //   navigate('/admin/login');
      // }, 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-gray-100'>
        <div className='w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg'>
          <h1 className='mb-2 text-2xl font-bold text-gray-800'>Account Activated!</h1>
          <p className='mb-2 text-gray-500'>Your admin account has been created.</p>
          <p className='mb-6 text-sm text-gray-500'>
            We sent your login credentials to <span className='font-medium text-gray-700'>{formData.email}</span>
          </p>
          <div className='mb-6 rounded-xl bg-blue-50 p-4 text-left'>
            <p className='mb-1 text-sm font-medium text-blue-700'>Next Steps:</p>
            <ol className='list-inside list-decimal space-y-1 text-sm text-blue-600'>
              <li>Check your email for credentials</li>
              <li>Login with temp password</li>
              <li>Change password on first login</li>
            </ol>
          </div>
          <p className='mb-4 text-xs text-gray-400'>Redirecting to login in 3 seconds...</p>
          <button
            onClick={() => navigate('/admin/login')}
            className='w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
          >
            Go to Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-gray-100'>
      <div className='w-full max-w-md rounded-2xl bg-white p-8 shadow-lg'>
        <div className='mb-8 text-center'>
          <h1 className='text-2xl font-bold text-gray-800'>Verify Your Email</h1>
          <p className='mt-2 text-sm text-gray-500'>Enter the OTP sent to your email to activate your admin account</p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-5'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Email Address</label>
            <input
              type='email'
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder='your@email.com'
              required
              readOnly={!!emailFromUrl}
              className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                emailFromUrl ? 'cursor-not-allowed border-gray-200 bg-gray-50 text-gray-500' : 'border-gray-300'
              }`}
            />
            {emailFromUrl && <p className='mt-1 text-xs text-gray-400'>Email pre-filled from your invitation link</p>}
          </div>

          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>OTP Code</label>
            <input
              type='text'
              value={formData.otp}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                })
              }
              placeholder='000000'
              maxLength={6}
              required
              className='w-full rounded-lg border border-gray-300 px-4 py-4 text-center text-3xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            <p className='mt-1 text-center text-xs text-gray-400'>Enter the 6-digit code from your email</p>
          </div>

          <div className='flex justify-center gap-2'>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full transition duration-200 ${
                  formData.otp.length > i ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          <button
            type='submit'
            disabled={loading || formData.otp.length < 6 || !formData.email}
            className='w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition duration-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'
          >
            {loading ? 'Verifying...' : 'Verify & Activate Account'}
          </button>

          <div className='rounded-lg bg-yellow-50 p-3'>
            <p className='text-center text-xs text-yellow-700'>
              OTP expires in 10 minutes. Contact your Super Admin if OTP has expired.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminVerifyEmail;
