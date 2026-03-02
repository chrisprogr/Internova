const User = require('../models/User');
const Attendance = require('../models/Attendance');
const PDFDocument = require('pdfkit');

/**
 * GET /api/admin/students
 * List all student accounts with their hours summary
 */
exports.getStudents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const filter = { role: 'student' };
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { school: { $regex: search, $options: 'i' } },
      ];
    }

    const [students, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    // Aggregate hours per student
    const studentIds = students.map((s) => s._id);
    const hoursAgg = await Attendance.aggregate([
      { $match: { userId: { $in: studentIds } } },
      {
        $group: {
          _id: '$userId',
          totalRenderedHours: { $sum: '$totalHours' },
          totalDays: { $sum: 1 },
        },
      },
    ]);

    const hoursMap = {};
    hoursAgg.forEach((h) => {
      hoursMap[h._id.toString()] = h;
    });

    const enriched = students.map((s) => {
      const hours = hoursMap[s._id.toString()] || {
        totalRenderedHours: 0,
        totalDays: 0,
      };
      return {
        ...s,
        totalRenderedHours: Math.round(hours.totalRenderedHours * 100) / 100,
        totalDays: hours.totalDays,
        progressPercent: Math.min(
          100,
          Math.round((hours.totalRenderedHours / s.requiredHours) * 10000) / 100
        ),
      };
    });

    res.json({
      students: enriched,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/students/:id/logs
 * Get attendance logs for a specific student
 */
exports.getStudentLogs = async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await User.findById(id).lean();
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    const logs = await Attendance.find({ userId: id })
      .sort({ date: -1 })
      .lean();

    const totalHours = logs.reduce((sum, l) => sum + l.totalHours, 0);

    res.json({
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        school: student.school,
        course: student.course,
        companyName: student.companyName,
        requiredHours: student.requiredHours,
      },
      logs,
      totalRenderedHours: Math.round(totalHours * 100) / 100,
      remainingHours: Math.max(
        0,
        Math.round((student.requiredHours - totalHours) * 100) / 100
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/overview
 * System-wide statistics
 */
exports.getOverview = async (req, res, next) => {
  try {
    const [totalStudents, totalAttendanceRecords, hoursAgg, todayActive] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        Attendance.countDocuments(),
        Attendance.aggregate([
          {
            $group: {
              _id: null,
              totalSystemHours: { $sum: '$totalHours' },
            },
          },
        ]),
        Attendance.countDocuments({
          date: new Date().toISOString().split('T')[0],
          status: 'clocked-in',
        }),
      ]);

    res.json({
      totalStudents,
      totalAttendanceRecords,
      totalSystemHours:
        hoursAgg[0] ? Math.round(hoursAgg[0].totalSystemHours * 100) / 100 : 0,
      activeTodayCount: todayActive,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/report/:id
 * Generate PDF report for a specific student
 */
exports.generateStudentReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user || user.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    const logs = await Attendance.find({ userId: id, status: 'completed' })
      .sort({ date: 1 })
      .lean();

    const totalHours = logs.reduce((sum, l) => sum + l.totalHours, 0);

    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=internova-report-${user.fullName.replace(/\s+/g, '_')}.pdf`
    );

    doc.pipe(res);

    // Header
    doc.fontSize(22).font('Helvetica-Bold').text('INTERNOVA', { align: 'center' });
    doc
      .fontSize(10)
      .font('Helvetica')
      .text('Internship Attendance & Rendered Hours Report', { align: 'center' });
    doc
      .fontSize(8)
      .fillColor('#888')
      .text('Generated by Administrator', { align: 'center' });
    doc.fillColor('#000');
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
    doc.text(`Total Rendered: ${Math.round(totalHours * 100) / 100} hours`);
    doc.text(
      `Remaining: ${Math.max(0, Math.round((user.requiredHours - totalHours) * 100) / 100)} hours`
    );
    doc.moveDown(1.5);

    // Table
    doc.fontSize(11).font('Helvetica-Bold').text('Attendance Log');
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const col = { date: 50, timeIn: 150, timeOut: 280, hours: 420 };

    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('Date', col.date, tableTop);
    doc.text('Time In', col.timeIn, tableTop);
    doc.text('Time Out', col.timeOut, tableTop);
    doc.text('Hours', col.hours, tableTop);
    doc.moveDown(0.5);

    doc.font('Helvetica').fontSize(9);
    logs.forEach((log) => {
      if (doc.y > 720) doc.addPage();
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
