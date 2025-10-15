import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import StudentFee from '@/app/models/StudentsFee';

export async function GET(request, { params }) {
  const { regdno, currentYear } = params;

  await dbConnect();

  try {
    const pastRecords = await StudentFee.find({ regdno: regdno, year: { $ne: currentYear } });
    const totalPastDue = pastRecords.reduce((sum, record) => sum + (record.dueAmount || 0), 0);
    const previousDue = totalPastDue < 0 ? Math.abs(totalPastDue) : 0;
    
    return NextResponse.json({ previousYearsDue: previousDue });
  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}