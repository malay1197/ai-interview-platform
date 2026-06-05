import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, Zap, FileSearch, MessageSquare, BarChart3, Shield, ArrowRight, Star, CheckCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

const features = [
  { icon: FileSearch, title: 'AI Resume Analyzer', desc: 'Upload your PDF resume and get instant AI-powered analysis of skills, strengths, and improvement areas.', color: '#6272fa' },
  { icon: MessageSquare, title: 'Mock Interview Bot', desc: 'Practice with our intelligent chatbot that asks real interview questions and gives scored feedback.', color: '#22d3ee' },
  { icon: BrainCircuit, title: 'Smart Question Gen', desc: 'Get technical, HR, and company-specific questions tailored to your resume and target role.', color: '#10b981' },
  { icon: BarChart3, title: 'Performance Analytics', desc: 'Track your progress with detailed analytics, weak topic identification, and improvement suggestions.', color: '#f59e0b' },
  { icon: Zap, title: 'Instant Feedback', desc: 'Receive real-time scoring and feedback on every answer to accelerate your improvement.', color: '#f43f5e' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication, encrypted data, and secure cloud storage for all your interview sessions.', color: '#8b5cf6' },
];

const stats = [
  { value: '10K+', label: 'Students Helped' },
  { value: '50K+', label: 'Interviews Simulated' },
  { value: '95%', label: 'Placement Rate' },
  { value: '4.9★', label: 'Average Rating' },
];

export default function LandingPage() {
  const { isDark, toggle } = useTheme();

  return (
    <div className="min-h-screen" style={{ background: 'var(--surface)' }}>
      {/* Nav */}
      <nav className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow-sm">
            <BrainCircuit size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">PrepAI</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="p-2 rounded-xl transition-all hover:bg-[var(--surface-3)]" style={{ color: 'var(--text-muted)' }}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/login" className="btn-secondary text-sm">Login</Link>
          <Link to="/signup" className="btn-primary text-sm">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-6 pt-20 pb-16 text-center overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-20 pointer-events-none" style={{ background: 'radial-gradient(ellipse, #6272fa 0%, transparent 70%)' }} />
        <div className="absolute top-20 left-20 w-48 h-48 rounded-full opacity-10 pointer-events-none" style={{ background: '#22d3ee', filter: 'blur(60px)' }} />
        <div className="absolute top-20 right-20 w-48 h-48 rounded-full opacity-10 pointer-events-none" style={{ background: '#f59e0b', filter: 'blur(60px)' }} />

        <div className="relative max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-6" style={{ background: 'rgba(98,114,250,0.1)', color: '#6272fa', border: '1px solid rgba(98,114,250,0.2)' }}>
            <Zap size={14} />
            Powered by Google Gemini AI
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight" style={{ color: 'var(--text)' }}>
            Ace Every{' '}
            <span className="gradient-text">Interview</span>
            <br />with AI Coaching
          </h1>

          <p className="text-xl mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Upload your resume, practice with AI mock interviews, get real-time feedback and analytics to land your dream job.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2 justify-center">
              Start Practicing Free
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3.5 inline-flex items-center gap-2 justify-center">
              Sign In
            </Link>
          </div>

          <div className="flex items-center justify-center gap-2 mt-6">
            {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
            <span className="text-sm ml-1" style={{ color: 'var(--text-muted)' }}>Loved by 10,000+ engineering students</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 py-12 max-w-4xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center card p-5">
              <div className="text-3xl font-bold gradient-text mb-1">{value}</div>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--text)' }}>Everything You Need to Succeed</h2>
          <p className="text-lg" style={{ color: 'var(--text-muted)' }}>A complete AI-powered platform designed for final-year students and fresh graduates</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card card-hover p-6 animate-slide-up">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: `${color}18` }}>
                <Icon size={24} style={{ color }} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text)' }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16" style={{ background: 'var(--surface-2)' }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12" style={{ color: 'var(--text)' }}>Get Interview-Ready in 3 Steps</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Upload Resume', desc: 'Upload your PDF resume and our AI instantly analyzes your skills, experience, and projects.' },
              { step: '02', title: 'Start Mock Interview', desc: 'Choose interview type and let our AI interviewer ask you tailored questions with real-time scoring.' },
              { step: '03', title: 'Track & Improve', desc: 'Review your performance analytics, identify weak areas, and practice until you\'re ready.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="text-5xl font-bold gradient-text mb-4 opacity-40">{step}</div>
                <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--text)' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold mb-4" style={{ color: 'var(--text)' }}>Ready to Land Your Dream Job?</h2>
          <p className="text-lg mb-8" style={{ color: 'var(--text-muted)' }}>Join thousands of students who improved their interview skills with PrepAI</p>
          <Link to="/signup" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2">
            Get Started — It's Free
            <ArrowRight size={20} />
          </Link>
          <div className="flex items-center justify-center gap-6 mt-8">
            {['No credit card required', 'AI-powered feedback', 'Cancel anytime'].map(f => (
              <div key={f} className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                <CheckCircle size={14} color="#10b981" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 text-center text-sm" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
        © 2025 PrepAI — AI Interview Preparation Platform. Built for engineering students.
      </footer>
    </div>
  );
}
