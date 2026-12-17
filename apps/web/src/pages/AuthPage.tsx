import React, { useState } from 'react';
import { CentralisLogo } from '../components/CentralisLogo';
import { LoginForm } from '../components/LoginForm';
import { RegisterForm } from '../components/RegisterForm';

/**
 * Institutional authentication page matching Figma WEB-01:
 * Full-height 50/50 split with Ink (#1F2A36) left hero panel and
 * Paper (#F7F5F0) right form canvas.
 */
export const AuthPage: React.FC = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login');

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <section className="hidden lg:flex flex-col justify-between bg-ink text-paper p-12">
        <CentralisLogo lightText />
        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Study better with your own documents.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Upload your academic PDFs, ask questions, and get answers backed by exact citations.
          </p>
          <ul className="space-y-2.5 text-xs text-slate-200 pt-3">
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amberBrand" /> Upload academic PDFs
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amberBrand" /> Ask your AI study assistant
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amberBrand" /> Practice with generated quizzes
            </li>
          </ul>
        </div>
        <p className="text-xs text-slate-400">FICA — Universidad Central del Ecuador</p>
      </section>

      <section className="flex items-center justify-center bg-paper p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-5">
          <div className="lg:hidden mb-4">
            <CentralisLogo />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-textMain">
              {tab === 'login' ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="text-xs text-muted mt-1">
              {tab === 'login'
                ? 'Welcome back. Use your @uce.edu.ec university account.'
                : 'Register with your official @uce.edu.ec institutional email.'}
            </p>
          </div>
          {tab === 'login' ? <LoginForm /> : <RegisterForm />}
          <p className="text-center text-xs text-muted pt-1">
            {tab === 'login' ? 'First time in Centralis? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
              className="font-semibold text-terracotta hover:underline"
            >
              {tab === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
};
