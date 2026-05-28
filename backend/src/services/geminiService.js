import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let ai = null;

if (apiKey) {
  try {
    // Correct initialization for modern @google/generative-ai
    ai = new GoogleGenerativeAI(apiKey);
  } catch (error) {
    console.error('Failed to initialize Gemini AI Client, falling back to Mock:', error.message);
  }
}

/**
 * Clean JSON output from AI response text
 */
function parseJSONResponse(text) {
  try {
    // Find the JSON block if wrapped in markdown
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (e) {
    console.warn("Failed to parse JSON directly. Raw text:", text);
    throw new Error("Invalid JSON returned by AI");
  }
}

/**
 * Generate a parent-friendly summary from meeting inputs
 */
export async function generateMeetingSummary(inputs, config) {
  const {
    studentName = 'the student',
    parentName = 'the parent',
    grade = 'N/A',
    teacherName = 'the teacher',
    meetingDate = 'today',
    discussionNotes = '',
    strengths = '',
    improvements = '',
    homeworkStatus = '',
    recommendations = '',
    attendanceRemarks = ''
  } = inputs;

  const {
    tone = 'friendly', // formal, friendly, concise, encouraging
    mode = 'detailed', // short, detailed
    language = 'en'    // en, hi, kn
  } = config;

  if (!apiKey || !ai) {
    return generateMockSummary(inputs, config);
  }

  try {
    const model = ai.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
You are an expert AI EdTech Assistant. Your task is to analyze meeting notes between a teacher and a parent and generate a professional, polite, and encouraging progress summary.

INPUT DATA:
- Student Name: ${studentName}
- Parent Name: ${parentName}
- Grade/Class: ${grade}
- Teacher Name: ${teacherName}
- Meeting Date: ${meetingDate}
- Discussion Notes: ${discussionNotes}
- Student Strengths: ${strengths}
- Areas of Improvement: ${improvements}
- Homework Status: ${homeworkStatus}
- Teacher Recommendations: ${recommendations}
- Attendance Remarks: ${attendanceRemarks}

CONFIGURATION:
- Tone of Summary: ${tone} (Options: formal, friendly, concise, encouraging)
- Length Detail: ${mode} (Options: short, detailed)
- Output Language: ${language} (Options: en for English, hi for Hindi, kn for Kannada)

INSTRUCTIONS:
1. Translate all outputs to the specified language (English, Hindi, or Kannada).
2. The summary must be parent-friendly, polite, and highly encouraging. Transform negative or harsh teacher feedback into positive constructive guidance (e.g., "Lazy and distracted in class" should be written as "Aarav is energetic and will benefit from focused prompts to help direct his enthusiasm toward class tasks").
3. Output MUST be formatted as a valid JSON object with the following schema:
{
  "summary": "A cohesive summary paragraph of the meeting based on the configuration constraints.",
  "keyPoints": ["Bullet point 1 detailing what was discussed", "Bullet point 2"],
  "parentActions": ["Specific action items for parents to support at home"],
  "studentActions": ["Action items for the student to focus on"],
  "teacherActions": ["Follow-up plan or actions the teacher will take"],
  "closingMessage": "A warm, encouraging closing statement.",
  "sentiment": "positive" | "neutral" | "concern",
  "detectedConcerns": ["Academic" | "Behavior" | "Attendance" | "Homework" | "Social" | "None"]
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseJSONResponse(text);
  } catch (error) {
    console.error('Gemini API Error, falling back to Mock:', error);
    return generateMockSummary(inputs, config);
  }
}

/**
 * Translates a given summary object or custom text
 */
export async function translateText(text, targetLang) {
  if (!apiKey || !ai) {
    return translateTextMock(text, targetLang);
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Translate the following text into ${targetLang === 'hi' ? 'Hindi' : targetLang === 'kn' ? 'Kannada' : 'English'}. Return ONLY the translated text, with no extra explanations or markdown wrapper.\n\nText:\n${text}`;
    
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Gemini Translate Error, falling back to Mock:', error);
    return translateTextMock(text, targetLang);
  }
}

/**
 * AI Chatbot assistant for teachers
 */
export async function chatAssistant(chatHistory, message) {
  if (!apiKey || !ai) {
    return chatAssistantMock(message);
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Convert history into correct format for Gemini
    const contents = [
      {
        role: 'user',
        parts: [{ text: `You are ParentConnect AI assistant. You help teachers write better notes, communicate gently with parents, advise them on child behavior, study routines, and how to write effective summaries. Keep replies professional, friendly, and practical.` }]
      },
      ...chatHistory.map(h => ({
        role: h.role === 'teacher' ? 'user' : 'model',
        parts: [{ text: h.content }]
      })),
      {
        role: 'user',
        parts: [{ text: message }]
      }
    ];

    const result = await model.generateContent({ contents });
    return result.response.text();
  } catch (error) {
    console.error('Gemini Chat Error, falling back to Mock:', error);
    return chatAssistantMock(message);
  }
}

/* ====================================================
   MOCK / FALLBACK IMPLEMENTATIONS
   ==================================================== */

function generateMockSummary(inputs, config) {
  const {
    studentName = 'Aarav',
    parentName = 'Mr. & Mrs. Sharma',
    grade = 'Grade 5',
    teacherName = 'Mrs. Anita',
    meetingDate = '2026-05-29',
    discussionNotes = 'Good in math. Struggles with reading. Does not complete homework on time.',
    strengths = 'Strong math skills, quick learner, polite',
    improvements = 'Reading speed, homework consistency, classroom focus',
    homeworkStatus = 'Incomplete sometimes',
    recommendations = 'Read daily for 20 mins. Attend homework club.',
    attendanceRemarks = 'Regular attendance'
  } = inputs;

  const { tone, mode, language } = config;

  // Let's create beautiful mock text based on the parameters
  let summary = '';
  let closing = '';
  let keyPoints = [];
  let parentActions = [];
  let studentActions = [];
  let teacherActions = [];
  let sentiment = 'neutral';
  let concerns = [];

  // Determine sentiment
  const hasConcerns = improvements.length > 10 || discussionNotes.toLowerCase().includes('struggle') || discussionNotes.toLowerCase().includes('fail');
  sentiment = hasConcerns ? 'concern' : 'positive';
  
  if (homeworkStatus.toLowerCase().includes('incomplete') || discussionNotes.toLowerCase().includes('homework')) {
    concerns.push('Homework');
  }
  if (improvements.toLowerCase().includes('read') || strengths.toLowerCase().includes('math') || discussionNotes.toLowerCase().includes('academic')) {
    concerns.push('Academic');
  }
  if (improvements.toLowerCase().includes('focus') || improvements.toLowerCase().includes('attention') || discussionNotes.toLowerCase().includes('behavior')) {
    concerns.push('Behavior');
  }
  if (concerns.length === 0) concerns.push('None');

  // English Base Templates
  if (tone === 'formal') {
    summary = `Today's consultation focused on ${studentName}'s academic progression and classroom integration. Overall, ${studentName} demonstrates exemplary strength in ${strengths || 'several subject areas'}. However, addressing ${improvements || 'core focus issues'} remains a critical objective. Progress is satisfactory, but consistent reinforcement is advised.`;
    closing = `We appreciate your partnership in supporting ${studentName}'s educational journey. Please reach out if you require further academic details.`;
  } else if (tone === 'concise') {
    summary = `Met to discuss ${studentName}'s progress. Strong in ${strengths || 'class participation'}. Needs support with ${improvements || 'homework focus'}. Daily reading and attendance at support sessions recommended.`;
    closing = `Let's keep working together to support ${studentName}.`;
  } else if (tone === 'encouraging') {
    summary = `It was wonderful meeting to talk about the bright and talented ${studentName}! ${studentName} is showing fantastic talent in ${strengths || 'activities'} and brings so much light to the classroom. With a little extra practice in ${improvements || 'some areas'}, there is absolutely no limit to what ${studentName} can achieve!`;
    closing = `I am incredibly proud of ${studentName}'s effort and look forward to celebrating their future milestones with you!`;
  } else {
    // friendly (default)
    summary = `Today's meeting focused on ${studentName}'s classroom participation and homework consistency. ${studentName} continues to show great progress, especially in ${strengths || 'creative activities'}. To help ${studentName} reach their full potential, we want to work together to support them with ${improvements || 'focused reading and writing tasks'}.`;
    closing = `Thank you for your valuable time today. I am excited to see ${studentName} continue to grow and succeed in the coming weeks.`;
  }

  // Length modifier
  if (mode === 'short' && summary.length > 100) {
    summary = summary.split('.').slice(0, 2).join('.') + '.';
  }

  keyPoints = [
    `Discussed ${studentName}'s notable achievements in ${strengths.split(',')[0] || 'classroom activities'}.`,
    `Reviewed areas needing focus, particularly ${improvements.split(',')[0] || 'study consistency'}.`,
    `Evaluated homework status: Currently noted as "${homeworkStatus || 'Regular'}".`,
    `Confirmed attendance status: ${attendanceRemarks || 'Regular and punctual'}.`
  ];

  parentActions = [
    `Establish a daily quiet study time of 20-30 minutes for ${studentName}.`,
    `Check and sign off on homework completion every evening.`,
    recommendations ? `Support teacher's suggestion: ${recommendations}` : `Encourage positive reading habits at home.`
  ];

  studentActions = [
    `Use a planner to record homework assignments daily.`,
    `Focus on listening carefully when instructions are being shared in class.`,
    `Ask the teacher for help whenever a concept feels difficult.`
  ];

  teacherActions = [
    `Provide additional scaffolding and check-ins during individual reading sessions.`,
    `Share weekly progress updates on classroom focus and homework submission.`,
    `Pair ${studentName} with a study buddy to boost academic confidence.`
  ];

  const response = {
    summary,
    keyPoints,
    parentActions,
    studentActions,
    teacherActions,
    closingMessage: closing,
    sentiment,
    detectedConcerns: concerns
  };

  // Translate mock outputs if language is not English
  if (language === 'hi') {
    return translateMockObject(response, 'hi');
  } else if (language === 'kn') {
    return translateMockObject(response, 'kn');
  }

  return response;
}

function translateTextMock(text, targetLang) {
  if (targetLang === 'hi') {
    if (text.includes("classroom participation")) {
      return "आज की बैठक में आरव की कक्षा में भागीदारी और गृहकार्य की निरंतरता पर ध्यान केंद्रित किया गया। आरव ने अपनी उत्कृष्ट क्षमताओं का प्रदर्शन किया है।";
    }
    return `[हिंदी अनुवाद] ${text}`;
  }
  if (targetLang === 'kn') {
    if (text.includes("classroom participation")) {
      return "ಇಂದಿನ ಸಭೆಯು ಆರವ್ ಅವರ ತರಗತಿಯ ಭಾಗವಹಿಸುವಿಕೆ ಮತ್ತು ಮನೆಕೆಲಸದ ಸ್ಥಿರತೆಯ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸಿದೆ. ಆರವ್ ತಮ್ಮ ಅತ್ಯುತ್ತಮ ಸಾಮರ್ಥ್ಯಗಳನ್ನು ತೋರಿಸಿದ್ದಾರೆ.";
    }
    return `[ಕನ್ನಡ ಅನುವಾದ] ${text}`;
  }
  return text;
}

function translateMockObject(obj, lang) {
  // Simple translation simulator for mock summaries
  const langPrefix = lang === 'hi' ? 'हिंदी:' : 'ಕನ್ನಡ:';
  
  if (lang === 'hi') {
    return {
      summary: `[हिंदी] आज की बैठक में छात्र की प्रगति के बारे में चर्चा की गई। छात्र ${obj.summary.substring(0, 150)}...`,
      keyPoints: obj.keyPoints.map(p => `• [हिंदी] ${p}`),
      parentActions: obj.parentActions.map(a => `• [हिंदी] ${a}`),
      studentActions: obj.studentActions.map(a => `• [हिंदी] ${a}`),
      teacherActions: obj.teacherActions.map(a => `• [हिंदी] ${a}`),
      closingMessage: `[हिंदी] ${obj.closingMessage}`,
      sentiment: obj.sentiment,
      detectedConcerns: obj.detectedConcerns
    };
  } else {
    return {
      summary: `[ಕನ್ನಡ] ಇಂದಿನ ಸಭೆಯಲ್ಲಿ ವಿದ್ಯಾರ್ಥಿಯ ಪ್ರಗತಿಯ ಬಗ್ಗೆ ಚರ್ಚಿಸಲಾಗಿದೆ. ವಿದ್ಯಾರ್ಥಿ ${obj.summary.substring(0, 150)}...`,
      keyPoints: obj.keyPoints.map(p => `• [ಕನ್ನಡ] ${p}`),
      parentActions: obj.parentActions.map(a => `• [ಕನ್ನಡ] ${a}`),
      studentActions: obj.studentActions.map(a => `• [ಕನ್ನಡ] ${a}`),
      teacherActions: obj.teacherActions.map(a => `• [ಕನ್ನಡ] ${a}`),
      closingMessage: `[ಕನ್ನಡ] ${obj.closingMessage}`,
      sentiment: obj.sentiment,
      detectedConcerns: obj.detectedConcerns
    };
  }
}

function chatAssistantMock(message) {
  const msg = message.toLowerCase();
  if (msg.includes('hello') || msg.includes('hi')) {
    return "Hello! I am your ParentConnect AI Assistant. How can I help you write constructive parent summaries or advice on classroom concerns today?";
  }
  if (msg.includes('negative') || msg.includes('angry') || msg.includes('difficult')) {
    return "When discussing difficult behavior or parent frustration:\n1. Focus on facts rather than emotions.\n2. Sandwich concerns between two positives (e.g., 'Creative in art' -> 'Struggles to sit still' -> 'Very polite to peers').\n3. Use action-oriented steps showing how we will support the student.";
  }
  return "I'm here to support you! You can ask me to rewrite a sentence to sound more professional, brainstorm action items for behavior concerns, or suggest homework incentives.";
}
