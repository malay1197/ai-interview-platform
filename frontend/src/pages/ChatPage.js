import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { PageLoader } from '../components/common/Loader';
import api from '../utils/api';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { Send, BrainCircuit, User, Trophy, ArrowLeft, Mic } from 'lucide-react';

export default function ChatPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    api.get(`/chat/session/${sessionId}/history`)
      .then(r => { setMessages(r.data.messages); setSession(r.data.session); })
      .catch(() => toast.error('Session not found'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;
    if (session?.status === 'completed') {
      toast('Interview completed! Check your dashboard.'); return;
    }
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: text, timestamp: new Date() }]);
    setSending(true);
    try {
      const { data } = await api.post('/chat/message', { sessionId, message: text });
      setMessages(prev => [...prev, { role: 'ai', content: data.aiMessage, timestamp: new Date() }]);
      setSession(data.session);
      if (data.isCompleted) {
        toast.success('Interview completed! 🎉 Check your dashboard for results.');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send message');
      setMessages(prev => prev.slice(0, -1));
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const progress = session ? (session.answeredQuestions / session.totalQuestions) * 100 : 0;

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-5rem)] max-w-4xl mx-auto animate-fade-in" style={{ height: 'calc(100vh - 80px)' }}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/interview')} style={{ color: 'var(--text-muted)' }} className="hover:text-brand-500 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <BrainCircuit size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>
                AI Interviewer {session?.company && `— ${session.company}`}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {session?.type?.replace('-', ' ')} interview • {session?.answeredQuestions}/{session?.totalQuestions} questions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {session?.status === 'completed' && (
              <button onClick={() => navigate('/dashboard')} className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5">
                <Trophy size={14} /> View Results
              </button>
            )}
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{Math.round(progress)}% complete</p>
              <div className="progress-bar w-24 mt-1">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'ai' ? 'bg-gradient-to-br from-brand-500 to-brand-700' : 'bg-gradient-to-br from-slate-400 to-slate-600'}`}>
                {msg.role === 'ai' ? <BrainCircuit size={14} className="text-white" /> : <User size={14} className="text-white" />}
              </div>

              {/* Bubble */}
              <div className={`max-w-[75%] ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} px-4 py-3`}>
                {msg.role === 'ai' ? (
                  <div className="prose-chat text-sm">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                )}
                {msg.score && (
                  <div className="mt-2 pt-2 text-xs font-semibold" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', color: msg.score >= 7 ? '#10b981' : msg.score >= 5 ? '#f59e0b' : '#f43f5e' }}>
                    Score: {msg.score}/10
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {sending && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <BrainCircuit size={14} className="text-white" />
              </div>
              <div className="chat-bubble-ai px-4 py-3 flex items-center gap-1.5">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="pt-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
          {session?.status === 'completed' ? (
            <div className="text-center py-4">
              <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-muted)' }}>🎉 Interview completed! View your results on the dashboard.</p>
              <button onClick={() => navigate('/dashboard')} className="btn-primary px-6">Go to Dashboard</button>
            </div>
          ) : (
            <div className="flex gap-3 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="input-field resize-none pr-12"
                  style={{ minHeight: '48px', maxHeight: '160px', lineHeight: '1.5' }}
                  placeholder="Type your answer... (Enter to send, Shift+Enter for new line)"
                  value={input}
                  onChange={e => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={sending}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="btn-primary w-12 h-12 flex items-center justify-center flex-shrink-0 rounded-xl"
                style={{ minWidth: '48px' }}
              >
                <Send size={18} />
              </button>
            </div>
          )}
          {!session?.status === 'completed' && (
            <p className="text-xs mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
              Take your time — your answer is evaluated by AI for accuracy, clarity, and depth
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
}
