import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    fetchCategories();
  }, []);
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data);
    } catch (error) {
      toast.error('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };
  const openCreate = () => {
    setEditItem(null);
    setName('');
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditItem(cat);
    setName(cat.name);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/api/categories/${editItem.id}`, { categoryName: name });
        toast.success('Category updated.');
      } else {
        await api.post('/api/categories', { categoryName: name });
        toast.success('Category created.');
      }
      setShowModal(false);
      fetchCategories();
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data?.error || 'Failed to save');
      }
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? ')) return;
    try {
      await api.delete(`/api/categories/${id}`);
      toast.success('Category deleted!.');
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete.');
    }
  };

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Categories' />
      <div className='ml-64 flex-1'>
        <Navbar title='Categories' />
        <div className='p-6'>
          <div className='mb-6 flex items-center justify-between gap-4'>
            <div className='flex flex-1 items-center gap-4'>
              <p className='whitespace-nowrap text-sm text-gray-500'>{filtered.length} categories</p>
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
                  placeholder='Search categories...'
                  className='w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
            <button
              onClick={openCreate}
              className='whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
            >
              + Add Category
            </button>
          </div>

          <div className='overflow-hidden rounded-xl bg-white shadow-sm'>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>
                {search ? `No categories matching "${search}"` : 'No categories yet'}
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
                  {filtered.map((cat) => (
                    <tr key={cat.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3 text-xs text-gray-400'>{cat.id}</td>
                      <td className='px-4 py-3 text-sm font-medium text-gray-800'>{cat.name}</td>
                      <td className='px-4 py-3'>
                        <div className='flex gap-2'>
                          <button
                            onClick={() => openEdit(cat)}
                            className='rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-600 hover:bg-blue-100'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(cat.id)}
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
              <h3 className='text-lg font-bold text-gray-800'>{editItem ? 'Edit Category' : 'Add category'}</h3>

              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>{' '}
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Category Name</label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='e.g. SUV'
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

export default Categories;
