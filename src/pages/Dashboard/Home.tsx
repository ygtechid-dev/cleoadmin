import React, { useEffect, useState } from "react";
import { database } from "../../context/firebase";
import { ref, onValue } from "firebase/database";

// ===================================
// TYPES & INTERFACES
// ===================================

interface User {
  uid: string;
  namaLengkap: string;
  handphone: string;
  email: string;
  address: string;
  membership_status: string;
  password: string;
  point_member: number;
  point_wallet: number;
}

interface ProductItem {
  qty: number;
  id_produk: number;
  hargaproduk: number;
  nama_produk: string;
}

interface Transaction {
  id: number;
  produk: ProductItem[];
  total_qty_produk: number;
  totalharga: number;
  metodeserving: string;
  metodebayar: string;
  statusbayar: boolean;
  created_at: string;
  status_serving: string;
  nomeja: string;
  id_pembayaran: string | null;
  waktu_penyajian: string | null;
}

interface Outlet {
  uid: string;
  nama_outlet: string;
  lokasi: string;
  harga_dp: number;
  jumlah_meja?: number;
  barcode_wl?: string;
  qr_pict?: string;
  file_bookmenu?: string;
  tanggal_wl?: string;
  total_floors?: number;
  total_seats_per_floor?: number;
  created_at?: string;
  id_outlet?: number;
}

interface AnalyticsData {
  users: {
    total: number;
    premium: number;
    newToday: number;
    topMembership: string;
  };
  transactions: {
    total: number;
    pending: number;
    completed: number;
    todayRevenue: number;
    todayCount: number;
    avgOrderValue: number;
  };
  outlets: {
    total: number;
    totalCapacity: number;
    avgPrice: number;
  };
}

const Home = () => {
  // ===================================
  // STATE MANAGEMENT
  // ===================================
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    users: { total: 0, premium: 0, newToday: 0, topMembership: 'Silver' },
    transactions: { total: 0, pending: 0, completed: 0, todayRevenue: 0, todayCount: 0, avgOrderValue: 0 },
    outlets: { total: 0, totalCapacity: 0, avgPrice: 0 }
  });

  const currentHour = new Date().getHours();
  
  const getGreeting = () => {
    if (currentHour < 12) return "Selamat Pagi";
    if (currentHour < 15) return "Selamat Siang";
    if (currentHour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  // ===================================
  // DATA FETCHING
  // ===================================

  // Fetch Users from Firebase
  useEffect(() => {
    const userRef = ref(database, "userlogin");
    const unsubscribe = onValue(userRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const userList = Object.keys(data).map((key) => ({
          uid: key,
          ...data[key],
        }));
        setUsers(userList);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch Outlets from Firebase
  useEffect(() => {
    const outletRef = ref(database, "outletsetting");
    const unsubscribe = onValue(outletRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const outletList = Object.keys(data).map((key) => ({
          uid: key,
          ...data[key],
        }));
        setOutlets(outletList);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch Transactions from API
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch("https://api.BUMPNQ.id/api/transaksi");
        if (response.ok) {
          const data = await response.json();
          setTransactions(data || []);
        }
      } catch (error) {
        console.error("Error fetching transactions:", error);
      }
    };

    fetchTransactions();
    // Refresh transactions every 30 seconds
    const interval = setInterval(fetchTransactions, 30000);
    return () => clearInterval(interval);
  }, []);

  // ===================================
  // ANALYTICS CALCULATION
  // ===================================
// ===================================
// ANALYTICS CALCULATION - FIXED VERSION
// ===================================
useEffect(() => {
  const calculateAnalytics = () => {
    // Today's date
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // User Analytics
    const premiumUsers = users.filter(user => 
      user && user.membership_status && 
      ['Gold', 'Platinum', 'BUMPNQFamily'].includes(user.membership_status)
    ).length;

    const newUsersToday = users.filter(user => {
      // Assuming uid contains timestamp or we have created_at field
      return new Date().toDateString() === new Date().toDateString(); // Simplified
    }).length;

    // Get most common membership status - FIXED
    const membershipCounts = users.reduce((acc, user) => {
      if (user && user.membership_status) {
        acc[user.membership_status] = (acc[user.membership_status] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    // Fix untuk empty array reduce
    const topMembership = Object.keys(membershipCounts).length > 0 
      ? Object.entries(membershipCounts).reduce((a, b) => 
          membershipCounts[a[0]] > membershipCounts[b[0]] ? a : b
        )?.[0] || 'Silver'
      : 'Silver';

    // Transaction Analytics
    const pendingTransactions = transactions.filter(t => 
      t && t.status_serving && (t.status_serving === 'pending' || t.status_serving === 'preparing')
    ).length;

    const completedTransactions = transactions.filter(t => 
      t && t.status_serving === 'served'
    ).length;

    const todayTransactions = transactions.filter(t => {
      if (!t || !t.created_at) return false;
      try {
        const transactionDate = new Date(t.created_at).toISOString().split('T')[0];
        return transactionDate === todayStr;
      } catch (error) {
        return false;
      }
    });

    // Safe reduce untuk todayRevenue
    const todayRevenue = todayTransactions.length > 0 
      ? todayTransactions.reduce((sum, t) => sum + (t.totalharga || 0), 0)
      : 0;

    // Safe reduce untuk avgOrderValue
    const avgOrderValue = transactions.length > 0 
      ? transactions.reduce((sum, t) => sum + (t.totalharga || 0), 0) / transactions.length 
      : 0;

    // Outlet Analytics - Safe reduce
    const totalCapacity = outlets.length > 0 
      ? outlets.reduce((sum, outlet) => {
          if (outlet && outlet.total_floors && outlet.total_seats_per_floor) {
            return sum + (outlet.total_floors * outlet.total_seats_per_floor);
          }
          return sum + (outlet?.jumlah_meja || 0);
        }, 0)
      : 0;

    // Safe reduce untuk avgPrice
    const avgPrice = outlets.length > 0 
      ? outlets.reduce((sum, outlet) => sum + (outlet?.harga_dp || 0), 0) / outlets.length 
      : 0;

    setAnalytics({
      users: {
        total: users.length,
        premium: premiumUsers,
        newToday: newUsersToday,
        topMembership
      },
      transactions: {
        total: transactions.length,
        pending: pendingTransactions,
        completed: completedTransactions,
        todayRevenue,
        todayCount: todayTransactions.length,
        avgOrderValue
      },
      outlets: {
        total: outlets.length,
        totalCapacity,
        avgPrice
      }
    });

    setLoading(false);
  };

  // Tambahkan kondisi yang lebih aman
  if (users !== undefined && transactions !== undefined && outlets !== undefined) {
    calculateAnalytics();
  }
}, [users, transactions, outlets]);
  // ===================================
  // UTILITY FUNCTIONS
  // ===================================
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const quickActions = [
    {
      title: "Floor Management",
      description: "Kelola layout lantai dan ketersediaan kursi",
      icon: "building",
      color: "bg-blue-500",
      href: "/floor-management",
      stats: `${analytics.outlets.totalCapacity} Total Seats`
    },
    {
      title: "Transaction Data",
      description: "Pantau dan kelola semua transaksi booking",
      icon: "receipt",
      color: "bg-green-500",
      href: "/data-transaksi",
      stats: `${analytics.transactions.pending} Pending Orders`
    },
    {
      title: "Waiting List",
      description: "Monitor daftar tunggu pelanggan",
      icon: "list-alt",
      color: "bg-yellow-500",
      href: "/data-waiting-list",
      stats: "Real-time Updates"
    },
    {
      title: "Banner Management",
      description: "Kelola banner promosi aplikasi",
      icon: "images",
      color: "bg-purple-500",
      href: "/banner-management",
      stats: "Marketing Tools"
    },
    {
      title: "Outlet Settings",
      description: "Konfigurasi pengaturan outlet",
      icon: "store",
      color: "bg-indigo-500",
      href: "/outlet-settings",
      stats: `${analytics.outlets.total} Outlets Active`
    },
    {
      title: "User Management",
      description: "Kelola pengguna dan hak akses",
      icon: "users",
      color: "bg-pink-500",
      href: "/user-management",
      stats: `${analytics.users.premium} Premium Users`
    }
  ];

  const systemStats = [
    {
      label: "Total Outlets",
      value: loading ? "..." : analytics.outlets.total.toString(),
      icon: "store",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      change: "+2 bulan ini"
    },
    {
      label: "Active Users",
      value: loading ? "..." : formatNumber(analytics.users.total),
      icon: "users",
      color: "text-green-600",
      bgColor: "bg-green-100",
      change: `+${analytics.users.newToday} hari ini`
    },
    {
      label: "Today's Orders",
      value: loading ? "..." : analytics.transactions.todayCount.toString(),
      icon: "shopping-cart",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      change: `${analytics.transactions.pending} pending`
    },
    {
      label: "Revenue Today",
      value: loading ? "..." : formatCurrency(analytics.transactions.todayRevenue),
      icon: "money-bill-wave",
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      change: `Avg: ${formatCurrency(analytics.transactions.avgOrderValue)}`
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative px-6 py-16 mx-auto max-w-7xl">
          <div className="text-center">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 mx-auto mb-4 bg-white bg-opacity-20 rounded-full backdrop-blur-sm">
                <i className="fas fa-coffee text-3xl text-white"></i>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {getGreeting()}! 👋
              </h1>
              <h2 className="text-2xl md:text-3xl font-light mb-2">
                Selamat Datang di <span className="font-bold">CLEO BARBER ADMIN</span>
              </h2>
             
            </div>
            
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <div className="flex items-center space-x-2 px-4 py-2 bg-white bg-opacity-20 rounded-full backdrop-blur-sm">
                <i className="fas fa-clock text-blue-200"></i>
                <span className="text-sm">
                  {new Date().toLocaleDateString('id-ID', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-white bg-opacity-20 rounded-full backdrop-blur-sm">
                <i className="fas fa-user-shield text-blue-200"></i>
                <span className="text-sm">Administrator</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-white bg-opacity-20 rounded-full backdrop-blur-sm">
                <i className="fas fa-sync-alt text-blue-200"></i>
                <span className="text-sm">Live Data</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-white opacity-5 rounded-full"></div>
          <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-white opacity-5 rounded-full"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-12 mx-auto max-w-7xl">
        
        {/* Real-time System Stats */}
       

        {/* Enhanced Quick Actions */}
        {/* <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <div key={index} className="group bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <i className={`fas fa-${action.icon} text-xl text-white`}></i>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {action.title}
                      </h4>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-3">{action.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 font-medium">{action.stats}</span>
                    <button className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium group-hover:translate-x-1 transition-transform duration-300">
                      Buka Module
                      <i className="fas fa-arrow-right ml-2"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div> */}

        {/* Feature Highlights */}
        {/* <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border border-gray-100">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Fitur Unggulan BUMPNQ Admin
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                <i className="fas fa-chart-line text-2xl text-white"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Real-time Analytics</h4>
              <p className="text-gray-600">Pantau performa bisnis Anda secara real-time dengan dashboard yang komprehensif dan data yang selalu update</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                <i className="fas fa-mobile-alt text-2xl text-white"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Mobile Responsive</h4>
              <p className="text-gray-600">Akses sistem dari perangkat apapun dengan tampilan yang optimal di semua ukuran layar</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                <i className="fas fa-shield-alt text-2xl text-white"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Secure & Reliable</h4>
              <p className="text-gray-600">Sistem keamanan tingkat enterprise dengan backup otomatis dan monitoring 24/7</p>
            </div>
          </div>
        </div> */}

        {/* Footer Info */}
        {/* <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h4 className="text-xl font-semibold text-gray-900 mb-3">
              Butuh Bantuan?
            </h4>
            <p className="text-gray-600 mb-6">
              Tim support kami siap membantu Anda 24/7. Jangan ragu untuk menghubungi kami jika ada pertanyaan atau kendala.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <i className="fas fa-phone mr-2"></i>
                Hubungi Support
              </button>
              <button className="inline-flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                <i className="fas fa-book mr-2"></i>
                Dokumentasi
              </button>
              <button className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <i className="fas fa-comments mr-2"></i>
                Live Chat
              </button>
            </div>
          </div>
        </div> */}

     
        {/* Powered by */}
      {/* Powered by */}
        <div className="text-center mt-8">
          <p className="text-gray-500">
            Powered by <span className="font-semibold text-gray-700">YG Tech</span> ⚡
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;