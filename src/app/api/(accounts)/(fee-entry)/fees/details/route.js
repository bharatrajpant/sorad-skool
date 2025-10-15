import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import StudentFee from '@/app/models/StudentsFee';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const regdno = searchParams.get('regdno');
  const year = searchParams.get('year');

  if (!regdno || !year) {
    return NextResponse.json({ msg: 'Registration number and year are required.' }, { status: 400 });
  }

  await dbConnect();

  try {
    const feeDetails = await StudentFee.findOne({ regdno, year });
    if (!feeDetails) {
      // Return a 200 OK with null data, as this is an expected state.
      return NextResponse.json(null);
    }
    return NextResponse.json(feeDetails);
  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}