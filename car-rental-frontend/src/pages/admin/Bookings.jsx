import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [rejectNote, setRejectNote] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const url =
        filter === 'ALL' || filter === 'PENDING_RETURN'
          ? '/api/bookings/admin'
          : `/api/bookings/admin?status=${filter}`;

      const res = await api.get(url);
      let data = res.data;

      if (filter === 'PENDING_RETURN') {
        data = data.filter((b) => b.status === 'COMPLETED' && !b.isReturned);
      }

      setBookings(data);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (bookingId) => {
    try {
      await api.patch(`/api/bookings/admin/${bookingId}/approve`);
      toast.success('Booking approved!');
      fetchBookings();
      setShowDetailModal(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve');
    }
  };

  const handleReject = async () => {
    if (!rejectNote.trim()) {
      toast.error('Please enter a reason');
      return;
    }
    try {
      await api.patch(`/api/bookings/admin/${selected.id}/reject`, {
        adminNote: rejectNote,
      });
      toast.success('Booking rejected');
      setShowRejectModal(false);
      setRejectNote('');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      APPROVED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
      COMPLETED: 'bg-blue-100 text-blue-700',
      CANCELLED: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
  };

  const formatAmount = (amount) => {
    if (!amount) return '0';
    return amount.toLocaleString() + ' MMK';
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Bookings' />

      <div className='ml-64 flex-1'>
        <Navbar title='Booking Management' />

        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='flex flex-wrap gap-2'>
              {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED', 'PENDING_RETURN'].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                    filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s === 'PENDING_RETURN' ? 'PENDING RETURN' : s}
                </button>
              ))}
            </div>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : bookings.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No bookings found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {[
                      'Booking ID',
                      'Customer',
                      'Car',
                      'Type',
                      'Dates',
                      'Amount',
                      'Status',
                      'Actions',
                      'Return Status',
                    ].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {bookings.map((b) => (
                    <tr key={b.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-500'>{b.id}</td>
                      <td className='px-4 py-3'>
                        <p className='text-sm font-medium text-gray-800'>{b.customerName}</p>
                      </td>
                      <td className='px-4 py-3'>
                        <p className='text-sm text-gray-800'>
                          {b.brandName} {b.modelName}
                        </p>
                        <p className='text-xs text-gray-400'>
                          {b.color} • {b.registrationNumber}
                        </p>
                      </td>
                      <td className='px-4 py-3'>
                        <span className='rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700'>
                          {b.rentalType}
                        </span>
                      </td>
                      <td className='px-4 py-3'>
                        <p className='text-xs text-gray-600'>{formatDate(b.startDate)}</p>
                        <p className='text-xs text-gray-400'>to {formatDate(b.endDate)}</p>
                      </td>
                      <td className='px-4 py-3'>
                        <p className='text-sm font-semibold text-gray-800'>{formatAmount(b.totalAmount)}</p>
                      </td>
                      <td className='px-4 py-3'>{getStatusBadge(b.status)}</td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => {
                              setSelected(b);
                              setShowDetailModal(true);
                            }}
                            className='rounded-lg bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200'
                          >
                            View
                          </button>

                          {b.status === 'PENDING' && (
                            <button
                              onClick={() => handleApprove(b.id)}
                              className='rounded-lg bg-green-500 px-3 py-1 text-xs text-white hover:bg-green-600'
                            >
                              Approve
                            </button>
                          )}

                          {b.status === 'PENDING' && (
                            <button
                              onClick={() => {
                                setSelected(b);
                                setShowRejectModal(true);
                              }}
                              className='rounded-lg bg-red-500 px-3 py-1 text-xs text-white hover:bg-red-600'
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                      <td className='px-4 py-3'>
                        {b.status === 'COMPLETED' ? (
                          b.isReturned ? (
                            <div>
                              <span className='rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700'>
                                Returned
                              </span>
                              {b.isLate && (
                                <p className='mt-1 text-xs text-red-500'>Late Fee: {b.lateFee?.toLocaleString()} MMK</p>
                              )}
                            </div>
                          ) : (
                            <span className='rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700'>
                              Pending Return
                            </span>
                          )
                        ) : (
                          <span className='text-xs text-gray-300'>—</span>
                        )}
                      </td>{' '}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {showDetailModal && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Booking Details</h3>
              <button onClick={() => setShowDetailModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <div className='flex-1 space-y-3 overflow-y-auto'>
              {[
                ['Booking ID', selected.id],
                ['Customer', selected.customerName],
                ['Car', `${selected.brandName} ${selected.modelName}`],
                ['Color', selected.color],
                ['Reg No', selected.registrationNumber],
                ['Rental Type', selected.rentalType],
                ['Start Date', formatDate(selected.startDate)],
                ['End Date', formatDate(selected.endDate)],
                ['Amount', formatAmount(selected.totalAmount)],
                ['Status', selected.status],
                ['Admin Note', selected.adminNote || '-'],
                ['Approved By', selected.approvedBy || '-'],
                ['Created At', formatDate(selected.createdAt)],
                [
                  'Return Status',
                  selected.isReturned ? 'Returned' : selected.status === 'COMPLETED' ? 'Pending Return' : '-',
                ],
                [
                  'Late Fee',
                  selected.isReturned && selected.isLate ? `${selected.lateFee?.toLocaleString()} MMK` : '-',
                ],
              ].map(([label, value]) => (
                <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                  <span className='text-sm text-gray-500'>{label}</span>
                  <span className='text-sm font-medium text-gray-800'>{value}</span>
                </div>
              ))}
            </div>

            {selected.status === 'PENDING' && (
              <div className='mt-6 flex gap-3'>
                <button
                  onClick={() => handleApprove(selected.id)}
                  className='flex-1 rounded-lg bg-green-500 py-2.5 font-medium text-white hover:bg-green-600'
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setShowRejectModal(true);
                  }}
                  className='flex-1 rounded-lg bg-red-500 py-2.5 font-medium text-white hover:bg-red-600'
                >
                  Reject
                </button>
              </div>
            )}

            <button
              onClick={() => setShowDetailModal(false)}
              className='mt-3 w-full rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showRejectModal && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <h3 className='mb-2 text-lg font-bold text-gray-800'>Reject Booking</h3>
            <p className='mb-4 text-sm text-gray-500'>Booking ID: {selected.id}</p>

            <div className='mb-4'>
              <label className='mb-1 block text-sm font-medium text-gray-700'>Reason for Rejection</label>
              <textarea
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder='Enter reason...'
                rows={3}
                className='w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500'
              />
            </div>

            <div className='flex gap-3'>
              <button
                onClick={handleReject}
                className='flex-1 rounded-lg bg-red-500 py-2.5 font-medium text-white hover:bg-red-600'
              >
                Confirm Reject
              </button>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectNote('');
                }}
                className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
