const Report = require('../models/Report');
const Certificate = require('../models/Certificate');
const pool = require('../config/database');
const {
  sendReportApprovedEmail,
  sendCertificateGeneratedEmail
} = require('../utils/emailService');

// Generate a unique certificate number
const generateCertificateNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `CERT-${timestamp}-${random}`;
};

const reportController = {
  create: async (req, res) => {
    try {
      const { internshipId, title, content } = req.body;

      if (!internshipId || !title || !content) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const result = await Report.create({
        studentId: req.userId,
        internshipId,
        title,
        content
      });

      res.status(201).json({
        message: 'Report submitted successfully',
        reportId: result.insertId
      });
    } catch (error) {
      console.error('Create report error:', error);
      res.status(500).json({ error: 'Failed to create report' });
    }
  },

  getByStudentId: async (req, res) => {
    try {
      const reports = await Report.getByStudentId(req.userId);
      res.json(reports);
    } catch (error) {
      console.error('Get student reports error:', error);
      res.status(500).json({ error: 'Failed to fetch reports' });
    }
  },

  getByInternshipId: async (req, res) => {
    try {
      const { internshipId } = req.params;
      const reports = await Report.getByInternshipId(internshipId);
      res.json(reports);
    } catch (error) {
      console.error('Get internship reports error:', error);
      res.status(500).json({ error: 'Failed to fetch reports' });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      await Report.updateStatus(id, status);

      // Auto-generate certificate when report is approved
      let certificateGenerated = false;
      if (status === 'approved') {
        try {
          // Get the report details to find studentId and internshipId
          const report = await Report.findById(id);
          if (report) {
            const { studentId, internshipId } = report;

            // Get student details for email
            const [studentRows] = await pool.query(
              'SELECT email, fullName FROM users WHERE id = ?', [studentId]
            );
            // Get internship title for email
            const [internshipRows] = await pool.query(
              'SELECT title FROM internships WHERE id = ?', [internshipId]
            );

            const studentEmail = studentRows.length > 0 ? studentRows[0].email : null;
            const studentName = studentRows.length > 0 ? studentRows[0].fullName : '';
            const internshipTitle = internshipRows.length > 0 ? internshipRows[0].title : '';

            // Send report approved email
            if (studentEmail) {
              sendReportApprovedEmail(studentEmail, studentName, report.title, internshipTitle);
            }

            // Check if certificate already exists for this student + internship
            const [existing] = await pool.query(
              'SELECT id FROM certificates WHERE studentId = ? AND internshipId = ?',
              [studentId, internshipId]
            );

            if (existing.length === 0) {
              // Check if student meets assessment criteria (score >= 60)
              const canIssue = await Certificate.canIssueCertificate(studentId, internshipId);

              // Generate certificate (even without assessment, since report was approved)
              const certificateNumber = generateCertificateNumber();
              
              // Determine issue level based on assessment score if available
              let issueLevel = 'standard';
              try {
                const [assessments] = await pool.query(
                  'SELECT overallScore FROM assessments WHERE studentId = ? AND internshipId = ? ORDER BY overallScore DESC LIMIT 1',
                  [studentId, internshipId]
                );
                if (assessments.length > 0) {
                  const score = assessments[0].overallScore;
                  if (score >= 90) issueLevel = 'distinction';
                  else if (score >= 75) issueLevel = 'merit';
                }
              } catch (scoreErr) {
                console.log('Could not determine issue level from assessment:', scoreErr.message);
              }

              await Certificate.create({
                studentId,
                internshipId,
                certificateNumber,
                issuanceDate: new Date(),
                expiryDate: null,
                certificateFile: null,
                status: 'issued',
                issueLevel
              });

              certificateGenerated = true;
              console.log(`Auto-generated certificate ${certificateNumber} for student ${studentId}, internship ${internshipId}`);

              // Send certificate generated email
              if (studentEmail) {
                sendCertificateGeneratedEmail(studentEmail, studentName, internshipTitle, certificateNumber, issueLevel);
              }
            }
          }
        } catch (certErr) {
          // Don't fail the report approval if certificate generation fails
          console.error('Auto-certificate generation failed (report still approved):', certErr.message);
        }
      }

      res.json({ 
        message: 'Report status updated successfully',
        certificateGenerated
      });
    } catch (error) {
      console.error('Update report status error:', error);
      res.status(500).json({ error: 'Failed to update status' });
    }
  },

  delete: async (req, res) => {
    try {
      await Report.delete(req.params.id);
      res.json({ message: 'Report deleted successfully' });
    } catch (error) {
      console.error('Delete report error:', error);
      res.status(500).json({ error: 'Failed to delete report' });
    }
  }
};

module.exports = reportController;
