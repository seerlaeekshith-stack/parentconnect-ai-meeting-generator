import express from 'express';
import { 
  generateMeetingSummary, 
  translateText, 
  chatAssistant 
} from './services/geminiService.js';
import { 
  saveSummary, 
  getSummaries, 
  getSummary, 
  updateSummary, 
  deleteSummary, 
  getAnalytics,
  getTemplates
} from './services/dbService.js';
import { generateSummaryPDF } from './services/pdfService.js';

const router = express.Router();

// Helper middleware to mock authentication or extract Firebase UID
// Since we support local demo mode, if Auth header is empty or starts with "mock-", we treat it as demo user.
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    req.userId = 'mock-teacher-id';
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (token && token.startsWith('mock-')) {
    req.userId = token; // use mock user id
    return next();
  }

  // Real Firebase verify if token exists
  // In dynamic mode, if Firebase is not enabled, we just allow the token as userId
  req.userId = token || 'mock-teacher-id';
  next();
}

/**
 * AUTH ENDPOINTS
 */
router.post('/auth/verify', requireAuth, (req, res) => {
  res.json({
    uid: req.userId,
    email: req.userId === 'mock-teacher-id' ? 'demo.teacher@school.edu' : 'teacher@school.edu',
    displayName: req.userId === 'mock-teacher-id' ? 'Demo Teacher' : 'Educator Name',
    schoolName: 'ParentConnect AI School',
    schoolLogo: ''
  });
});

/**
 * AI GENERATION
 */
router.post('/summaries/generate', requireAuth, async (req, res) => {
  try {
    const { inputs, config } = req.body;
    if (!inputs) {
      return res.status(400).json({ error: 'Missing inputs for summary generation' });
    }

    const aiResult = await generateMeetingSummary(inputs, config || {});
    res.json(aiResult);
  } catch (error) {
    console.error('API Error generating summary:', error);
    res.status(500).json({ error: error.message || 'Error generating summary' });
  }
});

/**
 * CRUD SUMMARIES
 */
router.post('/summaries', requireAuth, async (req, res) => {
  try {
    const saved = await saveSummary(req.userId, req.body);
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save summary' });
  }
});

router.get('/summaries', requireAuth, async (req, res) => {
  try {
    const filters = {
      search: req.query.search,
      grade: req.query.grade,
      date: req.query.date,
      tone: req.query.tone
    };
    const list = await getSummaries(req.userId, filters);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summaries' });
  }
});

router.get('/summaries/:id', requireAuth, async (req, res) => {
  try {
    const record = await getSummary(req.params.id);
    if (!record) return res.status(404).json({ error: 'Summary not found' });
    if (record.teacherId !== req.userId) return res.status(403).json({ error: 'Unauthorized' });
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

router.put('/summaries/:id', requireAuth, async (req, res) => {
  try {
    const updated = await updateSummary(req.params.id, req.userId, req.body);
    if (!updated) return res.status(404).json({ error: 'Summary not found or unauthorized' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update summary' });
  }
});

router.delete('/summaries/:id', requireAuth, async (req, res) => {
  try {
    const success = await deleteSummary(req.params.id, req.userId);
    if (!success) return res.status(404).json({ error: 'Summary not found or unauthorized' });
    res.json({ success: true, message: 'Summary deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete summary' });
  }
});

/**
 * UTILITIES
 */
router.post('/translate', requireAuth, async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    if (!text || !targetLang) {
      return res.status(400).json({ error: 'Missing text or targetLang' });
    }
    const translation = await translateText(text, targetLang);
    res.json({ translation });
  } catch (error) {
    res.status(500).json({ error: 'Translation failed' });
  }
});

router.post('/export/pdf', requireAuth, async (req, res) => {
  try {
    const pdfData = req.body;
    if (!pdfData.generatedSummary) {
      return res.status(400).json({ error: 'Missing summary content for PDF export' });
    }
    
    const buffer = await generateSummaryPDF(pdfData);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=meeting_summary_${pdfData.studentName || 'student'}.pdf`);
    res.send(buffer);
  } catch (error) {
    console.error('PDF Export Error:', error);
    res.status(500).json({ error: 'PDF generation failed' });
  }
});

router.post('/chat', requireAuth, async (req, res) => {
  try {
    const { history, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message cannot be empty' });
    const reply = await chatAssistant(history || [], message);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: 'Chat connection failed' });
  }
});

router.get('/analytics', requireAuth, async (req, res) => {
  try {
    const stats = await getAnalytics(req.userId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

router.get('/templates', requireAuth, (req, res) => {
  res.json(getTemplates());
});

export default router;
