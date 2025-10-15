import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/db';
import Staff from '@/app/models/Staff';

// GET all staff or search staff
export async function GET(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');

  try {
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { post: { $regex: search, $options: 'i' } },
          { qualification: { $regex: search, $options: 'i' } },
        ],
      };
    }
    const staff = await Staff.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: staff });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// POST a new staff member
export async function POST(request) {
    console.log("Attempting to connect to the database..."); // --> DEBUGGING LINE
    await dbConnect();
    console.log("Database connected."); // --> DEBUGGING LINE
  
    try {
      // 1. Log the raw request body
      const body = await request.json();
      console.log("API POST Request Received. Body:", JSON.stringify(body, null, 2)); // --> DEBUGGING LINE
  
      // 2. Attempt to create the document in the database
      console.log("Attempting to create staff document in MongoDB..."); // --> DEBUGGING LINE
      const staff = await Staff.create(body);
      console.log("Staff document created successfully:", staff); // --> DEBUGGING LINE
      
      // 3. Return a success response
      return NextResponse.json({ success: true, data: staff }, { status: 201 });
  
    } catch (error) {
      // 4. Catch and log any errors, especially validation errors
      console.error("\n--- AN ERROR OCCURRED IN POST ROUTE ---"); // --> DEBUGGING LINE
      console.error("Error Name:", error.name); // --> DEBUGGING LINE
      
      // Check if it's a Mongoose validation error, which is the most common cause for a 400 error
      if (error.name === 'ValidationError') {
        console.error("MONGOOSE VALIDATION ERROR DETAILS:", JSON.stringify(error.errors, null, 2)); // --> DEBUGGING LINE
        
        // Create a cleaner error message object to send to the client
        const errorMessages = Object.values(error.errors).map(e => e.message);
  
        return NextResponse.json({ 
          success: false, 
          error: "Validation Failed", 
          details: errorMessages 
        }, { status: 400 });
      }
  
      // Handle other potential errors (e.g., database connection issues, syntax errors)
      console.error("Full Error Object:", error); // --> DEBUGGING LINE
      return NextResponse.json({ success: false, error: "An unexpected server error occurred.", details: error.message }, { status: 500 });
    }
  }

// PUT (update) a staff member
export async function PUT(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const updatedStaff = await Staff.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });
    if (!updatedStaff) {
      return NextResponse.json({ success: false, error: 'Staff not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedStaff });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// DELETE a staff member
export async function DELETE(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
  }

  try {
    const deletedStaff = await Staff.findByIdAndDelete(id);
    if (!deletedStaff) {
      return NextResponse.json({ success: false, error: 'Staff not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}