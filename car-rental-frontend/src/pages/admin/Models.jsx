import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Models = () => {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brands, setBrands] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', brandId: '' });
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  useEffect(() => {
    fetchBrands();
    fetchModels();
  }, []);
  const fetchModels = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/models');
      setModels(res.data);
    } catch {
      toast.error('Failed to load models.');
    } finally {
      setLoading(false);
    }
  };
  const fetchBrands = async () => {
    try {
      const res = await api.get('/api/brands');
      setBrands(res.data);
    } catch {
      toast.error('Failed to load brands.');
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setFormData({ name: '', brandId: '' });
    setShowModal(true);
  };
  const openEdit = (model) => {
    setEditItem(model);
    setFormData({ name: model.name, brandId: model.brandId });
    setShowModal(true);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/api/models/${editItem.id}`, formData);
        toast.success('Model updated!');
      } else {
        await api.post('/api/models', formData);
        toast.success('Model created.');
      }
      setShowModal(false);
      fetchModels();
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data?.error || 'Failed to save model.');
      }
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this model?')) return;
    try {
      await api.delete(`/api/models/${id}`);
      toast.success('Model deleted');
      fetchModels();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete');
    }
  };
  const filtered = models.filter((m) => {
    const matchesBrand = brandFilter === 'ALL' || m.brandId === brandFilter || m.brandName === brandFilter;
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchesBrand && matchesSearch;
  });
  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Models' />
      <div className='ml-64 flex-1'>
        <Navbar title='Car Models' />
        <div className='p-6'>
          <div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-1 flex-wrap items-center gap-3'>
              <p className='whitespace-nowrap text-sm text-gray-500'>{filtered.length} models</p>
              <div className='relative w-full max-w-xs'>
                <span className='absolute inset-y-0 left-3 flex items-center text-gray-400'>
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    className='h-4 w-4'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z'
                    />
                  </svg>
                </span>
                <input
                  type='text'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Search models...'
                  className='w-full rounded-lg border border-gray-300 py-2 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className='rounded-lg border border-gray-300 py-2 pl-3 pr-8 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-200'
              >
                <option value='ALL'> All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={openCreate}
              className='whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
            >
              + Add Model
            </button>
          </div>
          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='text-cener p-8 text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>
                {search || brandFilter !== 'All' ? 'No models match your filters' : 'No models yet'}
              </div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {['ID', 'Name', 'Brand', 'Actions'].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filtered.map((model) => (
                    <tr className='hover:bg-gray-50' key={model.id}>
                      <td className='px-4 py-3 text-xs text-gray-400'>{model.id}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{model.name}</td>
                      <td className='px-4 py-3 text-sm text-gray-600'>
                        {' '}
                        <span className='rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600'>
                          {model.brandName}
                        </span>
                      </td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => openEdit(model)}
                            className='rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-600 hover:bg-blue-100'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(model.id)}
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
              <h3 className='text-lg font-bold text-gray-800'>{editItem ? 'Edit Model' : 'Add Model'}</h3>

              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Brand</label>
                <select
                  value={formData.brandId}
                  onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                >
                  <option value=''>Select Brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Model Name</label>
                <input
                  type='text'
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder='e.g. Camry'
                  required
                  className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700'
                >
                  {editItem ? 'Update' : 'Create'}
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
    </div>
  );
  // s;
};

export default Models;
