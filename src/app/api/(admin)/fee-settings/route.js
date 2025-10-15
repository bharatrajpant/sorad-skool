import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import FeeSet from '@/app/models/FeeSet';

export async function GET() {
  await dbConnect();

  try {
    let settings = await FeeSet.findOne();
    if (!settings) {
      settings = await FeeSet.create({});
    }
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ message: 'Server error while fetching data.' }, { status: 500 });
  }
}

export async function POST(request) {
  await dbConnect();

  try {
    const body = await request.json();
    const updatedSettings = await FeeSet.findOneAndUpdate(
      {},
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    );
    return NextResponse.json({
      message: 'Fee settings saved successfully!',
      data: updatedSettings,
    });
  } catch (error) {
    return NextResponse.json({ message: 'Server error while saving data.' }, { status: 500 });
  }
}