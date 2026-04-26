import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import CustomerNavbar from '../../components/customer/Navbar';

const Profile = () => {
  const { user, login, authLoading } = useAuth();

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [profileImage, setProfileImage] = useState(null);
  const [licenseFront, setLicenseFront] = useState(null);
  const [licenseBack, setLicenseBack] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);

  const [profileData, setProfileData] = useState({
    fullName: '',
    phone: '',
    address: '',
    profileImage: '',
    licenseFrontImage: '',
    licenseBack: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!user || authLoading) return;
    setProfileData({
      fullName: user.fullName || '',
      phone: user.phone || '',
      address: user.address || '',
      profileImage: user.profileImage || '',
      licenseFrontImage: user.licenseFrontImage || '',
      licenseBack: user.licenseBackImage || '',
    });
    if (user.profileImage) setImgPreview(`http://localhost:8080${user.profileImage}`);
    if (user.licenseFrontImage) setFrontPreview(`http://localhost:8080${user.licenseFrontImage}`);
    if (user.licenseBackImage) setBackPreview(`http://localhost:8080${user.licenseBackImage}`);
  }, [user, authLoading]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload_data = {
        fullName: profileData.fullName,
        phone: profileData.phone?.trim() || null,
        address: profileData.address?.trim() || null,
      };
      const payload = new FormData();
      payload.append('data', new Blob([JSON.stringify(payload_data)], { type: 'application/json' }));
      if (profileImage) payload.append('profileImage', profileImage);
      if (licenseFront) payload.append('licenseFrontImage', licenseFront);
      if (licenseBack) payload.append('licenseBackImage', licenseBack);

      const res = await api.put('/api/auth/customer/profile', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      login(localStorage.getItem('token'), {
        ...user,
        fullName: res.data.fullName,
        phone: res.data.phone,
        address: res.data.address,
        profileImage: res.data.profileImage,
        licenseFrontImage: res.data.licenseFrontImage,
        licenseBackImage: res.data.licenseBackImage,
      });
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/customer/change-password', passwordData);
      toast.success('Password changed!');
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
    <div className='min-h-screen bg-gray-50'>
      <CustomerNavbar />

      <div className='mx-auto max-w-3xl px-6 py-8'>
        <div className='mb-6 flex items-center gap-5 rounded-2xl bg-white p-6 shadow-sm'>
          {imgPreview ? (
            <img
              src={imgPreview}
              alt='profile'
              className='h-20 w-20 rounded-full border-4 border-blue-100 object-cover'
            />
          ) : (
            <div className='flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600'>
              {user?.fullName?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <h2 className='text-xl font-bold text-gray-800'>{user?.fullName}</h2>
            <p className='text-sm text-gray-500'>{user?.email}</p>
            <span className='mt-1 inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700'>CUSTOMER</span>
          </div>
        </div>

        <div className='mb-6 flex gap-2'>
          {[
            { key: 'profile', label: 'Profile' },
            { key: 'password', label: 'Password' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition duration-200 ${
                activeTab === tab.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <div className='rounded-2xl bg-white p-6 shadow-sm'>
            <h3 className='mb-6 text-lg font-semibold text-gray-800'>Update Profile</h3>
            <form onSubmit={handleUpdateProfile} className='space-y-4'>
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
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Email (cannot change)</label>
                <input
                  type='email'
                  value={user?.email || ''}
                  disabled
                  className='w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-gray-400'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Phone</label>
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
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Address</label>
                <input
                  type='text'
                  value={profileData.address}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      address: e.target.value,
                    })
                  }
                  placeholder='Yangon'
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Profile Image</label>
                <input
                  type='file'
                  accept='image/*'
                  onChange={(e) => {
                    const f = e.target.files[0];
                    setProfileImage(f);
                    setImgPreview(URL.createObjectURL(f));
                  }}
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700'
                />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>License Front</label>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={(e) => {
                      const f = e.target.files[0];
                      setLicenseFront(f);
                      setFrontPreview(URL.createObjectURL(f));
                    }}
                    className='w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-600 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-blue-700'
                  />
                  {frontPreview && (
                    <img src={frontPreview} alt='front' className='mt-2 h-24 w-full rounded-lg object-cover' />
                  )}
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>License Back</label>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={(e) => {
                      const f = e.target.files[0];
                      setLicenseBack(f);
                      setBackPreview(URL.createObjectURL(f));
                    }}
                    className='w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-600 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-blue-700'
                  />
                  {backPreview && (
                    <img src={backPreview} alt='back' className='mt-2 h-24 w-full rounded-lg object-cover' />
                  )}
                </div>
              </div>

              <button
                type='submit'
                disabled={loading}
                className='w-full rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'password' && (
          <div className='rounded-2xl bg-white p-6 shadow-sm'>
            <h3 className='mb-6 text-lg font-semibold text-gray-800'>Change Password</h3>
            <form onSubmit={handleChangePassword} className='space-y-4'>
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
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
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
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Confirm Password</label>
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
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <button
                type='submit'
                disabled={loading}
                className='w-full rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
              >
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
