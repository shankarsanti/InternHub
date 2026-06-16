const Application = require('../models/Application');
const Internship = require('../models/Internship');
const pool = require('../config/database');
const {
  sendApplicationSubmittedEmail,
  sendApplicationApprovedEmail,
  sendApplicationRejectedEmail
} = require('../utils/emailService');

const applicationController = {
  create: async (req, res) => {
    try {
      const { internshipId, coverLetter } = req.body;

      if (!internshipId) {
        return res.status(400).json({ error: 'Internship ID required' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'Resume file is required' });
      }

      // Store the resume file path
      const resumePath = req.file.path;

      const result = await Application.create({
        studentId: req.userId,
        internshipId,
        resume: resumePath,
        coverLetter: coverLetter || ''
      });

      // Auto-close internship if minimum students threshold is reached
      const autoClosed = await Internship.checkAndAutoClose(internshipId);

      // Send email notification to student
      try {
        const [studentRows] = await pool.query(
          'SELECT email, fullName FROM users WHERE id = ?', [req.userId]
        );
        const [internshipRows] = await pool.query(
          'SELECT i.title, u.fullName as companyName FROM internships i JOIN users u ON i.companyId = u.id WHERE i.id = ?',
          [internshipId]
        );
        if (studentRows.length > 0 && internshipRows.length > 0) {
          sendApplicationSubmittedEmail(
            studentRows[0].email,
            studentRows[0].fullName,
            internshipRows[0].title,
            internshipRows[0].companyName
          );
        }
      } catch (emailErr) {
        console.error('Email notification error (application submitted):', emailErr.message);
      }

      res.status(201).json({
        message: 'Application submitted successfully',
        applicationId: result.insertId,
        internshipClosed: autoClosed
      });
    } catch (error) {
      console.error('Create application error:', error);
      res.status(500).json({ error: 'Failed to submit application' });
    }
  },

  getByStudentId: async (req, res) => {
    try {
      const applications = await Application.getByStudentId(req.userId);
      res.json(applications);
    } catch (error) {
      console.error('Get student applications error:', error);
      res.status(500).json({ error: 'Failed to fetch applications' });
    }
  },

  getByInternshipId: async (req, res) => {
    try {
      const { internshipId } = req.params;
      const applications = await Application.getByInternshipId(internshipId);
      res.json(applications);
    } catch (error) {
      console.error('Get internship applications error:', error);
      res.status(500).json({ error: 'Failed to fetch applications' });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      await Application.updateStatus(id, status);

      // Send email notification for approved/rejected
      if (status === 'approved' || status === 'rejected') {
        try {
          const application = await Application.findById(id);
          if (application) {
            const [studentRows] = await pool.query(
              'SELECT email, fullName FROM users WHERE id = ?', [application.studentId]
            );
            const [internshipRows] = await pool.query(
              'SELECT i.title, u.fullName as companyName FROM internships i JOIN users u ON i.companyId = u.id WHERE i.id = ?',
              [application.internshipId]
            );
            if (studentRows.length > 0 && internshipRows.length > 0) {
              const student = studentRows[0];
              const internship = internshipRows[0];
              if (status === 'approved') {
                sendApplicationApprovedEmail(student.email, student.fullName, internship.title, internship.companyName);
              } else {
                sendApplicationRejectedEmail(student.email, student.fullName, internship.title, internship.companyName);
              }
            }
          }
        } catch (emailErr) {
          console.error('Email notification error (application status):', emailErr.message);
        }
      }

      res.json({ message: 'Application status updated successfully' });
    } catch (error) {
      console.error('Update application status error:', error);
      res.status(500).json({ error: 'Failed to update status' });
    }
  },

  delete: async (req, res) => {
    try {
      await Application.delete(req.params.id);
      res.json({ message: 'Application deleted successfully' });
    } catch (error) {
      console.error('Delete application error:', error);
      res.status(500).json({ error: 'Failed to delete application' });
    }
  }
};

module.exports = applicationController;
