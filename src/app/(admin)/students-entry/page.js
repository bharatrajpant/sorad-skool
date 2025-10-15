// components/StudentEntry.js
"use client";

import { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function StudentEntry() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
      if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        setFile(selectedFile);
        setError(null);
        setResult(null);
      } else {
        setError('Please select a valid Excel file (.xlsx or .xls)');
        setFile(null);
      }
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/students-entry', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setFile(null);
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = '';
      } else {
        setError(data.message || 'Failed to upload file');
      }
    } catch (err) {
      setError('Error connecting to server. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const fileExtension = droppedFile.name.split('.').pop().toLowerCase();
      if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        setFile(droppedFile);
        setError(null);
        setResult(null);
      } else {
        setError('Please drop a valid Excel file (.xlsx or .xls)');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2"></h1>
          <p className="text-gray-600">Upload Excel file to import student data</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          <div
            className="border-3 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input
              id="fileInput"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <div className="flex flex-col items-center space-y-4">
              {file ? (
                <>
                  <FileSpreadsheet className="w-16 h-16 text-green-500" />
                  <div>
                    <p className="text-lg font-semibold text-gray-700">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      const fileInput = document.getElementById('fileInput');
                      if (fileInput) fileInput.value = '';
                    }}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Remove file
                  </button>
                </>
              ) : (
                <>
                  <Upload className="w-16 h-16 text-gray-400" />
                  <div>
                    <p className="text-lg font-semibold text-gray-700 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500">
                      Excel files only (.xlsx, .xls)
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Maximum file size: 5MB
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!file || uploading}
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                <span>Upload Students Data</span>
              </>
            )}
          </button>

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-800">Error</p>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-800">Success!</p>
                  <p className="text-green-700 text-sm">{result.message}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {result.stats.total}
                  </p>
                  <p className="text-sm text-blue-800">Total Records</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {result.stats.inserted}
                  </p>
                  <p className="text-sm text-green-800">Inserted</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {result.stats.updated}
                  </p>
                  <p className="text-sm text-yellow-800">Updated</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-red-600">
                    {result.stats.failed}
                  </p>
                  <p className="text-sm text-red-800">Failed</p>
                </div>
              </div>

              {result.errors && result.errors.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-yellow-800">
                        Some records failed to import
                      </p>
                    </div>
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-2">
                    {result.errors.map((err, index) => (
                      <div
                        key={index}
                        className="bg-white rounded p-3 text-sm border border-yellow-200"
                      >
                        <p className="font-semibold text-gray-700">
                          Row {err.row}
                        </p>
                        <p className="text-red-600">{err.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-3">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Excel file must contain columns: Sn, Student Id, FullName, Year, CurrentClass, Father Name, Mother Name, DOB, Address, Guardian Contact Number</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>If a student with the same Registration No and Year exists, the record will be updated</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>If a student with the same Registration No but different Year exists, a new record will be created</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Required fields: Student Id, FullName, and Year</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}