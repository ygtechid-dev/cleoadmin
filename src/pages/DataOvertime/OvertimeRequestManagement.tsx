import React, { useEffect, useState } from "react";

interface OvertimeRequest {
  id: number;
  user_id: number;
  overtime_date: string;
  start_time: string;
  end_time: string;
  reason: string;
  description: string;
  attachment_image: string | null;
  status: 'pending' | 'approved' | 'rejected';
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
  total_hours: number;
  created_at: string;
  updated_at: string;
  users: {
    full_name: string;
    employee_id: string;
  };
  approver?: {
    full_name: string;
  } | null;
}

interface ApiResponse {
  overtime_requests: OvertimeRequest[];
}

export default function OvertimeRequestManagement() {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<OvertimeRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<OvertimeRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [processing, setProcessing] = useState(false);

  // Mock current user - in real app this would come from authentication
  const currentUser = { id: 1, full_name: "Admin User" };

  // Fetch overtime requests from API
  const fetchOvertimeRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('https://api.bumpnqweb.my.id/api/overtime-requests');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ApiResponse = await response.json();
      setOvertimeRequests(data.overtime_requests);
      setFilteredRequests(data.overtime_requests);
    } catch (error) {
      console.error('Error fetching overtime requests:', error);
      setError('Failed to fetch overtime requests. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOvertimeRequests();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    applyFilters(term, statusFilter);
  };

  const handleStatusFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const status = e.target.value;
    setStatusFilter(status);
    applyFilters(searchTerm, status);
  };

  const applyFilters = (term: string, status: string) => {
    let filtered = overtimeRequests.filter(request => {
      const matchesSearch = 
        request.users.full_name.toLowerCase().includes(term) ||
        request.users.employee_id.toLowerCase().includes(term) ||
        request.reason.toLowerCase().includes(term) ||
        (request.description && request.description.toLowerCase().includes(term));
      
      const matchesStatus = status === 'all' || request.status === status;
      
      return matchesSearch && matchesStatus;
    });
    
    setFilteredRequests(filtered);
  };

  const handleDetail = (request: OvertimeRequest) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
  };

  const handleApprovalAction = (request: OvertimeRequest, action: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setActionType(action);
    setRejectionReason("");
    setShowApprovalModal(true);
  };

  const processApproval = async () => {
    if (!selectedRequest || !actionType) return;
    
    try {
      setProcessing(true);
      
      const requestBody = {
        status: actionType === 'approve' ? 'approved' : 'rejected',
        approver_id: currentUser.id,
        rejection_reason: actionType === 'reject' ? rejectionReason : null
      };

      const response = await fetch(`https://api.bumpnqweb.my.id/api/overtime-requests/${selectedRequest.id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update local state
      const updatedRequests = overtimeRequests.map(request => 
        request.id === selectedRequest.id 
          ? { 
              ...request, 
              status: data.overtime_request.status,
              approved_at: data.overtime_request.approved_at,
              approved_by: data.overtime_request.approved_by,
              rejection_reason: data.overtime_request.rejection_reason,
              approver: { full_name: currentUser.full_name }
            }
          : request
      );
      
      setOvertimeRequests(updatedRequests);
      applyFilters(searchTerm, statusFilter);
      
      setShowApprovalModal(false);
      setSelectedRequest(null);
      setActionType(null);
      setRejectionReason("");
      
    } catch (error) {
      console.error('Error processing approval:', error);
      alert('Failed to process the request. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    // Convert 24-hour format to 12-hour format
    const [hours, minutes] = time.split(':');
    const hour12 = parseInt(hours) % 12 || 12;
    const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
    return `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const formatHours = (hours: number) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    
    if (minutes === 0) {
      return `${wholeHours}h`;
    }
    return `${wholeHours}h ${minutes}m`;
  };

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
              onClick={fetchOvertimeRequests}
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
          Overtime Request Management
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage and approve employee overtime requests
        </p>
      </div>

      {/* Controls Section */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <button
          onClick={fetchOvertimeRequests}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
        >
          <i className="fas fa-sync-alt"></i>
          Refresh
        </button>

        <select
          value={statusFilter}
          onChange={handleStatusFilter}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <input
          type="text"
          placeholder="Search by name, employee ID, or reason..."
          value={searchTerm}
          onChange={handleSearch}
          className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        />
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <i className="fas fa-clock text-orange-600 dark:text-orange-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Requests</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{overtimeRequests.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <i className="fas fa-hourglass-half text-yellow-600 dark:text-yellow-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {overtimeRequests.filter(request => request.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <i className="fas fa-check-circle text-green-600 dark:text-green-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Approved</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {overtimeRequests.filter(request => request.status === 'approved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
              <i className="fas fa-times-circle text-red-600 dark:text-red-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Rejected</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {overtimeRequests.filter(request => request.status === 'rejected').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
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
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Hours
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Applied On
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No overtime requests found matching your criteria' 
                      : 'No overtime requests found'}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                          {getInitials(request.users.full_name)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {request.users.full_name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {request.users.employee_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatDate(request.overtime_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatTime(request.start_time)}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        to {formatTime(request.end_time)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatHours(request.total_hours)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 dark:text-white max-w-xs truncate">
                        {request.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getStatusBadge(request.status)}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatDate(request.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors"
                          onClick={() => handleDetail(request)}
                        >
                          Detail
                        </button>
                        {request.status === 'pending' && (
                          <>
                            <button
                              className="px-3 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors"
                              onClick={() => handleApprovalAction(request, 'approve')}
                            >
                              Approve
                            </button>
                            <button
                              className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                              onClick={() => handleApprovalAction(request, 'reject')}
                            >
                              Reject
                            </button>
                          </>
                        )}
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
      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Overtime Request Details</h2>
            
            <div className="space-y-4">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {getInitials(selectedRequest.users.full_name)}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Employee:</span>
                  <div className="text-gray-900 dark:text-white">{selectedRequest.users.full_name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{selectedRequest.users.employee_id}</div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Status:</span>
                  <div className="mt-1">
                    <Badge className={getStatusBadge(selectedRequest.status)}>
                      {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Overtime Date:</span>
                  <div className="text-gray-900 dark:text-white">{formatDate(selectedRequest.overtime_date)}</div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Time Period:</span>
                  <div className="text-gray-900 dark:text-white">
                    {formatTime(selectedRequest.start_time)} - {formatTime(selectedRequest.end_time)}
                  </div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Total Hours:</span>
                  <div className="text-gray-900 dark:text-white font-medium">
                    {formatHours(selectedRequest.total_hours)}
                  </div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Applied On:</span>
                  <div className="text-gray-900 dark:text-white">{formatDate(selectedRequest.created_at)}</div>
                </div>
                
                {selectedRequest.approved_at && (
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {selectedRequest.status === 'approved' ? 'Approved' : 'Processed'} On:
                    </span>
                    <div className="text-gray-900 dark:text-white">{formatDate(selectedRequest.approved_at)}</div>
                  </div>
                )}
              </div>
              
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">Reason:</span>
                <div className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mt-1">
                  {selectedRequest.reason}
                </div>
              </div>
              
              {selectedRequest.description && (
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Description:</span>
                  <div className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mt-1">
                    {selectedRequest.description}
                  </div>
                </div>
              )}
              
              {selectedRequest.rejection_reason && (
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Rejection Reason:</span>
                  <div className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg mt-1">
                    {selectedRequest.rejection_reason}
                  </div>
                </div>
              )}
              
              {selectedRequest.approver && (
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Processed By:</span>
                  <div className="text-gray-900 dark:text-white">{selectedRequest.approver.full_name}</div>
                </div>
              )}
              
              {selectedRequest.attachment_image && (
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Attachment:</span>
                  <div className="mt-2">
                    <img
                      src={`https://api.bumpnqweb.my.id/${selectedRequest.attachment_image}`}
                      alt="Overtime request attachment"
                      className="w-full max-w-xs rounded-lg border border-gray-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => setShowDetailModal(false)}
              >
                Close
              </button>
              {selectedRequest.status === 'pending' && (
                <>
                  <button
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleApprovalAction(selectedRequest, 'approve');
                    }}
                  >
                    Approve
                  </button>
                  <button
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleApprovalAction(selectedRequest, 'reject');
                    }}
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedRequest && actionType && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
              {actionType === 'approve' ? 'Approve' : 'Reject'} Overtime Request
            </h2>
            
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white font-medium">
                  {getInitials(selectedRequest.users.full_name)}
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {selectedRequest.users.full_name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(selectedRequest.overtime_date)} - {formatHours(selectedRequest.total_hours)}
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <strong>Date:</strong> {formatDate(selectedRequest.overtime_date)}
                <br />
                <strong>Time:</strong> {formatTime(selectedRequest.start_time)} - {formatTime(selectedRequest.end_time)} ({formatHours(selectedRequest.total_hours)})
                <br />
                <strong>Reason:</strong> {selectedRequest.reason}
              </div>
            </div>
            
            {actionType === 'reject' && (
              <div className="mb-4">
                <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Rejection Reason *
                </label>
                <textarea
                  id="rejectionReason"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Please provide a reason for rejection..."
                  required
                />
              </div>
            )}
            
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
                onClick={() => {
                  setShowApprovalModal(false);
                  setRejectionReason("");
                }}
                disabled={processing}
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                  actionType === 'approve' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={processApproval}
                disabled={processing || (actionType === 'reject' && !rejectionReason.trim())}
              >
                {processing ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </div>
                ) : (
                  `${actionType === 'approve' ? 'Approve' : 'Reject'} Request`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}