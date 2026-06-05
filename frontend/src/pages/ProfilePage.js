import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/common/Loader';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { User, Mail, GraduationCap, Briefcase, Lock, Save, Eye, EyeOff, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [showPasses, setShowPasses] = useState({ current: false, new: false });
  const [profile, setProfile] = useState({
    name: user?.name || '',
    college: user?.college || '',
    degree: user?.degree || '',
    graduationYear: user?.graduationYear || '',
    targetRole: user?.targetRole || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile(profile);
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match'); return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters'); return;
    }
    setChangingPass(true);
    try {
      await api.put('/auth/password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setChangingPass(false);
    }
  };

  const p = (field) => ({ value: profile[field], onChange: e => setProfile({ ...profile, [field]: e.target.value }) });

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Profile Settings</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your account details and preferences</p>
        </div>

        {/* Avatar + stats */}
        <div className="card p-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white text-2xl font-bold shadow-glow-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>{user?.name}</h2>
            <p style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            <div className="flex gap-4 mt-2">
              <div className="text-center">
                <p className="text-lg font-bold gradient-text">{user?.totalInterviews || 0}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Interviews</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold gradient-text">{user?.averageScore || 0}/10</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Avg Score</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold gradient-text">{user?.skills?.length || 0}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Skills</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Calendar size={12} />
            Joined {new Date(user?.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
          </div>
        </div>

        {/* Profile form */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-5 flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <User size={18} style={{ color: '#6272fa' }} /> Personal Information
          </h3>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Full Name</label>
                <input className="input-field" placeholder="John Doe" {...p('name')} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Email</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input-field pl-8" value={user?.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>College / University</label>
              <div className="relative">
                <GraduationCap size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input className="input-field pl-8" placeholder="IIT Bombay" {...p('college')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Degree</label>
                <input className="input-field" placeholder="B.Tech CSE" {...p('degree')} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Graduation Year</label>
                <input className="input-field" placeholder="2025" {...p('graduationYear')} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Target Role</label>
              <div className="relative">
                <Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input className="input-field pl-8" placeholder="Software Engineer" {...p('targetRole')} />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 px-6 py-2.5">
              {saving ? <Spinner size={16} /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-5 flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <Lock size={18} style={{ color: '#6272fa' }} /> Change Password
          </h3>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {['currentPassword', 'newPassword', 'confirmPassword'].map((field, i) => (
              <div key={field}>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  {field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type={showPasses[field === 'currentPassword' ? 'current' : 'new'] ? 'text' : 'password'}
                    className="input-field pl-8 pr-9"
                    placeholder={field === 'currentPassword' ? 'Enter current password' : 'Min. 6 characters'}
                    value={passwords[field]}
                    onChange={e => setPasswords({ ...passwords, [field]: e.target.value })}
                    required
                  />
                  {(field === 'currentPassword' || field === 'newPassword') && (
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}
                      onClick={() => setShowPasses(prev => ({ ...prev, [field === 'currentPassword' ? 'current' : 'new']: !prev[field === 'currentPassword' ? 'current' : 'new'] }))}>
                      {showPasses[field === 'currentPassword' ? 'current' : 'new'] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button type="submit" disabled={changingPass} className="btn-primary flex items-center gap-2 px-6 py-2.5">
              {changingPass ? <Spinner size={16} /> : <Lock size={16} />}
              {changingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
