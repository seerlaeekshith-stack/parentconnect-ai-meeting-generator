import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Firebase Admin Import
import admin from 'firebase-admin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOCK_DB_PATH = path.join(__dirname, '..', '..', 'mockDb.json');

// Initialize Firebase Admin if credentials are provided
let db = null;
let useFirebase = false;

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

if (projectId && clientEmail && privateKey) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'), // Handle raw newlines
      })
    });
    db = admin.firestore();
    useFirebase = true;
    console.log('Firebase Firestore successfully initialized on backend.');
  } catch (error) {
    console.error('Failed to initialize Firebase Admin, using local JSON fallback:', error.message);
  }
} else {
  console.log('Firebase credentials missing. Using local JSON store (mockDb.json) fallback.');
}

// Initial default templates for meetings
const DEFAULT_TEMPLATES = [
  {
    id: 'academic',
    title: 'Academic Performance',
    description: 'Focuses on subject grades, test scores, class participation, and academic progress.',
    defaultFields: {
      discussionNotes: 'Discussed recent test marks. Student participated well but shows spelling errors.',
      strengths: 'Active in class, strong analytical math skills',
      improvements: 'Spelling, proofreading, essay writing organization',
      homeworkStatus: 'Completed but needs revision',
      recommendations: 'Practice 3 writing prompts a week. Check written work.'
    }
  },
  {
    id: 'behavior',
    title: 'Behavioral & Social Concern',
    description: 'Focuses on focus, peer interaction, class rules, and behavioral development.',
    defaultFields: {
      discussionNotes: 'Student talks out of turn frequently and distracts neighbors, though they are very polite.',
      strengths: 'Friendly, helpful to peers, polite',
      improvements: 'Impulse control, listening to directions, focus',
      homeworkStatus: 'Consistent',
      recommendations: 'Establish a star-chart reward system for focus. seat near the front.'
    }
  },
  {
    id: 'attendance',
    title: 'Attendance Concern',
    description: 'Addresses frequent leaves, tardiness, and impact on course integration.',
    defaultFields: {
      discussionNotes: 'Student missed 5 classes this month, leading to backlogs in learning topics.',
      strengths: 'Catches up quickly when present, positive attitude',
      improvements: 'Attendance regularity, class catchups',
      homeworkStatus: 'Delayed due to absences',
      recommendations: 'Send list of topics to cover. Check in daily on return.'
    }
  },
  {
    id: 'homework',
    title: 'Homework Improvement',
    description: 'For students struggling with submission consistency, quality, or routine.',
    defaultFields: {
      discussionNotes: 'Struggling to submit projects on time. Often forgets homework book.',
      strengths: 'Submits high-quality work when they do do it',
      improvements: 'Task completion, planner organization, consistency',
      homeworkStatus: 'Frequently late/incomplete',
      recommendations: 'Parent check-in of diary daily. School homework club.'
    }
  },
  {
    id: 'examprep',
    title: 'Examination Preparation',
    description: 'Pre-exam roadmap, study schedules, anxiety, and learning support.',
    defaultFields: {
      discussionNotes: 'Discussed upcoming finals. Student feels anxious about math exam.',
      strengths: 'Concept clarity, good grasp of formulas',
      improvements: 'Exam time management, revision routine',
      homeworkStatus: 'Up to date',
      recommendations: 'Solve 3 mock papers under timer. Practice mindfulness.'
    }
  },
  {
    id: 'appreciation',
    title: 'Positive Appreciation',
    description: 'Praising high performance, leadership roles, and exemplary conduct.',
    defaultFields: {
      discussionNotes: 'Exemplary behavior and grades this semester. Leads group work wonderfully.',
      strengths: 'Leadership, critical thinking, outstanding effort',
      improvements: 'Peer mentorship, challenging self with advanced work',
      homeworkStatus: 'Excellent and detailed',
      recommendations: 'Provide extension projects. Continue praise.'
    }
  }
];

/* Helper: Read Local JSON database */
function readLocalDb() {
  try {
    if (!fs.existsSync(MOCK_DB_PATH)) {
      const initialDb = { summaries: [], templates: DEFAULT_TEMPLATES, users: [] };
      fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(initialDb, null, 2));
      return initialDb;
    }
    const data = fs.readFileSync(MOCK_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local db file:', error);
    return { summaries: [], templates: DEFAULT_TEMPLATES, users: [] };
  }
}

/* Helper: Write Local JSON database */
function writeLocalDb(data) {
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing local db file:', error);
  }
}

/* ====================================================
   DATABASE API WRAPPERS
   ==================================================== */

export async function saveSummary(teacherId, summaryData) {
  const summaryId = summaryData.id || `sum_${Date.now()}`;
  const record = {
    ...summaryData,
    id: summaryId,
    teacherId,
    createdAt: summaryData.createdAt || new Date().toISOString()
  };

  if (useFirebase) {
    await db.collection('summaries').doc(summaryId).set(record);
    return record;
  } else {
    const local = readLocalDb();
    // Overwrite if exists, else append
    const idx = local.summaries.findIndex(s => s.id === summaryId);
    if (idx >= 0) {
      local.summaries[idx] = record;
    } else {
      local.summaries.push(record);
    }
    writeLocalDb(local);
    return record;
  }
}

export async function getSummaries(teacherId, filters = {}) {
  let summaries = [];

  if (useFirebase) {
    let query = db.collection('summaries').where('teacherId', '==', teacherId);
    const snapshot = await query.get();
    snapshot.forEach(doc => summaries.push(doc.data()));
  } else {
    const local = readLocalDb();
    summaries = local.summaries.filter(s => s.teacherId === teacherId);
  }

  // Apply filters
  const { search, grade, date, tone } = filters;
  if (search) {
    const term = search.toLowerCase();
    summaries = summaries.filter(s => 
      (s.studentName && s.studentName.toLowerCase().includes(term)) ||
      (s.parentName && s.parentName.toLowerCase().includes(term)) ||
      (s.generatedSummary && s.generatedSummary.toLowerCase().includes(term))
    );
  }
  if (grade) {
    summaries = summaries.filter(s => s.grade === grade);
  }
  if (date) {
    summaries = summaries.filter(s => s.meetingDate === date);
  }
  if (tone) {
    summaries = summaries.filter(s => s.tone === tone);
  }

  // Sort by date created desc
  return summaries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getSummary(id) {
  if (useFirebase) {
    const doc = await db.collection('summaries').doc(id).get();
    return doc.exists ? doc.data() : null;
  } else {
    const local = readLocalDb();
    return local.summaries.find(s => s.id === id) || null;
  }
}

export async function updateSummary(id, teacherId, updateData) {
  if (useFirebase) {
    const docRef = db.collection('summaries').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;
    if (doc.data().teacherId !== teacherId) throw new Error('Unauthorized');
    
    const record = { ...doc.data(), ...updateData, id, teacherId };
    await docRef.set(record);
    return record;
  } else {
    const local = readLocalDb();
    const idx = local.summaries.findIndex(s => s.id === id);
    if (idx === -1) return null;
    if (local.summaries[idx].teacherId !== teacherId) throw new Error('Unauthorized');

    const record = { ...local.summaries[idx], ...updateData, id, teacherId };
    local.summaries[idx] = record;
    writeLocalDb(local);
    return record;
  }
}

export async function deleteSummary(id, teacherId) {
  if (useFirebase) {
    const docRef = db.collection('summaries').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return false;
    if (doc.data().teacherId !== teacherId) throw new Error('Unauthorized');
    await docRef.delete();
    return true;
  } else {
    const local = readLocalDb();
    const idx = local.summaries.findIndex(s => s.id === id);
    if (idx === -1) return false;
    if (local.summaries[idx].teacherId !== teacherId) throw new Error('Unauthorized');
    
    local.summaries.splice(idx, 1);
    writeLocalDb(local);
    return true;
  }
}

export async function getAnalytics(teacherId) {
  const summaries = await getSummaries(teacherId);

  // Default structure
  const analytics = {
    totalMeetings: summaries.length,
    aiCount: summaries.length, // Usage counter
    sentimentBreakdown: { positive: 0, neutral: 0, concern: 0 },
    concernBreakdown: { Academic: 0, Behavior: 0, Attendance: 0, Homework: 0, Social: 0 },
    monthlyActivity: [],
    studentFollowUps: [],
    productivityRate: summaries.length > 0 ? (summaries.length / 30).toFixed(1) : '0' // fake rate
  };

  // Populate data
  const monthlyMap = {};

  summaries.forEach(s => {
    // Sentiment
    const sent = s.sentiment || 'neutral';
    if (analytics.sentimentBreakdown[sent] !== undefined) {
      analytics.sentimentBreakdown[sent]++;
    } else {
      analytics.sentimentBreakdown.neutral++;
    }

    // Concerns
    if (s.detectedConcerns && Array.isArray(s.detectedConcerns)) {
      s.detectedConcerns.forEach(c => {
        if (analytics.concernBreakdown[c] !== undefined) {
          analytics.concernBreakdown[c]++;
        }
      });
    }

    // Student Follow Up List
    if (s.sentiment === 'concern') {
      analytics.studentFollowUps.push({
        id: s.id,
        studentName: s.studentName,
        parentName: s.parentName,
        grade: s.grade,
        meetingDate: s.meetingDate,
        concern: s.detectedConcerns?.filter(c => c !== 'None')[0] || 'Academic'
      });
    }

    // Monthly Activity
    // Format: 'YYYY-MM'
    if (s.meetingDate) {
      const month = s.meetingDate.substring(0, 7); // e.g. "2026-05"
      monthlyMap[month] = (monthlyMap[month] || 0) + 1;
    }
  });

  // Convert monthlyMap to ordered array
  const months = Object.keys(monthlyMap).sort();
  analytics.monthlyActivity = months.map(m => ({
    name: formatMonthName(m),
    count: monthlyMap[m]
  }));

  // If empty, add standard mock data for rendering nice chart
  if (analytics.monthlyActivity.length === 0) {
    analytics.monthlyActivity = [
      { name: 'Jan', count: 0 },
      { name: 'Feb', count: 0 },
      { name: 'Mar', count: 0 },
      { name: 'Apr', count: 0 },
      { name: 'May', count: 0 }
    ];
  }

  return analytics;
}

function formatMonthName(yyyymm) {
  try {
    const [year, month] = yyyymm.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleString('default', { month: 'short' });
  } catch (e) {
    return yyyymm;
  }
}

export function getTemplates() {
  return DEFAULT_TEMPLATES;
}
