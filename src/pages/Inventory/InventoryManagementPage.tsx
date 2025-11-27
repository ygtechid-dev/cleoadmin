import React, { useEffect, useState } from "react";

interface InventoryItem {
  id: number;
  name: string;
  unit: string;
  stock: number;
  minimum_stock: number;
  created_at?: string;
  updated_at?: string;
}

export default function InventoryManagementPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const [formName, setFormName] = useState("");
  const [formUnit, setFormUnit] = useState("");
  const [formStock, setFormStock] = useState(0);
  const [formMinStock, setFormMinStock] = useState(0);

  const [logType, setLogType] = useState<"in" | "out">("in");
  const [logQty, setLogQty] = useState(0);
  const [logNote, setLogNote] = useState("");

  const API_URL = "https://api.cleobarbercoffee.id/api/inventory";

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch inventory");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setSelectedItem(item);
      setFormName(item.name);
      setFormUnit(item.unit);
      setFormStock(item.stock);
      setFormMinStock(item.minimum_stock);
    } else {
      setSelectedItem(null);
      setFormName("");
      setFormUnit("");
      setFormStock(0);
      setFormMinStock(0);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    const payload = {
      name: formName,
      unit: formUnit,
      stock: formStock,
      minimum_stock: formMinStock,
    };

    try {
      let res;
      if (selectedItem) {
        // Update existing item
        res = await fetch(`${API_URL}/${selectedItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        // Create new item
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Failed to save item");
      await res.json();
      setShowModal(false);
      fetchItems();
    } catch (err) {
      console.error(err);
      alert("Failed to save item");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete item");
      fetchItems();
    } catch (err) {
      console.error(err);
      alert("Failed to delete item");
    }
  };

  const handleOpenLogModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setLogType("in");
    setLogQty(0);
    setLogNote("");
    setShowLogModal(true);
  };

  const handleSubmitLog = async () => {
    if (!selectedItem) return;

    const payload = {
      change_qty: logQty,
      type: logType,
      note: logNote,
    };

    try {
      const res = await fetch(`${API_URL}/${selectedItem.id}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update inventory");
      await res.json();
      setShowLogModal(false);
      fetchItems();
    } catch (err) {
      console.error(err);
      alert("Failed to update inventory");
    }
  };

  if (loading) return <div className="p-6">Loading inventory...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Add Item
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Unit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Min Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  No items found
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const isLowStock = item.stock <= item.minimum_stock;
                return (
                  <tr key={item.id}>
                    <td className="px-6 py-3 text-gray-900 font-medium">{item.name}</td>
                    <td className="px-6 py-3 text-gray-600">{item.unit}</td>
                    <td className="px-6 py-3">
                      <span className={`font-bold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                        {item.stock}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{item.minimum_stock}</td>
                    <td className="px-6 py-3">
                      {isLowStock ? (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          Available
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenLogModal(item)}
                          className="px-3 py-1 text-sm text-green-600 border border-green-600 rounded hover:bg-green-50"
                        >
                          Stock In/Out
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-4">Add New Item</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Item Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Kopi Arabica"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Unit</label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., kg, pcs, liter"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Min Stock</label>
                  <input
                    type="number"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLogModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-2">Update Stock</h2>
            <p className="text-sm text-gray-600 mb-4">
              {selectedItem.name} - Current Stock: <span className="font-bold">{selectedItem.stock}</span> {selectedItem.unit}
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setLogType("in")}
                    className={`flex-1 px-4 py-2 border rounded ${
                      logType === "in"
                        ? "bg-green-500 text-white border-green-500"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    Stock In
                  </button>
                  <button
                    onClick={() => setLogType("out")}
                    className={`flex-1 px-4 py-2 border rounded ${
                      logType === "out"
                        ? "bg-red-500 text-white border-red-500"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    Stock Out
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  value={logQty}
                  onChange={(e) => setLogQty(Number(e.target.value))}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Note (Optional)</label>
                <textarea
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="e.g., Received from supplier, Used for order #123"
                />
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded p-3">
                <p className="text-sm text-gray-600">
                  New Stock: <span className="font-bold text-gray-900">
                    {logType === "in" 
                      ? selectedItem.stock + logQty 
                      : selectedItem.stock - logQty
                    } {selectedItem.unit}
                  </span>
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitLog}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Update Stock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}