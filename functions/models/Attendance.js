const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD format for easy querying
      required: true,
    },
    timeIn: {
      type: Date,
      required: true,
    },
    timeOut: {
      type: Date,
      default: null,
    },
    totalHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['clocked-in', 'completed'],
      default: 'clocked-in',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index: one active session per user per day
attendanceSchema.index({ userId: 1, date: 1 });

// ─── Calculate total hours on time-out ────────────────────
attendanceSchema.methods.calculateHours = function () {
  if (this.timeIn && this.timeOut) {
    const diffMs = this.timeOut.getTime() - this.timeIn.getTime();
    // Convert ms → hours, rounded to 2 decimal places
    this.totalHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
    this.status = 'completed';
  }
  return this.totalHours;
};

module.exports = mongoose.model('Attendance', attendanceSchema);
