'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/stores';
import { formatDate } from '@/lib/utils';

export default function ProfilePage() {
    const router = useRouter();
    const { user, isAuthenticated, setAuth } = useAuthStore();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!isAuthenticated) router.push('/login');
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
        }
    }, [user]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            const data = await api.updateProfile({ name, email });
            const token = localStorage.getItem('autoclaim_token') || '';
            setAuth(data.user, token);
            setMessage('Profile updated successfully');
        } catch (err: unknown) {
            setMessage(err instanceof Error ? err.message : 'Update failed');
        } finally {
            setSaving(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="pt-28 pb-16 px-4">
                <div className="max-w-xl mx-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                        <h1 className="text-3xl font-bold text-[#0F172A] mb-1">Profile</h1>
                        <p className="text-[#64748B]">Manage your account settings</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl border border-[#E2E8F0] p-8"
                    >
                        {/* Avatar */}
                        <div className="flex items-center gap-4 mb-8 pb-8 border-b border-[#E2E8F0]">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center">
                                <span className="text-2xl font-bold text-white">
                                    {(user.name || user.email).charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-[#0F172A]">{user.name || 'User'}</h2>
                                <p className="text-sm text-[#64748B]">{user.email}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="px-2 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-xs font-semibold capitalize">
                                        {user.role}
                                    </span>
                                    <span className="text-xs text-[#94A3B8]">
                                        Joined {formatDate(user.created_at)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {message && (
                            <div className={`mb-6 p-3 rounded-xl text-sm text-center ${message.includes('success')
                                    ? 'bg-green-50 border border-green-200 text-green-600'
                                    : 'bg-red-50 border border-red-200 text-red-600'
                                }`}>
                                {message}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-[#0F172A] mb-2">Full Name</label>
                                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] text-[#0F172A] placeholder-[#94A3B8]
                    focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all bg-[#F8FAFC]" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#0F172A] mb-2">Email</label>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] text-[#0F172A] placeholder-[#94A3B8]
                    focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all bg-[#F8FAFC]" />
                            </div>

                            <button type="submit" disabled={saving}
                                className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-all disabled:opacity-50 hover:shadow-lg hover:shadow-blue-500/30">
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
