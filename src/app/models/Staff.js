import mongoose from 'mongoose';

const StaffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name.'],
  },
  post: {
    type: String,
    required: [true, 'Please provide a post.'],
    enum: ['Founder', 'Manager', 'Principal', 'Accountant', 'Teacher', 'Assistant Teacher', 'Volunteer Teacher', 'Office Assistant', 'Guard', 'Driver'],
  },
  level: {
    type: String,
    required: [true, 'Please provide a level.'],
    enum: ['Basic', 'Primary', 'Pre-primary', 'ECD'],
  },
  dateOfJoining: {
    type: Date,
    required: [true, 'Please provide the date of joining.'],
  },
  basicSalary: {
    type: Number,
    required: [true, 'Please provide a basic salary.'],
  },
  qualification: {
    type: String,
    required: [true, 'Please provide a qualification.'],
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Please provide the date of birth.'],
  },
}, { timestamps: true });

export default mongoose.models.Staff || mongoose.model('Staff', StaffSchema);