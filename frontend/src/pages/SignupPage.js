import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, Mail, Lock, User, GraduationCap, Briefcase, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Spinner } from '../components/common/Loader';

export default function SignupPage() {
  const { signup, loading } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    college: '', degree: '', graduationYear: '', targetRole: ''
  });
  const [step, setStep] = useState(1);

  const handleNext = (e) => { e.preventDefault(); setStep(2); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signup(form);
    if (result.success) navigate('/dashboard');
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--surface)' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: '#6272fa', filter: 'blur(100px)' }} />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow-sm">
              <BrainCircuit size={22} className="text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">PrepAI</span>
          </Link>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>Create your account</h1>
          <p style={{ color: 'var(--text-muted)' }}>Start your AI-powered interview prep journey</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6 justify-center">
          {[1, 2].map(s => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-brand-500 text-white' : 'text-gray-400'}`}
                style={{ background: step >= s ? '#6272fa' : 'var(--surface-3)' }}>
                {s}
              </div>
              {s < 2 && <div className="flex-1 h-0.5 rounded" style={{ background: step > s ? '#6272fa' : 'var(--border)' }} />}
            </React.Fragment>
          ))}
        </div>

        <div className="card p-8">
          {step === 1 ? (
            <form onSubmit={handleNext} className="space-y-4">
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>Basic Information</h2>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input-field pl-9" placeholder="John Doe" required {...f('name')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input type="email" className="input-field pl-9" placeholder="you@example.com" required {...f('email')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input type={showPass ? 'text' : 'password'} className="input-field pl-9 pr-9" placeholder="Min. 6 characters" minLength={6} required {...f('password')} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                Next Step <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>Academic Details</h2>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>College / University</label>
                <div className="relative">
                  <GraduationCap size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input-field pl-9" placeholder="IIT Bombay" {...f('college')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Degree</label>
                  <input className="input-field" placeholder="B.Tech CSE" {...f('degree')} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Graduation Year</label>
                  <input className="input-field" placeholder="2025" {...f('graduationYear')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Target Role</label>
                <div className="relative">
                  <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input-field pl-9" placeholder="Software Engineer" {...f('targetRole')} />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">Back</button>
                <button type="submit" className="btn-primary flex-1 py-3 flex items-center justify-center gap-2" disabled={loading}>
                  {loading ? <Spinner size={18} /> : <>Create Account <ArrowRight size={16} /></>}
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 pt-4 text-center text-sm" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold" style={{ color: '#6272fa' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
