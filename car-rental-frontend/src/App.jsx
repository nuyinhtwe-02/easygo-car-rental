import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import AdminLogin from './pages/auth/AdminLogin';
import AdminChangePassword from './pages/auth/AdminChangePassword';
import AdminResetPassword from './pages/auth/AdminResetPassword';
import AdminForgotPassword from './pages/auth/AdminForgotPassword';
import CustomerLogin from './pages/auth/CustomerLogin';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Dashboard from './pages/admin/Dashboard';
import Categories from './pages/admin/Categories';
import Brands from './pages/admin/Brands';
import Models from './pages/admin/Models';
import CarVariants from './pages/admin/CarVariants';
import Cars from './pages/admin/Cars';
import Bookings from './pages/admin/Bookings';
import Payments from './pages/admin/Payments';
import Returns from './pages/admin/Returns';
import Customers from './pages/admin/Customers';
import Admins from './pages/admin/Admins';
import AdminProfile from './pages/admin/AdminProfile';
import AdminVerifyEmail from './pages/auth/AdminVerifyEmail';

import Browse from './pages/customer/Browse';
import MyBookings from './pages/customer/MyBookings';
import MyPayments from './pages/customer/MyPayments';
import MyReturns from './pages/customer/MyReturns';
import Profile from './pages/customer/Profile';

import AdminRoute from './routes/AdminRoute';
import CustomerRoute from './routes/CustomerRoute';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position='top-right' />
        <Routes>
          <Route path='/' element={<Navigate to='/admin/login' />} />
          <Route path='/admin/login' element={<AdminLogin />} />
          <Route path='/login' element={<CustomerLogin />} />
          <Route path='/register' element={<Register />} />
          <Route path='/verify-email' element={<VerifyEmail />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/reset-password' element={<ResetPassword />} />
          <Route path='/admin/forgot-password' element={<AdminForgotPassword />} />
          <Route path='/admin/reset-password' element={<AdminResetPassword />} />
          <Route path='/admin/verify-email' element={<AdminVerifyEmail />} />

          <Route
            path='/admin/change-password'
            element={
              <AdminRoute>
                <AdminChangePassword />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/dashboard'
            element={
              <AdminRoute>
                <Dashboard />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/categories'
            element={
              <AdminRoute>
                <Categories />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/categories'
            element={
              <AdminRoute>
                <Categories />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/brands'
            element={
              <AdminRoute>
                <Brands />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/models'
            element={
              <AdminRoute>
                <Models />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/variants'
            element={
              <AdminRoute>
                <CarVariants />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/cars'
            element={
              <AdminRoute>
                <Cars />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/bookings'
            element={
              <AdminRoute>
                <Bookings />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/payments'
            element={
              <AdminRoute>
                <Payments />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/returns'
            element={
              <AdminRoute>
                <Returns />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/customers'
            element={
              <AdminRoute>
                <Customers />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/profile'
            element={
              <AdminRoute>
                <AdminProfile />
              </AdminRoute>
            }
          />
          <Route
            path='/admin/admins'
            element={
              <AdminRoute>
                <Admins />
              </AdminRoute>
            }
          />
          <Route
            path='/browse'
            element={
              <CustomerRoute>
                <Browse />
              </CustomerRoute>
            }
          />
          <Route
            path='/my-bookings'
            element={
              <CustomerRoute>
                <MyBookings />
              </CustomerRoute>
            }
          />
          <Route
            path='/my-payments'
            element={
              <CustomerRoute>
                <MyPayments />
              </CustomerRoute>
            }
          />
          <Route
            path='/my-returns'
            element={
              <CustomerRoute>
                <MyReturns />
              </CustomerRoute>
            }
          />
          <Route
            path='/profile'
            element={
              <CustomerRoute>
                <Profile />
              </CustomerRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
