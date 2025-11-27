import React, { useEffect, useState } from "react";

interface HairStyleLog {
  id: number;
  user_id: number;
  outlet_id: number;
  capster_id: number;
  cut_date: string;
  notes: string;
  // Model Rambut
  model_atas: string;
  model_samping: string;
  jenis_rambut: string;
  tekstur_rambut: string;
  ketebalan_rambut: string;
  // Detail Fade
  tipe_gradasi_fade: string;
  garis_batas: string;
  guard_number_bawah: string;
  guard_number_tengah: string;
  guard_number_atas: string;
  // Detail Potongan
  teknik_tambahan_belakang: string;
  depan_poni: string;
  bentuk_potongan: string;
  teknik_tambahan_atas: string;
  // Detail Garis
  garis_depan: string;
  garis_belakang: string;
  garis_telinga: string;
  // Styling & Finishing
  produk_finishing: string;
  arah_styling: string;
  volume: string;
  // Photos
  photo_depan: string;
  photo_belakang: string;
  photo_samping_kiri: string;
  photo_samping_kanan: string;
  photo_serong_kiri: string;
  photo_serong_kanan: string;
  photo_belakang_serong_kiri: string;
  photo_belakang_serong_kanan: string;
  created_at: string;
  updated_at: string;
  // Relations
  outlet?: {
    id: number;
    name: string;
    address: string;
  };
  capster?: {
    id: number;
    name: string;
    photo_url: string;
  };
}

interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
}

interface Outlet {
  id: number;
  name: string;
  address: string;
}

interface Capster {
  id: number;
  name: string;
  photo_url: string;
  specialization: string;
}

export default function HairStyleLogManagement() {
  const [logs, setLogs] = useState<HairStyleLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<HairStyleLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<HairStyleLog | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string>("");
  const [selectedPhotoLabel, setSelectedPhotoLabel] = useState<string>("");
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedOutletId, setSelectedOutletId] = useState("");
  const [selectedCapsterId, setSelectedCapsterId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  
  // Dropdown options
  const [users, setUsers] = useState<User[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [capsters, setCapsters] = useState<Capster[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const API_BASE_URL = 'https://api.cleobarbercoffee.id/api';

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const showError = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(null), 3000);
  };

  useEffect(() => {
    fetchLogs();
    fetchUsers();
    fetchOutlets();
    fetchCapsters();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, searchTerm, selectedUserId, selectedOutletId, selectedCapsterId, dateFrom, dateTo]);

 const fetchLogs = async () => {
  try {
    setLoading(true);
    setError(null);
    
    // ✅ Gunakan endpoint yang benar (tanpa /user/all)
    const response = await fetch(`${API_BASE_URL}/hair-style-logs?limit=1000`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      setLogs(result.data || []);
      setFilteredLogs(result.data || []);
    } else {
      throw new Error(result.message || 'Gagal memuat data');
    }
  } catch (error) {
    console.error('Error fetching logs:', error);
    setError('Gagal memuat data log style. Silakan coba lagi.');
  } finally {
    setLoading(false);
  }
};

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchOutlets = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/outlets?is_active=true`);
      const result = await response.json();
      setOutlets(result.data || []);
    } catch (error) {
      console.error('Error fetching outlets:', error);
    }
  };

  const fetchCapsters = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/capsters?is_active=true`);
      const result = await response.json();
      setCapsters(result.data || []);
    } catch (error) {
      console.error('Error fetching capsters:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];

    // Search by notes
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(log =>
        log.notes?.toLowerCase().includes(term) ||
        log.model_atas?.toLowerCase().includes(term) ||
        log.model_samping?.toLowerCase().includes(term)
      );
    }

    // Filter by user
    if (selectedUserId) {
      filtered = filtered.filter(log => log.user_id === parseInt(selectedUserId));
    }

    // Filter by outlet
    if (selectedOutletId) {
      filtered = filtered.filter(log => log.outlet_id === parseInt(selectedOutletId));
    }

    // Filter by capster
    if (selectedCapsterId) {
      filtered = filtered.filter(log => log.capster_id === parseInt(selectedCapsterId));
    }

    // Filter by date range
    if (dateFrom) {
      filtered = filtered.filter(log => new Date(log.cut_date) >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter(log => new Date(log.cut_date) <= new Date(dateTo));
    }

    setFilteredLogs(filtered);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus log style ini?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/hair-style-logs/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus log style');
      }

      showSuccess('Log style berhasil dihapus!');
      fetchLogs();
    } catch (error) {
      console.error("Error deleting log:", error);
      showError(error instanceof Error ? error.message : 'Error menghapus log style');
    }
  };

  const handleViewDetail = async (log: HairStyleLog) => {
    try {
      // Fetch full details
      const response = await fetch(`${API_BASE_URL}/hair-style-logs/${log.id}`);
      const result = await response.json();
      
      if (result.success && result.data) {
        setSelectedLog(result.data);
        setShowDetailModal(true);
      }
    } catch (error) {
      console.error("Error fetching log detail:", error);
      showError('Gagal memuat detail log style');
    }
  };

  const handlePhotoClick = (photoUrl: string, label: string) => {
    if (photoUrl) {
      setSelectedPhoto(photoUrl);
      setSelectedPhotoLabel(label);
      setShowPhotoModal(true);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedUserId("");
    setSelectedOutletId("");
    setSelectedCapsterId("");
    setDateFrom("");
    setDateTo("");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = ""
  }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user?.name || `User #${userId}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-20">
          <div className="text-center">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Error Memuat Data</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <button onClick={fetchLogs} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
      {/* Success/Error Messages */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {errorMessage}
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Manajemen Log Style
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Kelola histori potongan rambut customer
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-4">
          {/* Search */}
          <input
            type="text"
            placeholder="Cari notes, model..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {/* User Filter */}
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Semua User</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>

          {/* Outlet Filter */}
          <select
            value={selectedOutletId}
            onChange={(e) => setSelectedOutletId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Semua Outlet</option>
            {outlets.map((outlet) => (
              <option key={outlet.id} value={outlet.id}>
                {outlet.name}
              </option>
            ))}
          </select>

          {/* Capster Filter */}
          <select
            value={selectedCapsterId}
            onChange={(e) => setSelectedCapsterId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Semua Capster</option>
            {capsters.map((capster) => (
              <option key={capster.id} value={capster.id}>
                {capster.name}
              </option>
            ))}
          </select>

          {/* Date From */}
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        <div className="flex gap-4">
          {/* Date To */}
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {/* Action Buttons */}
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            Clear Filter
          </button>
          <button
            onClick={fetchLogs}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Log</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredLogs.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total User</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {new Set(filteredLogs.map(l => l.user_id)).size}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Bulan Ini</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {filteredLogs.filter(l => {
              const logDate = new Date(l.cut_date);
              const now = new Date();
              return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
            }).length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Hari Ini</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {filteredLogs.filter(l => {
              const logDate = new Date(l.cut_date);
              const today = new Date();
              return logDate.toDateString() === today.toDateString();
            }).length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 shadow-lg">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Tanggal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Outlet
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Capster
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Foto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada log style
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        #{log.id}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {getUserName(log.user_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatDate(log.cut_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {log.outlet?.name || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {log.capster?.photo_url && (
                          <img
                            src={log.capster.photo_url}
                            alt={log.capster.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        <span className="text-sm text-gray-900 dark:text-white">
                          {log.capster?.name || '-'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {log.model_atas && (
                          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                            {log.model_atas}
                          </Badge>
                        )}
                        {log.model_samping && (
                          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
                            {log.model_samping}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {log.photo_depan && (
                          <img
                            src={log.photo_depan}
                            alt="Depan"
                            className="w-10 h-10 rounded object-cover cursor-pointer hover:opacity-75"
                            onClick={() => handlePhotoClick(log.photo_depan, 'Depan')}
                          />
                        )}
                        {log.photo_samping_kiri && (
                          <img
                            src={log.photo_samping_kiri}
                            alt="Samping"
                            className="w-10 h-10 rounded object-cover cursor-pointer hover:opacity-75"
                            onClick={() => handlePhotoClick(log.photo_samping_kiri, 'Samping Kiri')}
                          />
                        )}
                        {!log.photo_depan && !log.photo_samping_kiri && (
                          <span className="text-xs text-gray-400">No photo</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          className="px-3 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors"
                          onClick={() => handleViewDetail(log)}
                        >
                          Detail
                        </button>
                        <button
                          className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                          onClick={() => handleDelete(log.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedLog && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto dark:bg-gray-800 my-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Detail Log Style #{selectedLog.id}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Info */}
              <div className="space-y-6">
                {/* Informasi Dasar */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Informasi Dasar
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Customer:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {getUserName(selectedLog.user_id)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Tanggal:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(selectedLog.cut_date)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Outlet:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedLog.outlet?.name || '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Capster:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedLog.capster?.name || '-'}
                      </span>
                    </div>
                    {selectedLog.notes && (
                      <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                        <span className="text-gray-600 dark:text-gray-400">Catatan:</span>
                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                          {selectedLog.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Model Rambut */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Model Rambut
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedLog.model_atas && (
                      <div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Model Atas:</span>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedLog.model_atas}
                        </p>
                      </div>
                    )}
                    {selectedLog.model_samping && (
                      <div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Model Samping:</span>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedLog.model_samping}
                        </p>
                      </div>
                    )}
                    {selectedLog.jenis_rambut && (
                      <div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Jenis Rambut:</span>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedLog.jenis_rambut}
                        </p>
                      </div>
                    )}
                    {selectedLog.tekstur_rambut && (
                      <div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Tekstur:</span>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedLog.tekstur_rambut}
                        </p>
                      </div>
                    )}
                    {selectedLog.ketebalan_rambut && (
                      <div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Ketebalan:</span>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedLog.ketebalan_rambut}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Detail Fade */}
                {(selectedLog.tipe_gradasi_fade || selectedLog.garis_batas) && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Detail Fade
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedLog.tipe_gradasi_fade && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Tipe Gradasi:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.tipe_gradasi_fade}
                          </p>
                        </div>
                      )}
                      {selectedLog.garis_batas && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Garis Batas:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.garis_batas}
                          </p>
                        </div>
                      )}
                      {selectedLog.guard_number_bawah && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Guard Bawah:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.guard_number_bawah}
                          </p>
                        </div>
                      )}
                      {selectedLog.guard_number_tengah && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Guard Tengah:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.guard_number_tengah}
                          </p>
                        </div>
                      )}
                      {selectedLog.guard_number_atas && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Guard Atas:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.guard_number_atas}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Detail Potongan */}
                {(selectedLog.teknik_tambahan_belakang || selectedLog.depan_poni || selectedLog.bentuk_potongan) && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Detail Potongan
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedLog.teknik_tambahan_belakang && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Teknik Belakang:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.teknik_tambahan_belakang}
                          </p>
                        </div>
                      )}
                      {selectedLog.depan_poni && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Depan Poni:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.depan_poni}
                          </p>
                        </div>
                      )}
                      {selectedLog.bentuk_potongan && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Bentuk Potongan:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.bentuk_potongan}
                          </p>
                        </div>
                      )}
                      {selectedLog.teknik_tambahan_atas && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Teknik Atas:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.teknik_tambahan_atas}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Styling & Finishing */}
                {(selectedLog.produk_finishing || selectedLog.arah_styling || selectedLog.volume) && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Styling & Finishing
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedLog.produk_finishing && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Produk Finishing:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.produk_finishing}
                          </p>
                        </div>
                      )}
                      {selectedLog.arah_styling && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Arah Styling:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.arah_styling}
                          </p>
                        </div>
                      )}
                      {selectedLog.volume && (
                        <div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">Volume:</span>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedLog.volume}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Photos */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Foto Hasil Potongan
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { url: selectedLog.photo_depan, label: 'Depan' },
                    { url: selectedLog.photo_belakang, label: 'Belakang' },
                    { url: selectedLog.photo_samping_kiri, label: 'Samping Kiri' },
                    { url: selectedLog.photo_samping_kanan, label: 'Samping Kanan' },
                    { url: selectedLog.photo_serong_kiri, label: 'Serong Kiri' },
                    { url: selectedLog.photo_serong_kanan, label: 'Serong Kanan' },
                    { url: selectedLog.photo_belakang_serong_kiri, label: 'Belakang Serong Kiri' },
                    { url: selectedLog.photo_belakang_serong_kanan, label: 'Belakang Serong Kanan' },
                  ].map((photo, index) => (
                    <div key={index} className="relative">
                      {photo.url ? (
                        <div
                          className="cursor-pointer group"
                          onClick={() => handlePhotoClick(photo.url, photo.label)}
                        >
                          <img
                            src={photo.url}
                            alt={photo.label}
                            className="w-full h-48 object-cover rounded-lg group-hover:opacity-75 transition-opacity"
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent rounded-b-lg p-2">
                            <p className="text-white text-xs font-medium">{photo.label}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          <div className="text-center">
                            <svg
                              className="mx-auto h-12 w-12 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{photo.label}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Created: {new Date(selectedLog.created_at).toLocaleString('id-ID')}
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Modal */}
      {showPhotoModal && selectedPhoto && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-90 p-4"
          onClick={() => setShowPhotoModal(false)}
        >
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setShowPhotoModal(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="text-white text-center mb-4">
              <h3 className="text-xl font-semibold">{selectedPhotoLabel}</h3>
            </div>
            <img
              src={selectedPhoto}
              alt={selectedPhotoLabel}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}