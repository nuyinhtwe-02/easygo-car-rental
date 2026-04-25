import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';
import { FaCar, FaUsers, FaMoneyBillWave, FaClipboardList, FaClock, FaCheckCircle } from 'react-icons/fa';

const StatCard = ({ title, value, icon, color }) => (
  <div className='flex items-center gap-4 rounded-xl bg-white p-6 shadow-sm'>
    <div className={`rounded-full p-4 ${color}`}>{icon}</div>
    <div>
      <p className='text-sm text-gray-500'>{title}</p>
      <p className='text-2xl font-bold text-gray-800'>{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);
  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingRes, paymentsRes] = await Promise.all([
        api.get('/api/dashboard/stats'),
        api.get('/api/dashboard/recent-bookings'),
        api.get('/api/dashboard/recent-payments'),
      ]);
      setStats(statsRes.data);
      setRecentBookings(bookingRes.data);
      setRecentPayments(paymentsRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className='flex min-h-screen'>
        <Sidebar active='Dashboard' />
        <div className='ml-64 flex flex-1 items-center'>
          <p className='text-gray-500'>Loading...</p>
        </div>
      </div>
    );
  }
  return (
    <div className='flex min-h-screen bg-gray-100'>
      <Sidebar active='Dashboard' />
      <div className='ml-64 flex-1'>
        <Navbar title='Dashboard' />
        <div className='space-y-6 p-6'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            <StatCard
              title='Total Bookings'
              value={stats?.totalBookings || 0}
              icon={<FaClipboardList className='text-xl text-blue-600' />}
              color='bg-blue-100'
            />
            <StatCard
              title='Total Revenue'
              value={`${stats?.totalRevenue.toLocaleString() || 0} MMK`}
              icon={<FaMoneyBillWave className='text-xl text-green-600' />}
              color='bg-green-100'
            />
            <StatCard
              title='Available Cars'
              value={stats?.availableCars || 0}
              icon={<FaCar className='text-xl text-purple-600' />}
              color='bg-purple-100'
            />
            <StatCard
              title='Total Customers'
              value={stats?.totalCustomers || 0}
              icon={<FaUsers className='text-xl text-orange-600' />}
              color='bg-orange-100'
            />
            <StatCard
              title='Rented Cars'
              value={stats?.rentedCars || 0}
              icon={<FaCar className='text-xl text-red-600' />}
              color='bg-red-100'
            />
            <StatCard
              title='Pending Bookings'
              value={stats?.pendingBookings || 0}
              icon={<FaClock className='text-xl text-yellow-600' />}
              color='bg-yellow-100'
            />
            <StatCard
              title='Pending Payments'
              value={stats?.pendingPayments || 0}
              icon={<FaClock className='text-xl text-pink-600' />}
              color='bg-pink-100'
            />
            <StatCard
              title='Total Cars'
              value={stats?.totalCars || 0}
              icon={<FaCheckCircle className='text-xl text-teal-600' />}
              color='bg-teal-100'
            />
          </div>

          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            <div className='rounded-xl bg-white p-6 shadow-sm'>
              <h3 className='mb-4 text-lg font-semibold text-gray-800'>Recent Bookings</h3>
              <div className='space-y-3'>
                {recentBookings.length === 0 ? (
                  <p className='text-sm text-gray-400'>No bookings yet</p>
                ) : (
                  recentBookings.map((b) => (
                    <div
                      key={b.id}
                      className='last:border:0 flex items-center justify-between border-b border-gray-100 py-2'
                    >
                      <div>
                        <p className='text-sm font-medium text-gray-800'>{b.customerName}</p>
                        <p className='text-xs text-gray-400'>{b.carInfo}</p>
                      </div>

                      <div className='text-right'>
                        <p className='fond-semibold text-sm text-gray-800'>{b.totalAmount?.toLocaleString()} MMK</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${b.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : b.status === 'APPROVED' ? 'bg-green-100 text-green-700' : b.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className='rounded-xl bg-white p-6 shadow-sm'>
              <h3 className='mb-4 text-lg font-semibold text-gray-800'>Recent Payments</h3>
              <div className='space-y-3'>
                {recentPayments.length === 0 ? (
                  <p className='text-sm text-gray-400'>No payments yet</p>
                ) : (
                  recentPayments.map((p) => (
                    <div
                      key={p.id}
                      className='flex items-center justify-between border-b border-gray-100 py-2 last:border-0'
                    >
                      <div>
                        <p className='text-sm font-medium text-gray-800'>{p.customerName}</p>
                        <p className='text-xs text-gray-400'>
                          {p.paymentMethod || 'Not set'} • {p.paymentType}
                        </p>
                      </div>
                      <div className='text-right'>
                        <p className='text-sm font-semibold text-gray-800'>{p.amount?.toLocaleString()} MMK</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            p.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-700'
                              : p.status === 'PAID'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
