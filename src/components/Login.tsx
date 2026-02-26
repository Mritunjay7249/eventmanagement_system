import React, { useState } from 'react';
import { LogIn, Mail, Lock, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (user: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'User' | 'Organizer'>('User');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const endpoint = isRegistering ? '/api/register' : '/api/login';
      const body = isRegistering 
        ? { name, email, password, role }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(text || 'Server error');
      }

      if (res.ok) {
        onLogin(data);
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err: any) {
      setError(err.message || 'Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-cream flex items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-saffron text-white mb-4 shadow-xl shadow-saffron/20">
            <Sparkles size={32} />
          </div>
          <h1 className="text-4xl font-bold text-deep-red font-serif">EventHub India</h1>
          <p className="text-gray-600 mt-2 font-medium">
            {isRegistering ? 'Join our community' : 'Celebrate every moment with us'}
          </p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-saffron/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-saffron via-white to-india-green" />
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-100 flex items-center gap-2"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              {error}
            </motion.div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegistering && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arjun Singh"
                  className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-saffron/10 focus:border-saffron outline-none transition-all"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                <Mail size={14} className="text-saffron" />
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="arjun@example.in"
                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-saffron/10 focus:border-saffron outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1 flex items-center gap-2">
                <Lock size={14} className="text-saffron" />
                Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-saffron/10 focus:border-saffron outline-none transition-all"
              />
            </div>

            {isRegistering && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                  I am a...
                </label>
                <div className="flex gap-3">
                  <label className="flex-1 flex items-center justify-center p-3 border border-gray-200 rounded-2xl cursor-pointer hover:bg-gray-50 transition-all has-[:checked]:bg-saffron/5 has-[:checked]:border-saffron has-[:checked]:text-saffron">
                    <input 
                      type="radio" 
                      name="role" 
                      value="User" 
                      checked={role === 'User'} 
                      onChange={() => setRole('User')}
                      className="hidden"
                    />
                    <span className="text-sm font-bold">Attendee</span>
                  </label>
                  <label className="flex-1 flex items-center justify-center p-3 border border-gray-200 rounded-2xl cursor-pointer hover:bg-gray-50 transition-all has-[:checked]:bg-saffron/5 has-[:checked]:border-saffron has-[:checked]:text-saffron">
                    <input 
                      type="radio" 
                      name="role" 
                      value="Organizer" 
                      checked={role === 'Organizer'} 
                      onChange={() => setRole('Organizer')}
                      className="hidden"
                    />
                    <span className="text-sm font-bold">Organizer</span>
                  </label>
                </div>
              </div>
            )}

            {!isRegistering && (
              <div className="flex items-center justify-between text-xs px-1">
                <label className="flex items-center gap-2 cursor-pointer text-gray-500 font-medium">
                  <input type="checkbox" className="rounded border-gray-300 text-saffron focus:ring-saffron" />
                  Remember me
                </label>
                <a href="#" className="text-saffron font-bold hover:underline">Forgot password?</a>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-saffron text-white py-4 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-xl shadow-saffron/20 flex items-center justify-center gap-2 disabled:opacity-70 mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={20} />
                  {isRegistering ? 'Create Account' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-500 text-sm">
              {isRegistering ? 'Already have an account?' : "New to EventHub India?"}{' '}
              <button 
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError('');
                }}
                className="text-saffron font-bold hover:underline"
              >
                {isRegistering ? 'Sign In' : 'Create one'}
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-8">
          &copy; 2026 EventHub India. Made with ❤️ for the community.
        </p>
      </motion.div>
    </div>
  );
}
