'use client';

import { useState, useEffect, useCallback } from 'react';
import StaffCard from './_components/StaffCard';
import StaffFormModal from './_components/StaffFormModal';
import DeleteConfirmModal from './_components/DeleteConfirmModal';

export default function StaffPage() {
  const [staffList, setStaffList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  const fetchStaff = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/staff_entry?search=${searchTerm}`);
      const data = await response.json();
      if (data.success) {
        setStaffList(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch staff:", error);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleOpenForm = (staff = null) => {
    setEditingStaff(staff);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStaff(null);
  };

  const handleSaveStaff = async (formData) => {
    const method = editingStaff ? 'PUT' : 'POST';
    const url = editingStaff ? `/api/staff_entry?id=${editingStaff._id}` : '/api/staff_entry';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        fetchStaff();
        handleCloseForm();
      } else {
        console.error("Failed to save staff");
      }
    } catch (error) {
      console.error("Error saving staff:", error);
    }
  };

  const handleOpenDeleteModal = (id) => {
    setStaffToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setStaffToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await fetch(`/api/staff_entry?id=${staffToDelete}`, { method: 'DELETE' });
      if (response.ok) {
        fetchStaff();
        handleCloseDeleteModal();
      } else {
        console.error("Failed to delete staff");
      }
    } catch (error) {
      console.error("Error deleting staff:", error);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="bg-white shadow-sm rounded-lg p-4 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Staff Management</h1>
            <div className="flex items-center space-x-4 w-full md:w-auto">
              <input
                type="text"
                placeholder="Search by name, post..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="p-2 border rounded-md w-full md:w-64"
              />
              <button onClick={() => handleOpenForm()} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 whitespace-nowrap">
                + Add New
              </button>
            </div>
          </div>
        </header>

        {/* Staff Grid */}
        {isLoading ? (
          <p className="text-center">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {staffList.length > 0 ? staffList.map(staff => (
              <StaffCard key={staff._id} staff={staff} onEdit={handleOpenForm} onDelete={handleOpenDeleteModal} />
            )) : <p className="col-span-full text-center text-gray-500">No staff members found.</p>}
          </div>
        )}

        {/* Modals */}
        <StaffFormModal isOpen={isFormOpen} onClose={handleCloseForm} onSave={handleSaveStaff} staff={editingStaff} />
        <DeleteConfirmModal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} onConfirm={handleConfirmDelete} />
      </div>
    </div>
  );
}