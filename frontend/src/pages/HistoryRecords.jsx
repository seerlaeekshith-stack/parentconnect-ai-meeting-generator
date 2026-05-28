import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Download, 
  Share2, 
  Calendar, 
  School,
  X,
  Edit2,
  Check,
  Mail,
  AlertCircle
} from 'lucide-react';
import { fetchSummaries, deleteSummaryById, updateSummaryById, exportPDF } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function HistoryRecords({ initialSearch = '', viewSummaryId = null, onViewSummaryId }) {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState(initialSearch);
  const [grade, setGrade] = useState('');
  const [tone, setTone] = useState('');
  const [date, setDate] = useState('');

  // Selected Record details Modal
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editSummaryText, setEditSummaryText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const filters = { search, grade, tone, date };
      const data = await fetchSummaries(filters);
      setSummaries(data);

      // Handle direct deep-link to summary if provided
      if (viewSummaryId) {
        const match = data.find(s => s.id === viewSummaryId);
        if (match) handleViewDetails(match);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [search, grade, tone, date, viewSummaryId]);

  const handleViewDetails = (record) => {
    setSelectedRecord(record);
    setEditSummaryText(record.generatedSummary);
    setEditMode(false);
  };

  const handleCloseModal = () => {
    setSelectedRecord(null);
    setEditMode(false);
    if (onViewSummaryId) onViewSummaryId(null); // clear url deep link
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to delete this summary record?')) return;
    
    try {
      await deleteSummaryById(id);
      handleCloseModal();
      loadRecords();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleUpdate = async () => {
    if (!selectedRecord) return;
    setIsSaving(true);
    try {
      const updated = await updateSummaryById(selectedRecord.id, {
        generatedSummary: editSummaryText
      });
      setSelectedRecord(updated);
      setEditMode(false);
      loadRecords(); // refresh list
    } catch (e) {
      alert('Failed to update summary.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async (record, e) => {
    if (e) e.stopPropagation();
    const finalData = {
      ...record,
      schoolName: user?.schoolName || 'ParentConnect AI School',
      schoolLogo: user?.schoolLogo || ''
    };
    await exportPDF(finalData);
  };

  const handleShareWhatsApp = (record) => {
    const text = `ParentConnect AI Meeting Report\n\nDear ${record.parentName || 'Parent'},\nHere is a summary of our meeting today regarding ${record.studentName}:\n\n"${record.generatedSummary}"\n\nBest Regards,\n${record.teacherName}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleShareEmail = (record) => {
    const subject = `Parent-Teacher Consult Summary - ${record.studentName}`;
    const body = `Dear ${record.parentName || 'Parent'},\n\nHere is a summary of our recent meeting regarding ${record.studentName}:\n\n"${record.generatedSummary}"\n\nBest regards,\n${record.teacherName}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight dark:text-white text-slate-800">
          History & Archives
        </h1>
        <p className="text-xs dark:text-slate-400 text-slate-500 font-light mt-0.5">
          Browse previous meeting records, edit AI texts, or print PDF sheets.
        </p>
      </div>

      {/* Filter Row Panel */}
      <div className="p-4 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs rounded-xl shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student/parent..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 placeholder-slate-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-3.5 w-3.5 text-slate-500" />
          </div>
        </div>

        {/* Other Filters Grid */}
        <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
          {/* Grade filter */}
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-2 text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Grades</option>
            <option value="Grade 1">Grade 1</option>
            <option value="Grade 2">Grade 2</option>
            <option value="Grade 3">Grade 3</option>
            <option value="Grade 4">Grade 4</option>
            <option value="Grade 5">Grade 5</option>
            <option value="Grade 6">Grade 6</option>
            <option value="Grade 7">Grade 7</option>
            <option value="Grade 8">Grade 8</option>
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
          </select>

          {/* Tone filter */}
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-3 py-2 text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Tones</option>
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
            <option value="encouraging">Encouraging</option>
            <option value="concise">Concise</option>
          </select>

          {/* Date Filter */}
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl px-2.5 py-2 text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none"
          />
        </div>
      </div>

      {/* Main logs display list */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        </div>
      ) : summaries.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 border-slate-100 rounded-2xl p-8 space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-slate-700 mx-auto" />
          <div>
            <h3 className="text-xs font-semibold dark:text-white text-slate-800">No matching logs found</h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">Try clearing filters or search parameters.</p>
          </div>
        </div>
      ) : (
        /* History Log List table */
        <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b dark:border-slate-800 border-slate-100 text-slate-400 uppercase tracking-wider text-[9px] font-bold">
                  <th className="py-3.5 pl-6">Student</th>
                  <th className="py-3.5">Parent</th>
                  <th className="py-3.5">Grade</th>
                  <th className="py-3.5">Meeting Date</th>
                  <th className="py-3.5">Sentiment</th>
                  <th className="py-3.5 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800 divide-slate-100 text-slate-700 dark:text-slate-300">
                {summaries.map((summary) => (
                  <tr 
                    key={summary.id}
                    onClick={() => handleViewDetails(summary)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-850/40 cursor-pointer transition"
                  >
                    <td className="py-3 pl-6 font-semibold dark:text-white text-slate-800">{summary.studentName}</td>
                    <td className="py-3">{summary.parentName}</td>
                    <td className="py-3">{summary.grade || 'N/A'}</td>
                    <td className="py-3">{summary.meetingDate}</td>
                    <td className="py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
                        summary.sentiment === 'positive' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : summary.sentiment === 'concern' 
                            ? 'bg-rose-500/10 text-rose-400' 
                            : 'bg-slate-800 text-slate-300'
                      }`}>
                        {summary.sentiment === 'concern' ? 'Needs Attention' : summary.sentiment || 'neutral'}
                      </span>
                    </td>
                    <td className="py-3 pr-6 text-right flex items-center justify-end space-x-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleViewDetails(summary)}
                        className="p-1.5 dark:hover:bg-slate-800 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-white transition"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleExportPDF(summary, e)}
                        className="p-1.5 dark:hover:bg-slate-800 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-white transition"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(summary.id, e)}
                        className="p-1.5 dark:hover:bg-slate-800 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-rose-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL VIEW MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60" onClick={handleCloseModal} />

          {/* Modal Panel Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col z-10 p-6 glass-panel-dark animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4 shrink-0">
              <div>
                <h3 className="text-base font-bold text-white">
                  Consult Log: {selectedRecord.studentName}
                </h3>
                <span className="text-[10px] text-slate-400 font-light flex items-center space-x-1 mt-0.5">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  <span>Held: {selectedRecord.meetingDate}</span>
                </span>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Scroll area */}
            <div className="flex-1 space-y-5 text-xs text-slate-300 leading-relaxed overflow-y-auto pr-1">
              
              {/* Meeting Info Grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <div>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Student Name</span>
                  <span className="text-xs font-semibold text-white">{selectedRecord.studentName}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Parent / Guardian</span>
                  <span className="text-xs font-semibold text-white">{selectedRecord.parentName}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Class Grade</span>
                  <span className="text-xs font-semibold text-white">{selectedRecord.grade || 'N/A'}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Instructor Name</span>
                  <span className="text-xs font-semibold text-white">{selectedRecord.teacherName}</span>
                </div>
              </div>

              {/* Generated summary section (With manual edit mode) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-bold text-slate-500">Generated Summary Text</span>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="text-[10px] text-brand-400 hover:text-brand-300 flex items-center space-x-1 font-semibold"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>{editMode ? 'Cancel Edit' : 'Edit Summary'}</span>
                  </button>
                </div>

                {editMode ? (
                  <div className="space-y-2">
                    <textarea
                      value={editSummaryText}
                      onChange={(e) => setEditSummaryText(e.target.value)}
                      className="w-full min-h-[120px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs focus:outline-none text-slate-200"
                    />
                    <button
                      onClick={handleUpdate}
                      disabled={isSaving}
                      className="bg-brand-600 hover:bg-brand-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition inline-flex items-center space-x-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isSaving ? 'Updating...' : 'Save Updates'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl font-light dark:text-slate-200 text-slate-700 leading-relaxed text-justify">
                    {selectedRecord.generatedSummary}
                  </div>
                )}
              </div>

              {/* Structured Action Items row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-brand-600/5 border dark:border-brand-550/15 border-brand-500/10 rounded-xl">
                  <span className="block text-[8px] uppercase font-bold text-brand-400 mb-1.5">Parent Goals</span>
                  <ul className="space-y-1 text-[9px] leading-tight">
                    {selectedRecord.actionItems?.parent?.map((i, idx) => (
                      <li key={idx} className="flex items-start space-x-1 text-slate-300">
                        <span className="text-brand-400 font-bold">•</span>
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-accent-600/5 border dark:border-accent-500/15 border-accent-500/10 rounded-xl">
                  <span className="block text-[8px] uppercase font-bold text-accent-400 mb-1.5">Student Goals</span>
                  <ul className="space-y-1 text-[9px] leading-tight">
                    {selectedRecord.actionItems?.student?.map((i, idx) => (
                      <li key={idx} className="flex items-start space-x-1 text-slate-300">
                        <span className="text-accent-400 font-bold">•</span>
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-emerald-600/5 border dark:border-emerald-500/15 border-emerald-500/10 rounded-xl">
                  <span className="block text-[8px] uppercase font-bold text-emerald-400 mb-1.5">Teacher Action</span>
                  <ul className="space-y-1 text-[9px] leading-tight">
                    {selectedRecord.actionItems?.teacher?.map((i, idx) => (
                      <li key={idx} className="flex items-start space-x-1 text-slate-300">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer row */}
            <div className="border-t border-slate-800 pt-4 mt-4 flex flex-wrap gap-2 justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleExportPDF(selectedRecord)}
                  className="px-3 py-1.5 bg-slate-950 border border-slate-800 text-slate-300 hover:text-white rounded-lg transition text-[10px] font-semibold flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => handleShareWhatsApp(selectedRecord)}
                  className="p-1.5 bg-slate-950 border border-slate-800 hover:border-emerald-500/30 text-slate-400 hover:text-white rounded-lg transition"
                  title="Share WhatsApp"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleShareEmail(selectedRecord)}
                  className="p-1.5 bg-slate-950 border border-slate-800 hover:border-sky-500/30 text-slate-400 hover:text-white rounded-lg transition"
                  title="Share Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={() => handleDelete(selectedRecord.id)}
                className="px-3 py-1.5 border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 rounded-lg transition text-[10px] font-semibold flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Record</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
