import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Returns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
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
      const res = await api.get('/api/returns/admin');
      setReturns(res.data);
    } catch (error) {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  };
  const handleCreateReturn = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post(`/api/returns/admin/${createForm.bookingId}`, {
        actualReturn: createForm.actualReturn,
        conditionNote: createForm.conditionNote,
      });
      toast.success('Return recorded successfully!');
      setShowCreateModal(false);
      setCreateForm({
        bookingId: '',
        actualReturn: '',
        conditionNote: '',
      });
      fetchReturns();
    } catch (error) {
      const data = error.response?.data;
      if (data.errors) {
        const firstError = Object.values(data?.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data.error || 'Failed to save return');
      }
    } finally {
      setCreating(false);
    }
  };

  const filteredReturns = returns.filter((r) => {
    if (filter === 'ALL') return true;
    if (filter === 'LATE') return r.isLate === true;
    if (filter === 'ONTIME') return r.isLate === false;
    return true;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
  };

  const formatAmount = (amount) => {
    if (!amount || amount === 0) return '0 MMK';
    return amount.toLocaleString() + ' MMK';
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Returns' />

      <div className='ml-64 flex-1'>
        <Navbar title='Return Management' />

        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='flex gap-2'>
              {[
                { key: 'ALL', label: 'All Returns' },
                { key: 'LATE', label: 'Late Returns' },
                { key: 'ONTIME', label: 'On Time' },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                    filter === f.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <button
                onClick={() => setShowCreateModal(true)}
                className='ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
              >
                + Record Return
              </button>
            </div>
          </div>

          <div className='mb-6 grid grid-cols-3 gap-4'>
            <div className='rounded-xl bg-white p-4 text-center shadow-sm'>
              <p className='text-2xl font-bold text-gray-800'>{returns.length}</p>
              <p className='text-sm text-gray-500'>Total Returns</p>
            </div>
            <div className='rounded-xl bg-white p-4 text-center shadow-sm'>
              <p className='text-2xl font-bold text-red-600'>{returns.filter((r) => r.isLate).length}</p>
              <p className='text-sm text-gray-500'>Late Returns</p>
            </div>
            <div className='rounded-xl bg-white p-4 text-center shadow-sm'>
              <p className='text-2xl font-bold text-green-600'>{returns.filter((r) => !r.isLate).length}</p>
              <p className='text-sm text-gray-500'>On Time Returns</p>
            </div>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filteredReturns.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No returns found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {[
                      'Return ID',
                      'Customer',
                      'Car Info',
                      'Expected Return',
                      'Actual Return',
                      'Late Status',
                      'Late Fee',
                      'Actions',
                    ].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filteredReturns.map((r) => (
                    <tr key={r.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-500'>{r.id}</td>

                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{r.customerName}</td>

                      <td className='px-4 py-3'>
                        <p className='text-sm text-gray-800'>{r.carInfo}</p>
                        <p className='text-xs text-gray-400'>{r.registrationNumber}</p>
                      </td>

                      <td className='px-4 py-3 text-xs text-gray-600'>{formatDate(r.expectedReturn)}</td>

                      <td className='px-4 py-3 text-xs text-gray-600'>{formatDate(r.actualReturn)}</td>

                      <td className='px-4 py-3'>
                        {r.isLate ? (
                          <div>
                            <span className='rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700'>
                              LATE
                            </span>
                            <p className='mt-1 text-xs text-red-500'>
                              {r.lateHours}h {r.lateDays > 0 ? `(${r.lateDays}d)` : ''}
                            </p>
                          </div>
                        ) : (
                          <span className='rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700'>
                            ON TIME
                          </span>
                        )}
                      </td>

                      <td className='px-4 py-3'>
                        {r.isLate ? (
                          <span className='text-sm font-semibold text-red-600'>{formatAmount(r.lateFee)}</span>
                        ) : (
                          <span className='text-sm text-gray-400'>—</span>
                        )}
                      </td>

                      <td className='px-4 py-3'>
                        <button
                          onClick={() => {
                            setSelected(r);
                            setShowDetailModal(true);
                          }}
                          className='rounded-lg bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200'
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {showCreateModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Record Car Return</h3>
              <button onClick={() => setShowCreateModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Booking ID *</label>
                <input
                  type='text'
                  value={createForm.bookingId}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      bookingId: e.target.value,
                    })
                  }
                  placeholder='BKG-20260424-001'
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Actual Return Date & Time *</label>
                <input
                  type='datetime-local'
                  value={createForm.actualReturn}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      actualReturn: e.target.value,
                    })
                  }
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <p className='mt-1 text-xs text-gray-400'>Enter the exact time customer returned the car</p>
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Car Condition Note</label>
                <textarea
                  value={createForm.conditionNote}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      conditionNote: e.target.value,
                    })
                  }
                  placeholder='Describe car condition on return...'
                  rows={3}
                  className='w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div className='rounded-lg bg-yellow-50 p-3'>
                <p className='text-xs text-yellow-700'>
                  Late fee will be calculated automatically if return is past the expected return time.
                </p>
              </div>

              <div className='flex gap-3'>
                <button
                  type='submit'
                  disabled={creating}
                  className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                >
                  {creating ? 'Recording...' : 'Record Return'}
                </button>
                <button
                  type='button'
                  onClick={() => setShowCreateModal(false)}
                  className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 max-h-screen w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-6 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Return Details</h3>
              <button onClick={() => setShowDetailModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            {selected.isLate && (
              <div className='mb-4 rounded-xl border border-red-200 bg-red-50 p-4'>
                <p className='text-sm font-semibold text-red-700'>Late Return</p>
                <div className='mt-2 flex gap-4'>
                  <div>
                    <p className='text-xs text-red-500'>Late Hours</p>
                    <p className='text-lg font-bold text-red-700'>{selected.lateHours}h</p>
                  </div>
                  {selected.lateDays > 0 && (
                    <div>
                      <p className='text-xs text-red-500'>Late Days</p>
                      <p className='text-lg font-bold text-red-700'>{selected.lateDays}d</p>
                    </div>
                  )}
                  <div>
                    <p className='text-xs text-red-500'>Late Fee</p>
                    <p className='text-lg font-bold text-red-700'>{formatAmount(selected.lateFee)}</p>
                  </div>
                </div>
              </div>
            )}

            <div className='space-y-3'>
              {[
                ['Return ID', selected.id],
                ['Booking ID', selected.bookingId],
                ['Customer', selected.customerName],
                ['Car Info', selected.carInfo],
                ['Reg Number', selected.registrationNumber],
                ['Expected Return', formatDate(selected.expectedReturn)],
                ['Actual Return', formatDate(selected.actualReturn)],
                ['Condition Note', selected.conditionNote || '—'],
                ['Created At', formatDate(selected.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                  <span className='text-sm text-gray-500'>{label}</span>
                  <span className='max-w-xs text-right text-sm font-medium text-gray-800'>{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowDetailModal(false)}
              className='mt-6 w-full rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Returns;
