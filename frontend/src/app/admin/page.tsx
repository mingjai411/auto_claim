'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/stores';
import { formatCurrency, formatDateTime, getStatusColor } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['#22C55E', '#F59E0B', '#EF4444'];

function StatCard({ title, value, subtitle, icon }: { title: string; value: string | number; subtitle?: string; icon: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-5"
        >
            <div className="flex items-start justify-between mb-3">
                <p className="text-sm text-[#64748B] font-medium">{title}</p>
                <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 flex items-center justify-center">{icon}</div>
            </div>
            <p className="text-2xl font-bold text-[#0F172A]">{value}</p>
            {subtitle && <p className="text-xs text-[#94A3B8] mt-1">{subtitle}</p>}
        </motion.div>
    );
}

export default function AdminPage() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        if (!isAuthenticated) router.push('/login');
        else if (user?.role !== 'admin') router.push('/dashboard');
    }, [isAuthenticated, user, router]);

    const { data: statsData } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: () => api.getAdminStats(),
        enabled: isAuthenticated && user?.role === 'admin',
    });

    const { data: assessmentsData, isLoading } = useQuery({
        queryKey: ['admin-assessments', page, statusFilter],
        queryFn: () => api.getAdminAssessments({ page, per_page: 10, status: statusFilter || undefined }),
        enabled: isAuthenticated && user?.role === 'admin',
    });

    const stats = statsData?.stats;
    const assessments = assessmentsData?.assessments || [];
    const pagination = assessmentsData?.pagination;

    const confidenceData = stats ? [
        { name: 'High (≥80%)', value: stats.confidence_distribution.high },
        { name: 'Medium (50-80%)', value: stats.confidence_distribution.medium },
        { name: 'Low (<50%)', value: stats.confidence_distribution.low },
    ] : [];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="pt-28 pb-16 px-4">
                <div className="max-w-7xl mx-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                        <h1 className="text-3xl font-bold text-[#0F172A] mb-1">Admin Dashboard</h1>
                        <p className="text-[#64748B]">Monitor assessments and system performance</p>
                    </motion.div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <StatCard title="Total Assessments" value={stats?.total_assessments || 0}
                            subtitle={`${stats?.assessments_today || 0} today`}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>} />
                        <StatCard title="Average Cost" value={formatCurrency(stats?.avg_estimated_cost)}
                            subtitle="Per assessment"
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>} />
                        <StatCard title="Avg Confidence" value={stats?.avg_confidence ? `${Math.round(stats.avg_confidence * 100)}%` : 'N/A'}
                            subtitle="Detection accuracy"
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
                        <StatCard title="Total Users" value={stats?.total_users || 0}
                            subtitle={`${stats?.assessments_this_week || 0} assessments this week`}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>} />
                    </div>

                    {/* Charts */}
                    <div className="grid lg:grid-cols-3 gap-6 mb-8">
                        {/* Assessments per day */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-6"
                        >
                            <h3 className="font-bold text-[#0F172A] mb-4">Assessments Per Day</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats?.assessments_per_day || []}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }}
                                            tickFormatter={(d) => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
                                        <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                                        <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        {/* Confidence distribution */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white rounded-2xl border border-[#E2E8F0] p-6"
                        >
                            <h3 className="font-bold text-[#0F172A] mb-4">Confidence Distribution</h3>
                            <div className="h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={confidenceData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                                            {confidenceData.map((_, i) => (
                                                <Cell key={i} fill={PIE_COLORS[i]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2 mt-2">
                                {confidenceData.map((d, i) => (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                                            <span className="text-[#64748B]">{d.name}</span>
                                        </div>
                                        <span className="font-semibold text-[#0F172A]">{d.value}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Assessments table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden"
                    >
                        <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
                            <h3 className="font-bold text-[#0F172A]">All Assessments</h3>
                            <div className="flex gap-2">
                                {['', 'pending', 'processing', 'done', 'failed'].map((s) => (
                                    <button key={s}
                                        onClick={() => { setStatusFilter(s); setPage(1); }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === s
                                                ? 'bg-[#2563EB] text-white'
                                                : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                                            }`}>
                                        {s || 'All'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[#E2E8F0]">
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">ID</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">User</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Status</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Damages</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Confidence</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Cost</th>
                                        <th className="text-left p-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading ? (
                                        [...Array(5)].map((_, i) => (
                                            <tr key={i}><td colSpan={7} className="p-4"><div className="skeleton h-8 rounded-lg" /></td></tr>
                                        ))
                                    ) : assessments.length === 0 ? (
                                        <tr><td colSpan={7} className="p-8 text-center text-[#94A3B8]">No assessments found</td></tr>
                                    ) : assessments.map((a) => (
                                        <tr key={a.id} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                                            onClick={() => router.push(`/results/${a.id}`)}>
                                            <td className="p-4 text-sm font-medium text-[#0F172A]">#{a.id}</td>
                                            <td className="p-4 text-sm text-[#64748B]">{a.user_email}</td>
                                            <td className="p-4">
                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
                                                    style={{ backgroundColor: getStatusColor(a.status) + '15', color: getStatusColor(a.status) }}>
                                                    {a.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-sm text-[#0F172A]">{a.damages_count}</td>
                                            <td className="p-4 text-sm text-[#0F172A]">{a.avg_confidence ? `${Math.round(a.avg_confidence * 100)}%` : '—'}</td>
                                            <td className="p-4 text-sm font-medium text-[#0F172A]">
                                                {a.total_estimated_min != null ? `${formatCurrency(a.total_estimated_min)} – ${formatCurrency(a.total_estimated_max)}` : '—'}
                                            </td>
                                            <td className="p-4 text-sm text-[#64748B]">{formatDateTime(a.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.total_pages > 1 && (
                            <div className="p-4 border-t border-[#E2E8F0] flex items-center justify-between">
                                <p className="text-sm text-[#64748B]">Page {pagination.page} of {pagination.total_pages} ({pagination.total} total)</p>
                                <div className="flex gap-2">
                                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] disabled:opacity-50">
                                        Previous
                                    </button>
                                    <button onClick={() => setPage(p => Math.min(pagination.total_pages, p + 1))} disabled={page >= pagination.total_pages}
                                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] disabled:opacity-50">
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
