import React, { useEffect, useState } from "react";

interface Capster {
  id: number;
  name: string;
  phone: string;
  specialization: string;
  experience_years: number;
  rating: number;
  photo_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  outlets?: Array<{
    id: number;
    name: string;
    address: string;
    is_active: boolean;
  }>;
  total_outlets?: number;
}

interface Outlet {
  id: number;
  name: string;
  address: string;
  is_active: boolean;
}

interface ApiResponse {
  success: boolean;
  data: Capster[];
}

export default function CapsterManagement() {
  const [capsters, setCapsters] = useState<Capster[]>([]);
  const [filteredCapsters, setFilteredCapsters] = useState<Capster[]>([]);
  const [selectedCapster, setSelectedCapster] = useState<Capster | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  // Outlet states
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [selectedOutlets, setSelectedOutlets] = useState<number[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    specialization: '',
    experience_years: 0,
    rating: 0,
    photo_url: '',
    is_active: true
  });

  const API_BASE_URL = 'https://api.cleobarbercoffee.id/api';

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const showError = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(null), 3000);
  };

  // Fetch outlets
  const fetchOutlets = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/outlets?is_active=true`);
      const result = await response.json();
      
      if (result.success && result.data) {
        setOutlets(result.data);
      }
    } catch (error) {
      console.error('Error fetching outlets:', error);
    }
  };

  const fetchCapsters = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/capsters`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: ApiResponse = await response.json();
      setCapsters(result.data);
      setFilteredCapsters(result.data);
      setStatusFilter("");
      setSearchTerm("");
    } catch (error) {
      console.error('Error fetching capsters:', error);
      setError('Gagal memuat data capster. Silakan periksa koneksi dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCapsters();
    fetchOutlets();
  }, []);

  useEffect(() => {
    if (showCreateModal) {
      setImagePreview('');
      setSelectedOutlets([]);
    }
  }, [showCreateModal]);

  useEffect(() => {
    if (showEditModal && selectedCapster) {
      setImagePreview(selectedCapster.photo_url || '');
      // Set selected outlets jika ada
      if (selectedCapster.outlets) {
        setSelectedOutlets(selectedCapster.outlets.map(o => o.id));
      }
    }
  }, [showEditModal, selectedCapster]);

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
    let filtered = capsters.filter(capster =>
      capster.name.toLowerCase().includes(search) ||
      capster.phone.includes(search) ||
      capster.specialization.toLowerCase().includes(search)
    );

    if (status === 'active') {
      filtered = filtered.filter(capster => capster.is_active === true);
    } else if (status === 'inactive') {
      filtered = filtered.filter(capster => capster.is_active === false);
    }

    setFilteredCapsters(filtered);
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('photo', file);
      
      const response = await fetch('https://ygtechdev.my.id/upload', {
        method: 'POST',
        body: uploadFormData,
      });
      
      if (!response.ok) {
        throw new Error('Upload gagal');
      }
      
      const result = await response.json();
      
      if (result.fileUrl) {
        setFormData(prev => ({ ...prev, photo_url: result.fileUrl }));
        setImagePreview(result.fileUrl);
        showSuccess('Gambar berhasil diupload!');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      showError('Gagal upload gambar. Silakan coba lagi.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleOutletToggle = (outletId: number) => {
    setSelectedOutlets(prev => {
      if (prev.includes(outletId)) {
        return prev.filter(id => id !== outletId);
      } else {
        return [...prev, outletId];
      }
    });
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.phone || !formData.specialization) {
      showError('Nama, telepon, dan spesialisasi wajib diisi');
      return;
    }

    setIsCreating(true);

    try {
      const payload = {
        ...formData,
        outlet_ids: selectedOutlets
      };

      const response = await fetch(`${API_BASE_URL}/capsters`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal membuat capster');
      }

      showSuccess('Capster berhasil ditambahkan!');
      setShowCreateModal(false);
      setFormData({
        name: '',
        phone: '',
        specialization: '',
        experience_years: 0,
        rating: 0,
        photo_url: '',
        is_active: true
      });
      setImagePreview('');
      setSelectedOutlets([]);
      fetchCapsters();
    } catch (error) {
      console.error("Error creating capster:", error);
      showError(error instanceof Error ? error.message : 'Error membuat capster');
    } finally {
      setIsCreating(false);
    }
  };

  const handleEdit = async (capster: Capster) => {
    try {
      // Fetch detail capster dengan outlets
      const response = await fetch(`${API_BASE_URL}/capsters/${capster.id}`);
      const result = await response.json();
      
      if (result.success && result.data) {
        setSelectedCapster(result.data);
        setFormData({
          name: result.data.name,
          phone: result.data.phone,
          specialization: result.data.specialization,
          experience_years: result.data.experience_years,
          rating: result.data.rating,
          photo_url: result.data.photo_url || '',
          is_active: result.data.is_active
        });
        setImagePreview(result.data.photo_url || '');
        
        // Set selected outlets
        if (result.data.outlets) {
          setSelectedOutlets(result.data.outlets.map((o: Outlet) => o.id));
        }
        
        setShowEditModal(true);
      }
    } catch (error) {
      console.error("Error fetching capster detail:", error);
      showError('Gagal memuat detail capster');
    }
  };

  const handleUpdate = async () => {
    if (!selectedCapster) return;

    if (!formData.name || !formData.phone || !formData.specialization) {
      showError('Nama, telepon, dan spesialisasi wajib diisi');
      return;
    }

    setIsUpdating(true);

    try {
      const payload = {
        ...formData,
        outlet_ids: selectedOutlets
      };

      const response = await fetch(`${API_BASE_URL}/capsters/${selectedCapster.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal memperbarui capster');
      }

      showSuccess('Capster berhasil diperbarui!');
      setShowEditModal(false);
      setSelectedCapster(null);
      setFormData({
        name: '',
        phone: '',
        specialization: '',
        experience_years: 0,
        rating: 0,
        photo_url: '',
        is_active: true
      });
      setImagePreview('');
      setSelectedOutlets([]);
      fetchCapsters();
    } catch (error) {
      console.error("Error updating capster:", error);
      showError(error instanceof Error ? error.message : 'Error memperbarui capster');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus capster ini?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/capsters/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus capster');
      }

      showSuccess('Capster berhasil dihapus!');
      fetchCapsters();
    } catch (error) {
      console.error("Error deleting capster:", error);
      showError(error instanceof Error ? error.message : 'Error menghapus capster');
    }
  };

  const handleDetail = async (capster: Capster) => {
    try {
      // Fetch detail capster dengan outlets
      const response = await fetch(`${API_BASE_URL}/capsters/${capster.id}`);
      const result = await response.json();
      
      if (result.success && result.data) {
        setSelectedCapster(result.data);
        setShowDetailModal(true);
      }
    } catch (error) {
      console.error("Error fetching capster detail:", error);
      showError('Gagal memuat detail capster');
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

  const ImageUploadSection = () => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        Foto
      </label>
      <div className="space-y-2">
        {(imagePreview || formData.photo_url) && (
          <img 
            src={imagePreview || formData.photo_url} 
            alt="Preview" 
            className="w-32 h-32 object-cover rounded-lg border border-gray-300"
          />
        )}
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload(file);
            }}
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            disabled={uploadingImage}
          />
          {uploadingImage && (
            <div className="flex items-center px-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
            </div>
          )}
        </div>
        <input 
          type="text" 
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" 
          value={formData.photo_url} 
          onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })} 
          placeholder="Atau masukkan URL langsung"
        />
      </div>
    </div>
  );

  const OutletSelectionSection = () => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Pilih Outlet
      </label>
      <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
        {outlets.length === 0 ? (
          <p className="text-sm text-gray-500">Tidak ada outlet tersedia</p>
        ) : (
          outlets.map((outlet) => (
            <div key={outlet.id} className="flex items-center">
              <input
                type="checkbox"
                id={`outlet-${outlet.id}`}
                checked={selectedOutlets.includes(outlet.id)}
                onChange={() => handleOutletToggle(outlet.id)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label 
                htmlFor={`outlet-${outlet.id}`}
                className="ml-2 text-sm text-gray-900 dark:text-white cursor-pointer"
              >
                {outlet.name}
                <span className="text-xs text-gray-500 ml-1">({outlet.address})</span>
              </label>
            </div>
          ))
        )}
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {selectedOutlets.length} outlet dipilih
      </p>
    </div>
  );

  const activeCount = capsters.filter(c => c.is_active).length;
  const inactiveCount = capsters.filter(c => !c.is_active).length;
  const avgRating = capsters.length > 0 ? (capsters.reduce((sum, c) => sum + c.rating, 0) / capsters.length).toFixed(1) : 0;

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
            <button onClick={fetchCapsters} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Coba Lagi</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">{successMessage}</div>
      )}
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg">{errorMessage}</div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Manajemen Capster</h1>
        <p className="text-gray-600 dark:text-gray-400">Kelola data capster barbershop</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button onClick={() => { setFormData({ name: '', phone: '', specialization: '', experience_years: 0, rating: 0, photo_url: '', is_active: true }); setImagePreview(''); setSelectedOutlets([]); setShowCreateModal(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">Tambah Capster</button>
        <button onClick={fetchCapsters} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium">Refresh</button>
        <select value={statusFilter} onChange={(e) => handleStatusFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white">
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Tidak Aktif</option>
        </select>
        <input type="text" placeholder="Cari capster..." value={searchTerm} onChange={handleSearch} className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Capster</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredCapsters.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Aktif / Tidak Aktif</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeCount} / {inactiveCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Rating</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgRating} ⭐</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 shadow-lg">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Capster</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Kontak</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Spesialisasi</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Pengalaman</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Outlets</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
              {filteredCapsters.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">{searchTerm || statusFilter ? 'Tidak ditemukan capster yang sesuai' : 'Tidak ada capster'}</td></tr>
              ) : (
                filteredCapsters.map((capster) => (
                  <tr key={capster.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {capster.photo_url && (<img src={capster.photo_url} alt={capster.name} className="w-12 h-12 rounded-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{capster.name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900 dark:text-white">{capster.phone}</div></td>
                    <td className="px-6 py-4"><div className="text-sm text-gray-900 dark:text-white">{capster.specialization}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900 dark:text-white">{capster.experience_years} tahun</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-semibold text-gray-900 dark:text-white">{capster.rating} ⭐</div></td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {capster.total_outlets || 0} outlets
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap"><Badge className={capster.is_active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}>{capster.is_active ? 'Aktif' : 'Tidak Aktif'}</Badge></td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors" onClick={() => handleEdit(capster)}>Edit</button>
                        <button className="px-3 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors" onClick={() => handleDetail(capster)}>Detail</button>
                        <button className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors" onClick={() => handleDelete(capster.id)}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Tambah Capster</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telepon <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Spesialisasi <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} placeholder="contoh: Fade, Pompadour" /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pengalaman (tahun)</label><input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.experience_years} onChange={(e) => setFormData({ ...formData, experience_years: parseInt(e.target.value) || 0 })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label><input type="number" min="0" max="5" step="0.1" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 0 })} /></div>
              <ImageUploadSection />
              <OutletSelectionSection />
              <div className="flex items-center"><input type="checkbox" id="create-active" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} /><label htmlFor="create-active" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Aktif</label></div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowCreateModal(false); setFormData({ name: '', phone: '', specialization: '', experience_years: 0, rating: 0, photo_url: '', is_active: true }); setImagePreview(''); setSelectedOutlets([]); }} disabled={isCreating}>Batal</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" onClick={handleCreate} disabled={isCreating}>{isCreating ? 'Membuat...' : 'Buat Capster'}</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedCapster && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Edit Capster</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telepon <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Spesialisasi <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} placeholder="contoh: Fade, Pompadour" /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pengalaman (tahun)</label><input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.experience_years} onChange={(e) => setFormData({ ...formData, experience_years: parseInt(e.target.value) || 0 })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label><input type="number" min="0" max="5" step="0.1" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 0 })} /></div>
              <ImageUploadSection />
              <OutletSelectionSection />
              <div className="flex items-center"><input type="checkbox" id="edit-active" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} /><label htmlFor="edit-active" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Aktif</label></div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowEditModal(false); setSelectedCapster(null); setFormData({ name: '', phone: '', specialization: '', experience_years: 0, rating: 0, photo_url: '', is_active: true }); setImagePreview(''); setSelectedOutlets([]); }} disabled={isUpdating}>Batal</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" onClick={handleUpdate} disabled={isUpdating}>{isUpdating ? 'Memperbarui...' : 'Perbarui'}</button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {showDetailModal && selectedCapster && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Detail Capster</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {selectedCapster.photo_url && (<img src={selectedCapster.photo_url} alt={selectedCapster.name} className="w-full h-48 object-cover rounded-lg mb-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
                <div className="space-y-3">
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">ID:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedCapster.id}</span></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Nama:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedCapster.name}</span></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Telepon:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedCapster.phone}</span></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Spesialisasi:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedCapster.specialization}</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Pengalaman:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedCapster.experience_years} tahun</span></div>
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Rating:</span><span className="ml-2 text-lg font-bold text-gray-900 dark:text-white">{selectedCapster.rating} ⭐</span></div>
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Status:</span><div className="mt-1"><Badge className={selectedCapster.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{selectedCapster.is_active ? 'Aktif' : 'Tidak Aktif'}</Badge></div></div>
                
                {/* Outlets */}
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Outlets:</span>
                  <div className="mt-2 space-y-1">
                    {selectedCapster.outlets && selectedCapster.outlets.length > 0 ? (
                      selectedCapster.outlets.map((outlet) => (
                        <div key={outlet.id} className="flex items-center gap-2">
                          <Badge className="bg-blue-100 text-blue-800">{outlet.name}</Badge>
                          {outlet.is_active && <span className="text-xs text-green-600">✓ Active</span>}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">Belum ada outlet</p>
                    )}
                  </div>
                </div>

                <div><span className="font-medium text-gray-700 dark:text-gray-300">Created At:</span><div className="text-gray-900 dark:text-white text-sm mt-1">{new Date(selectedCapster.created_at).toLocaleString('id-ID')}</div></div>
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Updated At:</span><div className="text-gray-900 dark:text-white text-sm mt-1">{new Date(selectedCapster.updated_at).toLocaleString('id-ID')}</div></div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowDetailModal(false); setSelectedCapster(null); }}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}