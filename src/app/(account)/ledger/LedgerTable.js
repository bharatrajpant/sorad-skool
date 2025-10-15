import React from 'react';
import styles from './ledger.module.css';

const LedgerTable = ({ data, studentClass }) => {
  // Helper to render a cell with a conditional 'paid' class
  const renderFeeCell = (fee) => (
    <td className={fee.isPaid ? styles.paid : ''}>{fee.value}</td>
  );

  return (
    <>
      <h4 className={styles.subHeader}>Ledger of students fee of Class-{studentClass}</h4>
      <table className={styles.ledgerTable}>
        <thead>
          <tr>
            <th rowSpan="2">Regd No</th>
            <th rowSpan="2">Year</th>
            <th rowSpan="2">Name</th>
            <th colSpan="9">General Fee</th>
            <th colSpan="13">Monthly Fee</th>
            <th rowSpan="2">Grand Total</th>
            <th rowSpan="2">Remarks</th>
          </tr>
          <tr>
            <th>Admission</th><th>Yearly</th><th>Sports</th><th>Child Club</th>
            <th>Diary</th><th>Medical</th><th>Form</th><th>others</th><th>Total</th>
            <th>Baishakh</th><th>Jesth</th><th>Asadh</th><th>Sawan</th>
            <th>Bhadra</th><th>Asoj</th><th>Kartik</th><th>Mangsir</th>
            <th>Paush</th><th>Magh</th><th>Phalgun</th><th>Chaitra</th><th>Total</th>
          </tr>
        </thead>
        <tbody>
          {data.map((student) => (
            <tr key={student.regdNo}>
              <td>{student.regdNo}</td>
              <td>{student.year}</td>
              <td className={styles.studentName}>{student.name}</td>
              {renderFeeCell(student.generalFee.admission)}
              {renderFeeCell(student.generalFee.yearly)}
              {renderFeeCell(student.generalFee.sports)}
              {renderFeeCell(student.generalFee.childClub)}
              {renderFeeCell(student.generalFee.diary)}
              {renderFeeCell(student.generalFee.medical)}
              {renderFeeCell(student.generalFee.form)}
              {renderFeeCell(student.generalFee.others)}
              <td><b>{student.generalFee.total}</b></td>
              {renderFeeCell(student.monthlyFee.months.baishakh)}
              {renderFeeCell(student.monthlyFee.months.jestha)}
              {renderFeeCell(student.monthlyFee.months.asadh)}
              {renderFeeCell(student.monthlyFee.months.sawan)}
              {renderFeeCell(student.monthlyFee.months.bhadra)}
              {renderFeeCell(student.monthlyFee.months.asoj)}
              {renderFeeCell(student.monthlyFee.months.kartik)}
              {renderFeeCell(student.monthlyFee.months.mangsir)}
              {renderFeeCell(student.monthlyFee.months.paush)}
              {renderFeeCell(student.monthlyFee.months.magh)}
              {renderFeeCell(student.monthlyFee.months.phalgun)}
              {renderFeeCell(student.monthlyFee.months.chaitra)}
              <td><b>{student.monthlyFee.total}</b></td>
              <td><b>{student.grandTotal}</b></td>
              <td></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default LedgerTable;