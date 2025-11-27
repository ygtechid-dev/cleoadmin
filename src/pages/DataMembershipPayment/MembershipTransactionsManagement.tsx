import React, { useEffect, useState } from "react";

interface MembershipTransaction {
  id: number;
  reference: string;
  merchant_ref: string;
  payment_method: string;
  amount: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: string;
  checkout_url: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ApiResponse {
  success: boolean;
  data: MembershipTransaction[];
}

export default function MembershipTransactionsManagement() {
  const [transactions, setTransactions] = useState<MembershipTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<MembershipTransaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<MembershipTransaction | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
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

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let url = `${API_BASE_URL}/membership-transactions`;
      if (statusFilter) {
        url += `?status=${statusFilter}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: ApiResponse = await response.json();
      setTransactions(result.data);
      setFilteredTransactions(result.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setError('Gagal memuat data transaksi. Silakan periksa koneksi dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    const filtered = transactions.filter(tx =>
      tx.reference.toLowerCase().includes(term) ||
      tx.merchant_ref.toLowerCase().includes(term) ||
      tx.customer_name.toLowerCase().includes(term) ||
      tx.customer_email.toLowerCase().includes(term) ||
      tx.customer_phone.includes(term) ||
      tx.payment_method.toLowerCase().includes(term)
    );
    setFilteredTransactions(filtered);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus transaksi ini?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/membership-transactions/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus transaksi');
      }

      showSuccess('Transaksi berhasil dihapus!');
      fetchTransactions();
    } catch (error) {
      console.error("Error deleting transaction:", error);
      showError(error instanceof Error ? error.message : 'Error menghapus transaksi');
    }
  };

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/membership-transactions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus,
          paid_at: newStatus === 'PAID' ? new Date().toISOString() : null
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal update status');
      }

      showSuccess(`Status berhasil diubah menjadi ${newStatus}!`);
      fetchTransactions();
    } catch (error) {
      console.error("Error updating status:", error);
      showError(error instanceof Error ? error.message : 'Error update status');
    }
  };

  const handleDetail = (transaction: MembershipTransaction) => {
    setSelectedTransaction(transaction);
    setShowDetailModal(true);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PAID':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'UNPAID':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'FAILED':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = ""
  }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showSuccess('Disalin ke clipboard!');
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
            <button
              onClick={fetchTransactions}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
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

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Transaksi Membership
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Kelola transaksi pembayaran membership pengguna
        </p>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button
          onClick={fetchTransactions}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Refresh
        </button>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        >
          <option value="">Semua Status</option>
          <option value="PAID">PAID</option>
          <option value="UNPAID">UNPAID</option>
          <option value="EXPIRED">EXPIRED</option>
          <option value="FAILED">FAILED</option>
        </select>

        <input
          type="text"
          placeholder="Cari berdasarkan reference, nama, email, phone..."
          value={searchTerm}
          onChange={handleSearch}
          className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        />
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Transaksi</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredTransactions.length}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">PAID</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {transactions.filter(tx => tx.status === 'PAID').length}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">UNPAID</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {transactions.filter(tx => tx.status === 'UNPAID').length}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(transactions.filter(tx => tx.status === 'PAID').reduce((sum, tx) => sum + tx.amount, 0))}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 shadow-lg">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Payment Method
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    {searchTerm || statusFilter ? 'Tidak ditemukan transaksi yang sesuai' : 'Tidak ada transaksi'}
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-mono text-gray-900 dark:text-white">
                        {tx.reference}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {tx.merchant_ref}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {tx.customer_name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {tx.customer_phone}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        {tx.payment_method}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(tx.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getStatusColor(tx.status)}>
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatDate(tx.created_at)}
                      </div>
                      {tx.paid_at && (
                        <div className="text-xs text-green-600 dark:text-green-400">
                          Paid: {formatDate(tx.paid_at)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        <button
                          className="px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors"
                          onClick={() => handleDetail(tx)}
                        >
                          Detail
                        </button>
                        
                        {tx.status === 'UNPAID' && (
                          <>
                            <button
                              className="px-2 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors"
                              onClick={() => handleUpdateStatus(tx.id, 'PAID')}
                            >
                              Mark Paid
                            </button>
                            <button
                              className="px-2 py-1 text-xs font-medium text-orange-600 bg-orange-50 rounded-md hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:hover:bg-orange-900/40 transition-colors"
                              onClick={() => handleUpdateStatus(tx.id, 'EXPIRED')}
                            >
                              Expire
                            </button>
                          </>
                        )}
                        
                        <button
                          className="px-2 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                          onClick={() => handleDelete(tx.id)}
                        >
                          Delete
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
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Detail Transaksi</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Informasi Transaksi</h3>
                
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Reference:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-900 dark:text-white font-mono">{selectedTransaction.reference}</span>
                      <button
                        onClick={() => copyToClipboard(selectedTransaction.reference)}
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400"
                      >
                        📋
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Merchant Ref:</span>
                    <div className="text-sm text-gray-900 dark:text-white font-mono">{selectedTransaction.merchant_ref}</div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method:</span>
                    <div className="mt-1">
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        {selectedTransaction.payment_method}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Amount:</span>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(selectedTransaction.amount)}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status:</span>
                    <div className="mt-1">
                      <Badge className={getStatusColor(selectedTransaction.status)}>
                        {selectedTransaction.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Informasi Customer</h3>
                
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Nama:</span>
                    <div className="text-sm text-gray-900 dark:text-white">{selectedTransaction.customer_name}</div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Email:</span>
                    <div className="text-sm text-gray-900 dark:text-white">{selectedTransaction.customer_email}</div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone:</span>
                    <div className="text-sm text-gray-900 dark:text-white">{selectedTransaction.customer_phone}</div>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 mt-6">Timeline</h3>
                
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Created:</span>
                    <div className="text-sm text-gray-900 dark:text-white">{formatDate(selectedTransaction.created_at)}</div>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Updated:</span>
                    <div className="text-sm text-gray-900 dark:text-white">{formatDate(selectedTransaction.updated_at)}</div>
                  </div>
                  
                  {selectedTransaction.paid_at && (
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Paid At:</span>
                      <div className="text-sm text-green-600 dark:text-green-400">{formatDate(selectedTransaction.paid_at)}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {selectedTransaction.checkout_url && (
              <div className="mt-6">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Checkout URL:</span>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={selectedTransaction.checkout_url}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                  <button
                    onClick={() => copyToClipboard(selectedTransaction.checkout_url)}
                    className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Copy
                  </button>
                  <a
                    href={selectedTransaction.checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Open
                  </a>
                </div>
              </div>
            )}
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedTransaction(null);
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}