import React, { useEffect, useState } from "react";

// ==================== INTERFACES ====================

interface BarberService {
  id: number;
  service_name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  outlet_names?: string[];
  total_outlets?: number;
}

interface CoffeeProduct {
  id: number;
  name: string;
  unit: string;
  stock: number;
  minimum_stock: number;
  harga: number;
  created_at: string;
}

interface BarberFormData {
  service_name: string;
  description: string;
  price: string;
  duration: string;
  category: string;
  image_url: string;
  is_active: boolean;
}

interface CoffeeFormData {
  name: string;
  unit: string;
  stock: string;
  minimum_stock: string;
  harga: string;
}

type TabType = "barber" | "coffee";

// ==================== MAIN COMPONENT ====================

export default function ProductManagement() {
  const [activeTab, setActiveTab] = useState<TabType>("barber");
  
  // Barber States
  const [barberServices, setBarberServices] = useState<BarberService[]>([]);
  const [barberLoading, setBarberLoading] = useState(true);
  const [showBarberModal, setShowBarberModal] = useState(false);
  const [barberModalMode, setBarberModalMode] = useState<"create" | "edit">("create");
  const [selectedBarber, setSelectedBarber] = useState<BarberService | null>(null);
  const [barberSearchQuery, setBarberSearchQuery] = useState("");
  const [barberFilterCategory, setBarberFilterCategory] = useState("all");
  const [barberSortField, setBarberSortField] = useState<keyof BarberService | null>(null);
  const [barberSortOrder, setBarberSortOrder] = useState<"asc" | "desc">("asc");
  
  // Coffee States
  const [coffeeProducts, setCoffeeProducts] = useState<CoffeeProduct[]>([]);
  const [coffeeLoading, setCoffeeLoading] = useState(true);
  const [showCoffeeModal, setShowCoffeeModal] = useState(false);
  const [coffeeModalMode, setCoffeeModalMode] = useState<"create" | "edit">("create");
  const [selectedCoffee, setSelectedCoffee] = useState<CoffeeProduct | null>(null);
  const [coffeeSearchQuery, setCoffeeSearchQuery] = useState("");
  const [coffeeSortField, setCoffeeSortField] = useState<keyof CoffeeProduct | null>(null);
  const [coffeeSortOrder, setCoffeeSortOrder] = useState<"asc" | "desc">("asc");

  const [barberFormData, setBarberFormData] = useState<BarberFormData>({
    service_name: "",
    description: "",
    price: "",
    duration: "30",
    category: "Haircut",
    image_url: "",
    is_active: true,
  });

  const [coffeeFormData, setCoffeeFormData] = useState<CoffeeFormData>({
    name: "",
    unit: "cup",
    stock: "",
    minimum_stock: "20",
    harga: "",
  });

  const API_URL = "https://api.cleobarbercoffee.id/api";

  // ==================== FETCH DATA ====================

  const fetchBarberServices = async () => {
    try {
      setBarberLoading(true);
      const res = await fetch(`${API_URL}/pricelist-barber`);
      const result = await res.json();
      
      if (result.success && result.data) {
        setBarberServices(result.data);
      } else {
        setBarberServices([]);
      }
    } catch (err) {
      console.error("Fetch barber error:", err);
      alert("Gagal memuat data layanan barber");
    } finally {
      setBarberLoading(false);
    }
  };

  const fetchCoffeeProducts = async () => {
    try {
      setCoffeeLoading(true);
      const res = await fetch(`${API_URL}/inventory`);
      const data = await res.json();
      setCoffeeProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch coffee error:", err);
      alert("Gagal memuat data produk coffee");
    } finally {
      setCoffeeLoading(false);
    }
  };

  useEffect(() => {
    fetchBarberServices();
    fetchCoffeeProducts();
  }, []);

  // ==================== BARBER HANDLERS ====================

  const handleOpenBarberModal = (mode: "create" | "edit", service?: BarberService) => {
    setBarberModalMode(mode);
    if (mode === "edit" && service) {
      setSelectedBarber(service);
      setBarberFormData({
        service_name: service.service_name,
        description: service.description,
        price: service.price.toString(),
        duration: service.duration.toString(),
        category: service.category,
        image_url: service.image_url || "",
        is_active: service.is_active,
      });
    } else {
      setSelectedBarber(null);
      setBarberFormData({
        service_name: "",
        description: "",
        price: "",
        duration: "30",
        category: "Haircut",
        image_url: "",
        is_active: true,
      });
    }
    setShowBarberModal(true);
  };

  const handleBarberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!barberFormData.service_name || !barberFormData.price) {
      alert("Service name dan price wajib diisi");
      return;
    }

    const payload = {
      service_name: barberFormData.service_name,
      description: barberFormData.description,
      price: parseFloat(barberFormData.price),
      duration: parseInt(barberFormData.duration),
      category: barberFormData.category,
      image_url: barberFormData.image_url || null,
      is_active: barberFormData.is_active,
    };

    try {
      let res;
      if (barberModalMode === "create") {
        res = await fetch(`${API_URL}/pricelist-barber`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/pricelist-barber/${selectedBarber?.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to save service");
      }

      alert(result.message);
      setShowBarberModal(false);
      fetchBarberServices();
    } catch (err: any) {
      console.error("Submit error:", err);
      alert(err.message || "Gagal menyimpan layanan");
    }
  };

  const handleDeleteBarber = async (id: number, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus layanan "${name}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/pricelist-barber/${id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to delete service");
      }

      alert(result.message);
      fetchBarberServices();
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.message || "Gagal menghapus layanan");
    }
  };

  // ==================== COFFEE HANDLERS ====================

  const handleOpenCoffeeModal = (mode: "create" | "edit", product?: CoffeeProduct) => {
    setCoffeeModalMode(mode);
    if (mode === "edit" && product) {
      setSelectedCoffee(product);
      setCoffeeFormData({
        name: product.name,
        unit: product.unit,
        stock: product.stock.toString(),
        minimum_stock: product.minimum_stock.toString(),
        harga: product.harga.toString(),
      });
    } else {
      setSelectedCoffee(null);
      setCoffeeFormData({
        name: "",
        unit: "cup",
        stock: "",
        minimum_stock: "20",
        harga: "",
      });
    }
    setShowCoffeeModal(true);
  };

  const handleCoffeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!coffeeFormData.name || !coffeeFormData.harga) {
      alert("Nama produk dan harga wajib diisi");
      return;
    }

    const payload = {
      name: coffeeFormData.name,
      unit: coffeeFormData.unit,
      stock: parseInt(coffeeFormData.stock) || 0,
      minimum_stock: parseInt(coffeeFormData.minimum_stock) || 0,
      harga: parseFloat(coffeeFormData.harga),
    };

    try {
      let res;
      if (coffeeModalMode === "create") {
        res = await fetch(`${API_URL}/inventory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/inventory/${selectedCoffee?.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();

      if (!result || (result.error)) {
        throw new Error(result?.error || "Failed to save product");
      }

      alert(coffeeModalMode === "create" ? "Produk berhasil ditambahkan" : "Produk berhasil diperbarui");
      setShowCoffeeModal(false);
      fetchCoffeeProducts();
    } catch (err: any) {
      console.error("Submit error:", err);
      alert(err.message || "Gagal menyimpan produk");
    }
  };

  const handleDeleteCoffee = async (id: number, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus produk "${name}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/inventory/${id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to delete product");
      }

      alert(result.message || "Produk berhasil dihapus");
      fetchCoffeeProducts();
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.message || "Gagal menghapus produk");
    }
  };

  // ==================== EXPORT FUNCTIONS ====================

  const exportBarberToCSV = () => {
    const headers = ["Service Name", "Description", "Price", "Duration", "Category", "Status", "Outlets"];
    const rows = sortedBarberServices.map(service => [
      service.service_name,
      service.description,
      service.price,
      service.duration,
      service.category,
      service.is_active ? "Active" : "Inactive",
      service.total_outlets || 0
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `barber-services-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportCoffeeToCSV = () => {
    const headers = ["Product Name", "Unit", "Price", "Stock", "Min Stock", "Status"];
    const rows = sortedCoffeeProducts.map(product => [
      product.name,
      product.unit,
      product.harga,
      product.stock,
      product.minimum_stock,
      product.stock <= product.minimum_stock ? "Low Stock" : "Available"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `coffee-products-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // ==================== SORTING ====================

  const handleBarberSort = (field: keyof BarberService) => {
    if (barberSortField === field) {
      setBarberSortOrder(barberSortOrder === "asc" ? "desc" : "asc");
    } else {
      setBarberSortField(field);
      setBarberSortOrder("asc");
    }
  };

  const handleCoffeeSort = (field: keyof CoffeeProduct) => {
    if (coffeeSortField === field) {
      setCoffeeSortOrder(coffeeSortOrder === "asc" ? "desc" : "asc");
    } else {
      setCoffeeSortField(field);
      setCoffeeSortOrder("asc");
    }
  };

  // ==================== FILTER & SEARCH ====================

  const filteredBarberServices = barberServices.filter((service) => {
    const matchSearch = service.service_name.toLowerCase().includes(barberSearchQuery.toLowerCase());
    const matchCategory = barberFilterCategory === "all" || service.category === barberFilterCategory;
    return matchSearch && matchCategory;
  });

  const filteredCoffeeProducts = coffeeProducts.filter((product) =>
    product.name.toLowerCase().includes(coffeeSearchQuery.toLowerCase())
  );

  const sortedBarberServices = [...filteredBarberServices].sort((a, b) => {
    if (!barberSortField) return 0;
    
    const aVal = a[barberSortField];
    const bVal = b[barberSortField];
    
    if (typeof aVal === "string" && typeof bVal === "string") {
      return barberSortOrder === "asc" 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return barberSortOrder === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });

  const sortedCoffeeProducts = [...filteredCoffeeProducts].sort((a, b) => {
    if (!coffeeSortField) return 0;
    
    const aVal = a[coffeeSortField];
    const bVal = b[coffeeSortField];
    
    if (typeof aVal === "string" && typeof bVal === "string") {
      return coffeeSortOrder === "asc" 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return coffeeSortOrder === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });

  // Get unique categories
  const categories = Array.from(new Set(barberServices.map(s => s.category)));

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // ==================== RENDER ====================

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Product Management
        </h1>
        <p className="text-gray-600 text-sm">
          Kelola layanan Barber dan produk Coffee
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("barber")}
            className={`flex-1 px-6 py-4 text-sm font-medium ${
              activeTab === "barber"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Barber Services
            </div>
          </button>
          <button
            onClick={() => setActiveTab("coffee")}
            className={`flex-1 px-6 py-4 text-sm font-medium ${
              activeTab === "coffee"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Coffee Products
            </div>
          </button>
        </div>
      </div>

      {/* BARBER TAB CONTENT */}
      {activeTab === "barber" && (
        <div>
          {/* Action Bar */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex-1 w-full md:max-w-md">
                <input
                  type="text"
                  placeholder="Cari layanan..."
                  value={barberSearchQuery}
                  onChange={(e) => setBarberSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <select
                  value={barberFilterCategory}
                  onChange={(e) => setBarberFilterCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                <button
                  onClick={exportBarberToCSV}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium whitespace-nowrap"
                >
                  Export CSV
                </button>

                <button
                  onClick={() => handleOpenBarberModal("create")}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium whitespace-nowrap"
                >
                  + Tambah Layanan
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Total Layanan</p>
              <p className="text-2xl font-bold text-gray-900">{barberServices.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Layanan Aktif</p>
              <p className="text-2xl font-bold text-green-600">
                {barberServices.filter((s) => s.is_active).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Kategori</p>
              <p className="text-2xl font-bold text-blue-600">{categories.length}</p>
            </div>
          </div>

          {/* Table */}
          {barberLoading ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <p>Loading...</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleBarberSort("service_name")}
                      >
                        Service {barberSortField === "service_name" && (barberSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleBarberSort("category")}
                      >
                        Category {barberSortField === "category" && (barberSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleBarberSort("price")}
                      >
                        Price {barberSortField === "price" && (barberSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleBarberSort("duration")}
                      >
                        Duration {barberSortField === "duration" && (barberSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Outlets</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sortedBarberServices.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                          Tidak ada data layanan
                        </td>
                      </tr>
                    ) : (
                      sortedBarberServices.map((service) => (
                        <tr key={service.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {service.image_url ? (
                                <img
                                  src={service.image_url}
                                  alt={service.service_name}
                                  className="w-12 h-12 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-gray-900">{service.service_name}</p>
                                <p className="text-xs text-gray-500">{service.description}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                              {service.category}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                            {formatCurrency(service.price)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{service.duration} min</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {service.total_outlets || 0} outlets
                          </td>
                          <td className="px-4 py-3">
                            {service.is_active ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                Aktif
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                Nonaktif
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenBarberModal("edit", service)}
                                className="text-green-600 hover:text-green-800 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteBarber(service.id, service.service_name)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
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
          )}
        </div>
      )}

      {/* COFFEE TAB CONTENT */}
      {activeTab === "coffee" && (
        <div>
          {/* Action Bar */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex-1 w-full md:max-w-md">
                <input
                  type="text"
                  placeholder="Cari produk..."
                  value={coffeeSearchQuery}
                  onChange={(e) => setCoffeeSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={exportCoffeeToCSV}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium whitespace-nowrap"
                >
                  Export CSV
                </button>

                <button
                  onClick={() => handleOpenCoffeeModal("create")}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium whitespace-nowrap"
                >
                  + Tambah Produk
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Total Produk</p>
              <p className="text-2xl font-bold text-gray-900">{coffeeProducts.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Total Stock</p>
              <p className="text-2xl font-bold text-green-600">
                {coffeeProducts.reduce((sum, p) => sum + p.stock, 0)}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <p className="text-sm text-gray-600 mb-1">Low Stock</p>
              <p className="text-2xl font-bold text-red-600">
                {coffeeProducts.filter((p) => p.stock <= p.minimum_stock).length}
              </p>
            </div>
          </div>

          {/* Table */}
          {coffeeLoading ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <p>Loading...</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleCoffeeSort("name")}
                      >
                        Product Name {coffeeSortField === "name" && (coffeeSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Unit</th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleCoffeeSort("harga")}
                      >
                        Price {coffeeSortField === "harga" && (coffeeSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-medium text-gray-700 cursor-pointer hover:bg-gray-200"
                        onClick={() => handleCoffeeSort("stock")}
                      >
                        Stock {coffeeSortField === "stock" && (coffeeSortOrder === "asc" ? "↑" : "↓")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Min Stock</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sortedCoffeeProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                          Tidak ada data produk
                        </td>
                      </tr>
                    ) : (
                      sortedCoffeeProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{product.name}</p>
                                <p className="text-xs text-gray-500">ID: {product.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{product.unit}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                            {formatCurrency(product.harga)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                            {product.stock}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {product.minimum_stock}
                          </td>
                          <td className="px-4 py-3">
                            {product.stock <= product.minimum_stock ? (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                Low Stock
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                Available
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenCoffeeModal("edit", product)}
                                className="text-green-600 hover:text-green-800 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCoffee(product.id, product.name)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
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
          )}
        </div>
      )}

      {/* BARBER MODAL */}
      {showBarberModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  {barberModalMode === "create" ? "Tambah Layanan Baru" : "Edit Layanan"}
                </h2>
                <button onClick={() => setShowBarberModal(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleBarberSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Service Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={barberFormData.service_name}
                    onChange={(e) => setBarberFormData({ ...barberFormData, service_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Haircut Regular"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={barberFormData.description}
                    onChange={(e) => setBarberFormData({ ...barberFormData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Potong rambut standar dengan teknik dasar"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={barberFormData.price}
                      onChange={(e) => setBarberFormData({ ...barberFormData, price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="50000"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                    <input
                      type="number"
                      value={barberFormData.duration}
                      onChange={(e) => setBarberFormData({ ...barberFormData, duration: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={barberFormData.category}
                    onChange={(e) => setBarberFormData({ ...barberFormData, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Haircut">Haircut</option>
                    <option value="Shaving">Shaving</option>
                    <option value="Coloring">Coloring</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Styling">Styling</option>
                    <option value="Package">Package</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={barberFormData.image_url}
                    onChange={(e) => setBarberFormData({ ...barberFormData, image_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={barberFormData.is_active}
                    onChange={(e) => setBarberFormData({ ...barberFormData, is_active: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm font-medium text-gray-700">Layanan Aktif</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowBarberModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  {barberModalMode === "create" ? "Tambah Layanan" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COFFEE MODAL */}
      {showCoffeeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  {coffeeModalMode === "create" ? "Tambah Produk Baru" : "Edit Produk"}
                </h2>
                <button onClick={() => setShowCoffeeModal(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleCoffeeSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={coffeeFormData.name}
                    onChange={(e) => setCoffeeFormData({ ...coffeeFormData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Espresso"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                    <select
                      value={coffeeFormData.unit}
                      onChange={(e) => setCoffeeFormData({ ...coffeeFormData, unit: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="cup">Cup</option>
                      <option value="glass">Glass</option>
                      <option value="bottle">Bottle</option>
                      <option value="pcs">Pcs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={coffeeFormData.harga}
                      onChange={(e) => setCoffeeFormData({ ...coffeeFormData, harga: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="25000"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                    <input
                      type="number"
                      value={coffeeFormData.stock}
                      onChange={(e) => setCoffeeFormData({ ...coffeeFormData, stock: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Stock</label>
                    <input
                      type="number"
                      value={coffeeFormData.minimum_stock}
                      onChange={(e) => setCoffeeFormData({ ...coffeeFormData, minimum_stock: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="20"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCoffeeModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  {coffeeModalMode === "create" ? "Tambah Produk" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}