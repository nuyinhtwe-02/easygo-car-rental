import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../../components/customer/Navbar';

const MyReturns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  const [returnForm, setReturnForm] = useState({
    bookingId: '',
    actualReturn: '',
    conditionNote: '',
  });
  useEffect(() => {
    fetchReturns();
  }, []);
  const fetchReturns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/returns/customer');
      setReturns(res.data);
    } catch {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  };
  const formatAmount = (amount) => {
    if (!amount || amount === 0) return '0 MMK';
    return amount.toLocaleString() + 'MMK';
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
  };
  return (
    <div className='"min-h-screen bg-gray-50"'>
      <Navbar />
      <div className='mx-auto max-w-4xl px-6 py-8'>
        {loading ? (
          <div className='py-20 text-center text-gray-400'>Loading...</div>
        ) : returns.length === 0 ? (
          <div className='py-20 text-center text-gray-400'>No returns yet </div>
        ) : (
          <div className='space-y-4'>
            {returns.map((r) => (
              <div key={r.id} className='rounded-2xl bg-white p-5 shadow-sm'>
                <div className='flex items-start justify-between'>
                  <div>
                    <div className='mb-2 flex items-center gap-2'>
                      <p className='font-semibold text-gray-800'>{r.carInfo}</p>
                      {r.isLate ? (
                        <span className='rounded-full bg-red-100 px-2 py-1 text-xs text-red-700'>LATE</span>
                      ) : (
                        <span className='rounded-full bg-green-100 px-2 py-1 text-xs text-green-700'>ON TIME</span>
                      )}
                    </div>
                    <p className='text-sm text-gray-500'>{r.registrationNumber}</p>
                    <p className='text-sm text-gray-500'> Expected : {formatDate(r.expectedReturn)}</p>
                    <p className='text-sm text-gray-500'> Returned: {formatDate(r.actualReturn)}</p>
                    {r.isLate && (
                      <p className='mt-1 text-sm font-medium text-red-600'>
                        Late Fee:{formatAmount(r.lateFee)} ({r.lateHours} h)
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setSelected(r);
                      setShowDetail(true);
                    }}
                    className='rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-200'
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showDetail && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4'>
          <div className='w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Return Details</h3>
              <button onClick={() => setShowDetail(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>
            {selected.isLate && (
              <div className='mb-4 rounded-xl bg-red-50 p-4'>
                <p className='mb-2 text-sm font-semibold text-red-700'>Late Return</p>
                <div className='flex gap-6'>
                  <div>
                    <p className='text-xs text-red-400'>Late Hours</p>
                    <p className='text-xl font-bold text-red-700'>{selected.lateHours}h</p>
                  </div>
                  <div>
                    <p className='text-xs text-red-400'>Late Fee</p>
                    <p className='text-xl font-bold text-red-700'>{formatAmount(selected.lateFee)}</p>
                  </div>
                </div>
              </div>
            )}
            <div className='space-y-2'>
              {[
                ['Return ID', selected.id],
                ['Booking ID', selected.bookingId],
                ['Car', selected.carInfo],
                ['Reg Number', selected.registrationNumber],
                ['Expected Return', formatDate(selected.expectedReturn)],
                ['Actual Return', formatDate(selected.actualReturn)],
                ['Condition', selected.conditionNote || '—'],
              ].map(([label, value]) => (
                <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                  <span className='text-sm text-gray-500'>{label}</span>
                  <span className='max-w-xs text-right text-sm font-medium text-gray-800'>{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowDetail(false)}
              className='mt-4 w-full rounded-xl bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReturns;
