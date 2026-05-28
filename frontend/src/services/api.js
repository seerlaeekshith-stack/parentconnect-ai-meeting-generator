const BASE_URL = 'http://localhost:5001/api';

/**
 * Helper to fetch headers containing Auth tokens
 */
function getHeaders() {
  const token = localStorage.getItem('auth_token') || 'mock-teacher-id';
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

/**
 * Handle API responses and catch offline states
 */
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers
      }
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    // If backend is offline or network fails, run the client-side simulation
    if (error.message.includes('Failed to fetch') || error.message.includes('Load failed')) {
      console.warn(`Backend server at ${BASE_URL} is offline. Falling back to local frontend simulation.`);
      return handleClientSimulation(endpoint, options);
    }
    throw error;
  }
}

/**
 * CLIENT-SIDE SIMULATION FALLBACK (Runs when backend server is offline)
 */
function handleClientSimulation(endpoint, options) {
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;
  const token = localStorage.getItem('auth_token') || 'mock-teacher-id';

  // Summaries Local Store
  const getLocalSummaries = () => {
    const data = localStorage.getItem(`sim_summaries_${token}`);
    return data ? JSON.parse(data) : [];
  };

  const saveLocalSummaries = (list) => {
    localStorage.setItem(`sim_summaries_${token}`, JSON.stringify(list));
  };

  // 1. Auth Verify
  if (endpoint === '/auth/verify') {
    return {
      uid: token,
      email: token === 'mock-teacher-id' ? 'demo.teacher@school.edu' : 'teacher@school.edu',
      displayName: token === 'mock-teacher-id' ? 'Demo Teacher' : 'Educator Name',
      schoolName: 'ParentConnect AI School',
      schoolLogo: ''
    };
  }

  // 2. Generate Summary (Local prompt parsing simulation)
  if (endpoint === '/summaries/generate') {
    const { inputs, config } = body;
    const studentName = inputs.studentName || 'Aarav';
    const strengths = inputs.strengths || 'good behavior';
    const improvements = inputs.improvements || 'focus in class';
    const homework = inputs.homeworkStatus || 'Regular';
    const recommendations = inputs.recommendations || 'Keep practicing';

    let summary = `Met to discuss ${studentName}'s classroom progress. ${studentName} demonstrates great ability in ${strengths}. To support further growth, we are focusing on improving ${improvements}. Attendance and general conduct remain positive.`;
    let closingMessage = `Thank you for your active involvement. We look forward to seeing ${studentName} grow.`;

    if (config.tone === 'encouraging') {
      summary = `It was a absolute joy to discuss the amazing ${studentName}! They are showing wonderful talent in ${strengths} and bring a positive light to class. By nurturing ${improvements}, we know ${studentName} will continue to excel!`;
    } else if (config.tone === 'formal') {
      summary = `Today's meeting centered around ${studentName}'s academic progression. While demonstrating competency in ${strengths}, target objectives include refining skills in ${improvements}.`;
    }

    const concerns = [];
    if (improvements.toLowerCase().includes('homework')) concerns.push('Homework');
    if (improvements.toLowerCase().includes('read') || improvements.toLowerCase().includes('math')) concerns.push('Academic');
    if (improvements.toLowerCase().includes('focus') || improvements.toLowerCase().includes('behavior')) concerns.push('Behavior');
    if (concerns.length === 0) concerns.push('None');

    return {
      summary,
      keyPoints: [
        `Reviewed outstanding work in ${strengths.split(',')[0]}`,
        `Identified focal growth goals in ${improvements.split(',')[0]}`,
        `Checked current homework submission status: ${homework}`
      ],
      parentActions: [
        `Create a study desk schedule at home for 20 minutes daily.`,
        `Confirm that daily tasks match recommended steps.`
      ],
      studentActions: [
        `Write down assignments in the daily school diary.`,
        `Ask for feedback during classroom exercises.`
      ],
      teacherActions: [
        `Introduce checking strategies to review work step-by-step.`,
        `Provide monthly check-ins on goal progression.`
      ],
      closingMessage,
      sentiment: improvements.length > 15 ? 'concern' : 'positive',
      detectedConcerns: concerns
    };
  }

  // 3. Save Summary
  if (endpoint === '/summaries' && method === 'POST') {
    const list = getLocalSummaries();
    const newRecord = {
      ...body,
      id: body.id || `sum_${Date.now()}`,
      teacherId: token,
      createdAt: new Date().toISOString()
    };
    list.push(newRecord);
    saveLocalSummaries(list);
    return newRecord;
  }

  // 4. Fetch Summaries
  if (endpoint.startsWith('/summaries') && method === 'GET') {
    // If detailed fetch (id)
    const match = endpoint.match(/\/summaries\/([\w_]+)/);
    if (match) {
      const list = getLocalSummaries();
      return list.find(s => s.id === match[1]) || null;
    }

    // List fetch
    let list = getLocalSummaries();
    // Simulate query filters
    const url = new URL(`http://localhost${endpoint}`);
    const search = url.searchParams.get('search');
    const grade = url.searchParams.get('grade');
    const tone = url.searchParams.get('tone');

    if (search) {
      const t = search.toLowerCase();
      list = list.filter(s => s.studentName.toLowerCase().includes(t) || s.parentName.toLowerCase().includes(t));
    }
    if (grade) {
      list = list.filter(s => s.grade === grade);
    }
    if (tone) {
      list = list.filter(s => s.tone === tone);
    }
    return list.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // 5. Update Summary
  if (endpoint.startsWith('/summaries/') && method === 'PUT') {
    const id = endpoint.split('/').pop();
    const list = getLocalSummaries();
    const idx = list.findIndex(s => s.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...body };
      saveLocalSummaries(list);
      return list[idx];
    }
    return null;
  }

  // 6. Delete Summary
  if (endpoint.startsWith('/summaries/') && method === 'DELETE') {
    const id = endpoint.split('/').pop();
    const list = getLocalSummaries();
    const filtered = list.filter(s => s.id !== id);
    saveLocalSummaries(filtered);
    return { success: true };
  }

  // 7. Translation
  if (endpoint === '/translate') {
    const { text, targetLang } = body;
    const prefix = targetLang === 'hi' ? 'हिंदी अनुवाद:' : targetLang === 'kn' ? 'ಕನ್ನಡ ಅನುವಾದ:' : 'English:';
    return { translation: `[${prefix}] ${text}` };
  }

  // 8. Chat assistant
  if (endpoint === '/chat') {
    const { message } = body;
    const msg = message.toLowerCase();
    let reply = "I'm running in local demo mode, but I can still give you advice! When writing parent reports, try to state the student's area of improvement constructively.";
    if (msg.includes('hello') || msg.includes('hi')) {
      reply = "Hello! How can I assist you with child evaluation tips or rephrasing statements today?";
    }
    return { reply };
  }

  // 9. Analytics
  if (endpoint === '/analytics') {
    const list = getLocalSummaries();
    const analytics = {
      totalMeetings: list.length,
      aiCount: list.length,
      sentimentBreakdown: { positive: 0, neutral: 0, concern: 0 },
      concernBreakdown: { Academic: 0, Behavior: 0, Attendance: 0, Homework: 0, Social: 0 },
      monthlyActivity: [],
      studentFollowUps: [],
      productivityRate: list.length > 0 ? (list.length / 30).toFixed(1) : '0'
    };

    list.forEach(s => {
      const sent = s.sentiment || 'neutral';
      analytics.sentimentBreakdown[sent] = (analytics.sentimentBreakdown[sent] || 0) + 1;
      
      if (s.detectedConcerns && Array.isArray(s.detectedConcerns)) {
        s.detectedConcerns.forEach(c => {
          if (analytics.concernBreakdown[c] !== undefined) {
            analytics.concernBreakdown[c]++;
          }
        });
      }

      if (sent === 'concern') {
        analytics.studentFollowUps.push({
          id: s.id,
          studentName: s.studentName,
          parentName: s.parentName,
          grade: s.grade,
          meetingDate: s.meetingDate,
          concern: s.detectedConcerns?.filter(c => c !== 'None')[0] || 'Academic'
        });
      }
    });

    analytics.monthlyActivity = [
      { name: 'Jan', count: Math.floor(list.length * 0.1) },
      { name: 'Feb', count: Math.floor(list.length * 0.2) },
      { name: 'Mar', count: Math.floor(list.length * 0.2) },
      { name: 'Apr', count: Math.floor(list.length * 0.3) },
      { name: 'May', count: list.length - Math.floor(list.length * 0.8) }
    ];

    return analytics;
  }

  // 10. Templates
  if (endpoint === '/templates') {
    return [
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
      }
    ];
  }

  throw new Error(`Endpoint ${endpoint} not simulated.`);
}

/**
 * EXPORTS
 */
export async function verifyAuth() {
  return apiRequest('/auth/verify', { method: 'POST' });
}

export async function generateSummary(inputs, config) {
  return apiRequest('/summaries/generate', {
    method: 'POST',
    body: JSON.stringify({ inputs, config })
  });
}

export async function saveSummary(summaryData) {
  return apiRequest('/summaries', {
    method: 'POST',
    body: JSON.stringify(summaryData)
  });
}

export async function fetchSummaries(filters = {}) {
  const queryParams = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key]) queryParams.append(key, filters[key]);
  });
  const queryString = queryParams.toString();
  return apiRequest(`/summaries${queryString ? `?${queryString}` : ''}`);
}

export async function fetchSummaryById(id) {
  return apiRequest(`/summaries/${id}`);
}

export async function updateSummaryById(id, summaryData) {
  return apiRequest(`/summaries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(summaryData)
  });
}

export async function deleteSummaryById(id) {
  return apiRequest(`/summaries/${id}`, {
    method: 'DELETE'
  });
}

export async function translateText(text, targetLang) {
  return apiRequest('/translate', {
    method: 'POST',
    body: JSON.stringify({ text, targetLang })
  });
}

export async function chatWithMessage(history, message) {
  return apiRequest('/chat', {
    method: 'POST',
    body: JSON.stringify({ history, message })
  });
}

export async function fetchAnalytics() {
  return apiRequest('/analytics');
}

export async function fetchTemplates() {
  return apiRequest('/templates');
}

/**
 * PDF Export Utility (direct file download helper)
 * Calls backend export API. If offline, triggers local client-side print simulation.
 */
export async function exportPDF(summaryData) {
  try {
    const token = localStorage.getItem('auth_token') || 'mock-teacher-id';
    const response = await fetch(`${BASE_URL}/export/pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(summaryData)
    });

    if (!response.ok) throw new Error('PDF Generation failed on server');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Consult_Summary_${summaryData.studentName || 'Student'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.warn("Backend PDF generator offline. Running browser printing flow.");
    // Fallback to trigger browser's local page print for the report
    alert("Backend PDF Service offline. Opening print options to save as PDF directly from your browser.");
    window.print();
  }
}
