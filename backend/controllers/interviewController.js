const Interview = require('../models/Interview');
const { sendInterviewScheduledEmail } = require('../utils/emailService');

const interviewController = {
  // Schedule a new interview (Company only)
  schedule: async (req, res) => {
    try {
      const { applicationId, studentId, internshipId, interviewDate, interviewTime, meetLink, notes } = req.body;

      if (!applicationId || !studentId || !internshipId || !interviewDate || !interviewTime) {
        return res.status(400).json({ error: 'applicationId, studentId, internshipId, interviewDate, and interviewTime are required' });
      }

      const interview = await Interview.create({
        applicationId,
        companyId: req.userId,
        studentId,
        internshipId,
        interviewDate,
        interviewTime,
        meetLink: meetLink || null,
        notes
      });

      // Fetch full details for email notification
      const fullInterview = await Interview.findById(interview.id);

      // Send email notification to student (non-blocking)
      if (fullInterview) {
        try {
          await sendInterviewScheduledEmail(
            fullInterview.studentEmail,
            fullInterview.studentName,
            fullInterview.internshipTitle,
            fullInterview.companyName,
            interviewDate,
            interviewTime,
            meetLink
          );
        } catch (emailErr) {
          console.error('Interview email failed:', emailErr.message);
        }
      }

      res.status(201).json({ message: 'Interview scheduled successfully', data: fullInterview || interview });
    } catch (error) {
      console.error('Schedule interview error:', error);
      res.status(500).json({ error: 'Failed to schedule interview' });
    }
  },

  // Get all interviews for logged-in user (student or company)
  getMyInterviews: async (req, res) => {
    try {
      let interviews;
      if (req.userRole === 'company') {
        interviews = await Interview.getByCompanyId(req.userId);
      } else {
        interviews = await Interview.getByStudentId(req.userId);
      }
      res.json({ data: interviews });
    } catch (error) {
      console.error('Get interviews error:', error);
      res.status(500).json({ error: 'Failed to fetch interviews' });
    }
  },

  // Get interview by ID
  getById: async (req, res) => {
    try {
      const interview = await Interview.findById(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: 'Interview not found' });
      }
      res.json({ data: interview });
    } catch (error) {
      console.error('Get interview error:', error);
      res.status(500).json({ error: 'Failed to fetch interview' });
    }
  },

  // Update interview (reschedule)
  update: async (req, res) => {
    try {
      const { interviewDate, interviewTime, meetLink, notes, status } = req.body;
      await Interview.update(req.params.id, { interviewDate, interviewTime, meetLink, notes, status });

      const updated = await Interview.findById(req.params.id);

      // Send reschedule notification
      if (updated && status !== 'cancelled') {
        try {
          await sendInterviewScheduledEmail(
            updated.studentEmail,
            updated.studentName,
            updated.internshipTitle,
            updated.companyName,
            interviewDate,
            interviewTime,
            meetLink
          );
        } catch (emailErr) {
          console.error('Reschedule email failed:', emailErr.message);
        }
      }

      res.json({ message: 'Interview updated successfully', data: updated });
    } catch (error) {
      console.error('Update interview error:', error);
      res.status(500).json({ error: 'Failed to update interview' });
    }
  },

  // Update status only
  updateStatus: async (req, res) => {
    try {
      const { status } = req.body;
      if (!['scheduled', 'completed', 'cancelled', 'rescheduled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      await Interview.updateStatus(req.params.id, status);
      res.json({ message: `Interview ${status}` });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ error: 'Failed to update interview status' });
    }
  },

  // Delete interview
  delete: async (req, res) => {
    try {
      await Interview.delete(req.params.id);
      res.json({ message: 'Interview deleted' });
    } catch (error) {
      console.error('Delete interview error:', error);
      res.status(500).json({ error: 'Failed to delete interview' });
    }
  },

  // Get applicants for scheduling (Company only)
  getApplicants: async (req, res) => {
    try {
      const applicants = await Interview.getApplicantsForCompany(req.userId);
      res.json({ data: applicants });
    } catch (error) {
      console.error('Get applicants error:', error);
      res.status(500).json({ error: 'Failed to fetch applicants' });
    }
  }
};

module.exports = interviewController;
