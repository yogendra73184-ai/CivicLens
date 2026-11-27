import mongoose from 'mongoose';

export const CATEGORIES = ['Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 'Streetlight', 'Other'];
export const STATUSES = ['Submitted', 'In Review', 'In Progress', 'Resolved', 'Rejected'];

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 15, maxlength: 2000 },
  category: { type: String, enum: CATEGORIES, required: true },
  location: { type: String, required: true, trim: true, maxlength: 240 },
  image: { type: String, default: '' },
  status: { type: String, enum: STATUSES, default: 'Submitted' },
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  statusHistory: [{ status: { type: String, enum: STATUSES }, note: { type: String, maxlength: 300 }, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, changedAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

complaintSchema.index({ createdAt: -1 });
export default mongoose.model('Complaint', complaintSchema);
