import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import StudentFee from '@/app/models/StudentsFee';

export async function POST(request) {
  await dbConnect();

  try {
    const body = await request.json();
    const {
      regdno, year, fees, receivedAmount, discountAmount,
      cumulativeReceivedAmount, totalSpecialDiscount, dueAmount, paymentDate
    } = body;

    let studentFee = await StudentFee.findOne({ regdno, year });
    if (!studentFee) {
      studentFee = new StudentFee({ regdno, year, fees: {}, transactions: [] });
    }

    const newlyPaidFees = Object.keys(fees).filter(
      (feeKey) => fees[feeKey] && !studentFee.fees.get(feeKey)
    );

    if (Number(receivedAmount) > 0 || Number(discountAmount) > 0) {
      studentFee.transactions.push({
        amountReceived: Number(receivedAmount),
        discountAmount: Number(discountAmount || 0),
        feesPaidInTransaction: newlyPaidFees,
        date: new Date(paymentDate)
      });
    }
    
    // Update student fee document
    studentFee.fees = fees;
    studentFee.cumulativeReceivedAmount = cumulativeReceivedAmount;
    studentFee.totalSpecialDiscount = totalSpecialDiscount;
    studentFee.dueAmount = dueAmount;

    await studentFee.save();

    // Nullify due amount in all previous years for this student
    await StudentFee.updateMany(
      { regdno: regdno, year: { $ne: year } },
      { $set: { dueAmount: 0 } }
    );

    return NextResponse.json(studentFee);

  } catch (err) {
    console.error(err.message);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}