import React, { useEffect, useState } from "react";

interface Config {
  id: number;
  config_key: string;
  config_value: number;
  description: string;
  created_at: string;
  updated_at: string;
}

export default function MembershipConfig() {
  const [configs, setConfigs] = useState<Config[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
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

  const fetchConfigs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/membership-config`);
      const result = await response.json();
      
      console.log('API Response:', result);
      
      if (result.success && result.data) {
        setConfigs(result.data);
      } else if (Array.isArray(result)) {
        setConfigs(result);
      } else {
        showError('Format data tidak sesuai');
      }
    } catch (error) {
      console.error('Error fetching configs:', error);
      showError('Gagal memuat konfigurasi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleUpdate = async (key: string, value: number) => {
    try {
      setSaving(key);
      const response = await fetch(`${API_BASE_URL}/membership-config/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config_value: value }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal memperbarui konfigurasi');
      }

      showSuccess('Konfigurasi berhasil diperbarui!');
      fetchConfigs();
    } catch (error) {
      console.error('Error updating config:', error);
      showError(error instanceof Error ? error.message : 'Error memperbarui konfigurasi');
    } finally {
      setSaving(null);
    }
  };

  const handleValueChange = (key: string, newValue: number) => {
    setConfigs(configs.map(c => 
      c.config_key === key ? { ...c, config_value: newValue } : c
    ));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const getConfigIcon = (key: string) => {
    if (key.includes('transaction')) return '💰';
    if (key.includes('fee')) return '💳';
    if (key.includes('discount')) return '🎁';
    return '⚙️';
  };

  const getConfigCategory = (key: string) => {
    if (key.includes('transaction') || key.includes('fee')) return 'registration';
    if (key.includes('discount')) return 'discount';
    return 'other';
  };

  const registrationConfigs = configs.filter(c => getConfigCategory(c.config_key) === 'registration');
  const discountConfigs = configs.filter(c => getConfigCategory(c.config_key) === 'discount');

  console.log('All Configs:', configs);
  console.log('Registration Configs:', registrationConfigs);
  console.log('Discount Configs:', discountConfigs);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <span>✕</span>
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Konfigurasi Membership
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Kelola pengaturan registrasi dan benefit membership
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90 mb-1">Total Konfigurasi</div>
          <div className="text-3xl font-bold">{configs.length}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90 mb-1">Pengaturan Registrasi</div>
          <div className="text-3xl font-bold">{registrationConfigs.length}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-4 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90 mb-1">Level Diskon</div>
          <div className="text-3xl font-bold">{discountConfigs.length}</div>
        </div>
      </div>

      {/* Registration Settings */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>💳</span>
          <span>Pengaturan Registrasi</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registrationConfigs.map((config) => (
            <div key={config.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{getConfigIcon(config.config_key)}</span>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {config.config_key.split('_').map(word => 
                          word.charAt(0).toUpperCase() + word.slice(1)
                        ).join(' ')}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {config.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Nilai Saat Ini</div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(config.config_value)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Ubah Nilai
                    </label>
                    <input
                      type="number"
                      value={config.config_value}
                      onChange={(e) => handleValueChange(config.config_key, parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      min="0"
                      step="1000"
                    />
                  </div>

                  <button
                    onClick={() => handleUpdate(config.config_key, config.config_value)}
                    disabled={saving === config.config_key}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {saving === config.config_key ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Terakhir diupdate: {new Date(config.updated_at).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Discount Settings */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>🎁</span>
          <span>Pengaturan Diskon per Level</span>
        </h2>
        
        {discountConfigs.length === 0 ? (
          <div className="bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6 text-center">
            <div className="text-4xl mb-2">⚠️</div>
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-300 mb-2">
              Data Diskon Tidak Ditemukan
            </h3>
            <p className="text-sm text-yellow-800 dark:text-yellow-400">
              Pastikan tabel membership_config sudah dibuat dan data sudah diinsert.
              <br/>Cek console browser untuk melihat response API.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {discountConfigs.map((config) => {
            const level = config.config_key.replace('discount_', '');
            const levelColors: { [key: string]: string } = {
              'non_member': 'from-gray-400 to-gray-500',
              'silver': 'from-gray-300 to-gray-400',
              'gold': 'from-yellow-400 to-yellow-500',
              'platinum': 'from-blue-400 to-blue-500'
            };

            return (
              <div key={config.id} className={`bg-gradient-to-br ${levelColors[level] || 'from-gray-400 to-gray-500'} rounded-lg shadow-lg overflow-hidden`}>
                <div className="p-6 text-white">
                  <div className="text-center mb-4">
                    <div className="text-4xl mb-2">
                      {level === 'non_member' ? '👤' : level === 'silver' ? '🥈' : level === 'gold' ? '🥇' : '💎'}
                    </div>
                    <h3 className="text-lg font-bold uppercase tracking-wide">
                      {level.replace('_', ' ')}
                    </h3>
                  </div>

                  <div className="bg-white rounded-lg p-4 mb-4 shadow-lg">
                    <div className="text-sm font-medium text-gray-600 mb-1">Diskon Saat Ini</div>
                    <div className="text-5xl font-bold text-gray-900">{config.config_value}%</div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        Ubah Diskon (%)
                      </label>
                      <input
                        type="number"
                        value={config.config_value}
                        onChange={(e) => handleValueChange(config.config_key, parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-3 text-lg font-semibold bg-white border-2 border-white rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400 shadow-lg"
                        min="0"
                        max="100"
                        step="1"
                        placeholder="0"
                      />
                    </div>

                    <button
                      onClick={() => handleUpdate(config.config_key, config.config_value)}
                      disabled={saving === config.config_key}
                      className="w-full px-4 py-3 text-base bg-white text-gray-900 rounded-lg hover:bg-gray-50 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold shadow-lg transform hover:scale-105"
                    >
                      {saving === config.config_key ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <div className="text-2xl">ℹ️</div>
          <div>
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
              Informasi Konfigurasi
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              <li>• <strong>Minimal Transaksi:</strong> Nilai minimum transaksi yang diperlukan untuk registrasi member</li>
              <li>• <strong>Biaya Registrasi:</strong> Biaya yang harus dibayar untuk upgrade ke member</li>
              <li>• <strong>Diskon per Level:</strong> Persentase diskon yang didapat setiap level membership</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}