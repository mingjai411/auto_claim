'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.forgotPassword(email);
        } catch { /* always show success */ }
        setSubmitted(true);
        setLoading(false);
    };

    return (
        <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
            <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                <Link href="/" className="flex items-center gap-2 justify-center mb-8">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <span className="text-2xl font-bold text-white">Auto<span className="text-[#3B82F6]">Claim</span></span>
                </Link>

                <div className="glass-card-dark p-8" style={{ borderRadius: '24px' }}>
                    {submitted ? (
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-[#22C55E]/20 flex items-center justify-center mx-auto mb-4">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2">
                                    <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
                            <p className="text-white/50 mb-6">If an account exists for {email}, you&apos;ll receive a password reset link.</p>
                            <Link href="/login" className="text-[#3B82F6] hover:text-[#60A5FA] font-medium transition-colors">
                                Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-2xl font-bold text-white text-center mb-2">Reset password</h2>
                            <p className="text-white/50 text-center mb-8">Enter your email to receive a reset link</p>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-white/60 mb-2">Email</label>
                                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                                        placeholder="you@example.com" />
                                </div>
                                <button type="submit" disabled={loading}
                                    className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-all disabled:opacity-50">
                                    {loading ? 'Sending...' : 'Send Reset Link'}
                                </button>
                            </form>
                            <p className="text-center text-white/40 text-sm mt-6">
                                <Link href="/login" className="text-[#3B82F6] hover:text-[#60A5FA] font-medium">Back to Sign In</Link>
                            </p>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
