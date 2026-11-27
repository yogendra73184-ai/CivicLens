import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function listComplaints(req, res) {
  const { status, category, search, page = 1, limit = 100 } = req.query;
  const filter = req.user.role === 'admin' ? {} : { citizen: req.user.id };
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (search) filter.$or = [{ title: new RegExp(escapeRegex(search), 'i') }, { location: new RegExp(escapeRegex(search), 'i') }];
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 100);
  const [items, total] = await Promise.all([
    Complaint.find(filter).populate('citizen', 'name email').sort({ createdAt: -1 }).skip((Math.max(Number(page) || 1, 1) - 1) * safeLimit).limit(safeLimit),
    Complaint.countDocuments(filter),
  ]);
  res.json({ complaints: items, pagination: { total, page: Number(page) || 1, pages: Math.ceil(total / safeLimit) } });
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function createComplaint(req, res) {
  const { title, description, category, location } = req.body;
  if (!title?.trim() || !description?.trim() || !category || !location?.trim()) return res.status(400).json({ message: 'Title, description, category, and location are required.' });
  const complaint = await Complaint.create({ title, description, category, location, image: req.file ? `/uploads/${req.file.filename}` : '', citizen: req.user.id, statusHistory: [{ status: 'Submitted', note: 'Report submitted', changedBy: req.user.id }] });
  await complaint.populate('citizen', 'name email');
  res.status(201).json({ complaint });
}

export async function updateComplaint(req, res) {
  const { status, note = '' } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Report not found.' });
  if (!['Submitted', 'In Review', 'In Progress', 'Resolved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Choose a valid status.' });
  complaint.status = status;
  complaint.statusHistory.push({ status, note: String(note).slice(0, 300), changedBy: req.user.id });
  await complaint.save();
  await complaint.populate('citizen', 'name email');
  res.json({ complaint });
}

export async function deleteComplaint(req, res) {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Report not found.' });
  if (complaint.image) await fs.unlink(path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads', path.basename(complaint.image))).catch(() => {});
  await complaint.deleteOne();
  res.json({ message: 'Report deleted.' });
}

export async function getStats(_req, res) {
  const [total, open, progress, resolved, categoryRows, recent] = await Promise.all([
    Complaint.countDocuments(), Complaint.countDocuments({ status: { $in: ['Submitted', 'In Review'] } }),
    Complaint.countDocuments({ status: 'In Progress' }), Complaint.countDocuments({ status: 'Resolved' }),
    Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Complaint.find().sort({ createdAt: -1 }).limit(5).populate('citizen', 'name'),
  ]);
  const byStatus = await Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  res.json({ stats: { total, open, progress, resolved, byCategory: categoryRows, byStatus, recent } });
}

export async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 }).select('name email role createdAt');
  res.json({ users });
}

export async function updateUserRole(req, res) {
  if (req.params.id === req.user.id) return res.status(400).json({ message: 'You cannot change your own role.' });
  if (!['citizen', 'admin'].includes(req.body.role)) return res.status(400).json({ message: 'Choose a valid role.' });
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select('name email role createdAt');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json({ user });
}
