import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const ReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['theft', 'harassment', 'violence', 'fraud', 'other'], default: 'other' },
  location: { type: String, required: true },
  dateOfIncident: { type: Date, required: true },
  evidenceFiles: [{ type: String }], // /uploads/filename.ext
  status: { type: String, enum: ['Pending', 'Verified', 'Under Investigation', 'Resolved'], default: 'Pending' },
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // police
  notes: [NoteSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Report', ReportSchema);
    