// App.tsx - Fixed Structure
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { ScrollToTop } from "./components/common/ScrollToTop";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import AppLayout from "./layout/AppLayout";
import Login from "./pages/Login/Login";
import SignUp from "./pages/AuthPages/SignUp";
import Blank from "./pages/Blank";
import BarChart from "./pages/Charts/BarChart";
import AdminManagementTable from "./pages/AdminManagementTable/AdminManagementTable";
import LineChart from "./pages/Charts/LineChart";
import Home from "./pages/Dashboard/Home";
import VoucherManagementTable from "./pages/DataVoucher/VoucherManagementTable";
import MembershipManagementTable from "./pages/DataMember/MembershipManagementTable";
import OutletManagementTable from "./pages/DataOutlet/OutletManagementTable";
import UserManagementTable from "./pages/DataUser/UserManagementTable";
import FormElements from "./pages/Forms/FormElements";
import NotFound from "./pages/OtherPage/NotFound";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import UserProfiles from "./pages/UserProfiles";
import KuponManagementTable from "./pages/DataKupon/KuponManagementTable";
import FloorManagement from "./pages/DataFloor/FloorManagement";
import DataTransaksi from "./pages/DataTransaksi/DataTransaksi";
import DataWaitingList from "./pages/DataWaitingList/DataWaitingList";
import BannerManagement from "./pages/DataBanner/BannerManagement";
import ProductManagementTableNew from "./pages/DataProduk/ProductManagementTableNew";
import TransactionDataTable from "./pages/DataTransaksiSelf/TransactionDataTable";
import InventoryManagementPage from "./pages/Inventory/InventoryManagementPage";
import CompanyCodesManagement from "./pages/CompanyCodes/CompanyCodesManagement";
import BirthdayVoucherManagement from "./pages/DataVoucherBirthday/BirthdayManagementVoucher";
import AttendanceManagementTable from "./pages/DataMembership/MembershipLevelManagement";
import LeaveRequestManagement from "./pages/DataCuti/LeaveRequestManagement";
import OvertimeRequestManagement from "./pages/DataOvertime/OvertimeRequestManagement";
import ShiftManagement from "./pages/DataShift/ShiftManagement";
import PayslipManagement from "./pages/DataPayslip/PayslipManagement";
import InformationManagement from "./pages/InformationManagement.tsx/InformationManagement";
import MembershipLevelManagement from "./pages/DataMembership/MembershipLevelManagement";
import MembershipTransactionsManagement from "./pages/DataMembershipPayment/MembershipTransactionsManagement";
import RewardsManagement from "./pages/DataRewards/RewardsManagement";
import RedeemedRewardsManagement from "./pages/RedeemedRewardsManagement/RedeemedRewardsManagement";
import CapsterManagement from "./pages/DataCapster/CapsterManagement";
import MembershipConfig from "./pages/DataKonfigurasi/MembershipConfig";
import TransactionManagement from "./pages/TransactionManagement/TransactionManagement";
import HairStyleLogManagement from "./pages/HairStyleLogManagement/HairStyleLogManagement";
import ComplaintsManagement from "./pages/ComplaintsManagement/ComplaintsManagement";

export default function App() {
  console.log('🚀 App: Starting application...');
  
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Public Routes - Outside AuthProvider context but inside Router */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Protected Dashboard Layout */}
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            {/* Nested Routes inside AppLayout */}
            <Route index element={<Home />} />

            {/* Data Management Pages */}
            <Route path="profile" element={<UserProfiles />} />
            <Route path="data-user" element={<UserManagementTable />} />
            <Route path="membership-level" element={<MembershipLevelManagement />} />
            <Route path="membership-transaction" element={<MembershipTransactionsManagement />} />
                   <Route path="data-config" element={<MembershipConfig />} />
                   <Route path="data-transaksi" element={<TransactionManagement />} />
                   <Route path="data-komplain" element={<ComplaintsManagement />} />

                   <Route path="data-cuti" element={<LeaveRequestManagement />} />
                   <Route path="data-capster" element={<CapsterManagement />} />

              <Route path="data-rewards" element={<RewardsManagement />} />
              <Route path="data-redeem" element={<RedeemedRewardsManagement />} />
        <Route path="data-outlet" element={<OutletManagementTable />} />
        <Route path="data-produk" element={<ProductManagementTableNew />} />


            <Route path="data-overtime" element={<OvertimeRequestManagement />} />
            <Route path="data-logstyle" element={<HairStyleLogManagement />} />

            <Route path="data-kupon" element={<KuponManagementTable />} />
            <Route path="data-shifting" element={<ShiftManagement />} />
            <Route path="data-transaksi" element={<DataTransaksi />} />
            <Route path="data-waitinglist" element={<DataWaitingList />} />
            <Route path="data-produk" element={<ProductManagementTableNew />} />
            <Route path="data-transaksi-self" element={<TransactionDataTable />} />
            <Route path="inventory-management" element={<InventoryManagementPage />} />
            <Route path="data-banner" element={<BannerManagement />} />
                   <Route path="data-payslip" element={<PayslipManagement />} />

        <Route path="admin-management" element={<AdminManagementTable />} />
        <Route path="data-info" element={<InformationManagement />} />
        <Route path="data-inventory" element={<InventoryManagementPage />} />


            <Route path="blank" element={<Blank />} />

            {/* Forms */}
            <Route path="form-elements" element={<FormElements />} />

            {/* Tables */}
            <Route path="basic-tables" element={<BasicTables />} />

            {/* UI Elements */}
            <Route path="alerts" element={<Alerts />} />
            <Route path="avatars" element={<Avatars />} />
            <Route path="badge" element={<Badges />} />
            <Route path="buttons" element={<Buttons />} />
            <Route path="images" element={<Images />} />
            <Route path="videos" element={<Videos />} />

            {/* Charts */}
            <Route path="line-chart" element={<LineChart />} />
            <Route path="bar-chart" element={<BarChart />} />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

// Alternative App.tsx - Simpler Structure (Gunakan ini jika masih ada masalah)
export function AppAlternative() {
  console.log('🚀 App Alternative: Starting application...');
  
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

// Separate Routes Component
function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Home />} />
        <Route path="profile" element={<UserProfiles />} />
        <Route path="data-user" element={<UserManagementTable />} />
        <Route path="data-absensi" element={<AttendanceManagementTable />} />
          <Route path="membership-level" element={<MembershipLevelManagement />} />
            <Route path="membership-transaction" element={<MembershipTransactionsManagement />} />
        <Route path="data-cuti" element={<LeaveRequestManagement />} />
              <Route path="data-overtime" element={<OvertimeRequestManagement />} />
              <Route path="data-rewards" element={<RewardsManagement />} />
        <Route path="data-inventory" element={<InventoryManagementPage />} />


        <Route path="data-kupon" element={<KuponManagementTable />} />
        <Route path="data-floor" element={<FloorManagement />} />
        <Route path="data-transaksi" element={<DataTransaksi />} />
        <Route path="data-waitinglist" element={<DataWaitingList />} />
                   <Route path="data-shifting" element={<ShiftManagement />} />
        <Route path="data-info" element={<InformationManagement />} />
              <Route path="data-redeem" element={<RedeemedRewardsManagement />} />
                   <Route path="data-capster" element={<CapsterManagement />} />
                   <Route path="data-config" element={<MembershipConfig />} />

        <Route path="data-transaksi-self" element={<TransactionDataTable />} />
        <Route path="inventory-management" element={<InventoryManagementPage />} />
        <Route path="data-banner" element={<BannerManagement />} />
        <Route path="data-payslip" element={<PayslipManagement />} />
        <Route path="data-outlet" element={<OutletManagementTable />} />
            <Route path="data-logstyle" element={<HairStyleLogManagement />} />
                   <Route path="data-komplain" element={<ComplaintsManagement />} />

        <Route path="blank" element={<Blank />} />
        <Route path="form-elements" element={<FormElements />} />
        <Route path="basic-tables" element={<BasicTables />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="avatars" element={<Avatars />} />
        <Route path="badge" element={<Badges />} />
        <Route path="buttons" element={<Buttons />} />
        <Route path="images" element={<Images />} />
        <Route path="videos" element={<Videos />} />
        <Route path="data-produk" element={<ProductManagementTableNew />} />

        <Route path="line-chart" element={<LineChart />} />
        <Route path="bar-chart" element={<BarChart />} />
                   <Route path="data-transaksi" element={<TransactionManagement />} />

        <Route path="admin-management" element={<AdminManagementTable />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}