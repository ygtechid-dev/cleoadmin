import React, { useEffect, useState } from "react";

interface TransactionItem {
  id: number;
  inventory_id: number;
  item_name: string;
  item_type: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Transaction {
  id: number;
  transaction_code: string;
  user_id: number | null;
  user_qr_code: string | null;
  user_name: string | null;
  user_phone: string | null;
  user_membership_level: string | null;
  cabang_id: number;
  cabang_name: string;
  service_type: string;
  capster_id: number | null;
  capster_name: string | null;
  metode_serving: string;
  no_meja: string;
  metode_bayar: string;
  subtotal: number;
  discount_percentage: number;
  discount_amount: number;
  total_amount: number;
  payment_amount: number | null;
  change_amount: number | null;
  payment_id: string | null;
  status_bayar: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  transaction_items: TransactionItem[];
}

interface Cabang {
  id: number;
  name: string;
}

interface Capster {
  id: number;
  name: string;
}

export default function TransactionManagement() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cabangList, setCabangList] = useState<Cabang[]>([]);
  const [capsterList, setCapsterList] = useState<Capster[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterStatusBayar, setFilterStatusBayar] = useState<string>("all");
  const [filterCabang, setFilterCabang] = useState<string>("");
  const [filterServiceType, setFilterServiceType] = useState<string>("");
  const [filterCapster, setFilterCapster] = useState<string>("");
  const [filterStartDate, setFilterStartDate] = useState<string>("");
  const [filterEndDate, setFilterEndDate] = useState<string>("");

  const [showDetail, setShowDetail] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const API_URL = "https://api.cleobarbercoffee.id/api";

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (filterStatusBayar !== "all") params.append("status_bayar", filterStatusBayar);
      if (filterCabang) params.append("cabang_id", filterCabang);
      if (filterServiceType) params.append("service_type", filterServiceType);
      if (filterStartDate) params.append("start_date", filterStartDate);
      if (filterEndDate) params.append("end_date", filterEndDate);

      const res = await fetch(`${API_URL}/transactions?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const result = await res.json();
      
      let data = result.data || [];
      
      if (filterCapster) {
        data = data.filter((t: Transaction) => t.capster_id === Number(filterCapster));
      }
      
      setTransactions(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  const fetchCabang = async () => {
    try {
      const res = await fetch(`${API_URL}/cabang`);
      const result = await res.json();
      setCabangList(result.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCapsters = async () => {
    try {
      const res = await fetch(`${API_URL}/capsters`);
      const result = await res.json();
      setCapsterList(result.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchCabang();
    fetchCapsters();
  }, []);

  const handleFilter = () => {
    fetchTransactions();
  };

  const handleReset = () => {
    setFilterStatusBayar("all");
    setFilterCabang("");
    setFilterServiceType("");
    setFilterCapster("");
    setFilterStartDate("");
    setFilterEndDate("");
  };

  const handleViewDetail = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setShowDetail(true);
  };

  const exportToExcel = () => {
    const headers = [
      "Transaction Code",
      "Date",
      "Cabang",
      "Service Type",
      "Capster",
      "Customer",
      "Items",
      "Subtotal",
      "Discount",
      "Total",
      "Payment Method",
      "Status"
    ];

    const rows = transactions.map(t => [
      t.transaction_code,
      new Date(t.created_at).toLocaleDateString('id-ID'),
      t.cabang_name,
      t.service_type,
      t.capster_name || "-",
      t.user_name || "Guest",
      t.transaction_items.map(item => `${item.item_name} (${item.quantity}x)`).join(", "),
      t.subtotal,
      t.discount_amount,
      t.total_amount,
      t.metode_bayar,
      t.status_bayar ? "Paid" : "Unpaid"
    ]);

    let csvContent = headers.join(",") + "\n";
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `transactions_${new Date().getTime()}.csv`);
    link.click();
  };

  const getTotalRevenue = () => {
    return transactions.reduce((sum, t) => sum + t.total_amount, 0);
  };

  const getTotalDiscount = () => {
    return transactions.reduce((sum, t) => sum + t.discount_amount, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) return <div className="p-6">Loading transactions...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Transaction Report</h1>
        <p className="text-gray-600 text-sm">View and filter transaction history</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Payment Status</label>
            <select
              value={filterStatusBayar}
              onChange={(e) => setFilterStatusBayar(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="true">Paid</option>
              <option value="false">Unpaid</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Cabang</label>
            <select
              value={filterCabang}
              onChange={(e) => setFilterCabang(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Cabang</option>
              {cabangList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Service Type</label>
            <select
              value={filterServiceType}
              onChange={(e) => setFilterServiceType(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Services</option>
              <option value="Coffee Shop">Coffee Shop</option>
              <option value="Barber">Barber</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Capster</label>
            <select
              value={filterCapster}
              onChange={(e) => setFilterCapster(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Capsters</option>
              {capsterList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Start Date</label>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">End Date</label>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleFilter}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Apply Filter
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            >
              Reset
            </button>
          </div>

          <div className="flex items-end">
            <button
              onClick={exportToExcel}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Export Excel
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
          <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(getTotalRevenue())}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Discount</p>
          <p className="text-2xl font-bold text-orange-600">{formatCurrency(getTotalDiscount())}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Code</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Cabang</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Service</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Capster</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Payment</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-gray-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {transaction.transaction_code}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(transaction.created_at).toLocaleDateString('id-ID')}
                      <br />
                      <span className="text-xs text-gray-400">
                        {new Date(transaction.created_at).toLocaleTimeString('id-ID')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{transaction.cabang_name}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {transaction.service_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {transaction.capster_name || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {transaction.user_name || "Guest"}
                      {transaction.user_membership_level && (
                        <span className="ml-1 px-1 py-0.5 bg-purple-100 text-purple-800 rounded text-xs">
                          {transaction.user_membership_level}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {formatCurrency(transaction.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{transaction.metode_bayar}</td>
                    <td className="px-4 py-3 text-sm">
                      {transaction.status_bayar ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          Paid
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                          Unpaid
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleViewDetail(transaction)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDetail && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold">Transaction Detail</h2>
              <button
                onClick={() => setShowDetail(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Transaction Code</p>
                  <p className="font-semibold">{selectedTransaction.transaction_code}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-semibold">
                    {new Date(selectedTransaction.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Cabang</p>
                  <p className="font-semibold">{selectedTransaction.cabang_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Service Type</p>
                  <p className="font-semibold">{selectedTransaction.service_type}</p>
                </div>
                {selectedTransaction.capster_name && (
                  <div>
                    <p className="text-sm text-gray-600">Capster</p>
                    <p className="font-semibold">{selectedTransaction.capster_name}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Customer</p>
                  <p className="font-semibold">
                    {selectedTransaction.user_name || "Guest"}
                    {selectedTransaction.user_membership_level && (
                      <span className="ml-2 text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded">
                        {selectedTransaction.user_membership_level}
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Serving Method</p>
                  <p className="font-semibold">{selectedTransaction.metode_serving}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Table/No</p>
                  <p className="font-semibold">{selectedTransaction.no_meja}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Items</h3>
                <div className="space-y-2">
                  {selectedTransaction.transaction_items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                      <div>
                        <p className="font-medium">{item.item_name}</p>
                        <p className="text-sm text-gray-600">
                          {item.quantity} x {formatCurrency(item.unit_price)}
                        </p>
                      </div>
                      <p className="font-semibold">{formatCurrency(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">{formatCurrency(selectedTransaction.subtotal)}</span>
                  </div>
                  {selectedTransaction.discount_amount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount ({selectedTransaction.discount_percentage}%)</span>
                      <span className="font-medium">-{formatCurrency(selectedTransaction.discount_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total</span>
                    <span>{formatCurrency(selectedTransaction.total_amount)}</span>
                  </div>
                  {selectedTransaction.payment_amount && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Payment ({selectedTransaction.metode_bayar})</span>
                        <span className="font-medium">{formatCurrency(selectedTransaction.payment_amount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Change</span>
                        <span className="font-medium">{formatCurrency(selectedTransaction.change_amount || 0)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {selectedTransaction.notes && (
                <div className="border-t pt-4">
                  <p className="text-sm text-gray-600 mb-1">Notes</p>
                  <p className="text-sm">{selectedTransaction.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}