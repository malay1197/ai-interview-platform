import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { PageLoader } from '../components/common/Loader';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Clock, Target, CheckCircle, Loader, Trash2, MessageSquare, Building2 } from 'lucide-react';

const scoreColor = (s) => {
  if (s >= 8) return { color: '#10b981', bg: 'rgba(16,185,129,0.1)' };
  if (s >= 6) return { color: '#6272fa', bg: 'rgba(98,114,250,0.1)' };
  if (s >= 4) return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' };
  return { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' };
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/interview/sessions')
      .then(r => setSessions(r.data.sessions))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    try {
      await api.delete(`/interview/session/${id}`);
      setSessions(prev => prev.filter(s => s._id !== id));
      toast.success('Session deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Interview History</h1>
          <p style={{ color: 'var(--text-muted)' }}>All your past mock interview sessions</p>
        </div>

        {sessions.length === 0 ? (
          <div className="card p-16 text-center">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-20" style={{ color: 'var(--text-muted)' }} />
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text)' }}>No interviews yet</h3>
            <p className="mb-6" style={{ color: 'var(--text-muted)' }}>Start your first mock interview to see history here</p>
            <Link to="/interview" className="btn-primary px-6">Start Interview</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map(s => {
              const sc = s.status === 'completed' ? scoreColor(s.overallScore) : null;
              return (
                <div key={s._id} className="card p-5 card-hover flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--surface-3)' }}>
                    {s.status === 'completed' ? <CheckCircle size={20} style={{ color: '#10b981' }} /> : <Loader size={20} style={{ color: '#f59e0b' }} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold capitalize" style={{ color: 'var(--text)' }}>{s.type?.replace('-', ' ')} Interview</span>
                      {s.company && (
                        <span className="tag text-xs flex items-center gap-1" style={{ background: 'rgba(98,114,250,0.1)', color: '#6272fa' }}>
                          <Building2 size={10} />{s.company}
                        </span>
                      )}
                      {s.role && <span className="tag text-xs" style={{ background: 'var(--surface-3)', color: 'var(--text-muted)' }}>{s.role}</span>}
                    </div>
                    <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1"><Clock size={11} />{new Date(s.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span className="flex items-center gap-1"><Target size={11} />{s.answeredQuestions}/{s.totalQuestions} answered</span>
                      {s.duration > 0 && <span>{s.duration} min</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {s.status === 'completed' && sc ? (
                      <div className="text-center">
                        <div className="text-xl font-bold" style={{ color: sc.color }}>{s.overallScore}/10</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Score</div>
                      </div>
                    ) : (
                      <span className="tag text-xs" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>In Progress</span>
                    )}

                    {s.status !== 'completed' && (
                      <Link to={`/interview/${s._id}`} className="btn-primary text-xs px-3 py-1.5">Continue</Link>
                    )}
                    <button onClick={() => deleteSession(s._id)} className="p-2 rounded-xl transition-all hover:bg-red-50 dark:hover:bg-red-900/20" style={{ color: '#f43f5e' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
