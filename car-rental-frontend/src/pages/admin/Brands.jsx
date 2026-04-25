import React, { useState, useEffect } from 'react';
import Navbar from '../../components/admin/Navbar';
import Sidebar from '../../components/admin/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  useEffect(() => {
    fetchBrands();
  }, []);
  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/brands');
      setBrands(res.data);
    } catch (error) {
      toast.error('Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setName('');
    setShowModal(true);
  };
  const openEdit = (brand) => {
    setEditItem(brand);
    setName(brand.name);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/api/brands/${editItem.id}`, { name });
        toast.success('Brand updated!');
      } else {
        await api.post('/api/brands', { name });
        toast.success('Brand created!');
      }
      setShowModal(false);
      fetchBrands();
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data?.error || 'Failed to change password.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this brand ? ')) return;
    try {
      await api.delete(`/api/brands/${id}`);
      toast.success('Brand deleted.');
      fetchBrands();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete.');
    }
  };
  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Brands' />
      <div className='ml-64 flex-1'>
        <Navbar title='Brands' />
        <div className='p-6'>
          <div className='gap4 mb-6 flex items-center justify-between'>
            <div className='flex flex-1 items-center gap-4'>
              <p className='whitespace-nowrap text-sm text-gray-500'>{filtered.length} brands</p>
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
                  placeholder='Search brands...'
                  className='w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
            <button
              onClick={openCreate}
              className='whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
            >
              + Add Brand
            </button>
          </div>
          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>
                {search ? `No brands matching ${search}` : 'No brands yet'}
              </div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {['ID', 'Name', 'Actions'].map((h) => (
                      <th key={h} className='px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filtered.map((b) => (
                    <tr key={b.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-400'>{b.id}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{b.name}</td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => openEdit(b)}
                            className='rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-600 hover:bg-blue-100'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(b.id)}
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
              <h3 className='text-lg font-bold text-gray-800'>{editItem ? 'Edit Brand' : 'Add Brand'}</h3>

              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Brand Name</label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='e.g. KIA'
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
};

export default Brands;
