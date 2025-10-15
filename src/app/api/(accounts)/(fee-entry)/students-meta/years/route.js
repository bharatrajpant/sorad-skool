import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import Student from '@/app/models/studentModel';

export async function GET() {
  await dbConnect();

  try {
    // .distinct() finds unique values for a specific field
    const years = await Student.distinct('year');
    
    // Sort descending to show the most recent year first
    const sortedYears = years.sort((a, b) => b.localeCompare(a));

    return NextResponse.json(sortedYears);
  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}