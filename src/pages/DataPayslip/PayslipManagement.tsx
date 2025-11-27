import React, { useEffect, useState } from "react";
import * as XLSX from 'xlsx';

interface User {
  id: string;
  email: string;
  full_name: string;
  employee_id: string;
  phone?: string;
  department?: string;
  position?: string;
  hire_date?: string;
  is_active: boolean;
  created_at: string;
  bank_account?: string;
  no_rekening?: string;
  nik?: string;
}

interface PayslipComponent {
  id?: number;
  payslip_id?: number;
  name: string;
  type: 'earning' | 'deduction';
  amount: number;
}

interface Payslip {
  id: number;
  user_id: number;
  period_start: string;
  period_end: string;
  basic_salary: number;
  total_earnings: number;
  total_deductions: number;
  tax: number;
  net_salary: number;
  notes?: string;
  created_at: string;
  updated_at?: string;
  users?: User;
}

export default function PayslipManagement() {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [filteredPayslips, setFilteredPayslips] = useState<Payslip[]>([]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [payslipComponents, setPayslipComponents] = useState<PayslipComponent[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchEmployee, setSearchEmployee] = useState('');
  
  // Form states
  const [formData, setFormData] = useState({
    employee_id: '',
    period_start: '',
    period_end: '',
    basic_salary: 0,
    tax: 0,
    notes: ''
  });
  const [components, setComponents] = useState<PayslipComponent[]>([
    { name: '', type: 'earning', amount: 0 }
  ]);

  const [users, setUsers] = useState<User[]>([]);

  const API_BASE = 'https://api.bumpnqweb.my.id';

  useEffect(() => {
    fetchPayslips();
    fetchUsers();
  }, []);

  useEffect(() => {
    filterPayslips();
  }, [searchTerm, payslips]);

 const fetchUsers = async () => {
  let allUsers: User[] = [];
  let page = 1;
  const limit = 100;

  while (true) {
    const response = await fetch(`${API_BASE}/api/users?page=${page}&limit=${limit}`);
    const data = await response.json();

    const users: User[] = data.users || [];

    if (users.length === 0) break;

    allUsers = [...allUsers, ...users];
    if (users.length < limit) break;
    page++;
  }

  setUsers(allUsers);
};



  const fetchPayslips = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/payslips`);
      const data = await response.json();
      setPayslips(data.payslips || []);
      setFilteredPayslips(data.payslips || []);
    } catch (error) {
      console.error('Error fetching payslips:', error);
      alert('Failed to fetch payslips');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayslipDetails = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE}/api/payslips/${id}`);
      const data = await response.json();
      setSelectedPayslip(data.payslip);
      setPayslipComponents(data.components || []);
      return data;
    } catch (error) {
      console.error('Error fetching payslip details:', error);
      alert('Failed to fetch payslip details');
    }
  };

  const filterPayslips = () => {
    if (!searchTerm) {
      setFilteredPayslips(payslips);
      return;
    }
    
    const filtered = payslips.filter(payslip => {
      const employeeName = payslip.users?.full_name.toLowerCase() || '';
      const employeeId = payslip.users?.employee_id.toLowerCase() || '';
      const search = searchTerm.toLowerCase();
      
      return employeeName.includes(search) || employeeId.includes(search);
    });
    
    setFilteredPayslips(filtered);
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      employee_id: '',
      period_start: '',
      period_end: '',
      basic_salary: 0,
      tax: 0,
      notes: ''
    });
    setComponents([{ name: '', type: 'earning', amount: 0 }]);
    setSearchEmployee('');
    setShowModal(true);
  };

  const handleEdit = async (payslip: Payslip) => {
    const data = await fetchPayslipDetails(payslip.id);
    if (data) {
      setModalMode('edit');
      setSelectedPayslip(data.payslip);
      setFormData({
        employee_id: data.payslip.users?.employee_id || '',
        period_start: data.payslip.period_start,
        period_end: data.payslip.period_end,
        basic_salary: data.payslip.basic_salary,
        tax: data.payslip.tax,
        notes: data.payslip.notes || ''
      });
      setComponents(data.components || [{ name: '', type: 'earning', amount: 0 }]);
      setSearchEmployee(data.payslip.users?.full_name || '');
      setShowModal(true);
    }
  };

  const handleView = async (payslip: Payslip) => {
    const data = await fetchPayslipDetails(payslip.id);
    if (data) {
      setModalMode('view');
      setSelectedPayslip(data.payslip);
      setComponents(data.components || []);
      setShowModal(true);
    }
  };

  const sanitizeNumberInput = (value: string): string => {
    // Buang semua karakter non-digit
    let cleaned = value.replace(/\D/g, "");

    // Buang leading zero
    cleaned = cleaned.replace(/^0+/, "");

    return cleaned;
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this payslip?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/api/payslips/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        alert('Payslip deleted successfully');
        fetchPayslips();
      } else {
        alert('Failed to delete payslip');
      }
    } catch (error) {
      console.error('Error deleting payslip:', error);
      alert('Failed to delete payslip');
    }
  };

  const handleSave = async () => {
    try {
      setProcessing(true);
      
      const payload = {
        ...formData,
        components: components.filter(c => c.name && c.amount > 0)
      };
      
      const url = modalMode === 'create' 
        ? `${API_BASE}/api/payslips`
        : `${API_BASE}/api/payslips/${selectedPayslip?.id}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        alert(`Payslip ${modalMode === 'create' ? 'created' : 'updated'} successfully`);
        setShowModal(false);
        fetchPayslips();
      } else {
        alert('Failed to save payslip');
      }
    } catch (error) {
      console.error('Error saving payslip:', error);
      alert('Failed to save payslip');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkImport = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }
    
    try {
      setProcessing(true);
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await fetch(`${API_BASE}/api/payslips/bulk-insert`, {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const data = await response.json();
        alert(`Successfully imported ${data.count} payslips`);
        setShowBulkImportModal(false);
        setSelectedFile(null);
        fetchPayslips();
      } else {
        alert('Failed to import payslips');
      }
    } catch (error) {
      console.error('Error importing payslips:', error);
      alert('Failed to import payslips');
    } finally {
      setProcessing(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        employee_id: 'EMP001',
        period_start: '2025-01-01',
        period_end: '2025-01-31',
        basic_salary: 5000000,
        tax: 500000,
        notes: 'January 2025 Salary',
        components: JSON.stringify([
          { name: 'Transport Allowance', type: 'earning', amount: 500000 },
          { name: 'Meal Allowance', type: 'earning', amount: 300000 },
          { name: 'Insurance', type: 'deduction', amount: 200000 },
          { name: 'Loan Payment', type: 'deduction', amount: 100000 }
        ])
      },
      {
        employee_id: 'EMP002',
        period_start: '2025-01-01',
        period_end: '2025-01-31',
        basic_salary: 7000000,
        tax: 700000,
        notes: 'January 2025 Salary',
        components: JSON.stringify([
          { name: 'Transport Allowance', type: 'earning', amount: 500000 },
          { name: 'Performance Bonus', type: 'earning', amount: 1000000 },
          { name: 'Insurance', type: 'deduction', amount: 250000 }
        ])
      }
    ];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payslips');
    
    // Add column widths
    ws['!cols'] = [
      { wch: 15 }, // employee_id
      { wch: 15 }, // period_start
      { wch: 15 }, // period_end
      { wch: 15 }, // basic_salary
      { wch: 12 }, // tax
      { wch: 30 }, // notes
      { wch: 100 } // components
    ];
    
    XLSX.writeFile(wb, 'payslip_template.xlsx');
  };

  const downloadPDF = async (payslipId: number) => {
    try {
      window.open(`${API_BASE}/api/payslips/${payslipId}/pdf`, '_blank');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF');
    }
  };

  const addComponent = () => {
    setComponents([...components, { name: '', type: 'earning', amount: 0 }]);
  };

  const removeComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index));
  };

  const updateComponent = (index: number, field: string, value: any) => {
    const updated = [...components];
    updated[index] = { ...updated[index], [field]: value };
    setComponents(updated);
  };

  const calculateTotals = () => {
    const earnings = components
      .filter(c => c.type === 'earning')
      .reduce((sum, c) => sum + Number(c.amount), 0);
    
    const deductions = components
      .filter(c => c.type === 'deduction')
      .reduce((sum, c) => sum + Number(c.amount), 0);
    
    const net = Number(formData.basic_salary) + earnings - deductions - Number(formData.tax);
    
    return { earnings, deductions, net };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payslip Management</h1>
          <p className="text-gray-600">Manage employee payslips and salary components</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Total Payslips</p>
                <p className="text-xl font-bold">{payslips.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">This Month</p>
                <p className="text-xl font-bold">
                  {payslips.filter(p => {
                    const date = new Date(p.period_end);
                    const now = new Date();
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">Employees</p>
                <p className="text-xl font-bold">{users.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={handleCreate}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Payslip
          </button>
          
          <button
            onClick={() => setShowBulkImportModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Bulk Import
          </button>
          
          <button
            onClick={downloadTemplate}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Template
          </button>
          
          <input
            type="text"
            placeholder="Search by employee name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Basic Salary</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Salary</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPayslips.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No payslips found
                    </td>
                  </tr>
                ) : (
                  filteredPayslips.map((payslip) => (
                    <tr key={payslip.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <div className="font-medium">{payslip.users?.full_name}</div>
                          <div className="text-sm text-gray-500">{payslip.users?.employee_id}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm">
                          {formatDate(payslip.period_start)}
                          <br />
                          to {formatDate(payslip.period_end)}
                        </div>
                      </td>
                      <td className="px-4 py-3">{formatCurrency(payslip.basic_salary)}</td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(payslip.net_salary)}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(payslip.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleView(payslip)}
                            className="text-blue-600 hover:text-blue-800"
                            title="View"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleEdit(payslip)}
                            className="text-green-600 hover:text-green-800"
                            title="Edit"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => downloadPDF(payslip.id)}
                            className="text-purple-600 hover:text-purple-800"
                            title="Download PDF"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(payslip.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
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

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-xl font-bold mb-4">
                  {modalMode === 'create' ? 'Create' : modalMode === 'edit' ? 'Edit' : 'View'} Payslip
                </h2>

                {modalMode === 'view' ? (
                  // View Mode
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Employee</label>
                        <p className="mt-1">{selectedPayslip?.users?.full_name} ({selectedPayslip?.users?.employee_id})</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Period</label>
                        <p className="mt-1">
                          {selectedPayslip && formatDate(selectedPayslip.period_start)} - {selectedPayslip && formatDate(selectedPayslip.period_end)}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Basic Salary</label>
                        <p className="mt-1">{selectedPayslip && formatCurrency(selectedPayslip.basic_salary)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Tax</label>
                        <p className="mt-1">{selectedPayslip && formatCurrency(selectedPayslip.tax)}</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700">Components</label>
                      <div className="mt-2 space-y-2">
                        {components.map((comp, idx) => (
                          <div key={idx} className="flex justify-between p-2 bg-gray-50 rounded">
                            <span>{comp.name}</span>
                            <span className={comp.type === 'earning' ? 'text-green-600' : 'text-red-600'}>
                              {comp.type === 'earning' ? '+' : '-'} {formatCurrency(comp.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between font-bold">
                        <span>Net Salary</span>
                        <span className="text-xl text-blue-600">
                          {selectedPayslip && formatCurrency(selectedPayslip.net_salary)}
                        </span>
                      </div>
                    </div>

                    {selectedPayslip?.notes && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Notes</label>
                        <p className="mt-1 p-2 bg-gray-50 rounded">{selectedPayslip.notes}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  // Create/Edit Mode
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Employee</label>
                        <div className="relative">
                          {/* Input pencarian */}
                          <input
                            type="text"
                            value={searchEmployee}
                            onChange={(e) => {
                              setSearchEmployee(e.target.value);
                              setFormData(prev => ({ ...prev, employee_id: '' })); // reset employee_id saat mengetik
                            }}
                            placeholder="Search employee by name or ID"
                            className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />

                          {/* Dropdown hasil search */}
                          {searchEmployee && !formData.employee_id && (
                            <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md max-h-40 overflow-y-auto shadow-lg mt-1">
                              {users
                                .filter(u =>
                                  u.full_name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                                  u.employee_id.toLowerCase().includes(searchEmployee.toLowerCase())
                                )
                                .map((user) => (
                                  <div
                                    key={user.id}
                                    onClick={() => {
                                      setFormData(prev => ({ ...prev, employee_id: user.employee_id }));
                                      setSearchEmployee(user.full_name); // tampilkan nama di input
                                    }}
                                    className="px-3 py-2 cursor-pointer hover:bg-blue-100"
                                  >
                                    {user.full_name} <span className="text-gray-500">({user.employee_id})</span>
                                  </div>
                                ))}
                              {users.filter(u =>
                                u.full_name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                                u.employee_id.toLowerCase().includes(searchEmployee.toLowerCase())
                              ).length === 0 && (
                                <div className="px-3 py-2 text-gray-500">
                                  No employees found
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Basic Salary</label>
                        <input
                          type="text"
                          value={formData.basic_salary.toString()}
                          onChange={(e) => {
                            const cleaned = sanitizeNumberInput(e.target.value);
                            setFormData({ ...formData, basic_salary: cleaned === "" ? 0 : Number(cleaned) });
                          }}
                          className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Period Start</label>
                        <input
                          type="date"
                          value={formData.period_start}
                          onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                          className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Period End</label>
                        <input
                          type="date"
                          value={formData.period_end}
                          onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                          className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tax</label>
                      <input
                        type="text"
                        value={formData.tax.toString()}
                        onChange={(e) => {
                          const cleaned = sanitizeNumberInput(e.target.value);
                          setFormData({ ...formData, tax: cleaned === "" ? 0 : Number(cleaned) });
                        }}
                        className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Notes</label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="text-sm font-medium text-gray-700">Salary Components</label>
                        <button
                          type="button"
                          onClick={addComponent}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Add Component
                        </button>
                      </div>

                      <div className="space-y-3">
                        {components.map((component, index) => (
                          <div key={index} className="flex gap-3 items-center p-3 border rounded-lg">
                            <input
                              type="text"
                              placeholder="Component name"
                              value={component.name}
                              onChange={(e) => updateComponent(index, 'name', e.target.value)}
                              className="flex-1 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <select
                              value={component.type}
                              onChange={(e) => updateComponent(index, 'type', e.target.value)}
                              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="earning">Earning</option>
                              <option value="deduction">Deduction</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Amount"
                              value={component.amount.toString()}
                              onChange={(e) => {
                                const cleaned = sanitizeNumberInput(e.target.value);
                                updateComponent(index, "amount", cleaned === "" ? 0 : Number(cleaned));
                              }}
                              className="w-32 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            {components.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeComponent(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Calculation Summary */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">Salary Calculation</h3>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Basic Salary:</span>
                          <span>{formatCurrency(formData.basic_salary)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Earnings:</span>
                          <span className="text-green-600">+{formatCurrency(calculateTotals().earnings)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Deductions:</span>
                          <span className="text-red-600">-{formatCurrency(calculateTotals().deductions)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax:</span>
                          <span className="text-red-600">-{formatCurrency(formData.tax)}</span>
                        </div>
                        <hr className="my-2" />
                        <div className="flex justify-between font-bold text-lg">
                          <span>Net Salary:</span>
                          <span className="text-blue-600">{formatCurrency(calculateTotals().net)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
                  >
                    {modalMode === 'view' ? 'Close' : 'Cancel'}
                  </button>
                  {modalMode !== 'view' && (
                    <button
                      onClick={handleSave}
                      disabled={processing}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {processing ? 'Saving...' : 'Save Payslip'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Import Modal */}
        {showBulkImportModal && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6">
                <h2 className="text-xl font-bold mb-4">Bulk Import Payslips</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Excel File
                    </label>
                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Note:</strong> Please download the template first to ensure your file has the correct format.
                    </p>
                  </div>

                  <div className="text-sm text-gray-600">
                    <p className="font-medium mb-2">Required columns:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>employee_id (Employee ID)</li>
                      <li>period_start (Date)</li>
                      <li>period_end (Date)</li>
                      <li>basic_salary (Number)</li>
                      <li>tax (Number)</li>
                      <li>notes (Text, optional)</li>
                      <li>components (JSON string)</li>
                    </ul>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowBulkImportModal(false)}
                    className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkImport}
                    disabled={!selectedFile || processing}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {processing ? 'Importing...' : 'Import Payslips'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}