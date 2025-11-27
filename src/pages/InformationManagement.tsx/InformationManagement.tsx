import React, { useEffect, useState } from "react";

interface Information {
  id: number;
  title: string;
  description?: string;
  file_url?: string;
  created_at: string;
  updated_at?: string;
}

export default function InformationManagement() {
  const [informations, setInformations] = useState<Information[]>([]);
  const [filteredInformations, setFilteredInformations] = useState<Information[]>([]);
  const [selectedInfo, setSelectedInfo] = useState<Information | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [searchTerm, setSearchTerm] = useState("");
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    file: null as File | null,
  });

  const API_BASE = "https://api.bumpnqweb.my.id";

  useEffect(() => {
    fetchInformations();
  }, []);

  useEffect(() => {
    filterInformations();
  }, [searchTerm, informations]);

  const fetchInformations = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/informations`);
      const data = await response.json();
      setInformations(data.informations || []);
      setFilteredInformations(data.informations || []);
    } catch (error) {
      console.error("Error fetching informations:", error);
      alert("Failed to fetch informations");
    }
  };

  const filterInformations = () => {
    if (!searchTerm) {
      setFilteredInformations(informations);
      return;
    }
    const search = searchTerm.toLowerCase();
    const filtered = informations.filter(
      (info) =>
        info.title.toLowerCase().includes(search) ||
        (info.description?.toLowerCase().includes(search) ?? false)
    );
    setFilteredInformations(filtered);
  };

  const handleCreate = () => {
    setModalMode("create");
    setFormData({ title: "", description: "", file: null });
    setShowModal(true);
  };

  const handleEdit = (info: Information) => {
    setModalMode("edit");
    setSelectedInfo(info);
    setFormData({
      title: info.title,
      description: info.description || "",
      file: null,
    });
    setShowModal(true);
  };

  const handleView = (info: Information) => {
    setModalMode("view");
    setSelectedInfo(info);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this information?")) return;
    try {
      const response = await fetch(`${API_BASE}/api/informations/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        alert("Information deleted successfully");
        fetchInformations();
      } else {
        alert("Failed to delete information");
      }
    } catch (error) {
      console.error("Error deleting information:", error);
      alert("Failed to delete information");
    }
  };

  const handleSave = async () => {
    try {
      setProcessing(true);
      const form = new FormData();
      form.append("title", formData.title);
      form.append("description", formData.description);
      if (formData.file) form.append("file", formData.file);

      const url =
        modalMode === "create"
          ? `${API_BASE}/api/informations`
          : `${API_BASE}/api/informations/${selectedInfo?.id}`;
      const method = modalMode === "create" ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        body: form,
      });

      if (response.ok) {
        alert(`Information ${modalMode === "create" ? "created" : "updated"} successfully`);
        setShowModal(false);
        fetchInformations();
      } else {
        alert("Failed to save information");
      }
    } catch (error) {
      console.error("Error saving information:", error);
      alert("Failed to save information");
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Information Management</h1>
          <p className="text-gray-600">Manage announcements, guidelines, and uploaded files</p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={handleCreate}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            + Create Information
          </button>

          <input
            type="text"
            placeholder="Search by title or description..."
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">File</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredInformations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No information found
                    </td>
                  </tr>
                ) : (
                  filteredInformations.map((info) => (
                    <tr key={info.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{info.title}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-xs">{info.description}</td>
                      <td className="px-4 py-3">
                        {info.file_url ? (
                          <a
                            href={info.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            View File
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDate(info.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleView(info)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleEdit(info)}
                            className="text-green-600 hover:text-green-800"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(info.id)}
                            className="text-red-600 hover:text-red-800"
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

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-lg w-full">
              <div className="p-6">
                <h2 className="text-xl font-bold mb-4">
                  {modalMode === "create"
                    ? "Create Information"
                    : modalMode === "edit"
                    ? "Edit Information"
                    : "View Information"}
                </h2>

                {modalMode === "view" ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Title</label>
                      <p className="mt-1">{selectedInfo?.title}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Description</label>
                      <p className="mt-1">{selectedInfo?.description}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">File</label>
                      {selectedInfo?.file_url ? (
                        <a
                          href={selectedInfo.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View File
                        </a>
                      ) : (
                        <p className="mt-1">-</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Created At</label>
                      <p className="mt-1">{selectedInfo && formatDate(selectedInfo.created_at)}</p>
                    </div>
                  </div>
                ) : (
                  <form className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Title</label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="mt-1 block w-full border rounded-md px-3 py-2"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="mt-1 block w-full border rounded-md px-3 py-2"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">File (optional)</label>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) =>
                          setFormData({ ...formData, file: e.target.files?.[0] || null })
                        }
                        className="mt-1 block w-full"
                      />
                    </div>
                  </form>
                )}

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
                  >
                    {modalMode === "view" ? "Close" : "Cancel"}
                  </button>
                  {modalMode !== "view" && (
                    <button
                      onClick={handleSave}
                      disabled={processing}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {processing ? "Saving..." : "Save"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
