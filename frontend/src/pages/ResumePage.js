import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/common/Layout';
import { PageLoader } from '../components/common/Loader';
import api from '../utils/api';
import toast from 'react-hot-toast';
import {
  Upload, FileText, CheckCircle, XCircle, Lightbulb,
  TrendingUp, TrendingDown, Code, Briefcase, RefreshCw
} from 'lucide-react';

export default function ResumePage() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    api.get('/resume/active')
      .then(r => setResume(r.data.resume))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);
    const toastId = toast.loading('Analyzing your resume with AI... ✨');
    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResume(data.resume);
      toast.success('Resume analyzed successfully!', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleUpload(e.dataTransfer.files[0]);
  };

  const scoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#6272fa' : s >= 40 ? '#f59e0b' : '#f43f5e';

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Resume Analyzer</h1>
            <p style={{ color: 'var(--text-muted)' }}>Upload your resume for AI-powered analysis</p>
          </div>
          {resume && (
            <button onClick={() => fileRef.current?.click()} className="btn-secondary flex items-center gap-2 text-sm">
              <RefreshCw size={14} /> Re-upload
            </button>
          )}
        </div>

        {/* Upload Area */}
        {!resume && (
          <div
            className={`drop-zone p-12 text-center cursor-pointer transition-all ${dragActive ? 'active' : ''} ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleUpload(e.target.files[0])} />
            <div className="flex flex-col items-center gap-4">
              {uploading ? (
                <>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(98,114,250,0.1)' }}>
                    <div className="w-8 h-8 border-3 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" style={{ borderWidth: 3 }} />
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--text)' }}>Analyzing with AI...</p>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>This may take 10-20 seconds</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(98,114,250,0.1)' }}>
                    <Upload size={28} style={{ color: '#6272fa' }} />
                  </div>
                  <div>
                    <p className="text-lg font-semibold" style={{ color: 'var(--text)' }}>Drop your resume here</p>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>PDF only · Max 5MB · AI analysis in seconds</p>
                  </div>
                  <div className="btn-primary text-sm px-6 py-2.5">Choose PDF File</div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Hidden re-upload input */}
        {resume && <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleUpload(e.target.files[0])} />}

        {/* Analysis Results */}
        {resume && (
          <div className="space-y-5 animate-slide-up">
            {/* Overview */}
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileText size={20} style={{ color: '#6272fa' }} />
                    <span className="font-semibold" style={{ color: 'var(--text)' }}>{resume.fileName}</span>
                  </div>
                  <p className="text-sm leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
                    {resume.analysis?.summary || 'Analysis complete.'}
                  </p>
                </div>
                <div className="flex flex-col items-center ml-6">
                  <div className="relative w-20 h-20">
                    <svg viewBox="0 0 80 80" className="-rotate-90">
                      <circle cx="40" cy="40" r="32" fill="none" stroke="var(--surface-3)" strokeWidth="6" />
                      <circle cx="40" cy="40" r="32" fill="none"
                        stroke={scoreColor(resume.analysis?.overallScore)}
                        strokeWidth="6" strokeLinecap="round"
                        strokeDasharray={201}
                        strokeDashoffset={201 - (201 * (resume.analysis?.overallScore || 0)) / 100}
                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold" style={{ color: scoreColor(resume.analysis?.overallScore) }}>{resume.analysis?.overallScore}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/ 100</span>
                    </div>
                  </div>
                  <span className="text-xs mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>Overall Score</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {/* Skills */}
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Code size={18} style={{ color: '#22d3ee' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Skills Detected</h3>
                  <span className="tag ml-auto text-xs" style={{ background: 'rgba(34,211,238,0.1)', color: '#22d3ee' }}>{resume.analysis?.skills?.length || 0}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resume.analysis?.skills?.map(s => (
                    <span key={s} className="tag" style={{ background: 'var(--surface-3)', color: 'var(--text)', border: '1px solid var(--border)' }}>{s}</span>
                  ))}
                </div>
              </div>

              {/* Projects */}
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase size={18} style={{ color: '#6272fa' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Projects</h3>
                  <span className="tag ml-auto text-xs" style={{ background: 'rgba(98,114,250,0.1)', color: '#6272fa' }}>{resume.analysis?.projects?.length || 0}</span>
                </div>
                <ul className="space-y-2">
                  {resume.analysis?.projects?.map((p, i) => (
                    <li key={i} className="text-sm flex gap-2" style={{ color: 'var(--text-muted)' }}>
                      <span className="text-brand-500 font-bold flex-shrink-0">•</span>{p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Strengths */}
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={18} style={{ color: '#10b981' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {resume.analysis?.strengths?.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle size={14} style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }} />
                      <span style={{ color: 'var(--text)' }}>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown size={18} style={{ color: '#f43f5e' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Areas to Improve</h3>
                </div>
                <ul className="space-y-2">
                  {resume.analysis?.weaknesses?.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <XCircle size={14} style={{ color: '#f43f5e', flexShrink: 0, marginTop: 2 }} />
                      <span style={{ color: 'var(--text)' }}>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Improvements */}
            {resume.analysis?.improvements?.length > 0 && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb size={18} style={{ color: '#f59e0b' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>AI Improvement Suggestions</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {resume.analysis.improvements.map((tip, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
                      <span className="text-sm font-bold flex-shrink-0" style={{ color: '#f59e0b' }}>{i + 1}.</span>
                      <p className="text-sm" style={{ color: 'var(--text)' }}>{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
