import mongoose from 'mongoose';

const FeeSettSchema = new mongoose.Schema({
  admission: { type: Number, default: 0 },
  yearly: { type: Number, default: 0 },
  c_p: { type: Number, default: 0 },
  c_n: { type: Number, default: 0 },
  c_l: { type: Number, default: 0 },
  c_u: { type: Number, default: 0 },
  c_1: { type: Number, default: 0 },
  c_2: { type: Number, default: 0 },
  c_3: { type: Number, default: 0 },
  c_4: { type: Number, default: 0 },
  c_5: { type: Number, default: 0 },
  c_6: { type: Number, default: 0 },
  c_7: { type: Number, default: 0 },
  c_8: { type: Number, default: 0 },
  sports: { type: Number, default: 0 },
  tour: { type: Number, default: 0 },
  club: { type: Number, default: 0 },
  health: { type: Number, default: 0 },
  form_fee: { type: Number, default: 0 },
  others: { type: Number, default: 0 },
  diary: { type: Number, default: 0 },
  '1st_term_exam': { type: Number, default: 0 },
  '2nd_term_exam': { type: Number, default: 0 },
  final_exam: { type: Number, default: 0 },
});

export default mongoose.models.FeeSet || mongoose.model('FeeSet', FeeSettSchema, 'fee_sett');