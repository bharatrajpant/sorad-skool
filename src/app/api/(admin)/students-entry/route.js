// app/api/students/upload/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import Student from '@/app/models/studentModel';
import * as XLSX from 'xlsx';

// Helper functions (as in your original controller)
const convertNepaliDate = (nepaliDate) => {
    if (!nepaliDate) return '';
    const parts = nepaliDate.toString().split('-');
    if (parts.length === 3) {
        const year = parts[0].padStart(4, '0');
        const month = parts[1].padStart(2, '0');
        const day = parts[2].padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    return nepaliDate.toString();
};

const convertNepaliYear = (nepaliYear) => {
    if (!nepaliYear) return '';
    const year = parseInt(nepaliYear);
    if (isNaN(year)) return nepaliYear.toString();
    return year.toString();
};

export async function POST(request) {
  await dbConnect();

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Read the Excel file
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    if (jsonData.length === 0) {
      return NextResponse.json({ success: false, message: 'No data found in Excel file' }, { status: 400 });
    }

    let inserted = 0;
    let updated = 0;
    let errors = [];

    // Process each row
    for (let i = 0; i < jsonData.length; i++) {
      const row = jsonData[i];
      
      try {
        const studentData = {
          year: convertNepaliYear(row['Year']) || '',
          regdno: row['Student Id']?.toString() || '',
          class: row['CurrentClass']?.toString() || '',
          rollno: row['Sn']?.toString() || '',
          name: row['FullName'] || '',
          fname: row['Father Name'] || '',
          mname: row['Mother Name'] || '',
          dob: convertNepaliDate(row['DOB']) || '',
          address: row['Address'] || '',
          contact: row['Guardian Contact Number']?.toString() || ''
        };

        if (!studentData.regdno || !studentData.name || !studentData.year) {
          errors.push({
            row: i + 2,
            message: 'Missing required fields (Student Id, FullName, or Year)',
            data: row
          });
          continue;
        }

        const existingStudent = await Student.findOne({
          regdno: studentData.regdno,
          year: studentData.year
        });

        if (existingStudent) {
          await Student.findByIdAndUpdate(existingStudent._id, studentData);
          updated++;
        } else {
          await Student.create(studentData);
          inserted++;
        }
      } catch (error) {
        errors.push({
          row: i + 2,
          message: error.message,
          data: row
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Students data processed successfully',
      stats: {
        total: jsonData.length,
        inserted,
        updated,
        failed: errors.length
      },
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Error processing file:', error);
    return NextResponse.json({
      success: false,
      message: 'Error processing file',
      error: error.message
    }, { status: 500 });
  }
}