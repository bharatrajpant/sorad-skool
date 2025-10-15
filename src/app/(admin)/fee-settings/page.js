"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FeeSettings = () => {
  const [feeData, setFeeData] = useState({
    admission: '',
    yearly: '',
    c_p: '',
    c_n: '',
    c_l: '',
    c_u: '',
    c_1: '',
    c_2: '',
    c_3: '',
    c_4: '',
    c_5: '',
    c_6: '',
    c_7: '',
    c_8: '',
    sports: '',
    tour: '',
    club: '',
    health: '',
    form_fee: '',
    others: '',
    diary: '',
    '1st_term_exam': '',
    '2nd_term_exam': '',
    final_exam: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchFeeSettings = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get('/api/fee-settings');
        if (response.data) {
          setFeeData(response.data);
        }
      } catch (error) {
        console.error('Error fetching fee settings:', error);
        setMessage('Error fetching data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchFeeSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFeeData({ ...feeData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.post('/api/fee-settings', feeData);
      setMessage('Fee settings saved successfully!');
    } catch (error) {
      console.error('Error saving fee settings:', error);
      setMessage('Error saving data.');
    } finally {
      setIsLoading(false);
    }
  };

  const feeFields = [
    { name: 'admission', label: 'भर्ना शुल्क' },
    { name: 'yearly', label: 'बार्षिक शुल्क ' },
    { name: 'c_p', label: 'शिशु कक्षा शुल्क' },
    { name: 'c_n', label: 'नर्सरी कक्षा शुल्क' },
    { name: 'c_l', label: 'यल के जी कक्षा शुल्क' },
    { name: 'c_u', label: 'यु के जी कक्षा शुल्क' },
    { name: 'c_1', label: 'कक्षा १ शुल्क' },
    { name: 'c_2', label: 'कक्षा २ शुल्क' },
    { name: 'c_3', label: 'कक्षा 3 शुल्क' },
    { name: 'c_4', label: 'कक्षा ४ शुल्क' },
    { name: 'c_5', label: 'कक्षा ५ शुल्क' },
    { name: 'c_6', label: 'कक्षा ६ शुल्क' },
    { name: 'c_7', label: 'कक्षा ७ शुल्क' },
    { name: 'c_8', label: 'कक्षा ८ शुल्क' },
    { name: 'sports', label: 'Sports Fee' },
    { name: 'tour', label: 'Tour Fee' },
    { name: 'club', label: 'Child Club Fee' },
    { name: 'health', label: 'Medicine Fee' },
    { name: 'form_fee', label: 'Form Fee' },
    { name: 'others', label: 'Others' },
    { name: 'diary', label: 'Diary Fee' },
    { name: '1st_term_exam', label: '1st Term Exam Fee' },
    { name: '2nd_term_exam', label: '2nd Term Exam Fee' },
    { name: 'final_exam', label: 'Final Exam Fee' },
  ];

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-800">Fee Settings</h1>
          <p className="text-gray-600 mt-1">Manage the fee structure for the school.</p>
        </div>
        <div className="p-6">
          {isLoading && <p className="text-center text-gray-500">Loading...</p>}
          {message && <p className="text-center text-green-500 mb-4">{message}</p>}
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {feeFields.map((field) => (
                <div key={field.name}>
                  <label htmlFor={field.name} className="block text-sm font-medium text-gray-700">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    name={field.name}
                    id={field.name}
                    value={feeData[field.name] || ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FeeSettings;