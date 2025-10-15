'use client';

import { useState, useEffect } from 'react';

export default function StaffFormModal({ isOpen, onClose, onSave, staff }) {
  const [formData, setFormData] = useState({
    name: '',
    post: 'Teacher',
    level: 'Primary',
    dateOfJoining: '',
    basicSalary: '',
    qualification: '',
    dateOfBirth: '',
  });

  const postOptions = ['Founder', 'Manager', 'Principal', 'Accountant', 'Teacher', 'Assistant Teacher', 'Volunteer Teacher', 'Office Assistant', 'Guard', 'Driver'];
  const levelOptions = ['Basic', 'Primary', 'Pre-primary', 'ECD'];
  
  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name,
        post: staff.post,
        level: staff.level,
        dateOfJoining: new Date(staff.dateOfJoining).toISOString().split('T')[0],
        basicSalary: staff.basicSalary,
        qualification: staff.qualification,
        dateOfBirth: new Date(staff.dateOfBirth).toISOString().split('T')[0],
      });
    } else {
      setFormData({
        name: '', post: 'Teacher', level: 'Primary', dateOfJoining: '',
        basicSalary: '', qualification: '', dateOfBirth: '',
      });
    }
  }, [staff]);

  if (!isOpen) return null;
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6">{staff ? 'Edit Staff' : 'Add New Staff'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Form Fields */}
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="p-2 border rounded" required />
            <select name="post" value={formData.post} onChange={handleChange} className="p-2 border rounded">
              {postOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <select name="level" value={formData.level} onChange={handleChange} className="p-2 border rounded">
              {levelOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <input type="date" name="dateOfJoining" value={formData.dateOfJoining} onChange={handleChange} className="p-2 border rounded" required />
            <input type="number" name="basicSalary" value={formData.basicSalary} onChange={handleChange} placeholder="Basic Salary" className="p-2 border rounded" required />
            <input type="text" name="qualification" value={formData.qualification} onChange={handleChange} placeholder="Qualification" className="p-2 border rounded" required />
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="p-2 border rounded" required />
          </div>
          <div className="mt-6 flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">{staff ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}