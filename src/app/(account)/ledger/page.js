'use client';

import { useState, useEffect } from 'react';
import styles from './ledger.module.css';
import LedgerTable from './LedgerTable'; // We will create this component next

const LedgerPage = () => {
  // State for dropdowns, data, and loading status
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [ledgerData, setLedgerData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch years and classes for dropdowns on component mount
  useEffect(() => {
    const fetchMetaData = async () => {
      try {
        const [yearsRes, classesRes] = await Promise.all([
          fetch('/api/students-meta/years'),
          fetch('/api/students-meta/classes')
        ]);
        const yearsData = await yearsRes.json();
        const classesData = await classesRes.json();
        setYears(yearsData);
        setClasses(classesData);
      } catch (err) {
        setError('Failed to load initial data. Please try again later.');
      }
    };
    fetchMetaData();
  }, []);

  // Function to handle loading the ledger
  const handleLoadLedger = async () => {
    if (!selectedYear || !selectedClass) {
      setError('Please select both a year and a class.');
      return;
    }
    setIsLoading(true);
    setError('');
    setLedgerData(null);

    try {
      const response = await fetch(`/api/ledger?year=${selectedYear}&class=${selectedClass}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to fetch ledger data');
      }
      const data = await response.json();
      setLedgerData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Sorad Educational Foundation Pvt. Ltd.</h2>
        <h3>Shree Ram Janaki English School</h3>
      </div>

      <div className={styles.controls}>
        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
          <option value="">Select Year</option>
          {years.map(year => <option key={year} value={year}>{year}</option>)}
        </select>
        
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
          <option value="">Select Class</option>
          {classes.map(cls => <option key={cls} value={cls}>{cls}</option>)}
        </select>

        <button onClick={handleLoadLedger} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Load Ledger'}
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      
      {ledgerData && <LedgerTable data={ledgerData} studentClass={selectedClass} />}
    </div>
  );
};

export default LedgerPage;