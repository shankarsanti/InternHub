/**
 * AI Internship Recommendation Service
 * 
 * Client-side recommendation engine that matches students to internships
 * based on skills, major, and application history.
 * 
 * Algorithm:
 * - Skill Match Score (60% weight): Jaccard similarity
 * - Major Relevance Score (25% weight): Keyword matching
 * - History Bonus (15% weight): Similar to previously applied
 */

// Keyword mappings for major -> relevant skills/terms
const MAJOR_KEYWORDS = {
  'computer science': ['react', 'node.js', 'python', 'javascript', 'c++', 'java', 'software', 'developer', 'frontend', 'backend', 'full stack', 'web', 'mobile', 'machine learning', 'ai'],
  'software engineering': ['react', 'node.js', 'java', 'python', 'spring', 'docker', 'devops', 'developer', 'software', 'full stack', 'agile'],
  'data science': ['python', 'tensorflow', 'sql', 'data', 'machine learning', 'ai', 'analytics', 'tableau', 'statistics', 'science'],
  'information technology': ['aws', 'docker', 'kubernetes', 'devops', 'cloud', 'network', 'security', 'infrastructure'],
  'electrical engineering': ['c++', 'python', 'embedded', 'iot', 'hardware', 'signal'],
  'design': ['ui', 'ux', 'figma', 'design', 'creative', 'frontend', 'css'],
  'business': ['analytics', 'management', 'marketing', 'strategy', 'product'],
  'mathematics': ['python', 'data', 'statistics', 'machine learning', 'analytics', 'algorithm'],
};

/**
 * Compute Jaccard similarity between two arrays
 */
function jaccardSimilarity(setA, setB) {
  if (!setA?.length || !setB?.length) return 0;
  
  const a = new Set(setA.map(s => s.toLowerCase().trim()));
  const b = new Set(setB.map(s => s.toLowerCase().trim()));
  
  const intersection = new Set([...a].filter(x => b.has(x)));
  const union = new Set([...a, ...b]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
}

/**
 * Get matched skills between student and internship
 */
function getMatchedSkills(studentSkills, internshipSkills) {
  if (!studentSkills?.length || !internshipSkills?.length) return [];
  
  const studentSet = new Set(studentSkills.map(s => s.toLowerCase().trim()));
  return internshipSkills.filter(skill => studentSet.has(skill.toLowerCase().trim()));
}

/**
 * Compute major relevance score
 */
function computeMajorRelevance(major, internshipTitle, internshipDescription, internshipSkills) {
  if (!major) return 0;
  
  const majorLower = major.toLowerCase().trim();
  const searchText = `${internshipTitle} ${internshipDescription} ${(internshipSkills || []).join(' ')}`.toLowerCase();
  
  // Find matching keywords for the major
  let bestScore = 0;
  for (const [majorKey, keywords] of Object.entries(MAJOR_KEYWORDS)) {
    if (majorLower.includes(majorKey) || majorKey.includes(majorLower)) {
      const matchingKeywords = keywords.filter(kw => searchText.includes(kw));
      const score = keywords.length > 0 ? matchingKeywords.length / keywords.length : 0;
      bestScore = Math.max(bestScore, score);
    }
  }
  
  // Fallback: check if any major words appear in internship text
  if (bestScore === 0) {
    const majorWords = majorLower.split(/\s+/);
    const matches = majorWords.filter(word => word.length > 2 && searchText.includes(word));
    bestScore = majorWords.length > 0 ? matches.length / majorWords.length * 0.5 : 0;
  }
  
  return Math.min(bestScore, 1);
}

/**
 * Compute history bonus based on previously applied internships
 */
function computeHistoryBonus(internship, applications, allInternships) {
  if (!applications?.length) return 0;
  
  // Get skills from previously applied internships
  const appliedInternshipIds = applications.map(a => a.internshipId);
  const appliedInternships = allInternships.filter(i => appliedInternshipIds.includes(i.id));
  
  // Skip if already applied to this internship
  if (appliedInternshipIds.includes(internship.id)) return -1; // Flag to exclude
  
  // Aggregate skills from past applications
  const historicalSkills = new Set();
  appliedInternships.forEach(i => {
    (i.skills || []).forEach(s => historicalSkills.add(s.toLowerCase()));
  });
  
  if (historicalSkills.size === 0) return 0;
  
  // Check overlap with current internship
  const internshipSkillsLower = (internship.skills || []).map(s => s.toLowerCase());
  const overlap = internshipSkillsLower.filter(s => historicalSkills.has(s));
  
  return internshipSkillsLower.length > 0 ? overlap.length / internshipSkillsLower.length : 0;
}

/**
 * Generate a human-readable match reason
 */
function generateMatchReason(matchedSkills, majorRelevance, historyBonus, matchPercentage) {
  const reasons = [];
  
  if (matchedSkills.length >= 3) {
    reasons.push(`Excellent skill match with ${matchedSkills.slice(0, 3).join(', ')}`);
  } else if (matchedSkills.length >= 1) {
    reasons.push(`Skills match: ${matchedSkills.join(', ')}`);
  }
  
  if (majorRelevance > 0.5) {
    reasons.push('Highly relevant to your major');
  } else if (majorRelevance > 0.2) {
    reasons.push('Related to your field of study');
  }
  
  if (historyBonus > 0.3) {
    reasons.push('Similar to your previous applications');
  }
  
  if (reasons.length === 0) {
    if (matchPercentage >= 70) return 'Great opportunity based on your profile';
    return 'Explore this opportunity to broaden your skills';
  }
  
  return reasons.join(' • ');
}

/**
 * Main recommendation function
 * 
 * @param {Object} student - Student user object with skills, major
 * @param {Array} internships - All available internships
 * @param {Array} applications - Student's existing applications
 * @returns {Array} Sorted recommendations with match data
 */
export function computeRecommendations(student, internships, applications = []) {
  if (!student || !internships?.length) return [];
  
  const openInternships = internships.filter(i => i.status === 'open');
  const studentSkills = student.skills || [];
  const studentMajor = student.major || '';
  
  const recommendations = openInternships.map(internship => {
    // 1. Skill Match Score (60%)
    const skillScore = jaccardSimilarity(studentSkills, internship.skills || []);
    const matchedSkills = getMatchedSkills(studentSkills, internship.skills || []);
    
    // 2. Major Relevance (25%)
    const majorRelevance = computeMajorRelevance(
      studentMajor,
      internship.title || '',
      internship.description || '',
      internship.skills || []
    );
    
    // 3. History Bonus (15%)
    const historyBonus = computeHistoryBonus(internship, applications, internships);
    
    // Exclude already-applied internships
    if (historyBonus === -1) return null;
    
    // Weighted score
    const rawScore = (skillScore * 0.60) + (majorRelevance * 0.25) + (Math.max(historyBonus, 0) * 0.15);
    
    // Convert to percentage (0-100), with a minimum floor for display
    const matchPercentage = Math.min(Math.round(rawScore * 100 + (matchedSkills.length > 0 ? 10 : 0)), 99);
    
    const matchReason = generateMatchReason(matchedSkills, majorRelevance, historyBonus, matchPercentage);
    
    return {
      internship,
      matchPercentage: Math.max(matchPercentage, 15), // minimum 15% for display
      matchedSkills,
      matchReason,
      scores: {
        skill: Math.round(skillScore * 100),
        major: Math.round(majorRelevance * 100),
        history: Math.round(Math.max(historyBonus, 0) * 100),
      },
    };
  }).filter(Boolean);
  
  // Sort by match percentage descending
  recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
  
  return recommendations;
}

const recommendationService = { computeRecommendations };
export default recommendationService;
