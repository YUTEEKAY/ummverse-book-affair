import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import Index from "./pages/Index";
import MoodDetail from "./pages/MoodDetail";
import GenreDetail from "./pages/GenreDetail";
import TropeDetail from "./pages/TropeDetail";
import BookDetail from "./pages/BookDetail";
import SignIn from "./pages/SignIn";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import { ProtectedUserRoute } from "./components/ProtectedUserRoute";
import Admin from "./pages/Admin";
import Refunds from "./pages/Refunds";
import { SiteFooter } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import AdminImport from "./pages/AdminImport";
import AdminAuth from "./pages/AdminAuth";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Disclaimer from "./pages/Disclaimer";
import NotFound from "./pages/NotFound";
import PrivacyRequest from "./pages/PrivacyRequest";
import { OptionalAnalytics, PrivacyConsentBanner } from "@/components/PrivacyConsent";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <PaymentTestModeBanner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/index" element={<Index />} />
            <Route path="/admin-login" element={<AdminAuth />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<ProtectedUserRoute><Dashboard /></ProtectedUserRoute>} />
            <Route path="/mood/:moodId" element={<MoodDetail />} />
            <Route path="/genre/:genreId" element={<GenreDetail />} />
            <Route path="/trope/:tropeId" element={<TropeDetail />} />
            <Route path="/book/:bookId" element={<BookDetail />} />
            <Route 
              path="/admin" 
              element={
                <ProtectedAdminRoute>
                  <Admin />
                </ProtectedAdminRoute>
              } 
            />
            <Route 
              path="/admin/import" 
              element={
                <ProtectedAdminRoute>
                  <AdminImport />
                </ProtectedAdminRoute>
              } 
            />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/privacy-request" element={<PrivacyRequest />} />
            <Route path="/refunds" element={<Refunds />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <SiteFooter />
          <PrivacyConsentBanner />
        </BrowserRouter>
        <OptionalAnalytics>
          <SpeedInsights />
          <Analytics />
        </OptionalAnalytics>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
