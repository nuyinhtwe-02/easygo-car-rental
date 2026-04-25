import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Cars = () => {
  const [cars, setCars] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [showEditReg, setShowEditReg] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [newRegNumber, setNewRegNumber] = useState('');
  const [formData, setFormData] = useState({
    variantId: '',
    registrationNumber: '',
  });

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, filterStatus, cars]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [carRes, varRes] = await Promise.all([api.get('/api/cars'), api.get('/api/variants')]);
      setCars(carRes.data);
      setVariants(varRes.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...cars];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.registrationNumber?.toLowerCase().includes(s) ||
          c.brandName?.toLowerCase().includes(s) ||
          c.modelName?.toLowerCase().includes(s) ||
          c.color?.toLowerCase().includes(s)
      );
    }
    if (filterStatus) {
      result = result.filter((c) => c.status === filterStatus);
    }
    setFiltered(result);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/cars', formData);
      toast.success('Car added!');
      setShowModal(false);
      setFormData({ variantId: '', registrationNumber: '' });
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add car');
    }
  };

  const handleUpdateStatus = async () => {
    try {
      await api.patch(`/api/cars/${selected.id}/status?status=${newStatus}`);
      toast.success('Car status updated!');
      setShowStatus(false);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update status');
    }
  };

  const handleUpdateRegistration = async () => {
    try {
      await api.put(`/api/cars/${editItem.id}`, {
        variantId: editItem.variantId,
        registrationNumber: newRegNumber,
      });
      toast.success('Registration number updated!');
      setShowEditReg(false);
      setEditItem(null);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update registration');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car?')) return;
    try {
      await api.delete(`/api/cars/${id}`);
      toast.success('Car deleted');
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete');
    }
  };

  const openEdit = (car) => {
    setEditItem(car);
    console.log(car.variantId);
    console.log(car.color);
    setNewRegNumber(car.registrationNumber);
    setShowEditReg(true);
  };

  const getStatusBadge = (status) => {
    const styles = {
      AVAILABLE: 'bg-green-100 text-green-700',
      RENTED: 'bg-blue-100 text-blue-700',
      MAINTENANCE: 'bg-yellow-100 text-yellow-700',
    };
    return (
      <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Cars' />
      <div className='ml-64 flex-1'>
        <Navbar title='Physical Cars' />
        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='flex flex-wrap items-center gap-3'>
              <input
                type='text'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Search by reg number, brand, model...'
                className='min-w-48 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Status</option>
                {['AVAILABLE', 'RENTED', 'MAINTENANCE'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {(search || filterStatus) && (
                <button
                  onClick={() => {
                    setSearch('');
                    setFilterStatus('');
                  }}
                  className='rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600 hover:bg-red-100'
                >
                  ✕ Clear
                </button>
              )}
              <button
                onClick={() => {
                  setFormData({ variantId: '', registrationNumber: '' });
                  setShowModal(true);
                }}
                className='rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700'
              >
                + Add Car
              </button>
            </div>
            <p className='mt-3 text-xs text-gray-400'>
              Showing {filtered.length} of {cars.length} cars
            </p>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No cars found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {['Car ID', 'Variant ID', 'Brand/Model', 'Color', 'Reg Number', 'Status', 'Created', 'Actions'].map(
                      (h) => (
                        <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filtered.map((car) => (
                    <tr key={car.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-400'>{car.id}</td>
                      <td className='px-4 py-3 text-xs text-gray-400'>{car.variantId}</td>

                      <td className='px-4 py-3'>
                        <p className='text-sm font-medium text-gray-800'>
                          {car.brandName} {car.modelName}
                        </p>
                      </td>
                      <td className='px-4 py-3 text-sm text-gray-600'>{car.color}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{car.registrationNumber}</td>
                      <td className='px-4 py-3'>{getStatusBadge(car.status)}</td>
                      <td className='px-4 py-3 text-xs text-gray-400'>
                        {car.createdAt ? new Date(car.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => openEdit(car)}
                            disabled={car.status === 'RENTED'}
                            className={`rounded-lg px-3 py-1 text-xs ${
                              car.status === 'RENTED'
                                ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                            }`}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              setSelected(car);
                              setNewStatus(car.status);
                              setShowStatus(true);
                            }}
                            className='rounded-lg bg-yellow-50 px-3 py-1 text-xs text-yellow-600 hover:bg-yellow-100'
                          >
                            Status
                          </button>
                          <button
                            onClick={() => handleDelete(car.id)}
                            className='rounded-lg bg-red-50 px-3 py-1 text-xs text-red-600 hover:bg-red-100'
                          >
                            Delete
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

      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Add Physical Car</h3>
              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Car Variant *</label>
                <select
                  value={formData.variantId}
                  onChange={(e) => setFormData({ ...formData, variantId: e.target.value })}
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                >
                  <option value=''>Select Variant</option>
                  {variants
                    .filter((v) => !v.isDeleted)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.brandName} {v.modelName} {v.color} {v.year ? `(${v.year})` : ''}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Registration Number *</label>
                <input
                  type='text'
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  placeholder='e.g. 1A-1234'
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
                >
                  Add Car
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

      {showEditReg && editItem && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Edit Registration</h3>
              <button
                onClick={() => {
                  setShowEditReg(false);
                  setEditItem(null);
                }}
                className='text-xl text-gray-400 hover:text-gray-600'
              >
                ✕
              </button>
            </div>
            <p className='mb-4 text-sm text-gray-500'>
              {editItem.brandName} {editItem.modelName} • {editItem.color}
            </p>
            <div className='mb-4'>
              <label className='mb-1 block text-sm font-medium text-gray-700'>Registration Number</label>
              <input
                type='text'
                value={newRegNumber}
                onChange={(e) => setNewRegNumber(e.target.value)}
                className='w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div className='flex gap-3'>
              <button
                onClick={handleUpdateRegistration}
                className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
              >
                Update
              </button>
              <button
                onClick={() => {
                  setShowEditReg(false);
                  setEditItem(null);
                }}
                className='flex-1 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-700 hover:bg-gray-200'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showStatus && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-2 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Update Car Status</h3>
              <button onClick={() => setShowStatus(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>
            <p className='mb-4 text-sm text-gray-500'>
              {selected.brandName} {selected.modelName} • {selected.registrationNumber}
            </p>
            <div className='mb-6 space-y-2'>
              {['AVAILABLE', 'RENTED', 'MAINTENANCE'].map((s) => (
                <button
                  key={s}
                  onClick={() => setNewStatus(s)}
                  className={`w-full rounded-lg border-2 py-3 text-sm font-medium transition duration-200 ${
                    newStatus === s
                      ? s === 'AVAILABLE'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : s === 'RENTED'
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-yellow-500 bg-yellow-50 text-yellow-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className='flex gap-3'>
              <button
                onClick={handleUpdateStatus}
                className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
              >
                Update
              </button>
              <button
                onClick={() => setShowStatus(false)}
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

export default Cars;
