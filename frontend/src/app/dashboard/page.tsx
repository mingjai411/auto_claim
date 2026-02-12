'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/stores';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import { useEffect } from 'react';

export default function DashboardPage() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();

    useEffect(() => {
        if (!isAuthenticated) router.push('/login');
    }, [isAuthenticated, router]);

    const { data, isLoading } = useQuery({
        queryKey: ['assessments'],
        queryFn: () => api.getAssessments(),
        enabled: isAuthenticated,
    });

    const assessments = data?.assessments || [];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="pt-28 pb-16 px-4">
                <div className="max-w-5xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-8"
                    >
                        <div>
                            <h1 className="text-3xl font-bold text-[#0F172A] mb-1">Dashboard</h1>
                            <p className="text-[#64748B]">Your vehicle damage assessments</p>
                        </div>
                        <button
                            onClick={() => router.push('/upload')}
                            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold
                hover:bg-[#1D4ED8] transition-all hover:shadow-lg hover:shadow-blue-500/30 flex items-center gap-2"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                            New Assessment
                        </button>
                    </motion.div>

                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="skeleton h-24 rounded-2xl" />
                            ))}
                        </div>
                    ) : assessments.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto mb-4">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-[#0F172A] mb-2">No assessments yet</h3>
                            <p className="text-[#64748B] mb-6">Upload your first vehicle image to get started</p>
                            <button
                                onClick={() => router.push('/upload')}
                                className="px-6 py-3 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-all"
                            >
                                Start First Assessment
                            </button>
                        </motion.div>
                    ) : (
                        <div className="space-y-3">
                            {assessments.map((assessment, i) => (
                                <motion.div
                                    key={assessment.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    onClick={() => router.push(`/results/${assessment.id}`)}
                                    className="bg-white rounded-2xl border border-[#E2E8F0] p-5 cursor-pointer
                    hover:border-[#2563EB]/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300
                    flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Thumbnail */}
                                        <div className="w-16 h-16 rounded-xl bg-[#F1F5F9] overflow-hidden flex-shrink-0">
                                            {assessment.original_image_url ? (
                                                <img src={assessment.original_image_url} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
                                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                                        <path d="M21 15l-5-5L5 21" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-semibold text-[#0F172A]">Assessment #{assessment.id}</h3>
                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
                                                    style={{
                                                        backgroundColor: getStatusColor(assessment.status) + '15',
                                                        color: getStatusColor(assessment.status)
                                                    }}>
                                                    {assessment.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[#64748B]">
                                                {formatDate(assessment.created_at)} • {assessment.damages_count} damage{assessment.damages_count !== 1 ? 's' : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {assessment.total_estimated_min != null && (
                                            <div className="text-right hidden sm:block">
                                                <p className="text-xs text-[#64748B]">Estimated Cost</p>
                                                <p className="font-bold text-[#0F172A]">
                                                    {formatCurrency(assessment.total_estimated_min)} — {formatCurrency(assessment.total_estimated_max)}
                                                </p>
                                            </div>
                                        )}
                                        <svg className="w-5 h-5 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
