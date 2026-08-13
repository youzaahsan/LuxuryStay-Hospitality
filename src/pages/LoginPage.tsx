import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Building2, User, Sparkles, ArrowRight, Lock } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('ADMIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, role);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole: string) => {
    setLoading(true);
    try {
      await switchDemoRole(demoRole);
      if (demoRole === 'ADMIN') navigate('/admin');
      else if (demoRole === 'MANAGER') navigate('/manager');
      else if (demoRole === 'RECEPTIONIST') navigate('/reception');
      else if (demoRole === 'HOUSEKEEPING') navigate('/housekeeping-dashboard');
      else navigate('/guest-portal');
    } catch (err) {
      setError('Demo role login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#F9F9F7] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[8px_8px_0px_#0F0F0F] p-8">
        <div className="text-center mb-8 border-b border-[#0F0F0F] pb-6">
          <div className="inline-block p-3 bg-[#0F0F0F] text-white mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">PORTAL ACCESS</h1>
          <p className="text-xs font-serif italic text-[#0F0F0F]/70 mt-1">
            Sign in to access your role-based hospitality command dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-[#FF3E00] text-white text-xs font-bold uppercase tracking-wider border border-[#0F0F0F]">
            {error}
          </div>
        )}

        {/* DEMO ROLE ONE-CLICK BUTTONS */}
        <div className="mb-8">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#FF3E00] mb-3">
            ONE-CLICK DEMO LOGIN (TEST PERSONAS)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDemoLogin('ADMIN')}
              className="p-2.5 bg-[#F9F9F7] border border-[#0F0F0F] text-xs font-bold uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white transition-colors flex items-center gap-2"
            >
              <Shield className="w-3.5 h-3.5 text-[#FF3E00]" /> Admin Exec
            </button>
            <button
              onClick={() => handleDemoLogin('MANAGER')}
              className="p-2.5 bg-[#F9F9F7] border border-[#0F0F0F] text-xs font-bold uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white transition-colors flex items-center gap-2"
            >
              <Building2 className="w-3.5 h-3.5 text-[#FF3E00]" /> Manager
            </button>
            <button
              onClick={() => handleDemoLogin('RECEPTIONIST')}
              className="p-2.5 bg-[#F9F9F7] border border-[#0F0F0F] text-xs font-bold uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white transition-colors flex items-center gap-2"
            >
              <User className="w-3.5 h-3.5 text-[#FF3E00]" /> Front Desk
            </button>
            <button
              onClick={() => handleDemoLogin('HOUSEKEEPING')}
              className="p-2.5 bg-[#F9F9F7] border border-[#0F0F0F] text-xs font-bold uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF3E00]" /> Housekeeping
            </button>
            <button
              onClick={() => handleDemoLogin('GUEST')}
              className="col-span-2 p-2.5 bg-[#FF3E00] text-white border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest hover:bg-[#0F0F0F] transition-colors flex items-center justify-center gap-2"
            >
              <User className="w-3.5 h-3.5" /> Guest Resident Portal
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              required
              placeholder="user@luxurystay.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              ROLE ACCOUNT TYPE
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="MANAGER">MANAGER</option>
              <option value="RECEPTIONIST">RECEPTIONIST (Front Desk)</option>
              <option value="HOUSEKEEPING">HOUSEKEEPING</option>
              <option value="GUEST">GUEST</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-[#FF3E00] transition-colors border border-[#0F0F0F] flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : 'Sign In To Dashboard'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#0F0F0F]/20 text-center">
          <p className="text-xs text-[#0F0F0F]/70">
            Don't have a guest account?{' '}
            <Link to="/register" className="font-bold text-[#FF3E00] underline">
              Register as Guest
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
