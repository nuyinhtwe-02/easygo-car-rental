import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';
import { toFormData } from 'axios';

const CarVariants = () => {
  const [variants, setVariants] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [selected, setSelected] = useState(null);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [filterFuel, setFilterFuel] = useState('');
  const [filterTrans, setFilterTrans] = useState('');
  const [formData, setFormData] = useState({
    categoryId: '',
    brandId: '',
    modelId: '',
    year: '',
    color: '',
    seats: '',
    fuelType: '',
    transmission: '',
    pricePerDay: '',
    pricePerHour: '',
    penaltyRate: '1.50',
    description: '',
  });
  useEffect(() => {
    console.log(
      'variants:',
      variants.map((v) => ({ id: v.id, imageUrl: v.imageUrl }))
    );
  }, [variants]);
  useEffect(() => {
    fetchAll();
  }, []);
  useEffect(() => {
    applyFilters();
  }, [search, filterCat, filterBrand, filterFuel, filterTrans, variants]);
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [varRes, catRes, brandRes, modelRes] = await Promise.all([
        api.get('/api/variants'),
        api.get('/api/categories'),
        api.get('/api/brands'),
        api.get('/api/models'),
      ]);
      setVariants(varRes.data);
      setCategories(catRes.data);
      setBrands(brandRes.data);
      setModels(modelRes.data);
    } catch (error) {
      toast.error('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };
  const applyFilters = () => {
    let result = [...variants];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (v) =>
          v.brandName?.toLowerCase().includes(s) ||
          v.modelName?.toLowerCase().includes(s) ||
          v.color?.toLowerCase().includes(s)
      );
    }

    if (filterCat) {
      result = result.filter((v) => v.categoryId === filterCat);
    }
    if (filterBrand) {
      result = result.filter((v) => v.brandId === filterBrand);
    }

    if (filterFuel) {
      result = result.filter((v) => v.fuelType === filterFuel);
    }
    if (filterTrans) {
      result = result.filter((v) => v.transmission === filterTrans);
    }
    setFiltered(result);
  };
  const clearFilters = () => {
    setSearch('');
    setFilterCat('');
    setFilterBrand('');
    setFilterFuel('');
    setFilterTrans('');
  };
  const openCreate = () => {
    setEditItem(null);
    setImage(null);
    setImagePreview(null);
    setFormData({
      categoryId: '',
      brandId: '',
      modelId: '',
      year: '',
      color: '',
      seats: '',
      fuelType: '',
      transmission: '',
      pricePerDay: '',
      pricePerHour: '',
      penaltyRate: '1.50',
      description: '',
    });
    setShowModal(true);
  };
  const openEdit = (v) => {
    setEditItem(v);
    setImage(null);
    setImagePreview(v.imageUrl ? `http://localhost:8080${v.imageUrl}` : null);
    setFormData({
      categoryId: v.categoryId || '',
      brandId: v.brandId || '',
      modelId: v.modelId || '',
      year: v.year || '',
      color: v.color || '',
      seats: v.seats || '',
      fuelType: v.fuelType || '',
      transmission: v.transmission || '',
      pricePerDay: v.pricePerDay || '',
      pricePerHour: v.pricePerHour || '',
      penaltyRate: v.penaltyRate || '1.50',
      description: v.description || '',
    });
    setShowModal(true);
  };
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append('variant', new Blob([JSON.stringify(formData)], { type: 'application/json' }));
    if (image) payload.append('carImage', image);
    try {
      if (editItem) {
        await api.put(`/api/variants/${editItem.id}`, payload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        toast.success('Variant updated');
      } else {
        await api.post('/api/variants', payload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        toast.success('Variant created!');
      }
      setShowModal(false);
      fetchAll();
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(data?.error || 'Failed to save.');
      }
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this variant?')) return;
    try {
      await api.delete(`/api/variants/${id}`);
      toast.success('Variant deleted.');
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete.');
    }
  };
  const filteredModels = models.filter((m) => m.brandId === formData.brandId);
  const formatAmount = (amount) => {
    if (!amount) return;
    return amount.toLocaleString() + 'MMK';
  };
  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Variants' />
      <div className='ml-64 flex-1'>
        <Navbar title='Car Variants' />
        <div className='p-6'>
          <div className='mb-6 rounded-xl bg-white p-4 shadow-sm'>
            <div className='mb-4'>
              <input
                type='text'
                onChange={(e) => setSearch(e.target.value)}
                value={search}
                placeholder='Search by brand,model or color...'
                className='w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div className='flex flex-wrap gap-3'>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={filterBrand}
                onChange={(e) => setFilterBrand(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={filterFuel}
                onChange={(e) => setFilterFuel(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Fuel Types</option>
                {['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <select
                value={filterTrans}
                onChange={(e) => setFilterTrans(e.target.value)}
                className='rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Transmissions</option>
                {['AUTOMATIC', 'MANUAL'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {(search || filterCat || filterBrand || filterFuel || filterTrans) && (
                <button
                  onClick={clearFilters}
                  className='rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100'
                >
                  ✕ Clear
                </button>
              )}
              <button
                onClick={openCreate}
                className='ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
              >
                + Add Variant
              </button>
            </div>
            <p className='mt-3 text-xs text-gray-400'>
              Showing {filtered.length} of {variants.length} variants
            </p>
          </div>
          <div>
            {loading ? (
              <div className='p-8 text-center text-gray-400'>Loading...</div>
            ) : filtered.length === 0 ? (
              <div className='p-8 text-center text-gray-400'>No Variants found</div>
            ) : (
              <table className='w-full'>
                <thead className='border-b bg-gray-50'>
                  <tr>
                    {' '}
                    {[
                      'ID',
                      'Image',
                      'Brand/Model',
                      'Category',
                      'Color',
                      'Fuel',
                      'Trans',
                      'Day Price',
                      'Hour Price',
                      'Cars',
                      'Actions',
                    ].map((h) => (
                      <th key={h} className='px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500'>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {filtered.map((v) => (
                    <tr key={v.id} className='hover:bg-gray-50'>
                      <td className='px-4 py-3'>
                        <p className='text-xs text-gray-400'>{v.id}</p>
                        <p></p>
                      </td>
                      <td className='px-3 py-3'>
                        {v.imageUrl ? (
                          <img
                            src={`http://localhost:8080${v.imageUrl}`}
                            alt='car'
                            className='h-10 w-14 rounded-lg object-cover'
                          />
                        ) : (
                          <div className='flex h-10 w-14 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400'>
                            No img
                          </div>
                        )}
                      </td>
                      <td className='px-3 py-3'>
                        <p className='text-sm font-medium text-gray-800'>{v.brandName}</p>
                        <p className='text-xs text-gray-400'>{v.modelName}</p>
                        <p></p>
                      </td>
                      <td className='px-3 py-3 text-xs text-gray-600'>{v.categoryName}</td>

                      <td className='px-3 py-3 text-xs text-gray-600'>{v.color || '—'}</td>

                      <td className='px-3 py-3'>
                        <span className='rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700'>
                          {v.fuelType || '—'}
                        </span>
                      </td>

                      <td className='px-3 py-3'>
                        <span className='rounded-full bg-purple-50 px-2 py-1 text-xs text-purple-700'>
                          {v.transmission || '—'}
                        </span>
                      </td>

                      <td className='px-3 py-3 text-xs font-medium text-gray-800'>{formatAmount(v.pricePerDay)}</td>

                      <td className='px-3 py-3 text-xs font-medium text-gray-800'>{formatAmount(v.pricePerHour)}</td>

                      <td className='px-3 py-3'>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            v.availableCarsCount > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {v.availableCarsCount}
                        </span>
                      </td>

                      <td className='px-3 py-3'>
                        <div className='flex gap-1'>
                          <button
                            onClick={() => {
                              setSelected(v);
                              setShowDetail(true);
                            }}
                            className='rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700 hover:bg-gray-200'
                          >
                            View
                          </button>
                          <button
                            onClick={() => openEdit(v)}
                            className='rounded-lg bg-blue-50 px-2 py-1 text-xs text-blue-600 hover:bg-blue-100'
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(v.id)}
                            className='rounded-lg bg-red-50 px-2 py-1 text-xs text-red-600 hover:bg-red-100'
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
      {showDetail && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>Variant Details</h3>
              <button onClick={() => setShowDetail(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <div className='flex-1 overflow-y-auto pr-1'>
              {selected.imageUrl && (
                <img
                  src={`http://localhost:8080${selected.imageUrl}`}
                  alt='car'
                  className='mb-4 h-[30vh] w-full rounded-xl object-cover'
                />
              )}
              <div className='space-y-1'>
                {[
                  ['ID', selected.id],
                  ['Category', selected.categoryName],
                  ['Brand', selected.brandName],
                  ['Model', selected.modelName],
                  ['Year', selected.year || '—'],
                  ['Color', selected.color || '—'],
                  ['Seats', selected.seats || '—'],
                  ['Fuel Type', selected.fuelType || '—'],
                  ['Transmission', selected.transmission || '—'],
                  ['Price/Day', formatAmount(selected.pricePerDay)],
                  ['Price/Hour', formatAmount(selected.pricePerHour)],
                  ['Penalty Rate', selected.penaltyRate + 'x'],
                  ['Available Cars', selected.availableCarsCount],
                  ['Description', selected.description || '—'],
                ].map(([label, value]) => (
                  <div key={label} className='flex justify-between border-b border-gray-100 py-1.5'>
                    <span className='text-sm text-gray-500'>{label}</span>
                    <span className='max-w-xs text-right text-sm font-medium text-gray-800'>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowDetail(false)}
              className='mt-4 w-full rounded-lg bg-gray-100 py-2 font-medium text-gray-700 hover:bg-gray-200'
            >
              Close
            </button>
          </div>
        </div>
      )}
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='mx-4 max-h-screen w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='mb-4 flex items-center justify-between'>
              <h3 className='text-lg font-bold text-gray-800'>{editItem ? 'Edit Variant' : 'Add Variant'}</h3>
              <button onClick={() => setShowModal(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Category *</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        categoryId: e.target.value,
                      })
                    }
                    required
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value=''>Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Brand *</label>
                  <select
                    value={formData.brandId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        brandId: e.target.value,
                        modelId: '',
                      })
                    }
                    required
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value=''>Select Brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Model *</label>
                <select
                  value={formData.modelId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      modelId: e.target.value,
                    })
                  }
                  required
                  disabled={!formData.brandId}
                  className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50'
                >
                  <option value=''>{formData.brandId ? 'Select Model' : 'Select Brand First'}</option>
                  {filteredModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className='grid grid-cols-3 gap-4'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Year</label>
                  <input
                    type='number'
                    value={formData.year}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        year: e.target.value,
                      })
                    }
                    placeholder='2024'
                    min='2000'
                    max='2030'
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Color *</label>
                  <input
                    type='text'
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        color: e.target.value,
                      })
                    }
                    placeholder='White'
                    required
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Seats</label>
                  <input
                    type='number'
                    value={formData.seats}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        seats: e.target.value,
                      })
                    }
                    placeholder='5'
                    min='1'
                    max='20'
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Fuel Type</label>
                  <select
                    value={formData.fuelType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fuelType: e.target.value,
                      })
                    }
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value=''>Select Fuel Type</option>
                    {['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID'].map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Transmission</label>
                  <select
                    value={formData.transmission}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        transmission: e.target.value,
                      })
                    }
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value=''>Select Transmission</option>
                    {['AUTOMATIC', 'MANUAL'].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className='grid grid-cols-3 gap-4'>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Price/Day (MMK)</label>
                  <input
                    type='number'
                    value={formData.pricePerDay}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricePerDay: e.target.value,
                      })
                    }
                    placeholder='50000'
                    min='0'
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Price/Hour (MMK)</label>
                  <input
                    type='number'
                    value={formData.pricePerHour}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricePerHour: e.target.value,
                      })
                    }
                    placeholder='8000'
                    min='0'
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Penalty Rate</label>
                  <input
                    type='number'
                    value={formData.penaltyRate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        penaltyRate: e.target.value,
                      })
                    }
                    placeholder='1.50'
                    step='0.1'
                    min='1'
                    className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder='Car description...'
                  rows={3}
                  className='w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Car Image</label>
                <input
                  type='file'
                  accept='image/*'
                  onChange={handleImageChange}
                  className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700'
                />
                {imagePreview && <img src={imagePreview} alt='preview' className='mt-2 h-32 rounded-lg object-cover' />}
              </div>

              <div className='flex gap-3 pt-2'>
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

export default CarVariants;
