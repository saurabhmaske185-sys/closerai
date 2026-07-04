import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Reset your password" 
      subtitle={
        <span>
          Enter your email address and we'll send you a link to reset your password.
        </span>
      }
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0, mb: 0 }}
              animate={{ opacity: 1, height: 'auto', mb: 16 }}
              exit={{ opacity: 0, height: 0, mb: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 flex flex-col items-center justify-center text-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-emerald-400 font-medium mb-1">Check your inbox</p>
                <p className="text-sm text-emerald-300/80 font-light">We've sent a password reset link to <span className="font-semibold">{email}</span></p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!success && (
          <>
            <div>
              <label htmlFor="email" className="block text-sm font-medium leading-6 text-neutral-300 mb-2">
                Work Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-neutral-500 group-focus-within:text-blue-400 transition-colors" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border-0 bg-white/5 py-2.5 pl-10 pr-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-all placeholder:text-neutral-500 hover:bg-white/10"
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "relative flex w-full justify-center rounded-xl px-3 py-3 text-sm font-semibold leading-6 text-white transition-all shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 overflow-hidden",
                  isLoading 
                    ? "bg-neutral-800 cursor-not-allowed" 
                    : "bg-blue-600 hover:bg-blue-500 focus-visible:outline-blue-600"
                )}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Send reset link"
                )}
                {!isLoading && (
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent hover:animate-[shimmer_1.5s_infinite]" />
                )}
              </button>
            </div>
          </>
        )}
      </form>

      <div className="mt-8">
        <Link 
          to="/login"
          className="flex items-center justify-center gap-2 text-sm font-medium text-neutral-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
