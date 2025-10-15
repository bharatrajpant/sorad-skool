import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import Student from '@/app/models/studentModel';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get('year');
  const studentClass = searchParams.get('class');
  
  await dbConnect();

  try {
    let query = {};
    if (year) query.year = year;
    if (studentClass) query.class = studentClass;

    const students = await Student.find(query).select('name regdno scholarship');
    return NextResponse.json(students);
  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}