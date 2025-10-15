"use client";

import React, { useState, useEffect, useMemo, useCallback, Fragment } from 'react';
import axios from 'axios';
import { Combobox, Listbox, Transition } from '@headlessui/react';
import { CheckIcon as CheckSolid, ChevronUpDownIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { ArrowPathIcon, CheckCircleIcon, DocumentPlusIcon, XCircleIcon as XCircleSolid } from '@heroicons/react/24/outline';
import clsx from 'clsx';

// --- Reusable Custom Listbox (Select) Component ---
function CustomListbox({ value, onChange, options, placeholder, disabled }) {
    const selectedOption = options.find(opt => opt === value) || null;
    return (
        <Listbox value={value} onChange={onChange} disabled={disabled}>
            <div className="relative">
                <Listbox.Button className="relative w-full cursor-default rounded-md bg-white py-2.5 pl-3 pr-10 text-left text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500">
                    <span className={clsx("block truncate", !selectedOption && "text-slate-400")}>
                        {selectedOption || placeholder}
                    </span>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                        <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </span>
                </Listbox.Button>
                <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                    <Listbox.Options className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        {options.map((option, index) => (
                            <Listbox.Option key={index} className={({ active }) => clsx('relative cursor-default select-none py-2 pl-10 pr-4', active ? 'bg-indigo-600 text-white' : 'text-slate-900')} value={option}>
                                {({ selected, active }) => (
                                    <>
                                        <span className={clsx('block truncate', selected ? 'font-medium' : 'font-normal')}>{option}</span>
                                        {selected ? (<span className={clsx('absolute inset-y-0 left-0 flex items-center pl-3', active ? 'text-white' : 'text-indigo-600')}><CheckSolid className="h-5 w-5" aria-hidden="true" /></span>) : null}
                                    </>
                                )}
                            </Listbox.Option>
                        ))}
                    </Listbox.Options>
                </Transition>
            </div>
        </Listbox>
    );
}

// --- Main FeeEntry Component ---
const FeeEntryPage = () => {
    // Constants
    const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
    const dates = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), []);
    const nepaliMonths = useMemo(() => ({
        1: 'Baishakh', 2: 'Jesth', 3: 'Asar', 4: 'Sawan', 5: 'Bhadra', 6: 'Asoj', 7: 'Kartik',
        8: 'Mangsir', 9: 'Paush', 10: 'Magh', 11: 'Phalgun', 12: 'Chaitra'
    }), []);

    // State Management
    const [availableYears, setAvailableYears] = useState([]);
    const [availableClasses, setAvailableClasses] = useState([]);
    const [year, setYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentQuery, setStudentQuery] = useState('');
    const [feeSettings, setFeeSettings] = useState(null);
    const [studentFeeHistory, setStudentFeeHistory] = useState(null);
    const [checkedFees, setCheckedFees] = useState({});
    const [receivedAmount, setReceivedAmount] = useState('');
    const [specialDiscount, setSpecialDiscount] = useState('');
    const [previousBalance, setPreviousBalance] = useState(0);
    const [paymentMonth, setPaymentMonth] = useState(new Date().getMonth() + 1);
    const [paymentDate, setPaymentDate] = useState(new Date().getDate());
    const [loading, setLoading] = useState({ meta: true, students: false, fee: false, saving: false });
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

    // Data Fetching
    useEffect(() => {
        const fetchMetaData = async () => {
            try {
                const [yearsRes, classesRes] = await Promise.all([
                    axios.get('/api/students-meta/years'),
                    axios.get('/api/students-meta/classes')
                ]);
                setAvailableYears(yearsRes.data);
                setAvailableClasses(classesRes.data);
                if (yearsRes.data.length > 0) {
                    setYear(yearsRes.data[0]);
                }
            } catch (error) {
                console.error("Failed to fetch meta data:", error);
                setNotification({ open: true, message: 'Could not load years or classes.', severity: 'error' });
            } finally {
                setLoading(p => ({ ...p, meta: false }));
            }
        };
        fetchMetaData();
    }, []);

    const fetchStudentFeeDetails = useCallback(async (student, academicYear) => {
        if (!student || !academicYear) return;
        setLoading(p => ({ ...p, fee: true }));
        try {
            const [detailsRes, prevDueRes] = await Promise.all([
                axios.get(`/api/fees/details?regdno=${student.regdno}&year=${academicYear}`).catch(err => err),
                axios.get(`/api/fees/previous-due/${student.regdno}/${academicYear}`).catch(err => err)
            ]);

            let currentYearDue = 0;
            if (detailsRes && detailsRes.status === 200 && detailsRes.data) {
                setStudentFeeHistory(detailsRes.data);
                setCheckedFees(detailsRes.data.fees || {});
                const dbDue = detailsRes.data.dueAmount || 0;
                currentYearDue = dbDue < 0 ? Math.abs(dbDue) : -dbDue;
            } else {
                setStudentFeeHistory(null); setCheckedFees({});
            }

            let pastYearsDue = 0;
            if (prevDueRes && prevDueRes.status === 200) {
                pastYearsDue = prevDueRes.data.previousYearsDue;
            }
            setPreviousBalance(currentYearDue + pastYearsDue);
        } catch (error) {
            console.error("An error occurred while fetching fee data:", error);
            setNotification({ open: true, message: 'Could not load student data.', severity: 'error' });
        } finally {
            setLoading(p => ({ ...p, fee: false }));
            setReceivedAmount(''); setSpecialDiscount('');
        }
    }, []);

    useEffect(() => {
        axios.get('/api/fee-settings').then(res => setFeeSettings(res.data));
    }, []);

    useEffect(() => {
        if (year && selectedClass) {
            setLoading(p => ({ ...p, students: true }));
            axios.get(`/api/students-fee?year=${year}&class=${selectedClass}`)
                .then(res => setStudents(res.data))
                .finally(() => setLoading(p => ({ ...p, students: false })));
        } else {
            setStudents([]);
        }
    }, [year, selectedClass]);

    useEffect(() => {
        if (!selectedStudent) {
            setStudentFeeHistory(null); setCheckedFees({}); setPreviousBalance(0);
            setReceivedAmount(''); setSpecialDiscount(''); return;
        }
        fetchStudentFeeDetails(selectedStudent, year);
    }, [selectedStudent, year, fetchStudentFeeDetails]);

    // Calculation Logic
    const todaysBill = useMemo(() => {
        if (!feeSettings || !selectedStudent) return 0;
        const scholarshipPercent = parseFloat(selectedStudent.scholarship?.replace('%', '')) || 0;
        const classKey = `c_${selectedClass.toLowerCase().replace('nursery', 'n').replace('lkg', 'l').replace('ukg', 'u')}`;
        const monthlyFee = feeSettings[classKey] || 0;
        const discountedMonthlyFee = monthlyFee - (monthlyFee * (scholarshipPercent / 100));
        return Object.entries(checkedFees).reduce((total, [fee, isChecked]) => {
            if (isChecked && !studentFeeHistory?.fees?.[fee]) {
                const feeCost = fee.startsWith('m') ? discountedMonthlyFee : (feeSettings[fee.replace(/ /g, '_')] || 0);
                return total + feeCost;
            }
            return total;
        }, 0);
    }, [checkedFees, feeSettings, studentFeeHistory, selectedStudent, selectedClass]);

    const specialDiscountNumeric = useMemo(() => Number(specialDiscount || 0), [specialDiscount]);
    const receivedAmountNumeric = useMemo(() => Number(receivedAmount || 0), [receivedAmount]);
    const totalDueBeforePayment = useMemo(() => todaysBill + previousBalance, [todaysBill, previousBalance]);
    const finalBalance = useMemo(() => totalDueBeforePayment - specialDiscountNumeric - receivedAmountNumeric, [totalDueBeforePayment, specialDiscountNumeric, receivedAmountNumeric]);

    // Handlers
    const handleYearChange = (newYear) => { setYear(newYear); setSelectedClass(''); setStudents([]); setSelectedStudent(null); };
    const handleClassChange = (newClass) => { setSelectedClass(newClass); setStudents([]); setSelectedStudent(null); };
    const handleFeeCheck = fee => setCheckedFees(p => ({ ...p, [fee]: !p[fee] }));
    const clearStudentSelection = () => { setSelectedStudent(null); setStudentQuery(''); };

    const handleSave = async () => {
        const discount = Number(specialDiscount || 0);
        const received = Number(receivedAmount || 0);

        if (!selectedStudent) {
            setNotification({ open: true, message: 'Please select a student.', severity: 'error' }); return;
        }
        if (received <= 0 && discount <= 0 && todaysBill <= 0) {
            setNotification({ open: true, message: 'Received Amount, Discount, or new fee selection is required.', severity: 'error' }); return;
        }

        setLoading(p => ({ ...p, saving: true }));
        
        const dueAmountToSave = finalBalance > 0 ? -finalBalance : Math.abs(finalBalance);
        const previousCumulativeReceived = studentFeeHistory?.cumulativeReceivedAmount || 0;
        const previousTotalDiscount = studentFeeHistory?.totalSpecialDiscount || 0;
        const newCumulativeReceived = previousCumulativeReceived + received;
        const newTotalDiscount = previousTotalDiscount + discount;
        const dateString = `${year}-${String(paymentMonth).padStart(2, '0')}-${String(paymentDate).padStart(2, '0')}`;
        
        const feeData = {
            regdno: selectedStudent.regdno, year, fees: checkedFees,
            receivedAmount: received, discountAmount: discount,
            cumulativeReceivedAmount: newCumulativeReceived,
            totalSpecialDiscount: newTotalDiscount,
            dueAmount: dueAmountToSave, paymentDate: dateString,
        };
        try {
            await axios.post('/api/fees/save', feeData);
            setNotification({ open: true, message: 'Payment saved successfully! Refreshing...', severity: 'success' });
            setTimeout(() => fetchStudentFeeDetails(selectedStudent, year), 1000);
        } catch (error) {
            setNotification({ open: true, message: error.response?.data?.msg || 'Failed to save payment.', severity: 'error' });
        } finally {
            setLoading(p => ({ ...p, saving: false }));
        }
    };

    const filteredStudents = studentQuery === '' ? students : students.filter(student =>
        student.name.toLowerCase().includes(studentQuery.toLowerCase())
    );

    const renderFeeCheckboxes = (feeType) => {
        if (loading.fee) { return <div className="h-40 w-full animate-pulse rounded-md bg-slate-200" />; }
        if (!feeSettings) return <div>Fee settings not loaded...</div>;
        const feeTitles = feeType === 'general'
            ? Object.keys(feeSettings || {}).filter(k => !k.startsWith('c_') && k !== '_id' && k !== '__v')
            : [...Array(12)].map((_, i) => `m${i + 1}`);
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                {feeTitles.map(fee => {
                    const isPaid = studentFeeHistory?.fees?.[fee] === true;
                    const label = fee.startsWith('m')
                        ? nepaliMonths[parseInt(fee.substring(1))]
                        : fee.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    
                    return (
                        <label key={fee} className={clsx("flex items-center space-x-2", isPaid ? "cursor-not-allowed text-slate-400" : "cursor-pointer text-slate-700")}>
                            <input
                                type="checkbox" checked={checkedFees[fee] || false} onChange={() => handleFeeCheck(fee)}
                                disabled={isPaid} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
                            />
                            <span className={clsx("text-sm", isPaid && "line-through")}>{label}</span>
                            {isPaid && <CheckSolid className="h-4 w-4 text-green-600" />}
                        </label>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-7">
                        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 mb-6">
                            <h1 className="text-2xl font-bold text-slate-800 mb-1">Fee Collection Portal</h1>
                            <p className="text-sm text-slate-500 mb-4">Select academic year, class, and student to manage fees.</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 items-center">
                                <div className="md:col-span-3">
                                    <CustomListbox value={year} onChange={handleYearChange} options={availableYears} placeholder="Year" disabled={loading.meta} />
                                </div>
                                <div className="md:col-span-3">
                                    <CustomListbox value={selectedClass} onChange={handleClassChange} options={availableClasses} placeholder="Class" disabled={!year} />
                                </div>
                                <div className="md:col-span-6">
                                    <Combobox as="div" value={selectedStudent} onChange={setSelectedStudent} disabled={!selectedClass} nullable>
                                        <div className="relative">
                                            <Combobox.Input
                                                className="w-full rounded-md border-0 bg-white py-2.5 pl-3 pr-12 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 disabled:cursor-not-allowed disabled:bg-slate-50"
                                                onChange={(event) => setStudentQuery(event.target.value)}
                                                displayValue={(student) => student?.name || ''} 
                                                placeholder="Search student by name..."
                                            />
                                            <div className="absolute inset-y-0 right-0 flex items-center">
                                                {selectedStudent && (
                                                    <button type="button" onClick={clearStudentSelection} className="p-2 text-gray-400 hover:text-gray-600 focus:outline-none">
                                                        <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                                                    </button>
                                                )}
                                                <Combobox.Button className="p-2 text-gray-400 hover:text-gray-600 focus:outline-none">
                                                    <ChevronUpDownIcon className="h-5 w-5" aria-hidden="true" />
                                                </Combobox.Button>
                                            </div>
                                            <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0" afterLeave={() => setStudentQuery('')}>
                                                <Combobox.Options className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                                    {loading.students && <div className="px-4 py-2 text-sm text-slate-500">Loading students...</div>}
                                                    {!loading.students && filteredStudents.length === 0 && <div className="px-4 py-2 text-sm text-slate-500">No students found.</div>}
                                                    {filteredStudents.map((student) => (
                                                        <Combobox.Option key={student._id} value={student} className={({ active }) => clsx('relative cursor-default select-none py-2 pl-10 pr-4', active ? 'bg-indigo-600 text-white' : 'text-gray-900')}>
                                                            {({ selected }) => (<><span className={clsx('block truncate', selected && 'font-medium')}>{student.name}</span>{selected && <span className='absolute inset-y-0 left-0 flex items-center pl-3 text-indigo-600'><CheckSolid className="h-5 w-5" /></span>}</>)}
                                                        </Combobox.Option>
                                                    ))}
                                                </Combobox.Options>
                                            </Transition>
                                        </div>
                                    </Combobox>
                                </div>
                            </div>
                        </div>
                        
                        {!selectedStudent ? (
                            <div className="text-center border-2 border-dashed border-slate-300 rounded-lg p-12 bg-white">
                                <DocumentPlusIcon className="mx-auto h-12 w-12 text-slate-400" />
                                <h3 className="mt-2 text-lg font-medium text-slate-800">Select a student to begin</h3>
                                <p className="mt-1 text-sm text-slate-500">Fee details and payment options will appear here.</p>
                            </div>
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
                                <h2 className="text-xl font-bold text-slate-800">Fee Checklist for: <span className="text-indigo-600">{selectedStudent.name}</span></h2>
                                <div className="mt-6">
                                    <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-300" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-base font-medium text-slate-500">General Fees</span></div></div>
                                    <div className="mt-4">{renderFeeCheckboxes('general')}</div>
                                </div>
                                <div className="mt-8">
                                    <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-300" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-base font-medium text-slate-500">Monthly Fees</span></div></div>
                                    <div className="mt-4">{renderFeeCheckboxes('monthly')}</div>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="lg:col-span-5 mt-6 lg:mt-0">
                        {selectedStudent && (
                            <div className="sticky top-6 bg-white border border-slate-200 rounded-lg shadow-sm p-6">
                               <h2 className="text-xl font-bold text-slate-800 mb-4">Payment Summary</h2>
                                <div className="space-y-4">
                                    <dl className="space-y-2 text-sm">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-slate-500">Previous Balance</dt>
                                            <dd className={clsx("font-medium", previousBalance > 0 ? 'text-red-600' : 'text-green-600')}>
                                                Rs. {Math.abs(previousBalance).toFixed(2)} {previousBalance > 0 ? '(Due)' : '(Credit)'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-slate-500">Today's Bill ({selectedStudent.scholarship || '0%'} scholarship)</dt>
                                            <dd className="font-medium text-slate-800">Rs. {todaysBill.toFixed(2)}</dd>
                                        </div>
                                    </dl>
                                    
                                    <div className="border-t border-slate-200 !mt-3 !mb-3"></div>
                                    
                                    <dl className="text-base">
                                      <div className="flex justify-between items-center"><dt className="font-semibold text-slate-800">Total Due</dt><dd className="font-bold text-slate-900">Rs. {totalDueBeforePayment.toFixed(2)}</dd></div>
                                    </dl>
                                    
                                    <div>
                                        <label htmlFor="special-discount" className="block text-sm font-medium leading-6 text-slate-900">Special Discount</label>
                                        <div className="relative mt-1 rounded-md shadow-sm"><input type="number" id="special-discount" value={specialDiscount} onChange={e => setSpecialDiscount(e.target.value)} className="block w-full rounded-md border-0 py-2.5 p-5 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm" placeholder="0.00" /></div>
                                    </div>

                                    <div>
                                        <label htmlFor="received-amount" className="block text-sm font-medium leading-6 text-slate-900">Received Amount</label>
                                        <div className="relative mt-1 rounded-md shadow-sm"><input type="number" id="received-amount" value={receivedAmount} onChange={e => setReceivedAmount(e.target.value)} className="block w-full rounded-md border-0 py-2.5 p-5 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm" placeholder="0.00" /></div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium leading-6 text-slate-900">Payment Date</label>
                                        <div className="mt-1 grid grid-cols-2 gap-4">
                                            <CustomListbox value={paymentMonth} onChange={setPaymentMonth} options={months} placeholder="Month" />
                                            <CustomListbox value={paymentDate} onChange={setPaymentDate} options={dates} placeholder="Date" />
                                        </div>
                                    </div>
                                    
                                    <div className={clsx("p-4 rounded-lg !mt-6", finalBalance > 0 ? 'bg-red-50' : 'bg-green-50')}>
                                        <div className="flex justify-between items-center">
                                            <span className={clsx("text-lg font-bold", finalBalance > 0 ? 'text-red-800' : 'text-green-800')}>Final Balance:</span>
                                            <div className="text-right">
                                                <span className={clsx("text-lg font-bold", finalBalance > 0 ? 'text-red-800' : 'text-green-800')}>Rs. {Math.abs(finalBalance).toFixed(2)}</span>
                                                <span className={clsx("ml-1 text-xs font-medium", finalBalance > 0 ? 'text-red-700' : 'text-green-700')}>{finalBalance > 0 ? '(Due)' : '(Credit)'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button type="button" onClick={handleSave} disabled={loading.fee || loading.saving} className="w-full inline-flex justify-center items-center rounded-md bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-300 disabled:cursor-not-allowed">
                                        {loading.saving ? <><ArrowPathIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" /> Saving...</> : <><CheckCircleIcon className="-ml-1 mr-2 h-5 w-5" /> Save Payment</>}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div aria-live="assertive" className="pointer-events-none fixed inset-0 flex items-end px-4 py-6 sm:items-start sm:p-6 z-20">
                    <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
                        <Transition show={notification.open} as={Fragment} enter="transform ease-out duration-300 transition" enterFrom="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2" enterTo="translate-y-0 opacity-100 sm:translate-x-0" leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                            <div className={clsx("pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5", notification.severity === 'success' ? 'bg-green-100' : 'bg-red-100')}>
                                <div className="p-4"><div className="flex items-start"><div className="flex-shrink-0">{notification.severity === 'success' ? <CheckCircleIcon className="h-6 w-6 text-green-500" /> : <XCircleSolid className="h-6 w-6 text-red-500" />}</div><div className="ml-3 w-0 flex-1 pt-0.5"><p className={clsx("text-sm font-medium", notification.severity === 'success' ? 'text-green-800' : 'text-red-800')}>{notification.message}</p></div><div className="ml-4 flex flex-shrink-0"><button type="button" onClick={() => setNotification({ ...notification, open: false })} className="inline-flex rounded-md bg-transparent text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"><XMarkIcon className="h-5 w-5" /></button></div></div></div>
                            </div>
                        </Transition>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeeEntryPage;