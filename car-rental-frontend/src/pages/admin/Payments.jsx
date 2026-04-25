import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH');

  useEffect(() => {
    fetchPayments();
  }, [filter]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const url = filter === 'ALL' ? '/api/payments/admin' : `/api/payments/admin?status=${filter}`;
      const res = await api.get(url);
      setPayments(res.data);
    } catch (error) {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      await api.patch(`/api/payments/admin/${selected.id}/verify`, {
        paymentMethod,
      });
      toast.success('Payment verified!');
      setShowVerifyModal(false);
      setShowDetailModal(false);
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to verify');
    }
  };

  const handleReject = async (paymentId) => {
    try {
      await api.put(`/api/payments/admin/${paymentId}/reject`);
      toast.success('Payment rejected');
      setShowDetailModal(false);
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      PAID: 'bg-green-100 text-green-700',
      FAILED: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const styles = {
      BOOKING: 'bg-blue-100 text-blue-700',
      LATE_FEE: 'bg-orange-100 text-orange-700',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[type] || 'bg-gray-100 text-gray-700'}`}>
        {type}
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
  };

  const formatAmount = (amount) => {
    if (!amount) return '0 MMK';
    return amount.toLocaleString() + ' MMK';
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Payments' />

      <div className='ml-64 flex-1'>
        <Navbar title='Payment Management' />

        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='flex gap-2'>
              {['ALL', 'PENDING', 'PAID', 'FAILED'].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                    filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : payments.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No payments found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {[
                      'Payment ID',
                      'Customer',
                      'Car Info',
                      'Amount',
                      'Method',
                      'Type',
                      'Status',
                      'Date',
                      'Actions',
                    ].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {payments.map((p) => (
                    <tr key={p.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-500'>{p.id}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{p.customerName}</td>
                      <td className='px-4 py-3 text-sm text-gray-600'>{p.carInfo}</td>
                      <td className='px-4 py-3 text-sm font-semibold text-gray-800'>{formatAmount(p.amount)}</td>
                      <td className='px-4 py-3 text-sm text-gray-600'>{p.paymentMethod || '—'}</td>
                      <td className='px-4 py-3'>{getTypeBadge(p.paymentType)}</td>
                      <td className='px-4 py-3'>{getStatusBadge(p.status)}</td>
                      <td className='px-4 py-3 text-xs text-gray-500'>{formatDate(p.paymentDate)}</td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => {
                              setSelected(p);
                              setShowDetailModal(true);
                            }}
                            className='rounded-lg bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200'
                          >
                            View
                          </button>

                          {p.status === 'PENDING' && (
                            <button
                              onClick={() => {
                                setSelected(p);
                                setShowVerifyModal(true);
                              }}
                              className='rounded-lg bg-green-500 px-3 py-1 text-xs text-white hover:bg-green-600'
                            >
                              Verify
                            </button>
                          )}

                          {p.status === 'PENDING' && (
                            <button
                              onClick={() => handleReject(p.id)}
                              className='rounded-lg bg-red-500 px-3 py-1 text-xs text-white hover:bg-red-600'
                            >
                              Reject
                            </button>
                          )}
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

      {showDetailModal && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Payment Details</h3>
              <button onClick={() => setShowDetailModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <div className='flex-1 overflow-y-auto pr-1'>
              <div className='mb-4 space-y-1'>
                {[
                  ['Payment ID', selected.id],
                  ['Booking ID', selected.bookingId],
                  ['Customer', selected.customerName],
                  ['Car Info', selected.carInfo],
                  ['Amount', formatAmount(selected.amount)],
                  ['Method', selected.paymentMethod || '—'],
                  ['Reference No', selected.referenceNo || '—'],
                  ['Type', selected.paymentType],
                  ['Status', selected.status],
                  ['Verified By', selected.verifiedBy || '—'],
                  ['Date', formatDate(selected.paymentDate)],
                ].map(([label, value]) => (
                  <div key={label} className='flex justify-between border-b border-gray-100 py-1.5'>
                    <span className='text-sm text-gray-500'>{label}</span>
                    <span className='text-sm font-medium text-gray-800'>{value}</span>
                  </div>
                ))}
              </div>

              {selected.paymentScreenshot && (
                <div className='mb-3'>
                  <p className='mb-2 text-sm font-medium text-gray-700'>Payment Screenshot</p>
                  <img
                    src={`http://localhost:8080${selected.paymentScreenshot}`}
                    alt='Payment Screenshot'
                    className='max-h-36 w-full rounded-lg border border-gray-200 object-contain'
                  />
                </div>
              )}
            </div>

            <div className='mt-4 flex flex-col gap-2'>
              {selected.status === 'PENDING' && (
                <div className='flex gap-3'>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setShowVerifyModal(true);
                    }}
                    className='flex-1 rounded-lg bg-green-500 py-2 font-medium text-white hover:bg-green-600'
                  >
                    Verify Payment
                  </button>
                  <button
                    onClick={() => handleReject(selected.id)}
                    className='flex-1 rounded-lg bg-red-500 py-2 font-medium text-white hover:bg-red-600'
                  >
                    Reject Payment
                  </button>
                </div>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                className='w-full rounded-lg bg-gray-100 py-2 font-medium text-gray-700 hover:bg-gray-200'
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showVerifyModal && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <h3 className='mb-2 text-lg font-bold text-gray-800'>Verify Payment</h3>
            <p className='mb-4 text-sm text-gray-500'>
              Amount: <span className='font-semibold text-gray-800'>{formatAmount(selected.amount)}</span>
            </p>

            <div className='mb-6'>
              <label className='mb-2 block text-sm font-medium text-gray-700'>Payment Method Received</label>
              <div className='grid grid-cols-3 gap-3'>
                {['CASH', 'KBZPAY', 'AYAPAY'].map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`rounded-lg border-2 py-3 text-sm font-medium transition duration-200 ${
                      paymentMethod === method
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className='flex gap-3'>
              <button
                onClick={handleVerify}
                className='flex-1 rounded-lg bg-green-500 py-2.5 font-medium text-white hover:bg-green-600'
              >
                Confirm Verify
              </button>
              <button
                onClick={() => setShowVerifyModal(false)}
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

export default Payments;
