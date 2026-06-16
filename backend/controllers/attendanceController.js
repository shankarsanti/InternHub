const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');

// ===== CHECK-IN / CHECK-OUT =====

exports.checkIn = async (req, res) => {
  try {
    const { internshipId } = req.body;
    if (!internshipId) {
      return res.status(400).json({ message: 'internshipId is required' });
    }

    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const checkIn = now.toTimeString().split(' ')[0]; // HH:MM:SS

    const record = await Attendance.checkIn({
      studentId: req.userId,
      internshipId,
      date,
      checkIn
    });

    res.status(201).json({ message: 'Checked in successfully', data: record });
  } catch (error) {
    if (error.message === 'Already checked in for today') {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error checking in', error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const { internshipId } = req.body;
    if (!internshipId) {
      return res.status(400).json({ message: 'internshipId is required' });
    }

    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const checkOut = now.toTimeString().split(' ')[0];

    const record = await Attendance.checkOut({
      studentId: req.userId,
      internshipId,
      date,
      checkOut
    });

    res.status(200).json({ message: 'Checked out successfully', data: record });
  } catch (error) {
    if (error.message === 'Must check in first' || error.message === 'Already checked out for today') {
      return res.status(409).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error checking out', error: error.message });
  }
};

// Get today's status for logged-in student
exports.getToday = async (req, res) => {
  try {
    const date = new Date().toISOString().split('T')[0];
    const records = await Attendance.getTodayByStudent(req.userId, date);
    res.json({ data: records });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching today status', error: error.message });
  }
};

// Get attendance history for logged-in student
exports.getMyHistory = async (req, res) => {
  try {
    const { internshipId, limit } = req.query;
    const records = await Attendance.getHistoryByStudent(req.userId, internshipId || null, parseInt(limit) || 30);
    res.json({ data: records });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history', error: error.message });
  }
};

// Get student's internships (for dropdown)
exports.getMyInternships = async (req, res) => {
  try {
    const internships = await Attendance.getStudentInternships(req.userId);
    res.json({ data: internships });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching internships', error: error.message });
  }
};

// Get attendance summary
exports.getMySummary = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const summary = await Attendance.getSummary(req.userId, internshipId);
    res.json({ data: summary });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching summary', error: error.message });
  }
};

// ===== COMPANY/ADMIN ENDPOINTS =====

exports.createAttendance = async (req, res) => {
  try {
    const { studentId, internshipId, date, status, checkIn, checkOut, remarks } = req.body;

    if (!studentId || !internshipId || !date) {
      return res.status(400).json({ message: 'Student ID, Internship ID, and Date are required' });
    }

    if (!['present', 'absent', 'leave', 'late'].includes(status)) {
      return res.status(400).json({ message: 'Invalid attendance status' });
    }

    const attendance = await Attendance.create({
      studentId, internshipId, date, status, checkIn, checkOut, remarks
    });

    res.status(201).json({ message: 'Attendance record created successfully', data: attendance });
  } catch (error) {
    res.status(500).json({ message: 'Error creating attendance record', error: error.message });
  }
};

exports.getAttendanceByStudent = async (req, res) => {
  try {
    const { studentId, internshipId } = req.params;
    const attendance = await Attendance.getHistoryByStudent(studentId, internshipId, 100);
    res.json({ message: 'Attendance records retrieved successfully', data: attendance });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving attendance records', error: error.message });
  }
};

exports.getAttendanceByInternship = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const attendance = await Attendance.getByInternship(internshipId);
    res.json({ message: 'Attendance records retrieved successfully', data: attendance });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving attendance records', error: error.message });
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { status, checkIn, checkOut, remarks } = req.body;

    const attendance = await Attendance.update(attendanceId, { status, checkIn, checkOut, remarks });
    res.json({ message: 'Attendance record updated successfully', data: attendance });
  } catch (error) {
    res.status(500).json({ message: 'Error updating attendance record', error: error.message });
  }
};

exports.getAttendanceSummary = async (req, res) => {
  try {
    const { studentId, internshipId } = req.params;
    const summary = await Attendance.getSummary(studentId, internshipId);
    res.json({ message: 'Attendance summary retrieved successfully', data: summary });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving attendance summary', error: error.message });
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    await Attendance.delete(attendanceId);
    res.json({ message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting attendance record', error: error.message });
  }
};

// ===== LEAVE ENDPOINTS =====

exports.requestLeave = async (req, res) => {
  try {
    const { studentId, internshipId, startDate, endDate, reason, leaveType } = req.body;
    if (!studentId || !internshipId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Student ID, Internship ID, Start Date, and End Date are required' });
    }
    const leave = await Leave.create({ studentId, internshipId, startDate, endDate, reason, leaveType });
    res.status(201).json({ message: 'Leave request submitted successfully', data: leave });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting leave request', error: error.message });
  }
};

exports.getLeavesByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const leaves = await Leave.findByStudent(studentId);
    res.json({ message: 'Leave records retrieved successfully', data: leaves });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving leave records', error: error.message });
  }
};

exports.getLeavesByInternship = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const leaves = await Leave.findByInternship(internshipId);
    res.json({ message: 'Leave records retrieved successfully', data: leaves });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving leave records', error: error.message });
  }
};

exports.approveLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { approverComments } = req.body;
    const leave = await Leave.updateStatus(leaveId, 'approved', approverComments);
    res.json({ message: 'Leave request approved successfully', data: leave });
  } catch (error) {
    res.status(500).json({ message: 'Error approving leave request', error: error.message });
  }
};

exports.rejectLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { approverComments } = req.body;
    const leave = await Leave.updateStatus(leaveId, 'rejected', approverComments);
    res.json({ message: 'Leave request rejected successfully', data: leave });
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting leave request', error: error.message });
  }
};

exports.getPendingLeaves = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const leaves = await Leave.getPendingLeaves(internshipId);
    res.json({ message: 'Pending leave requests retrieved successfully', data: leaves });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving pending leaves', error: error.message });
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { startDate, endDate, reason, leaveType } = req.body;
    const leave = await Leave.update(leaveId, { startDate, endDate, reason, leaveType });
    res.json({ message: 'Leave request updated successfully', data: leave });
  } catch (error) {
    res.status(500).json({ message: 'Error updating leave request', error: error.message });
  }
};

exports.deleteLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    await Leave.delete(leaveId);
    res.json({ message: 'Leave request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting leave request', error: error.message });
  }
};
