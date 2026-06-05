import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { PageLoader } from '../components/common/Loader';
import { ScoreRing } from '../components/common/ScoreBadge';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Trophy, Target, TrendingUp, AlertTriangle, Plus, FileText,
  MessageSquare, Clock, ChevronRight, Flame, BookOpen
} from 'lucide-react';

const PIE_COLORS = ['#6272fa', '#22d3ee', '#10b981', '#f59e0b'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => setStats(r.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><PageLoader /></Layout>;

  const typeData = stats ? Object.entries(stats.typeDistribution || {}).map(([name, value]) => ({ name, value })).filter(d => d.value > 0) : [];

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's your interview preparation overview</p>
          </div>
          <Link to="/interview" className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> New Interview
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Interviews', value: stats?.totalInterviews || 0, icon: MessageSquare, color: '#6272fa', sub: 'sessions completed' },
            { label: 'Average Score', value: `${stats?.averageScore || 0}/10`, icon: Trophy, color: '#f59e0b', sub: 'across all sessions' },
            { label: 'Resume Score', value: `${stats?.resumeScore || 0}%`, icon: FileText, color: '#10b981', sub: 'AI resume rating' },
            { label: 'Streak', value: '🔥 Active', icon: Flame, color: '#f43f5e', sub: 'keep practicing!' },
          ].map(({ label, value, icon: Icon, color, sub }) => (
            <div key={label} className="card p-5 card-hover">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                  <Icon size={20} style={{ color }} />
                </div>
              </div>
              <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--text)' }}>{value}</div>
              <div className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>{label}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Score Trend Chart */}
          <div className="lg:col-span-2 card p-5">
            <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Score Trend</h2>
            {stats?.scoreTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={stats.scoreTrend}>
                  <XAxis dataKey="session" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickFormatter={v => `S${v}`} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                    labelFormatter={v => `Session ${v}`}
                  />
                  <Line type="monotone" dataKey="score" stroke="#6272fa" strokeWidth={2.5} dot={{ fill: '#6272fa', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center gap-3" style={{ color: 'var(--text-muted)' }}>
                <TrendingUp size={32} className="opacity-30" />
                <p className="text-sm">Complete interviews to see your progress</p>
                <Link to="/interview" className="btn-primary text-sm">Start First Interview</Link>
              </div>
            )}
          </div>

          {/* Interview Types Pie */}
          <div className="card p-5">
            <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Interview Types</h2>
            {typeData.length > 0 ? (
              <div>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={typeData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                      {typeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {typeData.map(({ name, value }, i) => (
                    <div key={name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                        <span style={{ color: 'var(--text-muted)' }} className="capitalize">{name}</span>
                      </div>
                      <span className="font-medium" style={{ color: 'var(--text)' }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>No data yet</div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Weak Topics */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={18} style={{ color: '#f59e0b' }} />
              <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>Topics to Improve</h2>
            </div>
            {stats?.weakTopics?.length > 0 ? (
              <div className="space-y-3">
                {stats.weakTopics.map(({ topic, count }) => (
                  <div key={topic}>
                    <div className="flex justify-between text-sm mb-1">
                      <span style={{ color: 'var(--text)' }}>{topic}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{count}x weak</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${Math.min(count * 20, 100)}%`, background: 'linear-gradient(90deg, #f59e0b, #f43f5e)' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6" style={{ color: 'var(--text-muted)' }}>
                <BookOpen size={28} className="opacity-30" />
                <p className="text-sm">Complete interviews to identify weak areas</p>
              </div>
            )}
          </div>

          {/* Recent Sessions */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>Recent Sessions</h2>
              <Link to="/history" className="text-xs flex items-center gap-1" style={{ color: '#6272fa' }}>
                View all <ChevronRight size={12} />
              </Link>
            </div>
            {stats?.recentSessions?.length > 0 ? (
              <div className="space-y-3">
                {stats.recentSessions.map(s => (
                  <div key={s._id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'var(--surface-3)' }}>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium capitalize" style={{ color: 'var(--text)' }}>{s.type} Interview</span>
                        {s.company && <span className="tag text-xs" style={{ background: 'rgba(98,114,250,0.1)', color: '#6272fa' }}>{s.company}</span>}
                      </div>
                      <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span className="flex items-center gap-1"><Clock size={10} /> {new Date(s.createdAt).toLocaleDateString()}</span>
                        <span>{s.answeredQuestions}/{s.totalQuestions} Q</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {s.status === 'completed' ? (
                        <span className="text-lg font-bold" style={{ color: s.overallScore >= 7 ? '#10b981' : s.overallScore >= 5 ? '#f59e0b' : '#f43f5e' }}>
                          {s.overallScore}/10
                        </span>
                      ) : (
                        <span className="tag text-xs" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>In Progress</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6" style={{ color: 'var(--text-muted)' }}>
                <MessageSquare size={28} className="opacity-30" />
                <p className="text-sm">No interviews yet</p>
                <Link to="/interview" className="btn-primary text-sm">Start Interview</Link>
              </div>
            )}
          </div>
        </div>

        {/* Improvement Suggestions */}
        {stats?.improvements?.length > 0 && (
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target size={18} style={{ color: '#6272fa' }} />
              <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>AI Improvement Suggestions</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {stats.improvements.slice(0, 6).map((tip, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl" style={{ background: 'var(--surface-3)' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-white" style={{ background: '#6272fa' }}>{i + 1}</div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
