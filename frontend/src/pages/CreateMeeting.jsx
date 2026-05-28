import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Save, 
  Download, 
  Mic, 
  MicOff, 
  RotateCcw, 
  Languages, 
  Smile, 
  Trash, 
  Eye, 
  Edit3, 
  Share2, 
  Mail, 
  FileText,
  Volume2
} from 'lucide-react';
import { generateSummary, saveSummary, translateText, exportPDF, fetchTemplates } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CreateMeeting({ onNavigate }) {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  
  // Form Input States
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [grade, setGrade] = useState('');
  const [teacherName, setTeacherName] = useState(user?.displayName || '');
  const [meetingDate, setMeetingDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [discussionNotes, setDiscussionNotes] = useState('');
  const [strengths, setStrengths] = useState('');
  const [improvements, setImprovements] = useState('');
  const [homeworkStatus, setHomeworkStatus] = useState('Consistent');
  const [recommendations, setRecommendations] = useState('');
  const [attendanceRemarks, setAttendanceRemarks] = useState('Regular');

  // Configuration States
  const [tone, setTone] = useState('friendly'); // formal, friendly, concise, encouraging
  const [mode, setMode] = useState('detailed'); // short, detailed
  const [language, setLanguage] = useState('en'); // en, hi, kn

  // Speech-to-Text States
  const [isRecording, setIsRecording] = useState(false);
  const [activeVoiceField, setActiveVoiceField] = useState(null); // 'notes', 'strengths', 'improvements', 'recommendations'

  // Generation Output States
  const [generatedOutput, setGeneratedOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load templates and draft on init
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const list = await fetchTemplates();
        setTemplates(list);
      } catch (e) {
        console.error(e);
      }
    };
    loadTemplates();

    // Restore Draft from Local Storage
    const draft = localStorage.getItem('meeting_draft');
    if (draft) {
      try {
        const data = JSON.parse(draft);
        setStudentName(data.studentName || '');
        setParentName(data.parentName || '');
        setGrade(data.grade || '');
        setDiscussionNotes(data.discussionNotes || '');
        setStrengths(data.strengths || '');
        setImprovements(data.improvements || '');
        setHomeworkStatus(data.homeworkStatus || 'Consistent');
        setRecommendations(data.recommendations || '');
        setAttendanceRemarks(data.attendanceRemarks || 'Regular');
      } catch (e) {
        console.error('Error restoring draft', e);
      }
    }
  }, []);

  // Auto-Save Draft logic
  useEffect(() => {
    const draftData = {
      studentName,
      parentName,
      grade,
      discussionNotes,
      strengths,
      improvements,
      homeworkStatus,
      recommendations,
      attendanceRemarks
    };
    localStorage.setItem('meeting_draft', JSON.stringify(draftData));
  }, [studentName, parentName, grade, discussionNotes, strengths, improvements, homeworkStatus, recommendations, attendanceRemarks]);

  const clearDraft = () => {
    if (!confirm('Clear all form fields?')) return;
    setStudentName('');
    setParentName('');
    setGrade('');
    setDiscussionNotes('');
    setStrengths('');
    setImprovements('');
    setHomeworkStatus('Consistent');
    setRecommendations('');
    setAttendanceRemarks('Regular');
    localStorage.removeItem('meeting_draft');
  };

  const handleLoadTemplate = (template) => {
    const fields = template.defaultFields;
    setDiscussionNotes(fields.discussionNotes || '');
    setStrengths(fields.strengths || '');
    setImprovements(fields.improvements || '');
    setHomeworkStatus(fields.homeworkStatus || 'Consistent');
    setRecommendations(fields.recommendations || '');
  };

  // Web Speech API Recording
  const startRecording = (fieldName) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Google Chrome or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
      setActiveVoiceField(fieldName);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (fieldName === 'notes') setDiscussionNotes(prev => prev + (prev ? ' ' : '') + transcript);
      if (fieldName === 'strengths') setStrengths(prev => prev + (prev ? ' ' : '') + transcript);
      if (fieldName === 'improvements') setImprovements(prev => prev + (prev ? ' ' : '') + transcript);
      if (fieldName === 'recommendations') setRecommendations(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
      setActiveVoiceField(null);
    };

    recognition.start();
  };

  const handleGenerate = async () => {
    if (!studentName || !discussionNotes) {
      alert("Student Name and Discussion Notes are required!");
      return;
    }

    setLoading(true);
    setSaveSuccess(false);
    try {
      const inputs = {
        studentName,
        parentName: parentName || 'Parent',
        grade,
        teacherName,
        meetingDate,
        discussionNotes,
        strengths,
        improvements,
        homeworkStatus,
        recommendations,
        attendanceRemarks
      };
      
      const config = { tone, mode, language };
      const result = await generateSummary(inputs, config);
      setGeneratedOutput(result);
      setEditedSummary(result.summary);
    } catch (error) {
      alert("Failed to generate AI summary: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedOutput) return;

    try {
      const finalSummary = {
        studentName,
        parentName: parentName || 'Parent',
        grade,
        teacherName,
        meetingDate,
        inputNotes: { discussionNotes, strengths, improvements, homeworkStatus, recommendations, attendanceRemarks },
        generatedSummary: editedSummary,
        actionItems: {
          parent: generatedOutput.parentActions,
          student: generatedOutput.studentActions,
          teacher: generatedOutput.teacherActions
        },
        closingMessage: generatedOutput.closingMessage,
        language,
        tone,
        sentiment: generatedOutput.sentiment,
        detectedConcerns: generatedOutput.detectedConcerns,
        mode
      };

      await saveSummary(finalSummary);
      setSaveSuccess(true);
      // Clean draft
      localStorage.removeItem('meeting_draft');
      setTimeout(() => {
        onNavigate('dashboard');
      }, 1000);
    } catch (error) {
      alert("Failed to save report.");
    }
  };

  const handleExportPDF = async () => {
    if (!generatedOutput) return;
    const finalData = {
      studentName,
      parentName: parentName || 'Parent',
      grade,
      teacherName,
      meetingDate,
      schoolName: user?.schoolName || 'ParentConnect AI School',
      schoolLogo: user?.schoolLogo || '',
      generatedSummary: editedSummary,
      actionItems: {
        parent: generatedOutput.parentActions,
        student: generatedOutput.studentActions,
        teacher: generatedOutput.teacherActions
      },
      closingMessage: generatedOutput.closingMessage,
      sentiment: generatedOutput.sentiment
    };
    await exportPDF(finalData);
  };

  const handleTranslate = async (langCode) => {
    if (!generatedOutput || language === langCode) return;
    setLoading(true);
    try {
      const translatedText = await translateText(editedSummary, langCode);
      setEditedSummary(translatedText);
      setLanguage(langCode);
    } catch (e) {
      alert("Translation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `ParentConnect AI Meeting Report\n\nDear ${parentName || 'Parent'},\nHere is a summary of our meeting today regarding ${studentName}:\n\n"${editedSummary}"\n\nBest Regards,\n${teacherName}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleShareEmail = () => {
    const subject = `Parent-Teacher Consult Summary - ${studentName}`;
    const body = `Dear ${parentName || 'Parent'},\n\nHere is a summary of our recent meeting regarding ${studentName}:\n\n"${editedSummary}"\n\nBest regards,\n${teacherName}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Page Title Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight dark:text-white text-slate-800">
          Generate Parent Meeting Summary
        </h1>
        <p className="text-xs dark:text-slate-400 text-slate-500 font-light mt-0.5">
          Record student metrics and let the AI generate polite, actionable communications.
        </p>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        
        {/* LEFT COLUMN: Input Form */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 shadow-sm space-y-5">
            {/* Header / Template Selector row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b dark:border-slate-800 pb-4">
              <span className="text-xs font-semibold text-slate-800 dark:text-white">Consult Parameters</span>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-slate-500 font-light">Load Template:</span>
                <select
                  onChange={(e) => {
                    const temp = templates.find(t => t.id === e.target.value);
                    if (temp) handleLoadTemplate(temp);
                  }}
                  className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-lg px-2.5 py-1 text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none"
                >
                  <option value="">-- Choose Template --</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Form Fields Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Student Name *</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="e.g. Aarav"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Parent Name</label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="e.g. Mr. Sharma"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Grade / Class</label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="e.g. Grade 5"
                />
              </div>
            </div>

            {/* Rough notes input (with voice input & character limit) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-bold text-slate-500">Rough Discussion Notes *</label>
                <button
                  type="button"
                  onClick={() => startRecording('notes')}
                  className={`p-1 rounded-md transition ${isRecording && activeVoiceField === 'notes' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-500 hover:text-slate-300'}`}
                  title="Speech to Text"
                >
                  {isRecording && activeVoiceField === 'notes' ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              </div>
              <textarea
                value={discussionNotes}
                onChange={(e) => setDiscussionNotes(e.target.value)}
                maxLength={800}
                className="block w-full min-h-[90px] bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl p-3 text-xs focus:outline-none dark:text-white resize-none"
                placeholder="Enter raw, unfiltered points discussed..."
              />
              <span className="block text-[9px] text-right text-slate-500">{discussionNotes.length}/800 characters</span>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Student Strengths</label>
                  <button
                    type="button"
                    onClick={() => startRecording('strengths')}
                    className="p-1 text-slate-500 hover:text-slate-300 rounded-md"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  className="block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="Creative, math skills"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Areas of Improvement</label>
                  <button
                    type="button"
                    onClick={() => startRecording('improvements')}
                    className="p-1 text-slate-500 hover:text-slate-300 rounded-md"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={improvements}
                  onChange={(e) => setImprovements(e.target.value)}
                  className="block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="Focus in writing, speed"
                />
              </div>
            </div>

            {/* Recommendations, Homework and Attendance */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Homework Status</label>
                <select
                  value={homeworkStatus}
                  onChange={(e) => setHomeworkStatus(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none dark:text-white"
                >
                  <option value="Consistent">Consistent</option>
                  <option value="Inconsistent">Inconsistent</option>
                  <option value="Struggling / Incomplete">Struggling / Incomplete</option>
                  <option value="Needs Revision Support">Needs Revision Support</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Attendance Remarks</label>
                <input
                  type="text"
                  value={attendanceRemarks}
                  onChange={(e) => setAttendanceRemarks(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="Regular, 5 absences"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500">Recommendations</label>
                <input
                  type="text"
                  value={recommendations}
                  onChange={(e) => setRecommendations(e.target.value)}
                  className="mt-1 block w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                  placeholder="Attend reading clubs"
                />
              </div>
            </div>

            {/* Customizer settings */}
            <div className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 p-4 rounded-xl space-y-4">
              <span className="block text-[10px] uppercase font-bold text-slate-500">AI Summary Parameters</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Tone select */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500">Tone Option</span>
                  <div className="flex items-center space-x-1.5">
                    {['friendly', 'formal', 'encouraging', 'concise'].map(t => (
                      <button
                        key={t}
                        onClick={() => setTone(t)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition uppercase ${
                          tone === t 
                            ? 'bg-brand-600 border-brand-600 text-white' 
                            : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mode select */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500">Detail Density</span>
                  <div className="flex items-center space-x-1.5">
                    {['short', 'detailed'].map(m => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition uppercase ${
                          mode === m 
                            ? 'bg-brand-600 border-brand-600 text-white' 
                            : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Action Controls Row */}
          <div className="flex items-center justify-between">
            <button
              onClick={clearDraft}
              className="text-slate-500 hover:text-slate-300 text-xs font-semibold px-4 py-2 border dark:border-slate-800 border-slate-200 rounded-xl transition"
            >
              Reset Draft
            </button>
            
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition shadow-lg shadow-brand-600/10 flex items-center space-x-1.5"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating AI Summary...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-accent-300" />
                  <span>Generate Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Generation Preview */}
        <div className="space-y-6 flex flex-col">
          <div className="flex-1 p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 shadow-sm flex flex-col min-h-[450px]">
            {/* Header controls for output */}
            <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3 mb-4 shrink-0">
              <span className="text-xs font-semibold text-slate-800 dark:text-white">AI Generation Output</span>
              
              {generatedOutput && (
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-500 font-light">Language:</span>
                  <div className="flex items-center border dark:border-slate-800 border-slate-200 rounded-lg p-0.5">
                    {[{ code: 'en', label: 'ENG' }, { code: 'hi', label: 'HIN' }, { code: 'kn', label: 'KAN' }].map(l => (
                      <button
                        key={l.code}
                        onClick={() => handleTranslate(l.code)}
                        className={`px-1.5 py-0.5 rounded text-[8px] font-semibold transition ${
                          language === l.code 
                            ? 'bg-slate-200 dark:bg-slate-800 dark:text-white text-slate-800' 
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Preview Output Frame */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              {!generatedOutput ? (
                /* Empty state / Loading screen */
                loading ? (
                  <div className="space-y-5 py-6">
                    <div className="flex items-center space-x-2 text-xs text-brand-400 font-semibold animate-pulse">
                      <Sparkles className="w-4 h-4 text-brand-400" />
                      <span>Gemini AI is analyzing meeting notes...</span>
                    </div>
                    <div className="h-28 bg-slate-100 dark:bg-slate-950 rounded-xl animate-pulse" />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="h-32 bg-slate-100 dark:bg-slate-950 rounded-xl animate-pulse" />
                      <div className="h-32 bg-slate-100 dark:bg-slate-950 rounded-xl animate-pulse" />
                      <div className="h-32 bg-slate-100 dark:bg-slate-950 rounded-xl animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20 text-slate-500">
                    <Sparkles className="w-10 h-10 text-slate-700" />
                    <div>
                      <h4 className="text-xs font-semibold dark:text-white text-slate-800">Preview Area</h4>
                      <p className="text-[10px] text-slate-500 font-light mt-0.5">Your generated parent summary will appear here.</p>
                    </div>
                  </div>
                )
              ) : (
                /* Generated Preview Content */
                <div className="space-y-5 text-xs text-slate-700 dark:text-slate-300">
                  {/* Generated summary section (Manual Edit Mode support) */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Main Summary Text</span>
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="text-[10px] text-brand-400 hover:text-brand-300 flex items-center space-x-1 font-semibold"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isEditing ? 'Done Editing' : 'Edit Text'}</span>
                      </button>
                    </div>

                    {isEditing ? (
                      <textarea
                        value={editedSummary}
                        onChange={(e) => setEditedSummary(e.target.value)}
                        className="w-full min-h-[120px] bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl p-3 text-xs leading-relaxed focus:outline-none dark:text-white"
                      />
                    ) : (
                      <div className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl p-4 leading-relaxed font-light text-slate-800 dark:text-slate-200">
                        {editedSummary}
                      </div>
                    )}
                  </div>

                  {/* Sentiment and concerns display tags */}
                  <div className="flex flex-wrap gap-2 py-1 border-y dark:border-slate-800/80 border-slate-100">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
                      generatedOutput.sentiment === 'positive' 
                        ? 'bg-emerald-500/10 text-emerald-400' 
                        : generatedOutput.sentiment === 'concern' 
                          ? 'bg-rose-500/10 text-rose-400' 
                          : 'bg-slate-800 text-slate-400'
                    }`}>
                      Sentiment: {generatedOutput.sentiment}
                    </span>

                    {generatedOutput.detectedConcerns?.map((c, i) => (
                      <span key={i} className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-semibold dark:bg-slate-800 bg-slate-100 dark:text-slate-400 text-slate-500 uppercase">
                        Concern: {c}
                      </span>
                    ))}
                  </div>

                  {/* Action Items Columns (Visual representation) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Parent actions */}
                    <div className="p-3.5 bg-brand-600/5 border dark:border-brand-550/20 border-brand-500/10 rounded-xl space-y-2.5">
                      <span className="block text-[9px] uppercase font-bold text-brand-400">Parent Actions</span>
                      <ul className="space-y-1.5 font-light text-[10px] leading-tight">
                        {generatedOutput.parentActions?.map((act, idx) => (
                          <li key={idx} className="flex items-start space-x-1 text-slate-800 dark:text-slate-300">
                            <span className="text-brand-400 font-bold">•</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Student actions */}
                    <div className="p-3.5 bg-accent-600/5 border dark:border-accent-500/20 border-accent-500/10 rounded-xl space-y-2.5">
                      <span className="block text-[9px] uppercase font-bold text-accent-400">Student Actions</span>
                      <ul className="space-y-1.5 font-light text-[10px] leading-tight">
                        {generatedOutput.studentActions?.map((act, idx) => (
                          <li key={idx} className="flex items-start space-x-1 text-slate-800 dark:text-slate-300">
                            <span className="text-accent-400 font-bold">•</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Teacher actions */}
                    <div className="p-3.5 bg-emerald-600/5 border dark:border-emerald-500/20 border-emerald-500/10 rounded-xl space-y-2.5">
                      <span className="block text-[9px] uppercase font-bold text-emerald-400">Teacher Actions</span>
                      <ul className="space-y-1.5 font-light text-[10px] leading-tight">
                        {generatedOutput.teacherActions?.map((act, idx) => (
                          <li key={idx} className="flex items-start space-x-1 text-slate-800 dark:text-slate-300">
                            <span className="text-emerald-400 font-bold">•</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Encouraging Closing Message */}
                  <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-dashed dark:border-slate-800 text-[10px] text-slate-500 font-light italic">
                    Closing: "{generatedOutput.closingMessage}"
                  </div>
                </div>
              )}
            </div>

            {/* Generated Actions footer buttons */}
            {generatedOutput && (
              <div className="border-t dark:border-slate-800 pt-4 mt-4 flex flex-wrap gap-2.5 items-center justify-between shrink-0">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleExportPDF}
                    className="p-2 border dark:border-slate-800 border-slate-200 text-slate-700 dark:text-slate-300 hover:text-white rounded-xl transition flex items-center space-x-1 text-[10px] font-semibold"
                    title="Download PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download PDF</span>
                  </button>
                  
                  {/* Share actions */}
                  <button
                    onClick={handleShareWhatsApp}
                    className="p-2 border dark:border-slate-800 border-slate-200 text-slate-700 dark:text-slate-300 hover:text-white rounded-xl transition"
                    title="Share via WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleShareEmail}
                    className="p-2 border dark:border-slate-800 border-slate-200 text-slate-700 dark:text-slate-300 hover:text-white rounded-xl transition"
                    title="Share via Email"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleSave}
                  disabled={saveSuccess}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2 rounded-xl transition flex items-center space-x-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saveSuccess ? 'Saved successfully!' : 'Save Summary'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
