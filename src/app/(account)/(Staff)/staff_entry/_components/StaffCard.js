'use client';

export default function StaffCard({ staff, onEdit, onDelete }) {
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString();

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-300">
      <h3 className="text-xl font-bold text-gray-800 mb-2">{staff.name}</h3>
      <p className="text-indigo-600 font-semibold">{staff.post} - <span className="text-gray-500 font-normal">{staff.level}</span></p>
      <div className="mt-4 space-y-2 text-sm text-gray-600">
        <p><strong>Joining Date:</strong> {formatDate(staff.dateOfJoining)}</p>
        <p><strong>DOB:</strong> {formatDate(staff.dateOfBirth)}</p>
        <p><strong>Salary:</strong> ${staff.basicSalary.toLocaleString()}</p>
        <p><strong>Qualification:</strong> {staff.qualification}</p>
      </div>
      <div className="mt-6 flex justify-end space-x-3">
        <button onClick={() => onEdit(staff)} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
          Edit
        </button>
        <button onClick={() => onDelete(staff._id)} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
          Delete
        </button>
      </div>
    </div>
  );
}