import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ class: 1, rollNumber: 1 });

const Student = mongoose.model('Student', studentSchema);
export default Student;
