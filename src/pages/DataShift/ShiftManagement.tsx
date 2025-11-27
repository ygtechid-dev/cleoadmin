import React, { useEffect, useState } from "react";

interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  description: string;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

interface User {
  id: number;
  full_name: string;
  employee_id: string;
}

interface ShiftSchedule {
  id: number;
  shift_date: string;
  status: 'active' | 'inactive';
  users: User;
  shifts: Shift;
}

interface ApiShiftsResponse {
  shifts: Shift[];
}

interface ApiSchedulesResponse {
  shift_schedules: ShiftSchedule[];
}

interface ApiUsersResponse {
  users: User[];
}

export default function ShiftManagement() {
  // State untuk shifts
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [schedules, setSchedules] = useState<ShiftSchedule[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // State untuk UI
  const [activeTab, setActiveTab] = useState<'schedules' | 'shifts'>('schedules');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State untuk modals
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<ShiftSchedule | null>(null);
  
  // State untuk form
  const [shiftForm, setShiftForm] = useState({
    name: '',
    start_time: '',
    end_time: '',
    description: '',
    is_active: true
  });
  
  const [scheduleForm, setScheduleForm] = useState({
    user_id: '',
    shift_id: '',
    shift_date: '',
    status: 'active' as 'active' | 'inactive'
  });
  
  // State untuk filter
  const [dateFilter, setDateFilter] = useState({
    start_date: '',
    end_date: ''
  });
  
  // State untuk upload Excel
  const [searchEmployee, setSearchEmployee] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProcessing, setUploadProcessing] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message: string;
    count?: number;
  } | null>(null);
  
  const [processing, setProcessing] = useState(false);

  // Base URL untuk API - sesuaikan dengan domain
  const API_BASE = 'https://api.bumpnqweb.my.id';

  // Fetch data
  const fetchShifts = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/shifts`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: ApiShiftsResponse = await response.json();
      setShifts(data.shifts);
    } catch (error) {
      console.error('Error fetching shifts:', error);
      setError('Failed to fetch shifts');
    }
  };

  const fetchSchedules = async () => {
    try {
      let url = `${API_BASE}/api/shift-schedules`;
      const params = new URLSearchParams();
      
      if (dateFilter.start_date) params.append('start_date', dateFilter.start_date);
      if (dateFilter.end_date) params.append('end_date', dateFilter.end_date);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: ApiSchedulesResponse = await response.json();
      setSchedules(data.shift_schedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError('Failed to fetch schedules');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/users?limit=100`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: ApiUsersResponse = await response.json();
      setUsers(data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users');
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([fetchShifts(), fetchSchedules(), fetchUsers()]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [dateFilter]);

  // Handle shift operations
  const handleSaveShift = async () => {
    if (!shiftForm.name || !shiftForm.start_time || !shiftForm.end_time) {
      alert('Please fill in all required fields');
      return;
    }

    setProcessing(true);
    
    try {
      const url = editingShift 
        ? `${API_BASE}/api/shifts/${editingShift.id}`
        : `${API_BASE}/api/shifts`;
      
      const method = editingShift ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...shiftForm,
          is_active: shiftForm.is_active
        })
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      await fetchShifts();
      setShowShiftModal(false);
      resetShiftForm();
      
    } catch (error) {
      console.error('Error saving shift:', error);
      alert('Failed to save shift');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteShift = async (shiftId: number) => {
    if (!confirm('Are you sure you want to delete this shift?')) return;

    try {
      const response = await fetch(`${API_BASE}/api/shifts/${shiftId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      await fetchShifts();
    } catch (error) {
      console.error('Error deleting shift:', error);
      alert('Failed to delete shift');
    }
  };

  // Handle schedule operations
  const handleSaveSchedule = async () => {
    if (!scheduleForm.user_id || !scheduleForm.shift_id || !scheduleForm.shift_date) {
      alert('Please fill in all required fields');
      return;
    }

    setProcessing(true);
    
    try {
      const url = editingSchedule 
        ? `${API_BASE}/api/shift-schedules/${editingSchedule.id}`
        : `${API_BASE}/api/shift-schedules`;
      
      const method = editingSchedule ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(scheduleForm)
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      await fetchSchedules();
      setShowScheduleModal(false);
      resetScheduleForm();
      
    } catch (error) {
      console.error('Error saving schedule:', error);
      alert('Failed to save schedule');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;

    try {
      const response = await fetch(`${API_BASE}/api/shift-schedules/${scheduleId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      await fetchSchedules();
    } catch (error) {
      console.error('Error deleting schedule:', error);
      alert('Failed to delete schedule');
    }
  };

  // Handle bulk upload
  const handleBulkUpload = async () => {
    if (!uploadFile) {
      alert('Please select a file to upload');
      return;
    }

    setUploadProcessing(true);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      const response = await fetch(`${API_BASE}/api/shift-schedules/bulk-insert`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      setUploadResult({
        success: true,
        message: result.message,
        count: result.count
      });

      // Refresh schedules data
      await fetchSchedules();
      
      // Reset form
      setUploadFile(null);
      
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadResult({
        success: false,
        message: error instanceof Error ? error.message : 'Upload failed'
      });
    } finally {
      setUploadProcessing(false);
    }
  };

  // Download Excel template
  const downloadTemplate = () => {
    // Create sample data for template
    const templateData = [
      {
        user_id: 1,
        shift_id: 1,
        shift_date: '2024-01-15',
        status: 'active'
      },
      {
        user_id: 2,
        shift_id: 2,
        shift_date: '2024-01-15',
        status: 'active'
      }
    ];

    // Convert to CSV format (simpler than Excel for template)
    const headers = ['user_id', 'shift_id', 'shift_date', 'status'];
    const csvContent = [
      headers.join(','),
      ...templateData.map(row => headers.map(header => row[header as keyof typeof row]).join(','))
    ].join('\n');

    // Create and download blob
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shift_schedule_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // Form helpers
  const resetShiftForm = () => {
    setShiftForm({
      name: '',
      start_time: '',
      end_time: '',
      description: '',
      is_active: true
    });
    setEditingShift(null);
  };

  const resetScheduleForm = () => {
    setScheduleForm({
      user_id: '',
      shift_id: '',
      shift_date: '',
      status: 'active'
    });
    setEditingSchedule(null);
  };

  const openShiftModal = (shift?: Shift) => {
    if (shift) {
      console.log('Editing shift:', shift); // Debug log
      setEditingShift(shift);
      setShiftForm({
        name: shift.name,
        start_time: shift.start_time,
        end_time: shift.end_time,
        description: shift.description || '',
        is_active: shift.is_active ?? true
      });
    } else {
      console.log('Creating new shift'); // Debug log
      resetShiftForm();
    }
    setShowShiftModal(true);
  };

  const openScheduleModal = (schedule?: ShiftSchedule) => {
    if (schedule) {
      setEditingSchedule(schedule);
      setScheduleForm({
        user_id: schedule.users.id.toString(),
        shift_id: schedule.shifts.id.toString(),
        shift_date: schedule.shift_date,
        status: schedule.status
      });
    } else {
      resetScheduleForm();
    }
    setShowScheduleModal(true);
  };

  // Utility functions
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour12 = parseInt(hours) % 12 || 12;
    const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
    return `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusBadge = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
    children, 
    className = "" 
  }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-20">
          <div className="text-center">
            <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Data</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <button
              onClick={fetchAllData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Shift Management
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage employee shifts and schedules
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <nav className="flex space-x-8 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('schedules')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'schedules'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-calendar-alt mr-2"></i>
            Shift Schedules
          </button>
          <button
            onClick={() => setActiveTab('shifts')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'shifts'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-clock mr-2"></i>
            Master Shifts
          </button>
        </nav>
      </div>

      {/* Shift Schedules Tab */}
      {activeTab === 'schedules' && (
        <div>
          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <button
              onClick={() => openScheduleModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <i className="fas fa-plus"></i>
              Add Schedule
            </button>

            <button
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
            >
              <i className="fas fa-upload"></i>
              Bulk Upload
            </button>

            <button
              onClick={fetchSchedules}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium flex items-center gap-2"
            >
              <i className="fas fa-sync-alt"></i>
              Refresh
            </button>

            <div className="flex gap-2">
              <input
                type="date"
                value={dateFilter.start_date}
                onChange={(e) => setDateFilter(prev => ({ ...prev, start_date: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              />
              <input
                type="date"
                value={dateFilter.end_date}
                onChange={(e) => setDateFilter(prev => ({ ...prev, end_date: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              />
            </div>
          </div>

          {/* Schedules Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 shadow-lg">
            <div className="max-w-full overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Shift
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {schedules.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                        No shift schedules found
                      </td>
                    </tr>
                  ) : (
                    schedules.map((schedule) => (
                      <tr key={schedule.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                              {getInitials(schedule.users.full_name)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {schedule.users.full_name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {schedule.users.employee_id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {formatDate(schedule.shift_date)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {schedule.shifts.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {formatTime(schedule.shifts.start_time)}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            to {formatTime(schedule.shifts.end_time)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge className={getStatusBadge(schedule.status)}>
                            {schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button
                              className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors"
                              onClick={() => openScheduleModal(schedule)}
                            >
                              Edit
                            </button>
                            <button
                              className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                              onClick={() => handleDeleteSchedule(schedule.id)}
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
        </div>
      )}

      {/* Master Shifts Tab */}
      {activeTab === 'shifts' && (
        <div>
          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <button
              onClick={() => openShiftModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <i className="fas fa-plus"></i>
              Add Shift
            </button>

            <button
              onClick={fetchShifts}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium flex items-center gap-2"
            >
              <i className="fas fa-sync-alt"></i>
              Refresh
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <i className="fas fa-clock text-blue-600 dark:text-blue-400"></i>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Shifts</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{shifts.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <i className="fas fa-calendar-check text-green-600 dark:text-green-400"></i>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Schedules</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {schedules.filter(s => s.status === 'active').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <i className="fas fa-users text-purple-600 dark:text-purple-400"></i>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Employees</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{users.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Shifts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shifts.map((shift) => (
              <div key={shift.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {shift.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Shift #{shift.id}
                        </p>
                        <Badge className={shift.is_active !== false ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}>
                          {shift.is_active !== false ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <i className="fas fa-play-circle text-green-500 text-sm"></i>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Start:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatTime(shift.start_time)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <i className="fas fa-stop-circle text-red-500 text-sm"></i>
                    <span className="text-sm text-gray-600 dark:text-gray-400">End:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatTime(shift.end_time)}
                    </span>
                  </div>
                  
                  {shift.description && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {shift.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      <div>Assigned: {schedules.filter(s => s.shifts.id === shift.id).length} times</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-1"
                        onClick={() => {
                          console.log('Edit button clicked for shift:', shift.id);
                          openShiftModal(shift);
                        }}
                      >
                        <i className="fas fa-edit text-xs"></i>
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors flex items-center gap-1"
                        onClick={() => {
                          console.log('Delete button clicked for shift:', shift.id);
                          handleDeleteShift(shift.id);
                        }}
                      >
                        <i className="fas fa-trash text-xs"></i>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {shifts.length === 0 && (
            <div className="text-center py-12">
              <i className="fas fa-clock text-gray-400 text-4xl mb-4"></i>
              <p className="text-gray-500 dark:text-gray-400">No shifts found. Create your first shift to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Shift Modal */}
      {showShiftModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
              {editingShift ? 'Edit Shift' : 'Add New Shift'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Shift Name *
                </label>
                <input
                  type="text"
                  value={shiftForm.name}
                  onChange={(e) => setShiftForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="e.g., Morning Shift"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  value={shiftForm.start_time}
                  onChange={(e) => setShiftForm(prev => ({ ...prev, start_time: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  value={shiftForm.end_time}
                  onChange={(e) => setShiftForm(prev => ({ ...prev, end_time: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={shiftForm.description}
                  onChange={(e) => setShiftForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  rows={3}
                  placeholder="Optional description"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={shiftForm.is_active}
                  onChange={(e) => setShiftForm(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                  Active Shift
                </label>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => {
                  setShowShiftModal(false);
                  resetShiftForm();
                }}
                disabled={processing}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors ${
                  processing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handleSaveShift}
                disabled={processing}
              >
                {processing ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {editingShift ? 'Updating...' : 'Creating...'}
                  </div>
                ) : (
                  editingShift ? 'Update Shift' : 'Create Shift'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
              {editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}
            </h2>
            
            <div className="space-y-4">
       <div>
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
    Employee *
  </label>
  <div className="relative">
    {/* Input pencarian */}
    <input
      type="text"
      value={searchEmployee}
      onChange={(e) => {
        setSearchEmployee(e.target.value);
        setScheduleForm(prev => ({ ...prev, user_id: '' })); // reset id dulu kalau sedang ngetik
      }}
      placeholder="Search employee by name or ID"
      className="w-full px-3 py-2 border border-gray-300 rounded-md 
        focus:ring-2 focus:ring-blue-500 focus:border-transparent
        dark:bg-gray-700 dark:border-gray-600 dark:text-white"
    />

    {/* Dropdown hasil search */}
    {searchEmployee && (
      <div className="absolute z-10 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md max-h-40 overflow-y-auto shadow-lg">
        {users
          .filter(u =>
            u.full_name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
            u.employee_id.toLowerCase().includes(searchEmployee.toLowerCase())
          )
          .map((user) => (
            <div
              key={user.id}
              onClick={() => {
                setScheduleForm(prev => ({ ...prev, user_id: user.id.toString() }));
                setSearchEmployee(user.full_name); // tampilkan nama di input
              }}
              className="px-3 py-2 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-600 dark:hover:text-white"
            >
              {user.full_name} <span className="text-gray-500">({user.employee_id})</span>
            </div>
          ))}
        {users.filter(u =>
          u.full_name.toLowerCase().includes(searchEmployee.toLowerCase()) ||
          u.employee_id.toLowerCase().includes(searchEmployee.toLowerCase())
        ).length === 0 && (
          <div className="px-3 py-2 text-gray-500 dark:text-gray-400">
            No employees found
          </div>
        )}
      </div>
    )}
  </div>
</div>


              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Shift *
                </label>
                <select
                  value={scheduleForm.shift_id}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, shift_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select Shift</option>
                  {shifts.filter(shift => shift.is_active !== false).map((shift) => (
                    <option key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({formatTime(shift.start_time)} - {formatTime(shift.end_time)})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={scheduleForm.shift_date}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, shift_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={scheduleForm.status}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => {
                  setShowScheduleModal(false);
                  resetScheduleForm();
                }}
                disabled={processing}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors ${
                  processing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handleSaveSchedule}
                disabled={processing}
              >
                {processing ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {editingSchedule ? 'Updating...' : 'Creating...'}
                  </div>
                ) : (
                  editingSchedule ? 'Update Schedule' : 'Create Schedule'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Excel Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
              Bulk Upload Shift Schedules
            </h2>
            
            {!uploadResult && (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                  <div className="flex items-start">
                    <i className="fas fa-info-circle text-blue-500 mt-0.5 mr-3"></i>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      <p className="font-medium mb-1">Upload Requirements:</p>
                      <ul className="text-xs space-y-1">
                        <li>• File format: Excel (.xlsx) or CSV (.csv)</li>
                        <li>• Required columns: user_id, shift_id, shift_date</li>
                        <li>• Optional column: status (default: active)</li>
                        <li>• Date format: YYYY-MM-DD</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select File *
                  </label>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setUploadFile(file || null);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={downloadTemplate}
                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center gap-1"
                  >
                    <i className="fas fa-download text-xs"></i>
                    Download Template
                  </button>
                  
                  {uploadFile && (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {uploadFile.name}
                    </span>
                  )}
                </div>
              </div>
            )}

            {uploadResult && (
              <div className={`p-4 rounded-lg ${
                uploadResult.success 
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700' 
                  : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700'
              }`}>
                <div className="flex items-start">
                  <i className={`${
                    uploadResult.success ? 'fas fa-check-circle text-green-500' : 'fas fa-exclamation-circle text-red-500'
                  } mt-0.5 mr-3`}></i>
                  <div>
                    <p className={`font-medium ${
                      uploadResult.success ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                    }`}>
                      {uploadResult.success ? 'Upload Successful!' : 'Upload Failed'}
                    </p>
                    <p className={`text-sm ${
                      uploadResult.success ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {uploadResult.message}
                      {uploadResult.count && ` (${uploadResult.count} records processed)`}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFile(null);
                  setUploadResult(null);
                }}
                disabled={uploadProcessing}
              >
                {uploadResult ? 'Close' : 'Cancel'}
              </button>
              
              {!uploadResult && (
                <button
                  type="button"
                  className={`px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors ${
                    uploadProcessing || !uploadFile ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={handleBulkUpload}
                  disabled={uploadProcessing || !uploadFile}
                >
                  {uploadProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Uploading...
                    </div>
                  ) : (
                    <>
                      <i className="fas fa-upload mr-2"></i>
                      Upload File
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}