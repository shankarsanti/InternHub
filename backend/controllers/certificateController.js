const Certificate = require('../models/Certificate');
const pool = require('../config/database');
const path = require('path');
const PDFDocument = require('pdfkit');

// Generate a unique certificate number
const generateCertificateNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `CERT-${timestamp}-${random}`;
};

// Create a new certificate
const createCertificate = async (req, res) => {
  try {
    const {
      studentId,
      internshipId,
      issuanceDate,
      expiryDate,
      issueLevel
    } = req.body;

    if (!studentId || !internshipId) {
      return res.status(400).json({ 
        message: 'Missing required fields: studentId, internshipId' 
      });
    }

    // verify existence
    const [stu] = await pool.query('SELECT id FROM users WHERE id = ? AND role = "student"', [studentId]);
    if (stu.length === 0) {
      return res.status(400).json({ message: 'Student not found' });
    }
    const [intern] = await pool.query('SELECT id FROM internships WHERE id = ?', [internshipId]);
    if (intern.length === 0) {
      return res.status(400).json({ message: 'Internship not found' });
    }

    // Check if student can receive certificate
    const canIssue = await Certificate.canIssueCertificate(studentId, internshipId);
    if (!canIssue) {
      return res.status(400).json({ 
        message: 'Student does not meet criteria for certificate issuance (minimum 60% score required)' 
      });
    }

    const certificateNumber = generateCertificateNumber();
    const certificateFile = req.file ? req.file.path : null;

    const result = await Certificate.create({
      studentId,
      internshipId,
      certificateNumber,
      issuanceDate: issuanceDate || new Date(),
      expiryDate: expiryDate || null,
      certificateFile,
      status: 'issued',
      issueLevel: issueLevel || 'standard'
    });

    res.status(201).json({
      message: 'Certificate created successfully',
      data: {
        ...result,
        certificateNumber
      }
    });
  } catch (error) {
    console.error('Error creating certificate:', error);
    res.status(500).json({ 
      message: 'Error creating certificate',
      error: error.message 
    });
  }
};

// Get certificate by ID
const getCertificateById = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findById(id);

    if (!certificate) {
      return res.status(404).json({ 
        message: 'Certificate not found' 
      });
    }

    res.status(200).json({
      message: 'Certificate retrieved successfully',
      data: certificate
    });
  } catch (error) {
    console.error('Error retrieving certificate:', error);
    res.status(500).json({ 
      message: 'Error retrieving certificate',
      error: error.message 
    });
  }
};

// Get certificate by certificate number
const getCertificateByNumber = async (req, res) => {
  try {
    const { certificateNumber } = req.params;

    const certificate = await Certificate.findByCertificateNumber(certificateNumber);

    if (!certificate) {
      return res.status(404).json({ 
        message: 'Certificate not found' 
      });
    }

    res.status(200).json({
      message: 'Certificate retrieved successfully',
      data: certificate
    });
  } catch (error) {
    console.error('Error retrieving certificate:', error);
    res.status(500).json({ 
      message: 'Error retrieving certificate',
      error: error.message 
    });
  }
};

// Get all certificates for a student
const getStudentCertificates = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!studentId || studentId === 'null') {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const certificates = await Certificate.getByStudentId(studentId);

    res.status(200).json({
      message: 'Student certificates retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving student certificates:', error);
    res.status(500).json({ 
      message: 'Error retrieving student certificates',
      error: error.message 
    });
  }
};

// Get all certificates for an internship
const getInternshipCertificates = async (req, res) => {
  try {
    const { internshipId } = req.params;

    const certificates = await Certificate.getByInternshipId(internshipId);

    res.status(200).json({
      message: 'Internship certificates retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving internship certificates:', error);
    res.status(500).json({ 
      message: 'Error retrieving internship certificates',
      error: error.message 
    });
  }
};

// Get certificates by status
const getCertificatesByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const validStatuses = ['generated', 'issued', 'expired', 'revoked'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Valid statuses are: ${validStatuses.join(', ')}` 
      });
    }

    const certificates = await Certificate.getByStatus(status);

    res.status(200).json({
      message: 'Certificates by status retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving certificates by status:', error);
    res.status(500).json({ 
      message: 'Error retrieving certificates by status',
      error: error.message 
    });
  }
};

// Get certificates by issue level
const getCertificatesByLevel = async (req, res) => {
  try {
    const { issueLevel } = req.params;

    const validLevels = ['standard', 'merit', 'distinction'];
    if (!validLevels.includes(issueLevel)) {
      return res.status(400).json({ 
        message: `Valid issue levels are: ${validLevels.join(', ')}` 
      });
    }

    const certificates = await Certificate.getByIssueLevel(issueLevel);

    res.status(200).json({
      message: 'Certificates by level retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving certificates by level:', error);
    res.status(500).json({ 
      message: 'Error retrieving certificates by level',
      error: error.message 
    });
  }
};

// Update certificate
const updateCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      certificateNumber,
      issuanceDate,
      expiryDate,
      status,
      issueLevel
    } = req.body;

    const certificateFile = req.file ? req.file.path : undefined;

    const result = await Certificate.update(id, {
      certificateNumber,
      issuanceDate,
      expiryDate,
      certificateFile,
      status,
      issueLevel
    });

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Certificate not found' 
      });
    }

    res.status(200).json({
      message: 'Certificate updated successfully',
      data: result
    });
  } catch (error) {
    console.error('Error updating certificate:', error);
    res.status(500).json({ 
      message: 'Error updating certificate',
      error: error.message 
    });
  }
};

// Delete certificate
const deleteCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Certificate.delete(id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Certificate not found' 
      });
    }

    res.status(200).json({
      message: 'Certificate deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting certificate:', error);
    res.status(500).json({ 
      message: 'Error deleting certificate',
      error: error.message 
    });
  }
};

// Get all active certificates
const getActiveCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.getActiveCertificates();

    res.status(200).json({
      message: 'Active certificates retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving active certificates:', error);
    res.status(500).json({ 
      message: 'Error retrieving active certificates',
      error: error.message 
    });
  }
};

// Get all expired certificates
const getExpiredCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.getExpiredCertificates();

    res.status(200).json({
      message: 'Expired certificates retrieved successfully',
      data: certificates,
      count: certificates.length
    });
  } catch (error) {
    console.error('Error retrieving expired certificates:', error);
    res.status(500).json({ 
      message: 'Error retrieving expired certificates',
      error: error.message 
    });
  }
};

// Download certificate file - Premium PDF Design
const downloadCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    // Get certificate with related data
    const query = `
      SELECT c.*, u.fullName as studentName, i.title as internshipTitle, 
             cu.fullName as companyName, i.startDate, i.endDate, i.duration
      FROM certificates c
      JOIN users u ON c.studentId = u.id
      LEFT JOIN internships i ON c.internshipId = i.id
      LEFT JOIN users cu ON i.companyId = cu.id
      WHERE c.id = ?
    `;
    const [rows] = await pool.query(query, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ 
        message: 'Certificate not found' 
      });
    }

    const certData = rows[0];

    // Create PDF - A4 Landscape
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margins: { top: 30, bottom: 30, left: 30, right: 30 }
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Certificate-${certData.certificateNumber}.pdf"`);

    // Pipe PDF to response
    doc.pipe(res);

    const pageW = doc.page.width;
    const pageH = doc.page.height;

    // === BACKGROUND ===
    doc.rect(0, 0, pageW, pageH).fill('#FFFDF7');

    // === OUTER BORDER (Gold double-line) ===
    const borderGold = '#B8860B';
    const borderDark = '#8B6914';
    const navy = '#1a1a4e';

    // Outer thick border
    doc.lineWidth(4)
       .rect(20, 20, pageW - 40, pageH - 40)
       .stroke(borderGold);

    // Inner thin border
    doc.lineWidth(1.5)
       .rect(30, 30, pageW - 60, pageH - 60)
       .stroke(borderDark);

    // Inner decorative border with dashed pattern
    doc.lineWidth(0.5)
       .dash(6, { space: 3 })
       .rect(36, 36, pageW - 72, pageH - 72)
       .stroke(borderGold);
    doc.undash();

    // === CORNER FLOURISHES ===
    const drawCornerFlourish = (cx, cy, scaleX, scaleY) => {
      doc.save();
      doc.translate(cx, cy);
      doc.scale(scaleX, scaleY);
      
      // Main curl
      doc.lineWidth(2)
         .moveTo(0, 0)
         .bezierCurveTo(15, -5, 25, -15, 40, -8)
         .bezierCurveTo(55, -1, 35, 10, 20, 5)
         .stroke(borderGold);
      
      // Secondary curl
      doc.lineWidth(1.5)
         .moveTo(0, 0)
         .bezierCurveTo(-5, 15, -15, 25, -8, 40)
         .bezierCurveTo(-1, 55, 10, 35, 5, 20)
         .stroke(borderGold);

      // Small accent dot
      doc.circle(0, 0, 3).fill(borderGold);

      doc.restore();
    };

    // Four corners
    drawCornerFlourish(50, 50, 1, 1);
    drawCornerFlourish(pageW - 50, 50, -1, 1);
    drawCornerFlourish(50, pageH - 50, 1, -1);
    drawCornerFlourish(pageW - 50, pageH - 50, -1, -1);

    // === DECORATIVE TOP ORNAMENT ===
    const centerX = pageW / 2;

    // Top ornamental line
    doc.lineWidth(1.5)
       .moveTo(centerX - 180, 55)
       .lineTo(centerX - 15, 55)
       .stroke(borderGold);
    doc.moveTo(centerX + 15, 55)
       .lineTo(centerX + 180, 55)
       .stroke(borderGold);
    
    // Center diamond
    doc.save();
    doc.translate(centerX, 55);
    doc.rotate(45);
    doc.rect(-5, -5, 10, 10).fill(borderGold);
    doc.restore();

    // === TITLE ===
    let y = 80;

    doc.fontSize(14)
       .font('Helvetica')
       .fillColor(borderGold)
       .text('✦', centerX - 7, y, { align: 'left', width: 14 });

    y += 22;
    doc.fontSize(36)
       .font('Helvetica-Bold')
       .fillColor(navy)
       .text('CERTIFICATE', 0, y, { align: 'center', width: pageW });
    
    y += 42;
    doc.fontSize(18)
       .font('Helvetica')
       .fillColor(borderDark)
       .text('OF COMPLETION', 0, y, { align: 'center', width: pageW });

    // === DECORATIVE DIVIDER ===
    y += 35;
    doc.lineWidth(1)
       .moveTo(centerX - 150, y)
       .lineTo(centerX - 8, y)
       .stroke(borderGold);
    doc.moveTo(centerX + 8, y)
       .lineTo(centerX + 150, y)
       .stroke(borderGold);
    // Small diamond center
    doc.save();
    doc.translate(centerX, y);
    doc.rotate(45);
    doc.rect(-4, -4, 8, 8).fill(borderGold);
    doc.restore();

    // === BODY TEXT ===
    y += 20;
    doc.fontSize(13)
       .font('Helvetica')
       .fillColor('#444')
       .text('This is to certify that', 0, y, { align: 'center', width: pageW });

    // === STUDENT NAME ===
    y += 30;
    doc.fontSize(28)
       .font('Helvetica-Bold')
       .fillColor(navy)
       .text(certData.studentName || 'Student Name', 0, y, { align: 'center', width: pageW });
    
    // Name underline accent
    y += 36;
    const nameWidth = doc.widthOfString(certData.studentName || 'Student Name', { font: 'Helvetica-Bold', fontSize: 28 });
    const lineStart = centerX - nameWidth / 2 - 20;
    const lineEnd = centerX + nameWidth / 2 + 20;
    doc.lineWidth(1.5)
       .moveTo(lineStart, y)
       .lineTo(lineEnd, y)
       .stroke(borderGold);
    // Small dots at ends
    doc.circle(lineStart, y, 2).fill(borderGold);
    doc.circle(lineEnd, y, 2).fill(borderGold);

    // === DESCRIPTION ===
    y += 18;
    doc.fontSize(13)
       .font('Helvetica')
       .fillColor('#444')
       .text('has successfully completed the internship program', 0, y, { align: 'center', width: pageW });

    // === INTERNSHIP TITLE ===
    y += 28;
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .fillColor(navy)
       .text(`"${certData.internshipTitle || 'Internship Program'}"`, 0, y, { align: 'center', width: pageW });

    // === COMPANY NAME ===
    y += 32;
    doc.fontSize(14)
       .font('Helvetica')
       .fillColor('#555')
       .text(`at ${certData.companyName || 'the organization'}`, 0, y, { align: 'center', width: pageW });

    // === DURATION ===
    y += 24;
    const startStr = certData.startDate ? new Date(certData.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const endStr = certData.endDate ? new Date(certData.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const durationText = startStr && endStr ? `Duration: ${startStr} — ${endStr}` : certData.duration ? `Duration: ${certData.duration}` : '';
    
    if (durationText) {
      doc.fontSize(11)
         .font('Helvetica')
         .fillColor('#666')
         .text(durationText, 0, y, { align: 'center', width: pageW });
    }

    // === ISSUE LEVEL BADGE ===
    y += 22;
    const levelColors = {
      standard: { bg: '#E3F2FD', text: '#1565C0', label: '★ STANDARD' },
      merit: { bg: '#F3E5F5', text: '#6A1B9A', label: '★★ MERIT' },
      distinction: { bg: '#FFF8E1', text: '#E65100', label: '★★★ DISTINCTION' }
    };
    const level = levelColors[certData.issueLevel] || levelColors.standard;
    const badgeText = level.label;
    const badgeW = doc.widthOfString(badgeText, { font: 'Helvetica-Bold', fontSize: 10 }) + 24;
    
    doc.roundedRect(centerX - badgeW / 2, y, badgeW, 20, 10)
       .fill(level.bg);
    doc.fontSize(10)
       .font('Helvetica-Bold')
       .fillColor(level.text)
       .text(badgeText, centerX - badgeW / 2, y + 5, { width: badgeW, align: 'center' });

    // === BOTTOM SECTION: Signature lines & Seal ===
    const bottomY = pageH - 120;

    // Left signature line
    doc.lineWidth(1)
       .moveTo(100, bottomY)
       .lineTo(280, bottomY)
       .stroke('#999');
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666')
       .text(certData.companyName || 'Company Representative', 100, bottomY + 5, { width: 180, align: 'center' });
    doc.fontSize(8)
       .fillColor('#999')
       .text('Authorized Signatory', 100, bottomY + 18, { width: 180, align: 'center' });

    // Right signature line
    doc.lineWidth(1)
       .moveTo(pageW - 280, bottomY)
       .lineTo(pageW - 100, bottomY)
       .stroke('#999');
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666')
       .text('Program Director', pageW - 280, bottomY + 5, { width: 180, align: 'center' });
    doc.fontSize(8)
       .fillColor('#999')
       .text('Academic Authority', pageW - 280, bottomY + 18, { width: 180, align: 'center' });

    // === CENTER SEAL ===
    const sealX = centerX;
    const sealY = bottomY - 5;
    const sealR = 35;

    // Outer ring
    doc.lineWidth(2)
       .circle(sealX, sealY, sealR)
       .stroke(borderGold);
    doc.lineWidth(1)
       .circle(sealX, sealY, sealR - 4)
       .stroke(borderGold);
    
    // Star pattern inside seal
    const points = 8;
    for (let i = 0; i < points; i++) {
      const angle = (i * 2 * Math.PI) / points;
      const innerR = 10;
      const outerR = sealR - 8;
      const x1 = sealX + Math.cos(angle) * innerR;
      const y1 = sealY + Math.sin(angle) * innerR;
      const x2 = sealX + Math.cos(angle) * outerR;
      const y2 = sealY + Math.sin(angle) * outerR;
      doc.lineWidth(0.5)
         .moveTo(x1, y1)
         .lineTo(x2, y2)
         .stroke(borderGold);
    }

    // Center dot
    doc.circle(sealX, sealY, 4).fill(borderGold);
    doc.circle(sealX, sealY, 2).fill('#FFFDF7');

    // === BOTTOM METADATA ===
    const metaY = pageH - 60;
    
    // Decorative bottom line
    doc.lineWidth(0.5)
       .moveTo(60, metaY - 8)
       .lineTo(pageW - 60, metaY - 8)
       .stroke(borderGold);

    doc.fontSize(9)
       .font('Helvetica')
       .fillColor('#888');
    
    doc.text(`Certificate No: ${certData.certificateNumber}`, 60, metaY, { continued: false });
    doc.text(`Issued: ${new Date(certData.issuanceDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 0, metaY, { align: 'center', width: pageW });
    doc.text(`Status: ${(certData.issueLevel || 'standard').charAt(0).toUpperCase() + (certData.issueLevel || 'standard').slice(1)}`, pageW - 240, metaY, { width: 180, align: 'right' });

    // Finalize PDF
    doc.end();

  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({ 
      message: 'Error generating certificate',
      error: error.message 
    });
  }
};

module.exports = {
  createCertificate,
  getCertificateById,
  getCertificateByNumber,
  getStudentCertificates,
  getInternshipCertificates,
  getCertificatesByStatus,
  getCertificatesByLevel,
  updateCertificate,
  deleteCertificate,
  getActiveCertificates,
  getExpiredCertificates,
  downloadCertificate
};
