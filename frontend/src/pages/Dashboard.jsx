import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  FileText, 
  Users, 
  Clock, 
  Plus, 
  Search, 
  Trash2, 
  Eye, 
  TrendingUp, 
  ArrowRight,
  ChevronRight,
  Download
} from 'lucide-react';
import { fetchAnalytics, fetchSummaries, deleteSummaryById, exportPDF } from '../services/api';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

export default function Dashboard({ onNavigate, onViewSummaryId }) {
  const [stats, setStats] = useState(null);
  const [recentSummaries, setRecentSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsData, summariesList] = await Promise.all([
        fetchAnalytics(),
        fetchSummaries()
      ]);
      setStats(analyticsData);
      setRecentSummaries(summariesList.slice(0, 5)); // show top 5 recent
    } catch (e) {
      console.error('Error loading dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this summary?')) return;
    try {
      await deleteSummaryById(id);
      loadDashboardData(); // reload
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleExport = async (summary, e) => {
    e.stopPropagation();
    try {
      await exportPDF(summary);
    } catch (err) {
      alert('PDF generation failed');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onNavigate('history', { search });
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        {/* Header Loading skeleton */}
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-1/4 animate-pulse" />
        {/* Metric Cards Loading */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
        {/* Chart Loading */}
        <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight dark:text-white text-slate-800">
            Welcome back, Educator
          </h1>
          <p className="text-xs dark:text-slate-400 text-slate-500 font-light mt-0.5">
            Monitor students progress, design action plans, and keep parents updated.
          </p>
        </div>

        {/* Quick Action Button */}
        <button
          onClick={() => onNavigate('create')}
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-lg shadow-brand-500/10 flex items-center space-x-1.5 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Meeting Summary</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total meetings */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 dark:shadow-none shadow-sm flex items-center justify-between group">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider dark:text-slate-500 text-slate-400">Total Consults</span>
            <h3 className="text-3xl font-bold tracking-tight dark:text-white text-slate-800">{stats?.totalMeetings || 0}</h3>
            <p className="text-[9px] dark:text-emerald-400 text-emerald-600 flex items-center space-x-0.5 font-light">
              <span>+15% from last month</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 dark:text-brand-400 text-brand-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* AI Limit Usage */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 dark:shadow-none shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider dark:text-slate-500 text-slate-400">AI Tokens Used</span>
            <h3 className="text-3xl font-bold tracking-tight dark:text-white text-slate-800">{stats?.aiCount || 0}</h3>
            <p className="text-[9px] text-slate-400 font-light">Credits: Unlimited (Pro)</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-accent-500/10 dark:text-accent-400 text-accent-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        {/* Parent engagement rating */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 dark:shadow-none shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider dark:text-slate-500 text-slate-400">Parent Engagement</span>
            <h3 className="text-3xl font-bold tracking-tight dark:text-white text-slate-800">92%</h3>
            <p className="text-[9px] dark:text-emerald-400 text-emerald-600 flex items-center space-x-0.5 font-light">
              <span>Excellent response rate</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:text-emerald-400 text-emerald-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Follow Ups needed */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 dark:shadow-none shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider dark:text-slate-500 text-slate-400">Needs Attention</span>
            <h3 className="text-3xl font-bold tracking-tight dark:text-white text-slate-800">
              {stats?.sentimentBreakdown?.concern || 0}
            </h3>
            <p className="text-[9px] dark:text-amber-400 text-amber-600 font-light">Requires follow-up review</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:text-amber-400 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Analytics Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Column */}
        <div className="lg:col-span-2 p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold tracking-wide dark:text-white text-slate-800">Meeting Frequency Trends</h3>
            <span className="text-[10px] dark:bg-slate-800 bg-slate-100 px-2.5 py-1 rounded-md text-slate-400 font-light">Last 5 Months</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.monthlyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    background: '#0F172A', 
                    borderColor: '#1E293B', 
                    borderRadius: '10px',
                    fontSize: '11px',
                    color: '#F8FAFC'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#8B5CF6" 
                  strokeWidth={2.5} 
                  dot={{ r: 4, fill: '#8B5CF6' }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Search and Actions column */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-semibold tracking-wide dark:text-white text-slate-800">Search Records</h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">Quickly query students or parent details</p>
            
            <form onSubmit={handleSearchSubmit} className="mt-4 relative rounded-xl shadow-sm">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type Student name..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 border-slate-200 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-transparent placeholder-slate-500"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-3.5 w-3.5 text-slate-500" />
              </div>
            </form>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Quick Navigation</h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button 
                onClick={() => onNavigate('insights')}
                className="p-3 bg-slate-50 dark:bg-slate-950 hover:bg-brand-550/10 hover:border-brand-550/30 border dark:border-slate-800 border-slate-200 rounded-xl text-left transition"
              >
                <TrendingUp className="w-4 h-4 text-brand-400" />
                <span className="block text-xs font-semibold text-slate-800 dark:text-white mt-2">AI Insights</span>
                <span className="block text-[9px] text-slate-500 font-light">Common issues</span>
              </button>
              <button 
                onClick={() => onNavigate('history')}
                className="p-3 bg-slate-50 dark:bg-slate-950 hover:bg-accent-500/10 hover:border-accent-500/30 border dark:border-slate-800 border-slate-200 rounded-xl text-left transition"
              >
                <Clock className="w-4 h-4 text-accent-400" />
                <span className="block text-xs font-semibold text-slate-800 dark:text-white mt-2">All Logs</span>
                <span className="block text-[9px] text-slate-500 font-light">History logs</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Summaries List Table */}
      <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800/80 border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold tracking-wide dark:text-white text-slate-800">Recent Meeting Reports</h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">Your last 5 generated summaries</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center space-x-0.5"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentSummaries.length === 0 ? (
          /* Empty State */
          <div className="text-center py-10 space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold dark:text-white text-slate-800">No meeting summaries found</h4>
              <p className="text-[10px] text-slate-500 font-light mt-0.5">Let's create your first summary now!</p>
            </div>
            <button
              onClick={() => onNavigate('create')}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition inline-flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Summary</span>
            </button>
          </div>
        ) : (
          /* Records Table */
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b dark:border-slate-800 border-slate-100 text-slate-400 uppercase tracking-wider text-[9px] font-bold">
                  <th className="pb-3 pl-4">Student</th>
                  <th className="pb-3">Parent</th>
                  <th className="pb-3">Class</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800 divide-slate-100 dark:text-slate-300 text-slate-700">
                {recentSummaries.map((summary) => (
                  <tr 
                    key={summary.id} 
                    onClick={() => onViewSummaryId(summary.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-850/40 cursor-pointer transition"
                  >
                    <td className="py-3 pl-4 font-semibold dark:text-white text-slate-800">{summary.studentName}</td>
                    <td className="py-3">{summary.parentName}</td>
                    <td className="py-3">{summary.grade}</td>
                    <td className="py-3">{summary.meetingDate}</td>
                    <td className="py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                        summary.sentiment === 'positive' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : summary.sentiment === 'concern' 
                            ? 'bg-rose-500/10 text-rose-400' 
                            : 'bg-slate-800 text-slate-300'
                      }`}>
                        {summary.sentiment === 'concern' ? 'Needs Attention' : summary.sentiment || 'neutral'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right flex items-center justify-end space-x-2.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onViewSummaryId(summary.id)}
                        title="View details"
                        className="text-slate-400 hover:text-white transition p-1 hover:bg-slate-800 rounded-md"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleExport(summary, e)}
                        title="Export PDF"
                        className="text-slate-400 hover:text-white transition p-1 hover:bg-slate-800 rounded-md"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(summary.id, e)}
                        title="Delete"
                        className="text-slate-400 hover:text-rose-400 transition p-1 hover:bg-slate-800 rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
