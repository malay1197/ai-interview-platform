import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { Spinner } from '../components/common/Loader';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Code, Users, Building2, Shuffle, ChevronRight, BrainCircuit, Clock, Target } from 'lucide-react';

const TYPES = [
  { id: 'technical', label: 'Technical', icon: Code, desc: 'DSA, System Design, coding concepts', color: '#22d3ee', questions: 10 },
  { id: 'hr', label: 'HR / Behavioral', icon: Users, desc: 'Soft skills, situational, behavioral', color: '#10b981', questions: 8 },
  { id: 'company-specific', label: 'Company Specific', icon: Building2, desc: 'Tailored for a specific company', color: '#f59e0b', questions: 10 },
  { id: 'mixed', label: 'Mixed Interview', icon: Shuffle, desc: 'Combination of all question types', color: '#6272fa', questions: 12 },
];

const POPULAR_COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Flipkart', 'Infosys', 'TCS', 'Wipro', 'Zoho'];

export default function InterviewSetupPage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState('mixed');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (selectedType === 'company-specific' && !company.trim()) {
      toast.error('Please enter a company name');
      return;
    }
    setLoading(true);
    const toastId = toast.loading('Generating personalized questions... 🤖');
    try {
      const { data } = await api.post('/interview/generate', { type: selectedType, company, role });
      toast.success('Interview ready! Good luck! 🎯', { id: toastId });
      navigate(`/interview/${data.session._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate interview', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const selectedConfig = TYPES.find(t => t.id === selectedType);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Start Mock Interview</h1>
          <p style={{ color: 'var(--text-muted)' }}>Choose your interview type and get AI-generated questions based on your resume</p>
        </div>

        {/* Interview Type Selection */}
        <div>
          <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Select Interview Type</label>
          <div className="grid grid-cols-2 gap-3">
            {TYPES.map(({ id, label, icon: Icon, desc, color }) => (
              <button
                key={id}
                onClick={() => setSelectedType(id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all ${selectedType === id ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`}
                style={{
                  background: selectedType === id ? `${color}10` : 'var(--surface-2)',
                  borderColor: selectedType === id ? color : 'var(--border)',
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{label}</span>
                  {selectedType === id && <div className="ml-auto w-2 h-2 rounded-full" style={{ background: color }} />}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Company name for company-specific */}
        {selectedType === 'company-specific' && (
          <div className="animate-slide-up">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text)' }}>Company Name *</label>
            <input
              className="input-field"
              placeholder="e.g. Google, Amazon, Infosys..."
              value={company}
              onChange={e => setCompany(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {POPULAR_COMPANIES.map(c => (
                <button key={c} onClick={() => setCompany(c)}
                  className="tag text-xs cursor-pointer transition-all hover:scale-105"
                  style={{
                    background: company === c ? 'rgba(98,114,250,0.15)' : 'var(--surface-3)',
                    color: company === c ? '#6272fa' : 'var(--text-muted)',
                    border: `1px solid ${company === c ? '#6272fa' : 'var(--border)'}`,
                  }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Target Role */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text)' }}>Target Role <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
          <input
            className="input-field"
            placeholder="e.g. Software Engineer, Data Analyst, Full Stack Developer..."
            value={role}
            onChange={e => setRole(e.target.value)}
          />
        </div>

        {/* Summary */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Interview Summary</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <BrainCircuit size={16} style={{ color: '#6272fa' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Type</p>
                <p className="text-sm font-medium capitalize" style={{ color: 'var(--text)' }}>{selectedType.replace('-', ' ')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Target size={16} style={{ color: '#10b981' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Questions</p>
                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{selectedConfig?.questions}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} style={{ color: '#f59e0b' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Est. Time</p>
                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>20–30 min</p>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={loading}
          className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
        >
          {loading ? <><Spinner size={20} /> Generating Questions...</> : <>Start Interview <ChevronRight size={18} /></>}
        </button>
      </div>
    </Layout>
  );
}
