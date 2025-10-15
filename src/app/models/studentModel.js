// app/models/studentModel.js
import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  year: {
    type: String,
    required: true
  },
  regdno: {
    type: String,
    required: true
  },
  class: {
    type: String,
    required: true
  },
  rollno: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    required: true
  },
  fname: {
    type: String,
    default: ''
  },
  mname: {
    type: String,
    default: ''
  },
  dob: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  contact: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Compound index for year and regdno
studentSchema.index({ year: 1, regdno: 1 }, { unique: true });

export default mongoose.models.Student || mongoose.model('Student', studentSchema);