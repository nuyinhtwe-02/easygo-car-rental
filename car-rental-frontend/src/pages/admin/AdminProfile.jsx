import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';
import { useAuth } from '../../context/AuthContext';

const AdminProfile = () => {
  const { user, login } = useAuth();
  const [lightboxImg, setLightboxImg] = useState(null);

  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');

  const [profileData, setProfileData] = useState({
    fullName: '',
    phone: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  useEffect(() => {
    if (user) {
      const url = user.profileImage ? `http://localhost:8080${user.profileImage}` : null;
      console.log('imagePreview URL being set:', url); // ← add this
      setImagePreview(url);
    }
  }, [user]);
  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        phone: user.phone || '',
      });
      console.log(user.profileImage);
      setImagePreview(user.profileImage ? `http://localhost:8080${user.profileImage}` : null);
    }
  }, [user]);

  const handleImageChange = (e) => {
    console.log(user.profileImage);
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = new FormData();
      payload.append('data', new Blob([JSON.stringify(profileData)], { type: 'application/json' }));
      if (profileImage) {
        payload.append('profileImage', profileImage);
      }

      const res = await api.put('/api/admins/profile', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Update user in context
      const updatedUser = {
        ...user,
        fullName: res.data.fullName,
        phone: res.data.phone,
        profileImage: res.data.profileImage,
      };
      login(localStorage.getItem('token'), updatedUser);

      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/admin/change-password', passwordData);
      toast.success('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Profile' />
      <div className='ml-64 flex-1'>
        <Navbar title='My Profile' />

        <div className='max-w-3xl p-6'>
          <div className='mb-6 flex items-center gap-6 rounded-2xl bg-white p-6 shadow-sm'>
            <div className='relative'>
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt='profile'
                  className='h-24 w-24 rounded-full border-4 border-blue-100 object-cover'
                  onClick={(e) => setLightboxImg(`http://localhost:8080${imagePreview}`)}
                />
              ) : (
                <div className='flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-600'>
                  {user?.fullName?.[0]?.toUpperCase() || 'A'}
                </div>
              )}
            </div>

            <div>
              <h2 className='text-xl font-bold text-gray-800'>{user?.fullName}</h2>
              <p className='text-sm text-gray-500'>{user?.email}</p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  user?.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                }`}
              >
                {user?.role}
              </span>
            </div>
          </div>

          <div className='mb-6 flex gap-2'>
            {[
              { key: 'profile', label: 'Profile Info' },
              { key: 'password', label: 'Change Password' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                  activeTab === tab.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'profile' && (
            <div className='rounded-2xl bg-white p-6 shadow-sm'>
              <h3 className='mb-6 text-lg font-semibold text-gray-800'>Update Profile Information</h3>
              <form onSubmit={handleUpdateProfile} className='space-y-5'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Full Name</label>
                  <input
                    type='text'
                    value={profileData.fullName}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        fullName: e.target.value,
                      })
                    }
                    required
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Email Address</label>
                  <input
                    type='email'
                    value={user?.email || ''}
                    disabled
                    className='w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-gray-400'
                  />
                  <p className='mt-1 text-xs text-gray-400'>Email cannot be changed</p>
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Phone Number</label>
                  <input
                    type='text'
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        phone: e.target.value,
                      })
                    }
                    placeholder='09123456789'
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Profile Image</label>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleImageChange}
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700'
                  />
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt='preview'
                      className='mt-3 h-24 w-24 rounded-full border-2 border-blue-100 object-cover'
                    />
                  )}
                </div>

                <button
                  type='submit'
                  disabled={loading}
                  className='w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className='rounded-2xl bg-white p-6 shadow-sm'>
              <h3 className='mb-6 text-lg font-semibold text-gray-800'>Change Password</h3>
              <form onSubmit={handleChangePassword} className='space-y-5'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Current Password</label>
                  <input
                    type='password'
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder='••••••••'
                    required
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>New Password</label>
                  <input
                    type='password'
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder='••••••••'
                    required
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Confirm New Password</label>
                  <input
                    type='password'
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder='••••••••'
                    required
                    className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>

                <button
                  type='submit'
                  disabled={loading}
                  className='w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                >
                  {loading ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      {lightboxImg && (
        <div
          className='fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-80'
          onClick={() => setLightboxImg(null)}
        >
          <div className='relative mx-4 w-full max-w-3xl' onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightboxImg(null)}
              className='absolute -top-10 right-0 text-2xl text-white hover:text-gray-300'
            >
              ✕ Close
            </button>
            <img src={imagePreview} alt='license enlarged' className='max-h-[80vh] w-full rounded-xl object-contain' />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProfile;
