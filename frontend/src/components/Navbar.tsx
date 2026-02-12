'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/stores';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuthStore();
    const router = useRouter();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="fixed top-0 left-0 right-0 z-50"
        >
            <div className="glass-card mx-4 mt-4 px-6 py-3 flex items-center justify-between"
                style={{ borderRadius: '16px' }}>
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center
            group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-shadow">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <span className="text-lg font-bold text-[#0F172A]">
                        Auto<span className="text-[#2563EB]">Claim</span>
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    {isAuthenticated ? (
                        <>
                            <Link href="/dashboard" className="text-sm text-[#64748B] hover:text-[#0F172A] transition-colors font-medium">
                                Dashboard
                            </Link>
                            <Link href="/upload" className="text-sm text-[#64748B] hover:text-[#0F172A] transition-colors font-medium">
                                New Assessment
                            </Link>
                            {user?.role === 'admin' && (
                                <Link href="/admin" className="text-sm text-[#64748B] hover:text-[#0F172A] transition-colors font-medium">
                                    Admin
                                </Link>
                            )}
                            <Link href="/profile" className="text-sm text-[#64748B] hover:text-[#0F172A] transition-colors font-medium">
                                Profile
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="text-sm text-[#64748B] hover:text-[#EF4444] transition-colors font-medium"
                            >
                                Logout
                            </button>
                            <Link href="/upload"
                                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold
                  hover:bg-[#1D4ED8] transition-all hover:shadow-lg hover:shadow-blue-500/30">
                                Start Assessment
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="text-sm text-[#64748B] hover:text-[#0F172A] transition-colors font-medium">
                                Login
                            </Link>
                            <Link href="/register"
                                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold
                  hover:bg-[#1D4ED8] transition-all hover:shadow-lg hover:shadow-blue-500/30">
                                Get Started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile menu */}
                <button
                    className="md:hidden p-2"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth="2">
                        {menuOpen ? (
                            <path d="M18 6L6 18M6 6l12 12" />
                        ) : (
                            <path d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile dropdown */}
            {menuOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card mx-4 mt-2 p-4 flex flex-col gap-3 md:hidden"
                    style={{ borderRadius: '16px' }}
                >
                    {isAuthenticated ? (
                        <>
                            <Link href="/dashboard" className="text-sm text-[#64748B] hover:text-[#0F172A] py-1" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                            <Link href="/upload" className="text-sm text-[#64748B] hover:text-[#0F172A] py-1" onClick={() => setMenuOpen(false)}>New Assessment</Link>
                            {user?.role === 'admin' && (
                                <Link href="/admin" className="text-sm text-[#64748B] hover:text-[#0F172A] py-1" onClick={() => setMenuOpen(false)}>Admin</Link>
                            )}
                            <Link href="/profile" className="text-sm text-[#64748B] hover:text-[#0F172A] py-1" onClick={() => setMenuOpen(false)}>Profile</Link>
                            <button onClick={handleLogout} className="text-sm text-left text-[#EF4444] py-1">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="text-sm text-[#64748B] hover:text-[#0F172A] py-1" onClick={() => setMenuOpen(false)}>Login</Link>
                            <Link href="/register" className="text-sm text-[#2563EB] font-semibold py-1" onClick={() => setMenuOpen(false)}>Get Started</Link>
                        </>
                    )}
                </motion.div>
            )}
        </motion.nav>
    );
}
