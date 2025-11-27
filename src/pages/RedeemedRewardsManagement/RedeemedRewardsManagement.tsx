import React, { useEffect, useState } from "react";

interface RedeemedReward {
  id: number;
  user_id: number;
  reward_id: number;
  voucher_code: string;
  points_spent: number;
  redeemed_at: string;
  used: boolean;
  used_at: string | null;
  created_at: string;
  user?: UserData;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  phone?: string;
  point_wallet?: number;
}

interface ApiResponse {
  success: boolean;
  data: RedeemedReward[];
}

export default function RedeemedRewardsManagement() {
  const [activeTab, setActiveTab] = useState<'barber' | 'cafe'>('barber');
  const [rewards, setRewards] = useState<RedeemedReward[]>([]);
  const [filteredRewards, setFilteredRewards] = useState<RedeemedReward[]>([]);
  const [selectedReward, setSelectedReward] = useState<RedeemedReward | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [voucherCode, setVoucherCode] = useState("");
  const [voucherToRedeem, setVoucherToRedeem] = useState<RedeemedReward | null>(null);
  const [voucherType, setVoucherType] = useState<'barber' | 'cafe' | null>(null);
  const [checkingVoucher, setCheckingVoucher] = useState(false);
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);

  const API_BASE_URL = 'https://api.cleobarbercoffee.id/api';

  const fetchRewards = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const endpoint = activeTab === 'barber' ? 'redeemed-rewards' : 'redeemed-cafe-rewards';
      const response = await fetch(`${API_BASE_URL}/${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: ApiResponse = await response.json();
      
      const rewardsWithUsers = await Promise.all(
        result.data.map(async (reward) => {
          try {
            const userResponse = await fetch(`${API_BASE_URL}/users/${reward.user_id}`);
            if (userResponse.ok) {
              const userData = await userResponse.json();
              return { ...reward, user: userData.data };
            }
            return reward;
          } catch (err) {
            console.error(`Error fetching user ${reward.user_id}:`, err);
            return reward;
          }
        })
      );
      
      setRewards(rewardsWithUsers);
      setFilteredRewards(rewardsWithUsers);
      setStatusFilter("");
      setSearchTerm("");
    } catch (error) {
      console.error('Error fetching redeemed rewards:', error);
      setError('Gagal memuat data. Silakan periksa koneksi dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, [activeTab]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    applyFilters(term, statusFilter);
  };

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
    applyFilters(searchTerm, status);
  };

  const applyFilters = (search: string, status: string) => {
    let filtered = rewards.filter(reward =>
      reward.voucher_code.toLowerCase().includes(search) ||
      reward.user_id.toString().includes(search) ||
      (reward.user?.name && reward.user.name.toLowerCase().includes(search)) ||
      (reward.user?.email && reward.user.email.toLowerCase().includes(search))
    );

    if (status === 'used') {
      filtered = filtered.filter(reward => reward.used === true);
    } else if (status === 'unused') {
      filtered = filtered.filter(reward => reward.used === false);
    }

    setFilteredRewards(filtered);
  };

  const handleDetail = (reward: RedeemedReward) => {
    setSelectedReward(reward);
    setShowDetailModal(true);
  };

  const handleOpenRedeemModal = () => {
    setVoucherCode("");
    setVoucherToRedeem(null);
    setVoucherType(null);
    setShowRedeemModal(true);
  };

  const handleCheckVoucher = async () => {
    if (!voucherCode.trim()) {
      alert("Masukkan kode voucher");
      return;
    }

    setCheckingVoucher(true);
    try {
      const response = await fetch(`${API_BASE_URL}/redeemed-rewards/check/${voucherCode}`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Voucher tidak ditemukan");
        setVoucherToRedeem(null);
        setVoucherType(null);
        return;
      }

      if (result.data.used) {
        alert("Voucher sudah pernah digunakan!");
        setVoucherToRedeem(null);
        setVoucherType(null);
        return;
      }

      setVoucherToRedeem(result.data);
      setVoucherType(result.type);
    } catch (err) {
      console.error("Error checking voucher:", err);
      alert("Gagal memeriksa voucher");
      setVoucherToRedeem(null);
      setVoucherType(null);
    } finally {
      setCheckingVoucher(false);
    }
  };

  const handleConfirmRedeem = async () => {
    if (!voucherToRedeem || !voucherType) return;

    if (!confirm(`Konfirmasi penggunaan voucher ${voucherToRedeem.voucher_code}?`)) {
      return;
    }

    setRedeemingVoucher(true);
    try {
      const endpoint = voucherType === 'barber' 
        ? `redeemed-rewards/${voucherToRedeem.id}/used`
        : `redeemed-cafe-rewards/${voucherToRedeem.id}/used`;

      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ used: true })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menggunakan voucher");
      }

      alert("Voucher berhasil digunakan!");
      setShowRedeemModal(false);
      fetchRewards();
    } catch (err: any) {
      console.error("Error redeeming voucher:", err);
      alert(err.message || "Gagal menggunakan voucher");
    } finally {
      setRedeemingVoucher(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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

  const usedCount = rewards.filter(r => r.used).length;
  const unusedCount = rewards.filter(r => !r.used).length;
  const totalPoints = rewards.reduce((sum, r) => sum + r.points_spent, 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6 mt-20">
          <div className="text-center">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Error Memuat Data</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button onClick={fetchRewards} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Coba Lagi</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Data Pembelian Reward</h1>
        <p className="text-gray-600">Kelola data reward yang sudah di-redeem</p>
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button onClick={() => setActiveTab('barber')} className={`px-4 py-2 font-medium transition-colors ${activeTab === 'barber' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Barber Rewards</button>
        <button onClick={() => setActiveTab('cafe')} className={`px-4 py-2 font-medium transition-colors ${activeTab === 'cafe' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Cafe Rewards</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button onClick={handleOpenRedeemModal} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium">
          Redeem Voucher
        </button>
        <button onClick={fetchRewards} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium">Refresh</button>
        <select value={statusFilter} onChange={(e) => handleStatusFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value="">Semua Status</option>
          <option value="used">Used</option>
          <option value="unused">Unused</option>
        </select>
        <input type="text" placeholder="Cari voucher, nama, atau email..." value={searchTerm} onChange={handleSearch} className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Transaksi</p>
          <p className="text-2xl font-bold text-gray-900">{filteredRewards.length}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Used / Unused</p>
          <p className="text-2xl font-bold text-gray-900">{usedCount} / {unusedCount}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Points</p>
          <p className="text-2xl font-bold text-gray-900">{totalPoints} pts</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Voucher Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Points</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Redeemed At</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRewards.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">{searchTerm || statusFilter ? 'Tidak ditemukan data yang sesuai' : 'Tidak ada data pembelian'}</td></tr>
              ) : (
                filteredRewards.map((reward) => (
                  <tr key={reward.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {reward.user?.name || 'Loading...'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {reward.user?.email || `ID: ${reward.user_id}`}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-mono text-gray-900">{reward.voucher_code}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">{reward.points_spent} pts</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={reward.used ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                        {reward.used ? 'Used' : 'Unused'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-xs text-gray-600">{formatDate(reward.redeemed_at)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors" onClick={() => handleDetail(reward)}>Detail</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showRedeemModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Redeem Voucher</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Kode Voucher</label>
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="Masukkan kode voucher"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-center text-lg"
                  disabled={checkingVoucher || redeemingVoucher}
                />
              </div>

              {!voucherToRedeem && (
                <button
                  onClick={handleCheckVoucher}
                  disabled={checkingVoucher || !voucherCode.trim()}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {checkingVoucher ? "Memeriksa..." : "Cek Voucher"}
                </button>
              )}

              {voucherToRedeem && (
                <div className="border-2 border-green-200 bg-green-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-center text-green-600 mb-2">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-center font-bold text-green-900">Voucher Valid!</h3>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">User:</span>
                      <span className="font-medium text-gray-900">{voucherToRedeem.user?.name || `ID: ${voucherToRedeem.user_id}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Points:</span>
                      <span className="font-bold text-gray-900">{voucherToRedeem.points_spent} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tipe:</span>
                      <span className="font-medium text-gray-900">{voucherType === 'barber' ? 'Barber' : 'Cafe'}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleConfirmRedeem}
                    disabled={redeemingVoucher}
                    className="w-full mt-4 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                  >
                    {redeemingVoucher ? "Memproses..." : "Konfirmasi Penggunaan"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowRedeemModal(false)}
                disabled={redeemingVoucher}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedReward && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4 text-gray-900">Detail Pembelian Reward</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">Informasi User</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Nama:</span>
                      <span className="ml-2 text-gray-900 font-medium">{selectedReward.user?.name || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <span className="ml-2 text-gray-900">{selectedReward.user?.email || 'N/A'}</span>
                    </div>
                    {selectedReward.user?.phone && (
                      <div>
                        <span className="text-gray-600">Telepon:</span>
                        <span className="ml-2 text-gray-900">{selectedReward.user.phone}</span>
                      </div>
                    )}
                    {selectedReward.user?.point_wallet !== undefined && (
                      <div>
                        <span className="text-gray-600">Saldo Poin:</span>
                        <span className="ml-2 text-gray-900 font-semibold">{selectedReward.user.point_wallet} pts</span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">ID Transaksi:</span>
                  <span className="ml-2 text-gray-900">{selectedReward.id}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Reward ID:</span>
                  <span className="ml-2 text-gray-900">{selectedReward.reward_id}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-gray-700">Voucher Code:</span>
                  <div className="mt-1 bg-gray-100 p-3 rounded-lg font-mono text-sm text-gray-900">
                    {selectedReward.voucher_code}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Points Spent:</span>
                  <span className="ml-2 text-lg font-bold text-gray-900">{selectedReward.points_spent} pts</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Status:</span>
                  <div className="mt-1">
                    <Badge className={selectedReward.used ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                      {selectedReward.used ? 'Used' : 'Unused'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Redeemed At:</span>
                  <div className="text-gray-900 text-sm mt-1">{formatDate(selectedReward.redeemed_at)}</div>
                </div>
                {selectedReward.used_at && (
                  <div>
                    <span className="font-medium text-gray-700">Used At:</span>
                    <div className="text-gray-900 text-sm mt-1">{formatDate(selectedReward.used_at)}</div>
                  </div>
                )}
                <div>
                  <span className="font-medium text-gray-700">Created At:</span>
                  <div className="text-gray-900 text-sm mt-1">{formatDate(selectedReward.created_at)}</div>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200" onClick={() => { setShowDetailModal(false); setSelectedReward(null); }}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}