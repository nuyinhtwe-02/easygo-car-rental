import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/customer/Navbar';
const Browse = () => {
  const navigate = useNavigate();
  const [variants, setVariants] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showBooking, setShowBooking] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [filterFuel, setFilterFuel] = useState('');
  const [filterTrans, setFilterTrans] = useState('');

  const [bookingData, setBookingData] = useState({
    carId: '',
    rentalType: 'DAILY',
    startDate: '',
    endDate: '',
  });
  const [availableCars, setAvailableCars] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [booking, setBooking] = useState(false);
  useEffect(() => {
    fetchData();
  }, []);
  useEffect(() => {
    calculateTotal();
  }, [bookingData]);
  useEffect(() => {
    applyFilters();
  }, [search, filterCat, filterBrand, filterFuel, filterTrans, variants]);
  const fetchData = async () => {
    setLoading(true);
    try {
      const [varRes, catRes, BrandRes] = await Promise.all([
        api.get('/api/variants/browse'),
        api.get('/api/categories'),
        api.get('/api/brands'),
      ]);
      setVariants(varRes.data);
      setCategories(catRes.data);
      setBrands(BrandRes.data);
    } catch (error) {
      toast.error('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...variants];

    if (search) {
      const s = search?.toLowerCase();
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

  const openBooking = async (variant) => {
    setSelected(variant);
    setBookingData({
      carId: '',
      rentalType: variant.pricePerDay ? 'DAILY' : 'HOURLY',
      startDate: '',
      endDate: '',
    });
    setTotalAmount(0);
    try {
      const res = await api.get(`/api/cars/variant/${variant.id}`);
      console.log(res);

      const available = res.data.filter((c) => c.status === 'AVAILABLE' && !c.isDeleted);
      console.log(available);
      setAvailableCars(available);
    } catch {
      toast.error('Failed to load available cars.');
    }
    setShowBooking(true);
  };

  const handleEndDateChange = (dateValue) => {
    if (bookingData.rentalType === 'DAILY') {
      const startTime = bookingData.startDate ? bookingData.startDate.slice(11, 16) : '00:00';

      const endDateTime = `${dateValue}T${startTime}`;

      setBookingData({
        ...bookingData,
        endDate: endDateTime,
      });
    } else {
      setBookingData({
        ...bookingData,
        endDate: dateValue,
      });
    }
  };
  const calculateTotal = () => {
    if (!bookingData.startDate || !bookingData.endDate || !selected) return;
    const start = new Date(bookingData.startDate);
    const end = new Date(bookingData.endDate);
    if (end <= start) return;
    const diffMs = end - start;
    const diffMinutes = diffMs / (1000 * 60);
    if (bookingData.rentalType === 'DAILY') {
      const diffHours = diffMinutes / 60;
      const days = Math.ceil(diffHours / 24) || 1;
      setTotalAmount((selected.pricePerDay || 0) * days);
    } else {
      const hours = Math.ceil(diffMinutes / 60) || 1;
      setTotalAmount((selected.pricePerHour || 0) * hours);
    }
  };
  const handleBooking = async (e) => {
    e.preventDefault();
    if (!bookingData.carId) {
      toast.error('Please select a car');
      return;
    }
    setBooking(true);
    try {
      await api.post('/api/bookings/customer', bookingData);
      toast.success('Booking submitted successfully!');
      setShowBooking(false);
      navigate('/my-bookings');
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        const firstError = Object.values(data.errors)[0];
        toast.error(firstError);
      } else {
        toast.error(error.response?.data?.error || 'Failed to create booking');
      }
    } finally {
      setBooking(false);
    }
  };
  const formatAmount = (amount) => {
    if (!amount) return '-';
    return amount.toLocaleString() + 'MMK';
  };
  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />
      <div className='mx-auto max-w-7xl px-6 py-8'>
        <div className='mb-10 text-center'>
          <h1 className='mb-3 text-4xl font-bold text-gray-800'>Find Your Perfect Car</h1>
          <p className='text-lg text-gray-500'> Browse our available cars and book instantly</p>
        </div>

        <div className='mb-8 rounded-2xl bg-white p-6 shadow-sm'>
          <div className='mb-4 flex flex-wrap items-center gap-3'>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search cars...'
              type='text'
              className='min-w-48 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <div className='flex flex-wrap gap-3'>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className='rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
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
              className='rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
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
              className='rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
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
              className='rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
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
                className='rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600 hover:bg-red-100'
              >
                ✕ Clear
              </button>
            )}
          </div>
          <p className='mt-3 text-xs text-gray-400'>{filtered.length} cars available</p>
        </div>

        {loading ? (
          <div className='py-20 text-center text-gray-400'>Loading car...</div>
        ) : filtered.length === 0 ? (
          <div className='py-20 text-center text-gray-400'>No cars available</div>
        ) : (
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {filtered.map((v) => (
              <div
                key={v.id}
                className='overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:shadow-md'
              >
                <div className='relative'>
                  {v.imageUrl ? (
                    <img src={`http://localhost:8080${v.imageUrl}`} alt='car' className='h-48 w-full object-cover' />
                  ) : (
                    <div className='flex h-48 w-full items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200'>
                      <span className='text-6xl'>🚗</span>
                    </div>
                  )}
                  <div className='absolute right-3 top-3'>
                    <span className='rounded-full bg-green-500 px-2 py-1 text-xs text-white'>
                      {v.availableCarsCount} Available
                    </span>
                  </div>
                </div>

                <div className='p-5'>
                  <div className='mb-2 flex items-start justify-between'>
                    <div>
                      <h3 className='text-lg text-gray-800'>
                        {v.brandName} {v.modelName}
                      </h3>
                      <p className='text-sm text-gray-400'>
                        {v.categoryName} {v.year}
                      </p>
                    </div>
                  </div>
                </div>
                <div className='mb-4 flex flex-wrap gap-2 px-3'>
                  {v.color && <span className='rounded-full bg-gray-200 px-2 py-1 text-xs'>{v.color}</span>}
                  {v.fuelType && (
                    <span className='rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-600'>{v.fuelType}</span>
                  )}
                  {v.transmission && (
                    <span className='rounded-full bg-purple-50 px-2 py-1 text-xs text-purple-600'>
                      {v.transmission}
                    </span>
                  )}
                  {v.seats && (
                    <span className='rounded-full bg-orange-50 px-2 py-1 text-xs text-orange-600'>{v.seats} seats</span>
                  )}
                </div>

                <div className='mb-4 border-t border-gray-100 px-3 pt-4'>
                  <div className='flex gap-4'>
                    {v.pricePerDay && (
                      <div>
                        <p className='text-xs text-gray-400'>Per Day</p>
                        <p className='font-bold text-gray-600'>{formatAmount(v.pricePerDay)}</p>
                      </div>
                    )}
                    {v.pricePerHour && (
                      <div>
                        <p className='text-xs text-gray-400'>Per Hour</p>
                        <p className='font-bold text-gray-600'>{formatAmount(v.pricePerHour)}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className='flex gap-2 p-2'>
                  <button
                    onClick={() => {
                      setSelected(v);
                      setShowDetail(true);
                    }}
                    className='flex-1 rounded-xl border border-gray-200 py-2.5 text-sm text-gray-700 hover:bg-gray-50'
                  >
                    Details
                  </button>
                  <button
                    onClick={() => openBooking(v)}
                    className='flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700'
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showDetail && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4'>
          <div className='max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl'>
            {selected.imageUrl ? (
              <img
                src={`http://localhost:8080${selected.imageUrl}`}
                alt='car'
                className='h-56 w-full rounded-t-2xl object-cover'
              />
            ) : (
              <div className='flex h-56 w-full items-center justify-center rounded-t-2xl bg-gradient-to-br from-blue-100 to-blue-200 text-7xl'>
                🚗
              </div>
            )}

            <div className='p-6'>
              <div className='mb-4 flex items-start justify-between'>
                <div>
                  <h2 className='text-xl text-gray-800'>
                    {selected.brandName} {selected.modelName}
                  </h2>
                  <p className='text-gray-400'>{selected.categoryName}</p>
                </div>
                <button onClick={() => setShowDetail(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                  ✕
                </button>
              </div>
              <div className='mb-6 space-y-2'>
                {[
                  ['Year', selected.year || '—'],
                  ['Color', selected.color || '—'],
                  ['Seats', selected.seats ? `${selected.seats} seats` : '—'],
                  ['Fuel Type', selected.fuelType || '—'],
                  ['Transmission', selected.transmission || '—'],
                  ['Price/Day', selected.pricePerDay ? formatAmount(selected.pricePerDay) : 'Not available'],
                  ['Price/Hour', selected.pricePerHour ? formatAmount(selected.pricePerHour) : 'Not available'],
                  ['Available', `${selected.availableCarsCount} cars`],
                ].map(([label, value]) => (
                  <div key={label} className='flex justify-between border-b border-gray-100 py-2'>
                    <span className='text-sm text-gray-500'>{label}</span>
                    <span className='text-sm font-medium text-gray-800'>{value}</span>
                  </div>
                ))}
              </div>

              {selected.description && <p className='mb-6 text-sm text-gray-500'>{selected.description}</p>}
              <div className='flex gap-3'>
                <button
                  onClick={() => {
                    setShowDetail(false);
                    openBooking(selected);
                  }}
                  className='flex-1 rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700'
                >
                  Book Now
                </button>
                <button
                  onClick={() => setShowDetail(false)}
                  className='flex-1 rounded-xl bg-gray-100 py-3 font-medium text-gray-700 hover:bg-gray-200'
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showBooking && selected && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4'>
          <div className='max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl'>
            <div className='p-6'>
              <div className='mb-6 flex items-center justify-between'>
                <h3 className='text-lg text-gray-800'>Book a car</h3>
                <button onClick={() => setShowBooking(false)} className='text-xl text-gray-400 hover:text-gray-600'>
                  ✕
                </button>
              </div>
              <div className='mb-6 rounded-xl bg-blue-50 p-4'>
                <p className='font-semibold text-blue-800'>
                  {selected.brandName} {selected.modelName}
                </p>
                <p className='text-sm text-blue-600'>
                  {selected.color} {selected.year ? `• ${selected.year}` : ''}
                </p>
              </div>

              <form className='space-y-4' onSubmit={handleBooking}>
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Select Car</label>
                  <select
                    value={bookingData.carId}
                    onChange={(e) =>
                      setBookingData({
                        ...bookingData,
                        carId: e.target.value,
                      })
                    }
                    required
                    className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  >
                    <option value=''>Select a car</option>
                    {availableCars.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.registrationNumber}
                      </option>
                    ))}
                  </select>{' '}
                  {availableCars.length === 0 && <p className='mt-1 text-xs text-red-500'>No Cars Available</p>}
                </div>

                <div>
                  <label className='mb-2 block text-sm font-medium text-gray-700'>Rental Type *</label>
                  <div className='grid grid-cols-2 gap-3'>
                    {[
                      {
                        type: 'DAILY',
                        label: 'Daily',
                        price: selected.pricePerDay,
                        disabled: !selected.pricePerDay,
                      },
                      {
                        type: 'HOURLY',
                        label: 'Hourly',
                        price: selected.pricePerHour,
                        disabled: !selected.pricePerHour,
                      },
                    ].map((opt) => (
                      <button
                        onClick={() =>
                          setBookingData({
                            ...bookingData,
                            rentalType: opt.type,
                            startDate: '',
                            endDate: '',
                          })
                        }
                        key={opt.type}
                        type='button'
                        disabled={opt.disabled}
                        className={`rounded-xl border-2 px-4 py-3 text-left transition duration-200 ${
                          bookingData.rentalType === opt.type ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        } ${opt.disabled ? 'cursor-not-allowed opacity-40' : 'hover:border-blue-300'}`}
                      >
                        <p className='text-sm font-medium text-gray-800'>{opt.label}</p>
                        <p className='text-xs text-gray-500'>{opt.price ? formatAmount(opt.price) : 'Not available'}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>Start Date & Time</label>
                  <input
                    type='datetime-local'
                    value={bookingData.startDate}
                    min={new Date().toISOString().slice(0, 16)}
                    onChange={(e) =>
                      setBookingData({
                        ...bookingData,
                        startDate: e.target.value,
                      })
                    }
                    required
                    className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                {/* End Date */}
                <div>
                  <label className='mb-1 block text-sm font-medium text-gray-700'>
                    {bookingData.rentalType === 'DAILY' ? 'End Date *' : 'End Date & Time *'}
                  </label>

                  {bookingData.rentalType === 'DAILY' ? (
                    <div>
                      <input
                        type='date'
                        value={bookingData.endDate ? bookingData.endDate.slice(0, 10) : ''}
                        min={bookingData.startDate ? bookingData.startDate.slice(0, 10) : ''}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                        required
                        className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                      />
                      {bookingData.startDate && bookingData.endDate && (
                        <p className='mt-1 text-xs text-blue-600'>
                          End time auto-set to {bookingData.startDate.slice(11, 16)} (same as start time)
                        </p>
                      )}
                    </div>
                  ) : (
                    <input
                      type='datetime-local'
                      value={bookingData.endDate}
                      min={bookingData.startDate || new Date().toISOString().slice(0, 16)}
                      onChange={(e) =>
                        setBookingData({
                          ...bookingData,
                          endDate: e.target.value,
                        })
                      }
                      required
                      className='w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                    />
                  )}
                </div>
                {totalAmount > 0 && (
                  <div className='rounded-xl bg-green-50 p-4'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-gray-600'>Total Amount</span>
                      <span className='text-xl font-bold text-green-700'>{formatAmount(totalAmount)}</span>
                    </div>
                  </div>
                )}

                <div className='flex gap-3 pt-2'>
                  <button
                    type='submit'
                    disabled={booking || availableCars.length === 0}
                    className='flex-1 rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                  >
                    {' '}
                    {booking ? 'Booking...' : 'Confirm Booking'}
                  </button>
                  <button
                    type='button'
                    onClick={() => setShowBooking(false)}
                    className='flex-1 rounded-xl bg-gray-100 py-3 font-medium text-gray-700 hover:bg-gray-200'
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Browse;
