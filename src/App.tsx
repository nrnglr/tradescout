import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CertificatePage from './pages/CertificatePage';
import TrainingRegisterPage from './pages/TrainingRegisterPage';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { CartProvider } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import { ReturnPolicy, Privacy, SalesAgreement, About, TermsOfUse } from './pages/Terms';
import PaymentFailed from './pages/Paymentfailed';
import PaymentSuccess from './pages/Paymentsuccess';
import Profile from './pages/Profile';
import CertificateDetailPage from './pages/certificates/CertificateDetailPage';
import CertificateCatalogPage from './pages/certificates/CertificateCatalogPage';
import CertificateOrderPage from './pages/certificates/CertificateOrderPage';
function App() {
  return (
    <GoogleOAuthProvider clientId="409416631532-mu8gjhj2cv08mvuriqonb714av36crcg.apps.googleusercontent.com">
      <CartProvider>
        <Router>
          <Routes>
            {/* Ana Sayfa (Landing Page) */}
            <Route path="/" element={<LandingPage />} />

            {/* FortexGlobe Eğitim Sayfaları */}
            <Route path="/dis-ticaret-sertifika-programi" element={<CertificatePage />} />
            <Route path="/egitim-kayit" element={<TrainingRegisterPage />} />
            <Route path="/sertifikalar" element={<CertificateCatalogPage />} />
            <Route path="/sertifikalar/:slug" element={<CertificateDetailPage />} />
            <Route path="/sertifika-kayit" element={<CertificateOrderPage />} />
            {/* Login Sayfası */}
            <Route path="/login" element={<Login />} />
            <Route path="/sertifikalar" element={<CertificateCatalogPage />} />
            <Route path="/sertifikalar/:slug" element={<CertificateDetailPage />} />
            {/* Kayıt Ol Sayfası */}
            <Route path="/register" element={<Register />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Yasal Sayfalar */}
            <Route path="/iade-politikasi" element={<ReturnPolicy />} />
            <Route path="/gizlilik" element={<Privacy />} />
            <Route path="/mesafeli-satis" element={<SalesAgreement />} />
            <Route path="/hakkimizda" element={<About />} />
            <Route path="/kullanim-sartlari" element={<TermsOfUse />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/failed" element={<PaymentFailed />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
          <CartDrawer />
        </Router>
      </CartProvider>
    </GoogleOAuthProvider>
  );
}

export default App;