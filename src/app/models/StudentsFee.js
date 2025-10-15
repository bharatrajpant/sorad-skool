import mongoose from 'mongoose';

const TransactionSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  amountReceived: {
    type: Number,
    required: true
  },
  discountAmount: {
    type: Number,
    default: 0
  },
  feesPaidInTransaction: {
    type: [String],
    default: []
  }
});

const StudentFeeSchema = new mongoose.Schema({
  regdno: { type: String, required: true },
  year: { type: String, required: true },
  fees: { type: Map, of: Boolean, default: {} },
  cumulativeReceivedAmount: { type: Number, default: 0 },
  totalSpecialDiscount: { type: Number, default: 0 },
  dueAmount: { type: Number, default: 0 },
  transactions: [TransactionSchema]
}, { timestamps: true });

StudentFeeSchema.index({ regdno: 1, year: 1 }, { unique: true });

export default mongoose.models.StudentFee || mongoose.model('StudentFee', StudentFeeSchema);