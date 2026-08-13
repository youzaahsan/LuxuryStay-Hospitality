import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCheck, ArrowRight } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(fullName, email, phone);
      navigate('/guest-portal');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#F9F9F7] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[8px_8px_0px_#0F0F0F] p-8">
        <div className="text-center mb-8 border-b border-[#0F0F0F] pb-6">
          <div className="inline-block p-3 bg-[#0F0F0F] text-white mb-3">
            <UserCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">GUEST REGISTRATION</h1>
          <p className="text-xs font-serif italic text-[#0F0F0F]/70 mt-1">
            Create a resident guest profile to manage bookings and request services.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-[#FF3E00] text-white text-xs font-bold uppercase tracking-wider border border-[#0F0F0F]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              FULL NAME
            </label>
            <input
              type="text"
              required
              placeholder="Duchess Eleanor Vance"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              required
              placeholder="eleanor@vance.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              PHONE NUMBER
            </label>
            <input
              type="tel"
              required
              placeholder="+1 (555) 019-2834"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-[#FF3E00] transition-colors border border-[#0F0F0F] flex items-center justify-center gap-2"
          >
            {loading ? 'Registering...' : 'Create Guest Account'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#0F0F0F]/20 text-center">
          <p className="text-xs text-[#0F0F0F]/70">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#FF3E00] underline">
              Sign In Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
