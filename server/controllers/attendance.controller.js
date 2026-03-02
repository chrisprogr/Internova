const Attendance = require('../models/Attendance');
const PDFDocument = require('pdfkit');

/**
 * Helper: get today's date string in YYYY-MM-DD
 */
const getTodayString = () => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

/**
 * POST /api/attendance/time-in
 * Record a time-in for the current user
 */
exports.timeIn = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = getTodayString();

    // Check if already clocked in today
    const existing = await Attendance.findOne({
      userId,
      date: today,
      status: 'clocked-in',
    });

    if (existing) {
      return res.status(400).json({
        error: 'You are already clocked in today. Please time out first.',
      });
    }

    const record = await Attendance.create({
      userId,
      date: today,
      timeIn: new Date(),
      notes: req.body.notes || '',
    });

    res.status(201).json({
      message: 'Time-in recorded successfully',
      attendance: record,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/attendance/time-out
 * Record time-out and calculate rendered hours
 */
exports.timeOut = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = getTodayString();

    // Find the active clocked-in record for today
    const record = await Attendance.findOne({
      userId,
      date: today,
      status: 'clocked-in',
    });

    if (!record) {
      return res.status(400).json({
        error: 'No active time-in found for today. Please time in first.',
      });
    }

    record.timeOut = new Date();
    record.calculateHours();
    await record.save();

    res.json({
      message: 'Time-out recorded successfully',
      attendance: record,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/logs
 * Get attendance logs for the authenticated user
 * Supports ?page=1&limit=20&from=YYYY-MM-DD&to=YYYY-MM-DD
 */
exports.getLogs = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = { userId };

    // Date range filtering
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = req.query.from;
      if (req.query.to) filter.date.$lte = req.query.to;
    }

    const [logs, total] = await Promise.all([
      Attendance.find(filter)
        .sort({ date: -1, timeIn: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Attendance.countDocuments(filter),
    ]);

    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/summary
 * Get hours summary for authenticated user
 */
exports.getSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const result = await Attendance.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalRenderedHours: { $sum: '$totalHours' },
          totalDays: { $sum: 1 },
          completedDays: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]);

    const summary = result[0] || {
      totalRenderedHours: 0,
      totalDays: 0,
      completedDays: 0,
    };

    // Check if currently clocked in
    const today = getTodayString();
    const activeSession = await Attendance.findOne({
      userId,
      date: today,
      status: 'clocked-in',
    });

    res.json({
      totalRenderedHours: Math.round(summary.totalRenderedHours * 100) / 100,
      requiredHours: req.user.requiredHours,
      remainingHours: Math.max(
        0,
        Math.round((req.user.requiredHours - summary.totalRenderedHours) * 100) / 100
      ),
      progressPercent: Math.min(
        100,
        Math.round((summary.totalRenderedHours / req.user.requiredHours) * 10000) / 100
      ),
      totalDays: summary.totalDays,
      completedDays: summary.completedDays,
      isClockedIn: !!activeSession,
      activeSession: activeSession || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/report
 * Generate and download a PDF attendance report
 */
exports.generateReport = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = req.user;

    const logs = await Attendance.find({ userId, status: 'completed' })
      .sort({ date: 1 })
      .lean();

    const totalHours = logs.reduce((sum, l) => sum + l.totalHours, 0);

    // Create PDF
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=internova-report-${user.fullName.replace(/\s+/g, '_')}.pdf`
    );

    doc.pipe(res);

    // Header
    doc
      .fontSize(22)
      .font('Helvetica-Bold')
      .text('INTERNOVA', { align: 'center' });
    doc
      .fontSize(10)
      .font('Helvetica')
      .text('Internship Attendance & Rendered Hours Report', {
        align: 'center',
      });
    doc.moveDown(1.5);

    // Student info
    doc.fontSize(11).font('Helvetica-Bold').text('Student Information');
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Name: ${user.fullName}`);
    doc.text(`Email: ${user.email}`);
    doc.text(`School: ${user.school || 'N/A'}`);
    doc.text(`Course: ${user.course || 'N/A'}`);
    doc.text(`Company: ${user.companyName || 'N/A'}`);
    doc.text(`Role: ${user.internshipRole || 'N/A'}`);
    doc.text(`Required Hours: ${user.requiredHours}`);
    doc.text(`Total Rendered Hours: ${Math.round(totalHours * 100) / 100}`);
    doc.text(
      `Remaining: ${Math.max(0, Math.round((user.requiredHours - totalHours) * 100) / 100)} hours`
    );
    doc.moveDown(1.5);

    // Table header
    doc.fontSize(11).font('Helvetica-Bold').text('Attendance Log');
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.5);

    // Table columns
    const tableTop = doc.y;
    const col = { date: 50, timeIn: 150, timeOut: 280, hours: 420 };

    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('Date', col.date, tableTop);
    doc.text('Time In', col.timeIn, tableTop);
    doc.text('Time Out', col.timeOut, tableTop);
    doc.text('Hours', col.hours, tableTop);
    doc.moveDown(0.5);

    // Table rows
    doc.font('Helvetica').fontSize(9);
    logs.forEach((log) => {
      if (doc.y > 720) {
        doc.addPage();
      }
      const y = doc.y;
      doc.text(log.date, col.date, y);
      doc.text(
        new Date(log.timeIn).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        col.timeIn,
        y
      );
      doc.text(
        log.timeOut
          ? new Date(log.timeOut).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })
          : '—',
        col.timeOut,
        y
      );
      doc.text(log.totalHours.toFixed(2), col.hours, y);
      doc.moveDown(0.3);
    });

    // Footer
    doc.moveDown(2);
    doc
      .fontSize(8)
      .fillColor('#888')
      .text(
        `Generated by Internova on ${new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}`,
        { align: 'center' }
      );

    doc.end();
  } catch (error) {
    next(error);
  }
};
