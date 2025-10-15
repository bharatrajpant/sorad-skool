import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import Student from '@/app/models/studentModel';

export async function GET() {
  await dbConnect();

  try {
    const classes = await Student.distinct('class');
    
    // You can add custom sorting logic here if needed, e.g., for LKG, UKG, etc.
    const sortedClasses = classes.sort(); 

    return NextResponse.json(sortedClasses);
  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}