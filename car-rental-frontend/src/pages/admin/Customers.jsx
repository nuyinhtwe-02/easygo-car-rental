import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterVerified, setFilterVerified] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, filterStatus, filterVerified, customers]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/customers/admin');
      setCustomers(res.data);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...customers];

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (c) => c.fullName?.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s) || c.phone?.includes(s)
      );
    }

    if (filterStatus === 'ACTIVE') {
      result = result.filter((c) => c.isActive);
    } else if (filterStatus === 'INACTIVE') {
      result = result.filter((c) => !c.isActive);
    }

    if (filterVerified === 'VERIFIED') {
      result = result.filter((c) => c.isVerified);
    } else if (filterVerified === 'UNVERIFIED') {
      result = result.filter((c) => !c.isVerified);
    }

    setFiltered(result);
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/api/customers/admin/${id}/toggle-active`);
      toast.success('Customer status updated!');
      fetchCustomers();
      setShowDetail(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString();
  };

  const formatAmount = (amount) => {
    if (!amount) return '0 MMK';
    return amount.toLocaleString() + ' MMK';
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Customers' />
      <div className='ml-64 flex-1'>
        <Navbar title='Customer Management' />

        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='flex flex-wrap items-center gap-3'>
              <input
                type='text'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Search by name, email or phone...'
                className='min-w-48 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              />

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Status</option>
                <option value='ACTIVE'>Active</option>
                <option value='INACTIVE'>Inactive</option>
              </select>

              <select
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Verification</option>
                <option value='VERIFIED'>Verified</option>
                <option value='UNVERIFIED'>Unverified</option>
              </select>

              {(search || filterStatus || filterVerified) && (
                <button
                  onClick={() => {
                    setSearch('');
                    setFilterStatus('');
                    setFilterVerified('');
                  }}
                  className='rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600 hover:bg-red-100'
                >
                  ✕ Clear
                </button>
              )}
            </div>

            <p className='mt-3 text-xs text-gray-400'>
              Showing {filtered.length} of {customers.length} customers
            </p>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No customers found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {[
                      'Customer',
                      'Email',
                      'Phone',
                      'Total Bookings',
                      'Total Spent',
                      // 'Verified',
                      'Status',
                      'Joined',
                      'Actions',
                    ].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filtered.map((c) => (
                    <tr key={c.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-3'>
                          {c.profileImage ? (
                            <img
                              src={`http://localhost:8080${c.profileImage}`}
                              alt='profile'
                              className='h-8 w-8 rounded-full object-cover'
                            />
                          ) : (
                            <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600'>
                              {c.fullName?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <p className='text-sm font-medium text-gray-800'>{c.fullName}</p>
                        </div>
                      </td>

                      <td className='px-4 py-3 text-sm text-gray-600'>{c.email}</td>

                      <td className='px-4 py-3 text-sm text-gray-600'>{c.phone || '—'}</td>

                      <td className='px-4 py-3 text-center text-sm font-medium text-gray-800'>
                        {c.totalBookings || 0}
                      </td>

                      <td className='px-4 py-3 text-sm font-semibold text-gray-800'>{formatAmount(c.totalSpent)}</td>

                      {/* <td className='px-4 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            c.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {c.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td> */}

                      <td className='px-4 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className='px-4 py-3 text-xs text-gray-400'>{formatDate(c.createdAt)}</td>

                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => {
                              setSelected(c);
                              setShowDetail(true);
                            }}
                            className='rounded-lg bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200'
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleToggle(c.id)}
                            className={`rounded-lg px-3 py-1 text-xs ${
                              c.isActive
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                            }`}
                          >
                            {c.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {showDetail && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 max-h-screen w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Customer Details</h3>
              <button onClick={() => setShowDetail(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <div className='mb-6 flex items-center gap-4'>
              {selected.profileImage ? (
                <img
                  src={`http://localhost:8080${selected.profileImage}`}
                  alt='profile'
                  onClick={() => setLightboxImg(`http://localhost:8080${selected.profileImage}`)}
                  className='h-16 w-16 rounded-full border-2 border-blue-100 object-cover'
                />
              ) : (
                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600'>
                  {selected.fullName?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <p className='font-semibold text-gray-800'>{selected.fullName}</p>
                <p className='text-sm text-gray-500'>{selected.email}</p>
              </div>
            </div>

            <div className='mb-6 space-y-3'>
              {[
                ['Customer ID', selected.id],
                ['Phone', selected.phone || '—'],
                ['Address', selected.address || '—'],
                ['Total Bookings', selected.totalBookings || 0],
                ['Total Spent', formatAmount(selected.totalSpent)],
                ['Verified', selected.isVerified ? 'Yes' : 'No'],
                ['Status', selected.isActive ? 'Active' : 'Inactive'],
                ['Joined', formatDate(selected.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                  <span className='text-sm text-gray-500'>{label}</span>
                  <span className='text-sm font-medium text-gray-800'>{value}</span>
                </div>
              ))}
            </div>

            {(selected.licenseFrontImage || selected.licenseBackImage) && (
              <div className='mb-6'>
                <p className='mb-3 text-sm font-medium text-gray-700'>License Images</p>
                <div className='grid grid-cols-2 gap-3'>
                  {selected.licenseFrontImage && (
                    <div>
                      <p className='mb-1 text-xs text-gray-400'>Front</p>
                      <img
                        src={`http://localhost:8080${selected.licenseFrontImage}`}
                        alt='license front'
                        onClick={() => setLightboxImg(`http://localhost:8080${selected.licenseFrontImage}`)}
                        className='h-32 w-full rounded-lg border border-gray-200 object-cover'
                      />
                    </div>
                  )}
                  {selected.licenseBackImage && (
                    <div>
                      <p className='mb-1 text-xs text-gray-400'>Back</p>
                      <img
                        src={`http://localhost:8080${selected.licenseBackImage}`}
                        alt='license back'
                        onClick={() => setLightboxImg(`http://localhost:8080${selected.licenseBackImage}`)}
                        className='h-32 w-full rounded-lg border border-gray-200 object-cover'
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className='flex gap-3'>
              <button
                onClick={() => handleToggle(selected.id)}
                className={`flex-1 rounded-lg py-2.5 font-medium ${
                  selected.isActive
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                {selected.isActive ? 'Deactivate Customer' : 'Activate Customer'}
              </button>
              <button
                onClick={() => setShowDetail(false)}
                className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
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
            <img src={lightboxImg} alt='license enlarged' className='max-h-[80vh] w-full rounded-xl object-contain' />
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
