import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  AlertCircle, 
  Smile, 
  BarChart2, 
  UserCheck, 
  Layers, 
  Award,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { fetchAnalytics } from '../services/api';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend 
} from 'recharts';

export default function InsightsDashboard({ onNavigate, onViewSummaryId }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const data = await fetchAnalytics();
        setStats(data);
      } catch (e) {
        console.error('Error fetching analytics details', e);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-1/4 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        </div>
        <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  // Format Recharts Pie Chart Data
  const pieData = stats ? [
    { name: 'Positive', value: stats.sentimentBreakdown.positive || 0, color: '#10B981' },
    { name: 'Neutral', value: stats.sentimentBreakdown.neutral || 0, color: '#64748B' },
    { name: 'Needs Attention', value: stats.sentimentBreakdown.concern || 0, color: '#F59E0B' }
  ].filter(item => item.value > 0) : [];

  // Default fallback if pie data is empty
  const hasData = pieData.length > 0;
  const displayPieData = hasData ? pieData : [
    { name: 'No meetings logged yet', value: 1, color: '#334155' }
  ];

  // Format Recharts Bar Chart Data (Concerns)
  const barData = stats ? Object.keys(stats.concernBreakdown).map(key => ({
    name: key,
    count: stats.concernBreakdown[key] || 0
  })) : [];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight dark:text-white text-slate-800">
          AI Insights & Analytics
        </h1>
        <p className="text-xs dark:text-slate-400 text-slate-500 font-light mt-0.5">
          Review positive student growth dynamics, attendance trends, and follow-up updates.
        </p>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sentiment Distribution Pie Chart */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold dark:text-white text-slate-800 flex items-center space-x-1.5">
              <Smile className="w-4.5 h-4.5 text-brand-400" />
              <span>General Meeting Sentiments</span>
            </h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">Overall tone breakdown of meeting consults</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {displayPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: '#0F172A', 
                    borderColor: '#1E293B', 
                    borderRadius: '10px',
                    fontSize: '11px',
                    color: '#F8FAFC'
                  }} 
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Concern Categories Bar Chart */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold dark:text-white text-slate-800 flex items-center space-x-1.5">
              <BarChart2 className="w-4.5 h-4.5 text-accent-400" />
              <span>Common Discussion Issues</span>
            </h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">Categorized frequencies of concern points</p>
          </div>

          <div className="h-56 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical">
                <XAxis type="number" stroke="#64748B" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={9} tickLine={false} axisLine={false} width={70} />
                <Tooltip 
                  contentStyle={{ 
                    background: '#0F172A', 
                    borderColor: '#1E293B', 
                    borderRadius: '10px',
                    fontSize: '11px',
                    color: '#F8FAFC'
                  }}
                />
                <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8B5CF6' : '#0EA5E9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Student Action Points & Follow Ups Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Priority Follow Ups (Flagged Concerns) */}
        <div className="lg:col-span-2 p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-semibold dark:text-white text-slate-800 flex items-center space-x-1.5">
              <AlertCircle className="w-4.5 h-4.5 text-amber-500" />
              <span>Priority Student Follow-Ups</span>
            </h3>
            <p className="text-[10px] text-slate-500 font-light mt-0.5">
              Students identified with focus, homework, or behavioral concerns.
            </p>
          </div>

          {stats?.studentFollowUps.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs font-light">
              No students flagged for follow-ups. Keep it up!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {stats?.studentFollowUps.map((student) => (
                <div 
                  key={student.id} 
                  onClick={() => {
                    if (onViewSummaryId) onViewSummaryId(student.id);
                    onNavigate('history');
                  }}
                  className="flex items-center justify-between p-3 dark:bg-slate-950 bg-slate-50 border dark:border-slate-850 border-slate-200 rounded-xl hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer transition"
                >
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold dark:text-white text-slate-800">{student.studentName}</h4>
                    <span className="block text-[9px] text-slate-500 font-light">
                      Grade: {student.grade || 'N/A'} • Parent: {student.parentName}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-500/10 text-rose-400 uppercase">
                      {student.concern}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Positive Performance Trends & Productivity */}
        <div className="p-5 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-100 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold dark:text-white text-slate-800 flex items-center space-x-1.5">
                <Award className="w-4.5 h-4.5 text-brand-400" />
                <span>Performance Insights</span>
              </h3>
              <p className="text-[10px] text-slate-500 font-light mt-0.5">AI-detected trend points</p>
            </div>

            <div className="space-y-3.5">
              {/* Trend 1 */}
              <div className="flex items-start space-x-2.5 text-xs">
                <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">Positive Mathematics Trend</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-tight mt-0.5">
                    Over 60% of logs highlight strong calculation and logic skills.
                  </p>
                </div>
              </div>

              {/* Trend 2 */}
              <div className="flex items-start space-x-2.5 text-xs">
                <div className="w-6 h-6 rounded-md bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingDown className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">Writing Focus Areas</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-tight mt-0.5">
                    Spelling and grammatical consistency are common recommendations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Productivity statistics box */}
          <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] uppercase font-bold text-slate-500">Teacher Productivity</span>
              <span className="block text-base font-bold text-white">
                {stats?.productivityRate || 0} summaries / day
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-brand-600/10 text-brand-400 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
