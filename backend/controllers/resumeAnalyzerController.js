const pool = require('../config/database');

// ─── PDF text extraction using pdfjs-dist ────────────────────────────────────
const extractTextFromBuffer = async (buffer) => {
  // Use dynamic import for pdfjs-dist (ESM module)
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs').catch(() => null)
    || await import('pdfjs-dist');
  
  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true });
  const pdfDoc = await loadingTask.promise;
  
  let fullText = '';
  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(' ');
    fullText += pageText + '\n';
  }
  return fullText;
};

// ─── Skill Dictionary ─────────────────────────────────────────────────────────
const SKILL_DICTIONARY = {
  technical: [
    // Languages
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'c', 'ruby', 'go',
    'rust', 'swift', 'kotlin', 'scala', 'php', 'r', 'matlab', 'perl', 'bash',
    'shell', 'powershell', 'sql', 'nosql', 'html', 'css', 'sass', 'less',
    // Frontend
    'react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs', 'vue.js',
    'next.js', 'nextjs', 'nuxt', 'svelte', 'jquery', 'bootstrap', 'tailwind',
    'tailwindcss', 'redux', 'mobx', 'webpack', 'vite', 'babel', 'gatsby',
    // Backend
    'node.js', 'nodejs', 'express', 'expressjs', 'django', 'flask', 'fastapi',
    'spring', 'spring boot', 'laravel', 'rails', 'asp.net', '.net', 'graphql',
    'rest', 'restful', 'api', 'microservices', 'grpc',
    // Databases
    'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'sqlite', 'oracle',
    'cassandra', 'dynamodb', 'elasticsearch', 'firebase', 'supabase', 'prisma',
    'sequelize', 'mongoose',
    // Cloud & DevOps
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s',
    'jenkins', 'github actions', 'gitlab ci', 'ci/cd', 'terraform', 'ansible',
    'linux', 'unix', 'nginx', 'apache', 'heroku', 'vercel', 'netlify',
    // Data & ML
    'machine learning', 'deep learning', 'artificial intelligence', 'ai', 'ml',
    'data science', 'data analysis', 'pandas', 'numpy', 'scikit-learn', 'tensorflow',
    'pytorch', 'keras', 'opencv', 'nlp', 'computer vision', 'tableau', 'power bi',
    'excel', 'data visualization',
    // Mobile
    'android', 'ios', 'react native', 'flutter', 'dart', 'xcode',
    // Version Control & Collaboration
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'trello',
    // Testing
    'jest', 'mocha', 'cypress', 'selenium', 'junit', 'pytest', 'unit testing',
    'integration testing', 'tdd',
    // Other Tech
    'blockchain', 'web3', 'solidity', 'cybersecurity', 'networking', 'iot',
    'arduino', 'raspberry pi', 'embedded systems', 'agile', 'scrum', 'devops',
  ],
  softSkills: [
    'communication', 'teamwork', 'leadership', 'problem solving', 'problem-solving',
    'critical thinking', 'creativity', 'adaptability', 'time management',
    'project management', 'collaboration', 'analytical', 'attention to detail',
    'multitasking', 'organization', 'presentation', 'research', 'documentation',
    'mentoring', 'negotiation', 'decision making', 'initiative',
  ],
  tools: [
    'vs code', 'vscode', 'intellij', 'eclipse', 'android studio', 'xcode',
    'postman', 'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator',
    'slack', 'notion', 'linux', 'terminal', 'vim', 'sublime text',
    'jupyter', 'google colab', 'anaconda',
  ],
};

// Flatten all skills into a single list for lookup
const ALL_SKILLS = [
  ...SKILL_DICTIONARY.technical,
  ...SKILL_DICTIONARY.softSkills,
  ...SKILL_DICTIONARY.tools,
];

// ─── Helper: extract skills from resume text ──────────────────────────────────
const extractSkillsFromText = (text) => {
  const lowerText = ` ${text.toLowerCase()} `;
  const found = new Set();

  for (const skill of ALL_SKILLS) {
    // Use word boundary detection (handle special chars in skill names)
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    if (regex.test(lowerText)) {
      found.add(skill);
    }
  }

  return Array.from(found);
};

// ─── Helper: normalize skill for comparison ───────────────────────────────────
const normalizeSkill = (skill) =>
  skill.toLowerCase().trim().replace(/\./g, '').replace(/\s+/g, ' ');

// ─── Helper: categorize a skill ───────────────────────────────────────────────
const categorizeSkill = (skill) => {
  const norm = normalizeSkill(skill);
  if (SKILL_DICTIONARY.softSkills.some((s) => normalizeSkill(s) === norm)) return 'softSkills';
  if (SKILL_DICTIONARY.tools.some((s) => normalizeSkill(s) === norm)) return 'tools';
  return 'technical';
};

// ─── Helper: generate recommendation ─────────────────────────────────────────
const getRecommendation = (percentage, missingSkills) => {
  if (percentage >= 90) {
    return 'Excellent match! Your resume is a great fit for this internship. Apply with confidence!';
  } else if (percentage >= 75) {
    return `Strong match! Consider highlighting your experience with ${missingSkills.slice(0, 2).join(' and ')} to further strengthen your application.`;
  } else if (percentage >= 50) {
    return `Moderate match. We recommend gaining some experience in ${missingSkills.slice(0, 3).join(', ')} before applying, or explain your willingness to learn.`;
  } else {
    return `This internship requires skills you haven't listed yet. Focus on building ${missingSkills.slice(0, 4).join(', ')} to become a stronger candidate.`;
  }
};

// ─── Main Controller ──────────────────────────────────────────────────────────
exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }

    const { internshipId } = req.params;

    // 1. Fetch internship from DB
    const [rows] = await pool.query(
      'SELECT id, title, skills FROM internships WHERE id = ? AND status = "open"',
      [internshipId]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Internship not found or is closed.' });
    }

    const internship = rows[0];

    // 2. Parse required skills from internship
    const rawRequiredSkills =
      typeof internship.skills === 'string'
        ? internship.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(internship.skills)
        ? internship.skills
        : [];

    if (!rawRequiredSkills.length) {
      return res.status(400).json({ error: 'This internship has no required skills listed.' });
    }

    // 3. Extract text from PDF
    let pdfText = '';
    try {
      pdfText = await extractTextFromBuffer(req.file.buffer);
    } catch (parseErr) {
      console.error('PDF parse error:', parseErr);
      return res.status(400).json({ error: 'Could not read the PDF file. Please ensure it is a valid, text-based PDF.' });
    }

    if (!pdfText || pdfText.trim().length < 50) {
      return res.status(400).json({ error: 'PDF appears to be empty or image-based (scanned). Please use a text-based PDF.' });
    }

    // 4. Extract skills from resume text
    const resumeSkills = extractSkillsFromText(pdfText);

    // 5. Compare: normalize both sets
    const normalizedResumeSkills = new Set(resumeSkills.map(normalizeSkill));

    const matchedSkills = [];
    const missingSkills = [];

    for (const req_skill of rawRequiredSkills) {
      const norm = normalizeSkill(req_skill);
      // Also check aliases (e.g. "reactjs" matches "react")
      const matched = normalizedResumeSkills.has(norm) ||
        Array.from(normalizedResumeSkills).some(
          (rs) => rs.includes(norm) || norm.includes(rs)
        );
      if (matched) {
        matchedSkills.push(req_skill);
      } else {
        missingSkills.push(req_skill);
      }
    }

    // Additional skills found in resume but not required
    const normalizedRequired = new Set(rawRequiredSkills.map(normalizeSkill));
    const additionalSkills = resumeSkills.filter((rs) => {
      const norm = normalizeSkill(rs);
      return !Array.from(normalizedRequired).some(
        (rr) => rr.includes(norm) || norm.includes(rr)
      );
    });

    // 6. Calculate match percentage
    const matchPercentage = rawRequiredSkills.length > 0
      ? Math.round((matchedSkills.length / rawRequiredSkills.length) * 100)
      : 0;

    // 7. Categorize skills
    const categorizeList = (list) => {
      const result = { technical: [], softSkills: [], tools: [] };
      list.forEach((skill) => {
        const cat = categorizeSkill(skill);
        result[cat].push(skill);
      });
      return result;
    };

    // 8. Build response
    res.json({
      internship: { id: internship.id, title: internship.title },
      matchPercentage,
      matchedSkills,
      missingSkills,
      additionalSkills: additionalSkills.slice(0, 15), // cap to top 15
      totalRequired: rawRequiredSkills.length,
      totalMatched: matchedSkills.length,
      skillCategories: {
        matched: categorizeList(matchedSkills),
        missing: categorizeList(missingSkills),
        additional: categorizeList(additionalSkills.slice(0, 15)),
      },
      recommendation: getRecommendation(matchPercentage, missingSkills),
      resumeWordCount: pdfText.split(/\s+/).length,
    });
  } catch (error) {
    console.error('Resume analyzer error:', error);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
};
