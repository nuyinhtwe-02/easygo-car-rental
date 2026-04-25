import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';
import { useAuth } from '../../context/AuthContext';

const Admins = () => {
  const { isSuperAdmin } = useAuth();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [optLoading, setOptLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admins');
      setAdmins(res.data);
    } catch {
      toast.error('Failed to load admins');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setOptLoading(true);
    try {
      await api.post('/api/admins/send-otp', formData);
      setOtpEmail(formData.email);
      toast.success('OTP sent to admin email!');
      // setShowModal(false);
      // setShowOtpModal(true);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send OTP');
    } finally {
      setOptLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/admins/verify-and-create', { email: otpEmail, otp });
      toast.success('Admin account created!');
      setShowOtpModal(false);
      setOtp('');
      fetchAdmins();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Invalid OTP');
    }
  };

  const handleToggle = async (id) => {
    try {
      const admin = admins.find((a) => a.id === id);
      const endpoint = admin.isActive ? `/api/admins/${id}/deactivate` : `/api/admins/${id}/activate`;
      await api.put(endpoint);
      toast.success('Admin status updated!');
      fetchAdmins();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update');
    }
  };

  if (!isSuperAdmin()) {
    return (
      <div className='flex min-h-screen bg-gray-100'>
        <Sidebar active='Admins' />
        <div className='ml-64 flex-1'>
          <Navbar title='Admin Management' />
          <div className='p-6 text-center text-gray-400'>Access denied. Super Admin only.</div>
        </div>
      </div>
    );
  }

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Admins' />
      <div className='ml-64 flex-1'>
        <Navbar title='Admin Management' />
        <div className='p-6'>
          {/* Header */}
          <div className='mb-6 flex items-center justify-between'>
            <p className='text-sm text-gray-500'>{admins.length} admins</p>
            <button
              onClick={() => {
                setFormData({
                  fullName: '',
                  email: '',
                  phone: '',
                });
                setShowModal(true);
              }}
              className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
            >
              + Create Admin
            </button>
          </div>

          {/* Admins Table */}
          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : admins.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No admins yet</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {['ID', 'Name', 'Email', 'Phone', 'Role', 'Status', 'First Login', 'Actions'].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {admins.map((admin) => (
                    <tr key={admin.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-400'>{admin.id}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{admin.fullName}</td>
                      <td className='px-4 py-3 text-sm text-gray-600'>{admin.email}</td>
                      <td className='px-4 py-3 text-sm text-gray-600'>{admin.phone || '—'}</td>
                      <td className='px-4 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            admin.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {admin.role}
                        </span>
                      </td>
                      <td className='px-4 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            admin.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {admin.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className='px-4 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            admin.isFirstLogin ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {admin.isFirstLogin ? 'True' : 'False'}
                        </span>
                      </td>
                      <td className='px-4 py-3'>
                        {admin.role !== 'SUPER_ADMIN' && (
                          <button
                            onClick={() => handleToggle(admin.id)}
                            className={`rounded-lg px-3 py-1 text-xs ${
                              admin.isActive
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                            }`}
                          >
                            {admin.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Create Admin Account</h3>

              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>{' '}
            <form onSubmit={handleSendOtp} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Full Name</label>
                <input
                  type='text'
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fullName: e.target.value,
                    })
                  }
                  placeholder='Admin Name'
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Email Address</label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  placeholder='admin@gmail.com'
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Phone Number</label>
                <input
                  type='text'
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value,
                    })
                  }
                  placeholder='09111111111'
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <p className='text-xs text-gray-400'>An OTP will be sent to the admin's email to verify their account.</p>
              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
                >
                  {optLoading ? 'Sending...' : 'Send OTP'}
                </button>
                <button
                  type='button'
                  onClick={() => setShowModal(false)}
                  className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* OTP Verification Modal
      {showOtpModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 text-center'>
              <div className='mb-3 text-4xl'>📧</div>
              <h3 className='text-lg font-bold text-gray-800'>Verify Admin Email</h3>
              <p className='mt-1 text-sm text-gray-500'>
                OTP sent to <span className='font-medium text-gray-700'>{otpEmail}</span>
              </p>
            </div>
            <form onSubmit={handleVerifyOtp} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>OTP Code</label>
                <input
                  type='text'
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder='Enter 6-digit OTP'
                  maxLength={6}
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-center text-2xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <p className='text-center text-xs text-gray-400'>
                The new admin must check their email and provide the OTP
              </p>
              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-green-500 py-2.5 font-medium text-white hover:bg-green-600'
                >
                  Verify & Create
                </button>
                <button
                  type='button'
                  onClick={() => setShowOtpModal(false)}
                  className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default Admins;
