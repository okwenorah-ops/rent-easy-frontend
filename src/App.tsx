import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import About from './pages/About';
import Properties from './pages/Properties';
import PropertyDetails from './pages/PropertyDetails';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import TenantOverview from './pages/tenant/TenantOverview';
import TenantFavourites from './pages/tenant/TenantFavourites';
import TenantEnquiries from './pages/tenant/TenantEnquiries';
import LandlordOverview from './pages/landlord/LandlordOverview';
import LandlordProperties from './pages/landlord/LandlordProperties';
import PropertyForm from './pages/landlord/PropertyForm';
import LandlordEnquiries from './pages/landlord/LandlordEnquiries';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProperties from './pages/admin/AdminProperties';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminMessages from './pages/admin/AdminMessages';
import AdminCategories from './pages/admin/AdminCategories';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute roles={['TENANT']} />}>
        <Route path="/tenant" element={<DashboardLayout />}>
          <Route index element={<TenantOverview />} />
          <Route path="favourites" element={<TenantFavourites />} />
          <Route path="enquiries" element={<TenantEnquiries />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['LANDLORD']} />}>
        <Route path="/landlord" element={<DashboardLayout />}>
          <Route index element={<LandlordOverview />} />
          <Route path="properties" element={<LandlordProperties />} />
          <Route path="properties/new" element={<PropertyForm />} />
          <Route path="properties/:id/edit" element={<PropertyForm />} />
          <Route path="enquiries" element={<LandlordEnquiries />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  );
}
