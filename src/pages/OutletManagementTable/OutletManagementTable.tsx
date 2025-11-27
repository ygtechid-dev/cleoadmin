import React, { useEffect, useState } from "react";

interface Outlet {
  id: number;
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  photo_url: string | null;
  open_hours: string;
  facilities: string[] | null;
  rating: number;
  total_reviews: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface FormData {
  name: string;
  address: string;
  phone: string;
  latitude: string;
  longitude: string;
  photo_url: string;
  open_hours: string;
  facilities: string;
  rating: string;
  total_reviews: string;
  is_active: boolean;
}

export default function OutletManagement() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState<string>("all");

  const [formData, setFormData] = useState<FormData>({
    name: "",
    address: "",
    phone: "",
    latitude: "",
    longitude: "",
    photo_url: "",
    open_hours: "08:00 - 22:00",
    facilities: "",
    rating: "0",
    total_reviews: "0",
    is_active: true,
  });

  const API_URL = "https://api.cleobarbercoffee.id/api";

  const fetchOutlets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterActive !== "all") {
        params.append("is_active", filterActive);
      }

      const res = await fetch(`${API_URL}/outlets?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch outlets");
      const result = await res.json();
      setOutlets(result.data || []);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat data outlet");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutlets();
  }, [filterActive]);

  const handleOpenModal = (mode: "create" | "edit", outlet?: Outlet) => {
    setModalMode(mode);
    if (mode === "edit" && outlet) {
      setSelectedOutlet(outlet);
      setFormData({
        name: outlet.name,
        address: outlet.address,
        phone: outlet.phone,
        latitude: outlet.latitude.toString(),
        longitude: outlet.longitude.toString(),
        photo_url: outlet.photo_url || "",
        open_hours: outlet.open_hours,
        facilities: outlet.facilities ? outlet.facilities.join(", ") : "",
        rating: outlet.rating.toString(),
        total_reviews: outlet.total_reviews.toString(),
        is_active: outlet.is_active,
      });
    } else {
      setSelectedOutlet(null);
      setFormData({
        name: "",
        address: "",
        phone: "",
        latitude: "",
        longitude: "",
        photo_url: "",
        open_hours: "08:00 - 22:00",
        facilities: "",
        rating: "0",
        total_reviews: "0",
        is_active: true,
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOutlet(null);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validasi
    if (!formData.name || !formData.address || !formData.latitude || !formData.longitude) {
      alert("Name, address, latitude, dan longitude wajib diisi");
      return;
    }

    const facilitiesArray = formData.facilities
      ? formData.facilities.split(",").map((f) => f.trim()).filter(Boolean)
      : [];

    const payload = {
      name: formData.name,
      address: formData.address,
      phone: formData.phone,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      photo_url: formData.photo_url || null,
      open_hours: formData.open_hours,
      facilities: facilitiesArray.length > 0 ? facilitiesArray : null,
      rating: parseFloat(formData.rating) || 0,
      total_reviews: parseInt(formData.total_reviews) || 0,
      is_active: formData.is_active,
    };

    try {
      let res;
      if (modalMode === "create") {
        res = await fetch(`${API_URL}/outlets`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/outlets/${selectedOutlet?.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to save outlet");
      }

      alert(result.message);
      handleCloseModal();
      fetchOutlets();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Gagal menyimpan outlet");
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus outlet "${name}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/outlets/${id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to delete outlet");
      }

      alert(result.message);
      fetchOutlets();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Gagal menghapus outlet");
    }
  };

  const handleViewDetail = (outlet: Outlet) => {
    setSelectedOutlet(outlet);
    setShowDetail(true);
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
          });
          alert("Lokasi berhasil diambil!");
        },
        (error) => {
          console.error(error);
          alert("Gagal mengambil lokasi. Pastikan GPS aktif dan izin lokasi diberikan.");
        }
      );
    } else {
      alert("Browser tidak mendukung Geolocation");
    }
  };

  const filteredOutlets = outlets.filter((outlet) =>
    outlet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    outlet.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-6">Loading outlets...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Outlet Management
        </h1>
        <p className="text-gray-600 text-sm">
          Kelola data outlet Cleo Barber & Coffee
        </p>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1 w-full md:max-w-md">
            <input
              type="text"
              placeholder="Cari outlet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Semua Status</option>
              <option value="true">Aktif</option>
              <option value="false">Tidak Aktif</option>
            </select>

            <button
              onClick={() => handleOpenModal("create")}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium whitespace-nowrap"
            >
              + Tambah Outlet
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Outlet</p>
          <p className="text-2xl font-bold text-gray-900">{outlets.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Outlet Aktif</p>
          <p className="text-2xl font-bold text-green-600">
            {outlets.filter((o) => o.is_active).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Outlet Tidak Aktif</p>
          <p className="text-2xl font-bold text-red-600">
            {outlets.filter((o) => !o.is_active).length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Outlet Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Address
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Open Hours
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Rating
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOutlets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    Tidak ada data outlet
                  </td>
                </tr>
              ) : (
                filteredOutlets.map((outlet) => (
                  <tr key={outlet.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {outlet.photo_url ? (
                          <img
                            src={outlet.photo_url}
                            alt={outlet.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
                            <svg
                              className="w-6 h-6 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                              />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">
                            {outlet.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            ID: {outlet.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                      {outlet.address}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {outlet.phone || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {outlet.open_hours}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-1">
                        <svg
                          className="w-4 h-4 text-yellow-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="font-medium">{outlet.rating}</span>
                        <span className="text-gray-400 text-xs">
                          ({outlet.total_reviews})
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {outlet.is_active ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          Aktif
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                          Tidak Aktif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetail(outlet)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          title="View Detail"
                        >
                          Detail
                        </button>
                        <button
                          onClick={() => handleOpenModal("edit", outlet)}
                          className="text-green-600 hover:text-green-800 text-sm font-medium"
                          title="Edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(outlet.id, outlet.name)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                          title="Delete"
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

      {/* Modal Create/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  {modalMode === "create" ? "Tambah Outlet Baru" : "Edit Outlet"}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {/* Nama Outlet */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Outlet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Cleo Barber Coffee - Sudirman"
                    required
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alamat <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Jl. Sudirman No. 123, Jakarta Pusat"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Telepon
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="021-12345678"
                  />
                </div>

                {/* Latitude & Longitude */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Latitude <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      name="latitude"
                      value={formData.latitude}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="-6.200000"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Longitude <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      name="longitude"
                      value={formData.longitude}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="106.816666"
                      required
                    />
                  </div>
                </div>

                {/* Get Current Location Button */}
                <button
                  type="button"
                  onClick={handleGetCurrentLocation}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Gunakan Lokasi Saat Ini
                </button>

                {/* Photo URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL Foto Outlet
                  </label>
                  <input
                    type="text"
                    name="photo_url"
                    value={formData.photo_url}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com/photo.jpg"
                  />
                </div>

                {/* Open Hours */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Jam Operasional
                  </label>
                  <input
                    type="text"
                    name="open_hours"
                    value={formData.open_hours}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="08:00 - 22:00"
                  />
                </div>

                {/* Facilities */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fasilitas (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    name="facilities"
                    value={formData.facilities}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="WiFi, Parkir, AC, Musholla"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Contoh: WiFi, Parkir, AC, Musholla
                  </p>
                </div>

                {/* Rating & Total Reviews */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rating
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      name="rating"
                      value={formData.rating}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Reviews
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="total_reviews"
                      value={formData.total_reviews}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm font-medium text-gray-700">
                    Outlet Aktif
                  </label>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  {modalMode === "create" ? "Tambah Outlet" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail */}
      {showDetail && selectedOutlet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  Detail Outlet
                </h2>
                <button
                  onClick={() => setShowDetail(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Photo */}
              {selectedOutlet.photo_url && (
                <div className="mb-6">
                  <img
                    src={selectedOutlet.photo_url}
                    alt={selectedOutlet.name}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {selectedOutlet.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <svg
                      className="w-4 h-4 text-yellow-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-medium">{selectedOutlet.rating}</span>
                    <span className="text-gray-400 text-sm">
                      ({selectedOutlet.total_reviews} reviews)
                    </span>
                    {selectedOutlet.is_active ? (
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Aktif
                      </span>
                    ) : (
                      <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        Tidak Aktif
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Alamat</p>
                      <p className="text-sm font-medium">{selectedOutlet.address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Telepon</p>
                      <p className="text-sm font-medium">
                        {selectedOutlet.phone || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Jam Operasional</p>
                      <p className="text-sm font-medium">{selectedOutlet.open_hours}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Koordinat</p>
                      <p className="text-sm font-medium">
                        {selectedOutlet.latitude}, {selectedOutlet.longitude}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedOutlet.facilities && selectedOutlet.facilities.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-2">Fasilitas</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedOutlet.facilities.map((facility, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                        >
                          {facility}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Google Maps Link */}
                <div className="border-t pt-4">
                  <a
                    href={`https://www.google.com/maps?q=${selectedOutlet.latitude},${selectedOutlet.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Buka di Google Maps
                  </a>
                </div>

                <div className="border-t pt-4 text-xs text-gray-500">
                  <p>
                    Dibuat: {new Date(selectedOutlet.created_at).toLocaleString("id-ID")}
                  </p>
                  <p>
                    Diupdate: {new Date(selectedOutlet.updated_at).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}