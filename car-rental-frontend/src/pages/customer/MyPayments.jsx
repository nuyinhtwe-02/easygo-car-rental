import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import CustomerNavbar from '../../components/customer/Navbar';

const MyPayments = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPayModal, setShowPayModal] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  const [paying, setPaying] = useState(false);

  const [payForm, setPayForm] = useState({
    bookingId: '',
    paymentMethod: 'CASH',
    referenceNo: '',
    paymentType: 'BOOKING',
  });

  useEffect(() => {
    fetchPayments();
    if (location.state?.bookingId) {
      setPayForm((prev) => ({
        ...prev,
        bookingId: location.state.bookingId,
      }));
      setShowPayModal(true);
    }
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/payments/customer');
      setPayments(res.data);
    } catch {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();

    if (payForm.paymentMethod !== 'CASH') {
      if (!payForm.referenceNo) {
        toast.error('Reference number required');
        return;
      }
      if (!screenshot) {
        toast.error('Screenshot required');
        return;
      }
    }

    setPaying(true);
    try {
      const formData = new FormData();
      formData.append('data', new Blob([JSON.stringify(payForm)], { type: 'application/json' }));
      if (screenshot) {
        formData.append('screenshot', screenshot);
      }

      await api.post('/api/payments/customer', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Payment submitted! Waiting for admin verification.');
      setShowPayModal(false);
      setScreenshot(null);
      setPayForm({
        bookingId: '',
        paymentMethod: 'CASH',
        referenceNo: '',
        paymentType: 'BOOKING',
      });
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      PAID: 'bg-green-100 text-green-700',
      FAILED: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status === 'PENDING'}
        {status === 'PAID'}
        {status === 'FAILED'}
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
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[type] || 'bg-gray-100 text-gray-600'}`}>
        {type === 'BOOKING' ? 'Booking' : 'Late Fee'}
      </span>
    );
  };

  const formatAmount = (amount) => {
    if (!amount) return '0 MMK';
    return amount.toLocaleString() + ' MMK';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString();
  };

  const bookingPayments = payments.filter((p) => p.paymentType === 'BOOKING');
  const lateFeePayments = payments.filter((p) => p.paymentType === 'LATE_FEE');

  return (
    <div className='min-h-screen bg-gray-50'>
      <CustomerNavbar />

      <div className='mx-auto max-w-4xl px-6 py-8'>
        <div className='mb-6 flex items-center justify-between'>
          <h1 className='text-2xl font-bold text-gray-800'>My Payments</h1>
          <button
            onClick={() => {
              setPayForm({
                bookingId: '',
                paymentMethod: 'CASH',
                referenceNo: '',
                paymentType: 'BOOKING',
              });
              setShowPayModal(true);
            }}
            className='rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700'
          >
            + Submit Payment
          </button>
        </div>

        {loading ? (
          <div className='py-20 text-center text-gray-400'>Loading...</div>
        ) : payments.length === 0 ? (
          <div className='py-20 text-center text-gray-400'>
            {/* <div className='mb-4 text-5xl'>💳</div> */}
            <p>No payments yet</p>
            <button
              onClick={() => navigate('/my-bookings')}
              className='mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm text-white hover:bg-blue-700'
            >
              View My Bookings
            </button>
          </div>
        ) : (
          <div className='space-y-6'>
            {bookingPayments.length > 0 && (
              <div>
                <h2 className='mb-3 text-lg font-semibold text-gray-700'>Booking Payments</h2>
                <div className='space-y-4'>
                  {bookingPayments.map((p) => (
                    <div key={p.id} className='rounded-2xl border border-gray-100 bg-white p-5 shadow-sm'>
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='mb-3 flex items-center gap-2'>
                            {getStatusBadge(p.status)}
                            {getTypeBadge(p.paymentType)}
                          </div>

                          <p className='mb-1 font-semibold text-gray-800'>{p.carInfo}</p>

                          <p className='mb-1 text-xs text-gray-400'>Booking: {p.bookingId}</p>

                          <p className='text-sm text-gray-500'>Method: {p.paymentMethod || '—'}</p>

                          {p.referenceNo && <p className='text-sm text-gray-500'>Ref: {p.referenceNo}</p>}

                          {p.verifiedBy && <p className='text-sm text-green-600'> Verified by: {p.verifiedBy}</p>}

                          <p className='mt-1 text-xs text-gray-400'>{formatDate(p.paymentDate)}</p>
                        </div>

                        <div className='ml-4 text-right'>
                          <p className='mb-2 text-xl font-bold text-gray-800'>{formatAmount(p.amount)}</p>

                          {p.status === 'PAID' && (
                            <div className='rounded-lg bg-green-50 p-2 text-center'>
                              <p className='text-xs font-medium text-green-600'>Payment Verified </p>
                            </div>
                          )}

                          {p.status === 'PENDING' && (
                            <div className='rounded-lg bg-yellow-50 p-2 text-center'>
                              <p className='text-xs text-yellow-600'>Waiting for</p>
                              <p className='text-xs font-medium text-yellow-700'>Admin Verification</p>
                            </div>
                          )}

                          {p.status === 'FAILED' && (
                            <div>
                              <div className='mb-2 rounded-lg bg-red-50 p-2 text-center'>
                                <p className='text-xs text-red-600'>Payment Rejected</p>
                              </div>
                              <button
                                onClick={() => {
                                  setPayForm({
                                    bookingId: p.bookingId,
                                    paymentMethod: 'CASH',
                                    referenceNo: '',
                                    paymentType: 'BOOKING',
                                  });
                                  setShowPayModal(true);
                                }}
                                className='w-full rounded-lg bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700'
                              >
                                Resubmit Payment
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lateFeePayments.length > 0 && (
              <div>
                <h2 className='mb-3 text-lg font-semibold text-gray-700'>Late Fee Payments</h2>
                <div className='space-y-4'>
                  {lateFeePayments.map((p) => (
                    <div key={p.id} className='rounded-2xl border border-orange-100 bg-white p-5 shadow-sm'>
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='mb-3 flex items-center gap-2'>
                            {getStatusBadge(p.status)}
                            {getTypeBadge(p.paymentType)}
                          </div>
                          <p className='mb-1 font-semibold text-gray-800'> {p.carInfo}</p>
                          <p className='mb-1 text-xs text-gray-400'>Booking: {p.bookingId}</p>
                          {/* <p className='text-sm text-gray-500'>
                            Method: {p.paymentMethod === 'CASH' ? 'CASH' : p.paymentMethod || 'Not yet paid'}
                          </p> */}
                          {p.verifiedBy && <p className='text-sm text-green-600'>Verified by: {p.verifiedBy}</p>}
                          <p className='mt-1 text-xs text-gray-400'>{formatDate(p.paymentDate)}</p>
                        </div>

                        <div className='ml-4 text-right'>
                          <p className='mb-2 text-xl font-bold text-red-600'>{formatAmount(p.amount)}</p>

                          {p.status === 'PAID' && (
                            <div className='rounded-lg bg-green-50 p-2 text-center'>
                              <p className='text-xs font-medium text-green-600'>Late Fee Paid </p>
                            </div>
                          )}

                          {p.status === 'PENDING' && (
                            <div className='rounded-lg bg-orange-50 p-2 text-center'>
                              <p className='text-xs text-orange-600'>Please pay at</p>
                              <p className='text-xs font-medium text-orange-700'>rental office</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showPayModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4'>
          <div className='max-h-screen w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Submit Payment</h3>
              <button onClick={() => setShowPayModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Booking ID *</label>
                <input
                  type='text'
                  value={payForm.bookingId}
                  onChange={(e) =>
                    setPayForm({
                      ...payForm,
                      bookingId: e.target.value,
                    })
                  }
                  placeholder='BKG-20260415-001'
                  required
                  className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-2 block text-sm font-medium text-gray-700'>Payment Method *</label>
                <div className='grid grid-cols-3 gap-3'>
                  {['CASH', 'KBZPAY', 'AYAPAY'].map((method) => (
                    <button
                      key={method}
                      type='button'
                      onClick={() =>
                        setPayForm({
                          ...payForm,
                          paymentMethod: method,
                          referenceNo: '',
                        })
                      }
                      className={`rounded-xl border-2 py-3 text-sm font-medium transition duration-200 ${
                        payForm.paymentMethod === method
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {method === 'CASH'}
                      {method === 'KBZPAY'}
                      {method === 'AYAPAY'}
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {payForm.paymentMethod !== 'CASH' && (
                <>
                  <div>
                    <label className='mb-1 block text-sm font-medium text-gray-700'>Reference Number *</label>
                    <input
                      type='text'
                      value={payForm.referenceNo}
                      onChange={(e) =>
                        setPayForm({
                          ...payForm,
                          referenceNo: e.target.value,
                        })
                      }
                      placeholder='TXN123456789'
                      required
                      className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                    />
                  </div>

                  <div>
                    <label className='mb-1 block text-sm font-medium text-gray-700'>Payment Screenshot *</label>
                    <input
                      type='file'
                      accept='image/*'
                      onChange={(e) => setScreenshot(e.target.files[0])}
                      required
                      className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700'
                    />
                    {screenshot && <p className='mt-1 text-xs text-green-600'>✅ {screenshot.name}</p>}
                  </div>
                </>
              )}

              <div className='rounded-xl bg-blue-50 p-3'>
                <p className='text-xs text-blue-700'>
                  After submitting, admin will verify your payment. Status will change to PAID once verified.
                </p>
              </div>

              <div className='flex gap-3 pt-2'>
                <button
                  type='submit'
                  disabled={paying}
                  className='flex-1 rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                >
                  {paying ? 'Submitting...' : 'Submit Payment'}
                </button>
                <button
                  type='button'
                  onClick={() => setShowPayModal(false)}
                  className='flex-1 rounded-xl bg-gray-100 py-3 font-medium text-gray-700 hover:bg-gray-200'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPayments;
