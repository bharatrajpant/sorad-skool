import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db'; // Assuming dbConnect is in /lib
import Student from '@/app/models/studentModel';
import FeeSetting from '@/app/models/FeeSet';
import StudentFee from '@/app/models/StudentsFee'; // Make sure you have this model

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get('year');
  const studentClass = searchParams.get('class');

  if (!year || !studentClass) {
    return NextResponse.json({ error: 'Year and Class parameters are required' }, { status: 400 });
  }

  await dbConnect();

  try {
    // 1. Fetch all necessary data in parallel
    const [students, feeSettings, studentFeesDocs] = await Promise.all([
      Student.find({ year, class: studentClass }).sort({ name: 1 }).lean(),
      FeeSetting.findOne({}).lean(),
      StudentFee.find({ year }).lean()
    ]);

    if (!feeSettings) {
      return NextResponse.json({ error: 'Fee settings have not been configured' }, { status: 404 });
    }

    // 2. Create a fast lookup map for student fee payment status
    const feesPaidMap = new Map();
    studentFeesDocs.forEach(feeDoc => {
      if (feeDoc.regdno && feeDoc.fees) {
        feesPaidMap.set(feeDoc.regdno, feeDoc.fees);
      }
    });

    // 3. Define mapping for monthly fee keys (m1, m2, etc.)
    const nepaliMonths = [
      { key: 'm1', name: 'Baishakh' }, { key: 'm2', name: 'Jestha' },
      { key: 'm3', name: 'Asadh' }, { key: 'm4', name: 'Sawan' },
      { key: 'm5', name: 'Bhadra' }, { key: 'm6', name: 'Asoj' },
      { key: 'm7', name: 'Kartik' }, { key: 'm8', name: 'Mangsir' },
      { key: 'm9', name: 'Paush' }, { key: 'm10', name: 'Magh' },
      { key: 'm11', name: 'Phalgun' }, { key: 'm12', name: 'Chaitra' }
    ];

    // 4. Process each student to build the ledger row
    const ledgerData = students.map((student, index) => {
      const paidStatus = feesPaidMap.get(student.regdno) || {};
      const monthlyFeeAmount = feeSettings[`c_${studentClass}`] || 0;

      // Structure General Fees with value and paid status
      const generalFee = {
        admission: { value: feeSettings.admission || 0, isPaid: !!paidStatus.admission },
        yearly: { value: feeSettings.yearly || 0, isPaid: !!paidStatus.yearly },
        sports: { value: feeSettings.sports || 0, isPaid: !!paidStatus.sports },
        childClub: { value: feeSettings.club || 0, isPaid: !!paidStatus.club },
        diary: { value: feeSettings.diary || 0, isPaid: !!paidStatus.diary },
        medical: { value: feeSettings.health || 0, isPaid: !!paidStatus.health },
        form: { value: feeSettings.form_fee || 0, isPaid: !!paidStatus.form_fee },
        others: { value: feeSettings.others || 0, isPaid: !!paidStatus.others },
      };
      generalFee.total = Object.values(generalFee).reduce((sum, fee) => sum + fee.value, 0);

      // Structure Monthly Fees with value and paid status
      const monthlyFee = { months: {} };
      nepaliMonths.forEach(month => {
        monthlyFee.months[month.name.toLowerCase()] = {
          value: monthlyFeeAmount,
          isPaid: !!paidStatus[month.key]
        };
      });
      monthlyFee.total = monthlyFeeAmount * 12;

      const grandTotal = generalFee.total + monthlyFee.total;

      return {
        regdNo: index + 1,
        year: student.year,
        name: student.name,
        generalFee,
        monthlyFee,
        grandTotal,
      };
    });

    return NextResponse.json(ledgerData);

  } catch (error) {
    console.error('Failed to fetch ledger data:', error);
    return NextResponse.json({ error: 'Server error while fetching ledger data' }, { status: 500 });
  }
}