import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "../components/layout/Layout.jsx";
import { PageSpinner } from "../components/ui/Spinner.jsx";
import RequireAuth from "../features/auth/RequireAuth.jsx";
import GuestOnly from "../features/auth/GuestOnly.jsx";

// Landing page stays in the main bundle (first paint); everything else is split.
import Home from "../features/landing/Home.jsx";

const LatexWriting = lazy(() => import("../features/latex_writing/latex_writing.jsx"));
const DataAnalysis = lazy(() => import("../features/data_analysis/data_analysis.jsx"));
const LegalPages = () => import("../features/legal/LegalPages.jsx");
const PrivacyPolicy = lazy(() => LegalPages().then((m) => ({ default: m.PrivacyPolicy })));
const TermsAndConditions = lazy(() => LegalPages().then((m) => ({ default: m.TermsAndConditions })));
const RefundPolicy = lazy(() => LegalPages().then((m) => ({ default: m.RefundPolicy })));
const ContactUs = lazy(() => LegalPages().then((m) => ({ default: m.ContactUs })));
const NotFound = lazy(() => import("../features/misc/NotFound.jsx"));

const Login = lazy(() => import("../features/auth/LoginDashboard.jsx"));
const Register = lazy(() => import("../features/auth/Registrationform.jsx"));
const ActivateAccount = lazy(() => import("../features/auth/ActivateAccount.jsx"));
const PasswordReset = lazy(() => import("../features/auth/PasswordReset.jsx"));
const PasswordResetConfirm = lazy(() => import("../features/auth/PasswordResetConfirm.jsx"));

const Dashboard = lazy(() => import("../features/dashboard/Dashboard.jsx"));
const ProfilePage = lazy(() => import("../features/profile/ProfilePage.jsx"));
const MyCoupons = lazy(() => import("../features/coupons/MyCoupons.jsx"));
const QuoteRequest = lazy(() => import("../features/quotes/QuoteRequest.jsx"));
const OrderList = lazy(() => import("../features/orders/OrderList.jsx"));
const OrderDetails = lazy(() => import("../features/orders/OrderDetails.jsx"));
const CreateLatexOrder = lazy(() => import("../features/orders/CreateLatexOrder.jsx"));
const CreateDataAnalysisOrder = lazy(() => import("../features/orders/CreateDataAnalysisOrder.jsx"));
const PaymentPage = lazy(() => import("../features/payments/PaymentPage.jsx"));
const PaymentReturn = lazy(() => import("../features/payments/PaymentReturn.jsx"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        {/* Pages with the site Nav + Footer — one shared Layout instance */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services/latex-writing" element={<LatexWriting />} />
          <Route path="services/data-analysis" element={<DataAnalysis />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<TermsAndConditions />} />
          <Route path="refund-policy" element={<RefundPolicy />} />
          <Route path="contact" element={<ContactUs />} />

          <Route element={<RequireAuth />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="dashboard/profile" element={<ProfilePage />} />
            <Route path="dashboard/coupons" element={<MyCoupons />} />
            <Route path="dashboard/quote-request" element={<QuoteRequest />} />
            <Route path="dashboard/orders" element={<OrderList />} />
            <Route path="dashboard/orders/:orderId" element={<OrderDetails />} />
            <Route path="dashboard/payment/return" element={<PaymentReturn />} />
            <Route path="dashboard/payment/:orderId" element={<PaymentPage />} />
            <Route path="orders/create-latex/:orderId?" element={<CreateLatexOrder />} />
            <Route path="orders/create-data-analysis/:orderId?" element={<CreateDataAnalysisOrder />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Full-screen auth pages (no Nav/Footer) */}
        <Route element={<GuestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
        <Route path="activate/:uid/:token" element={<ActivateAccount />} />
        <Route path="forgot-password" element={<PasswordReset />} />
        <Route path="password/reset/confirm/:uid/:token" element={<PasswordResetConfirm />} />
      </Routes>
    </Suspense>
  );
}
