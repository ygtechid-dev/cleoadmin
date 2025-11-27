import React, { useEffect, useState } from "react";

interface Reward {
  id: number;
  name: string;
  category: string;
  description?: string;
  points: number;
  image_url?: string;
  valid_from?: string;
  valid_until?: string;
  redeemed?: boolean;
}

interface ApiResponse {
  success: boolean;
  data: Reward[];
}

export default function RewardsManagement() {
  const [activeTab, setActiveTab] = useState<'barber' | 'cafe'>('barber');
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [filteredRewards, setFilteredRewards] = useState<Reward[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    points: 0,
    image_url: '',
    valid_from: '',
    valid_until: '',
    redeemed: false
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

  const fetchRewards = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const endpoint = activeTab === 'barber' ? 'rewards/barber' : 'rewards/cafe';
      const response = await fetch(`${API_BASE_URL}/${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: ApiResponse = await response.json();
      setRewards(result.data);
      setFilteredRewards(result.data);
      setCategoryFilter("");
      setSearchTerm("");
    } catch (error) {
      console.error('Error fetching rewards:', error);
      setError('Gagal memuat data reward. Silakan periksa koneksi dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, [activeTab]);

  useEffect(() => {
    if (showCreateModal) {
      setImagePreview('');
    }
  }, [showCreateModal]);

  useEffect(() => {
    if (showEditModal && selectedReward?.image_url) {
      setImagePreview(selectedReward.image_url);
    }
  }, [showEditModal, selectedReward]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    applyFilters(term, categoryFilter);
  };

  const handleCategoryFilter = (category: string) => {
    setCategoryFilter(category);
    applyFilters(searchTerm, category);
  };

  const applyFilters = (search: string, category: string) => {
    let filtered = rewards.filter(reward =>
      reward.name.toLowerCase().includes(search) ||
      reward.category.toLowerCase().includes(search) ||
      (reward.description && reward.description.toLowerCase().includes(search))
    );

    if (category) {
      filtered = filtered.filter(reward => reward.category === category);
    }

    setFilteredRewards(filtered);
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
        setFormData(prev => ({ ...prev, image_url: result.fileUrl }));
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

  const handleCreate = async () => {
    if (!formData.name || !formData.category || formData.points <= 0) {
      showError('Nama, kategori, dan poin wajib diisi dengan benar');
      return;
    }

    setIsCreating(true);

    try {
      const endpoint = activeTab === 'barber' ? 'rewards/barber' : 'rewards/cafe';
      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal membuat reward');
      }

      showSuccess('Reward berhasil dibuat!');
      setShowCreateModal(false);
      setFormData({
        name: '',
        category: '',
        description: '',
        points: 0,
        image_url: '',
        valid_from: '',
        valid_until: '',
        redeemed: false
      });
      setImagePreview('');
      fetchRewards();
    } catch (error) {
      console.error("Error creating reward:", error);
      showError(error instanceof Error ? error.message : 'Error membuat reward');
    } finally {
      setIsCreating(false);
    }
  };

  const handleEdit = (reward: Reward) => {
    setSelectedReward(reward);
    setFormData({
      name: reward.name,
      category: reward.category,
      description: reward.description || '',
      points: reward.points,
      image_url: reward.image_url || '',
      valid_from: reward.valid_from || '',
      valid_until: reward.valid_until || '',
      redeemed: reward.redeemed || false
    });
    setImagePreview(reward.image_url || '');
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!selectedReward) return;

    if (!formData.name || !formData.category || formData.points <= 0) {
      showError('Nama, kategori, dan poin wajib diisi dengan benar');
      return;
    }

    setIsUpdating(true);

    try {
      const endpoint = activeTab === 'barber' ? 'rewards/barber' : 'rewards/cafe';
      const response = await fetch(`${API_BASE_URL}/${endpoint}/${selectedReward.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal memperbarui reward');
      }

      showSuccess('Reward berhasil diperbarui!');
      setShowEditModal(false);
      setSelectedReward(null);
      setFormData({
        name: '',
        category: '',
        description: '',
        points: 0,
        image_url: '',
        valid_from: '',
        valid_until: '',
        redeemed: false
      });
      setImagePreview('');
      fetchRewards();
    } catch (error) {
      console.error("Error updating reward:", error);
      showError(error instanceof Error ? error.message : 'Error memperbarui reward');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus reward ini?")) return;

    try {
      const endpoint = activeTab === 'barber' ? 'rewards/barber' : 'rewards/cafe';
      const response = await fetch(`${API_BASE_URL}/${endpoint}/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus reward');
      }

      showSuccess('Reward berhasil dihapus!');
      fetchRewards();
    } catch (error) {
      console.error("Error deleting reward:", error);
      showError(error instanceof Error ? error.message : 'Error menghapus reward');
    }
  };

  const handleDetail = (reward: Reward) => {
    setSelectedReward(reward);
    setShowDetailModal(true);
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Potongan Rambut': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'Facial': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'Voucher': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'Minuman': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'Makanan': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'Diskon': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
    };
    return colors[category] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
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
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const ImageUploadSection = () => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        Image
      </label>
      <div className="space-y-2">
        {(imagePreview || formData.image_url) && (
          <img 
            src={imagePreview || formData.image_url} 
            alt="Preview" 
            className="w-full h-32 object-cover rounded-lg border border-gray-300"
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
          value={formData.image_url} 
          onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} 
          placeholder="Atau masukkan URL langsung"
        />
      </div>
    </div>
  );

  const categories = [...new Set(rewards.map(r => r.category))];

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
            <button onClick={fetchRewards} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Coba Lagi</button>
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Manajemen Reward</h1>
        <p className="text-gray-600 dark:text-gray-400">Kelola reward dan kupon untuk Barber & Cafe</p>
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
        <button onClick={() => setActiveTab('barber')} className={`px-4 py-2 font-medium transition-colors ${activeTab === 'barber' ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}>Barber Rewards</button>
        <button onClick={() => setActiveTab('cafe')} className={`px-4 py-2 font-medium transition-colors ${activeTab === 'cafe' ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}>Cafe Rewards</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button onClick={() => { setFormData({ name: '', category: '', description: '', points: 0, image_url: '', valid_from: '', valid_until: '', redeemed: false }); setImagePreview(''); setShowCreateModal(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">Tambah Reward</button>
        <button onClick={fetchRewards} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium">Refresh</button>
        {categories.length > 0 && (
          <select value={categoryFilter} onChange={(e) => handleCategoryFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white">
            <option value="">Semua Kategori</option>
            {categories.map(cat => (<option key={cat} value={cat}>{cat}</option>))}
          </select>
        )}
        <input type="text" placeholder="Cari reward..." value={searchTerm} onChange={handleSearch} className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Rewards</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredRewards.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Kategori</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{categories.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Points</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{rewards.length > 0 ? Math.round(rewards.reduce((sum, r) => sum + r.points, 0) / rewards.length) : 0}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 shadow-lg">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Reward</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Kategori</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Points</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Validity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
              {filteredRewards.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">{searchTerm || categoryFilter ? 'Tidak ditemukan reward yang sesuai' : 'Tidak ada reward'}</td></tr>
              ) : (
                filteredRewards.map((reward) => (
                  <tr key={reward.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {reward.image_url && (<img src={reward.image_url} alt={reward.name} className="w-12 h-12 rounded-lg object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{reward.name}</div>
                          {reward.description && (<div className="text-xs text-gray-500 dark:text-gray-400 max-w-xs truncate">{reward.description}</div>)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap"><Badge className={getCategoryColor(reward.category)}>{reward.category}</Badge></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-semibold text-gray-900 dark:text-white">{reward.points} pts</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-xs text-gray-600 dark:text-gray-400">{formatDate(reward.valid_from || '')} - {formatDate(reward.valid_until || '')}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors" onClick={() => handleEdit(reward)}>Edit</button>
                        <button className="px-3 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors" onClick={() => handleDetail(reward)}>Detail</button>
                        <button className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors" onClick={() => handleDelete(reward.id)}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Tambah {activeTab === 'barber' ? 'Barber' : 'Cafe'} Reward</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Reward <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label><textarea rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Points <span className="text-red-500">*</span></label><input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.points} onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })} /></div>
              <ImageUploadSection />
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valid From</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.valid_from} onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valid Until</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.valid_until} onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })} /></div>
              </div>
              {activeTab === 'barber' && (
                <div className="flex items-center"><input type="checkbox" id="create-redeemed" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" checked={formData.redeemed} onChange={(e) => setFormData({ ...formData, redeemed: e.target.checked })} /><label htmlFor="create-redeemed" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Redeemed</label></div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowCreateModal(false); setFormData({ name: '', category: '', description: '', points: 0, image_url: '', valid_from: '', valid_until: '', redeemed: false }); setImagePreview(''); }} disabled={isCreating}>Batal</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" onClick={handleCreate} disabled={isCreating}>{isCreating ? 'Membuat...' : 'Buat Reward'}</button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedReward && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Edit Reward</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Reward <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori <span className="text-red-500">*</span></label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label><textarea rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Points <span className="text-red-500">*</span></label><input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.points} onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })} /></div>
              <ImageUploadSection />
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valid From</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.valid_from} onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valid Until</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" value={formData.valid_until} onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })} /></div>
              </div>
              {activeTab === 'barber' && (
                <div className="flex items-center"><input type="checkbox" id="edit-redeemed" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" checked={formData.redeemed} onChange={(e) => setFormData({ ...formData, redeemed: e.target.checked })} /><label htmlFor="edit-redeemed" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Redeemed</label></div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowEditModal(false); setSelectedReward(null); setFormData({ name: '', category: '', description: '', points: 0, image_url: '', valid_from: '', valid_until: '', redeemed: false }); setImagePreview(''); }} disabled={isUpdating}>Batal</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" onClick={handleUpdate} disabled={isUpdating}>{isUpdating ? 'Memperbarui...' : 'Perbarui'}</button>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedReward && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-800">
            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Detail Reward</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {selectedReward.image_url && (<img src={selectedReward.image_url} alt={selectedReward.name} className="w-full h-48 object-cover rounded-lg mb-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />)}
                <div className="space-y-3">
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">ID:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedReward.id}</span></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Nama:</span><span className="ml-2 text-gray-900 dark:text-white">{selectedReward.name}</span></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Kategori:</span><div className="mt-1"><Badge className={getCategoryColor(selectedReward.category)}>{selectedReward.category}</Badge></div></div>
                  <div><span className="font-medium text-gray-700 dark:text-gray-300">Points:</span><span className="ml-2 text-lg font-bold text-gray-900 dark:text-white">{selectedReward.points} pts</span></div>
                </div>
              </div>
              <div className="space-y-3">
                {selectedReward.description && (<div><span className="font-medium text-gray-700 dark:text-gray-300">Deskripsi:</span><div className="mt-1 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">{selectedReward.description}</div></div>)}
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Valid From:</span><span className="ml-2 text-gray-900 dark:text-white">{formatDate(selectedReward.valid_from || '')}</span></div>
                <div><span className="font-medium text-gray-700 dark:text-gray-300">Valid Until:</span><span className="ml-2 text-gray-900 dark:text-white">{formatDate(selectedReward.valid_until || '')}</span></div>
                {selectedReward.redeemed !== undefined && (<div><span className="font-medium text-gray-700 dark:text-gray-300">Status:</span><div className="mt-1"><Badge className={selectedReward.redeemed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{selectedReward.redeemed ? 'Redeemed' : 'Available'}</Badge></div></div>)}
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500" onClick={() => { setShowDetailModal(false); setSelectedReward(null); }}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}