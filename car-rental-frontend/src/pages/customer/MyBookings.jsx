import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import CustomerNavbar from '../../components/customer/Navbar';

const MyBookings = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/bookings/customer');
      setBookings(res.data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/api/bookings/customer/${id}/cancel`);
      toast.success('Booking cancelled');
      fetchBookings();
      setShowDetail(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'ALL') return true;
    return b.status === filter;
  });

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      APPROVED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
      COMPLETED: 'bg-blue-100 text-blue-700',
      CANCELLED: 'bg-gray-100 text-gray-500',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString();
  };

  const formatAmount = (amount) => {
    if (!amount) return '0 MMK';
    return amount.toLocaleString() + ' MMK';
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <CustomerNavbar />

      <div className='mx-auto max-w-5xl px-6 py-8'>
        <h1 className='mb-6 text-2xl font-bold text-gray-800'>My Bookings</h1>

        {/* Filter Tabs */}
        <div className='mb-6 flex flex-wrap gap-2'>
          {['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                filter === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className='py-20 text-center text-gray-400'>Loading...</div>
        ) : filteredBookings.length === 0 ? (
          <div className='py-20 text-center text-gray-400'>
            {/* <div className='mb-4 text-5xl'>📋</div> */}
            <p>No bookings found</p>
            <button
              onClick={() => navigate('/browse')}
              className='mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm text-white hover:bg-blue-700'
            >
              Browse Cars
            </button>
          </div>
        ) : (
          <div className='space-y-4'>
            {filteredBookings.map((b) => (
              <div key={b.id} className='rounded-2xl bg-white p-5 shadow-sm'>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    {b.status === 'COMPLETED' && (
                      <div className='mt-2'>
                        {b.isReturned ? (
                          <div className='mb-3 flex items-center gap-2'>
                            <span className='rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700'>
                              Car Returned
                            </span>
                            {b.isLate && (
                              <span className='rounded-full bg-red-100 px-2 py-1 text-xs text-red-700'>
                                Late Fee: {b.lateFee?.toLocaleString()} MMK
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className='flex items-center gap-2'>
                            <span className='rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700'>
                              Pending Return
                            </span>
                            {/* <p className='text-xs text-gray-500'>Please bring car to our office</p> */}
                          </div>
                        )}
                      </div>
                    )}
                    <div className='mb-2 flex items-center gap-3'>
                      <h3 className='font-semibold text-gray-800'>
                        {b.brandName} {b.modelName}
                      </h3>
                      {getStatusBadge(b.status)}
                      <span className='rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700'>
                        {b.rentalType}
                      </span>
                    </div>

                    <p className='mb-1 text-sm text-gray-500'>
                      {b.color} • {b.registrationNumber}
                    </p>
                    <p className='mb-1 text-sm text-gray-500'>
                      {formatDate(b.startDate)} → {formatDate(b.endDate)}
                    </p>
                    <p className='text-sm font-semibold text-gray-800'> {formatAmount(b.totalAmount)}</p>
                    {b.adminNote && <p className='mt-1 text-sm text-red-500'>❌ {b.adminNote}</p>}
                  </div>

                  <div className='ml-4 flex flex-col gap-2'>
                    <button
                      onClick={() => {
                        setSelected(b);
                        setShowDetail(true);
                      }}
                      className='rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-200'
                    >
                      Details
                    </button>
                    {b.status === 'APPROVED' && (
                      <button
                        onClick={() =>
                          navigate('/my-payments', {
                            state: {
                              bookingId: b.id,
                            },
                          })
                        }
                        className='rounded-lg bg-green-500 px-3 py-1.5 text-xs text-white hover:bg-green-600'
                      >
                        Pay Now
                      </button>
                    )}
                    {b.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className='rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-600 hover:bg-red-100'
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showDetail && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4'>
          <div className='max-h-screen w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Booking Details</h3>
              <button onClick={() => setShowDetail(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <div className='mb-6 space-y-2'>
              {[
                ['Booking ID', selected.id],
                ['Car', `${selected.brandName} ${selected.modelName}`],
                ['Color', selected.color || '—'],
                ['Reg Number', selected.registrationNumber],
                ['Rental Type', selected.rentalType],
                ['Start Date', formatDate(selected.startDate)],
                ['End Date', formatDate(selected.endDate)],
                ['Total', formatAmount(selected.totalAmount)],
                ['Status', selected.status],
                ['Admin Note', selected.adminNote || '—'],
                ['Approved By', selected.approvedBy || '—'],
              ].map(([label, value]) => (
                <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                  <span className='text-sm text-gray-500'>{label}</span>
                  <span className='text-sm font-medium text-gray-800'>{value}</span>
                </div>
              ))}
            </div>

            <div className='flex gap-3'>
              {selected.status === 'PENDING' && (
                <button
                  onClick={() => handleCancel(selected.id)}
                  className='flex-1 rounded-xl bg-red-500 py-2.5 font-medium text-white hover:bg-red-600'
                >
                  Cancel Booking
                </button>
              )}
              <button
                onClick={() => setShowDetail(false)}
                className='flex-1 rounded-xl bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
