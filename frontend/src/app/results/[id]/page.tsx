'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { api, DamageItem } from '@/lib/api';
import { formatCurrency, formatPercent, formatCarPart, formatDamageType, getConfidenceColor, getSeverityColor, getConfidenceLevel } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';

function CountUpCurrency({ value, duration = 1.5 }: { value: number; duration?: number }) {
    const [current, setCurrent] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = value / (duration * 60);
        const interval = setInterval(() => {
            start += step;
            if (start >= value) {
                setCurrent(value);
                clearInterval(interval);
            } else {
                setCurrent(Math.floor(start));
            }
        }, 1000 / 60);
        return () => clearInterval(interval);
    }, [value, duration]);
    return <span>{formatCurrency(current)}</span>;
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
    const level = getConfidenceLevel(confidence);
    const color = getConfidenceColor(confidence);
    const labels = { high: 'High', medium: 'Medium', low: 'Low' };
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: color + '15', color }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
            {labels[level]} ({formatPercent(confidence)})
        </span>
    );
}

function DamageCard({ damage, index }: { damage: DamageItem; index: number }) {
    const severityColor = getSeverityColor(damage.severity_score);
    const confidenceColor = getConfidenceColor(damage.confidence);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="damage-card bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden flex"
        >
            {/* Severity bar */}
            <div className="severity-bar" style={{ backgroundColor: severityColor }} />

            <div className="flex-1 p-5">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <h3 className="font-bold text-[#0F172A] text-lg">{formatCarPart(damage.car_part)}</h3>
                        <p className="text-sm text-[#64748B]">{formatDamageType(damage.damage_type)}</p>
                    </div>
                    <ConfidenceBadge confidence={damage.confidence} />
                </div>

                {/* Severity */}
                <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#64748B]">Severity</span>
                        <span className="font-semibold" style={{ color: severityColor }}>
                            {formatPercent(damage.severity_score)}
                        </span>
                    </div>
                    <div className="confidence-bar">
                        <div className="confidence-bar-fill" style={{
                            width: `${damage.severity_score * 100}%`,
                            backgroundColor: severityColor
                        }} />
                    </div>
                </div>

                {/* Confidence */}
                <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#64748B]">Confidence</span>
                        <span className="font-semibold" style={{ color: confidenceColor }}>
                            {formatPercent(damage.confidence)}
                        </span>
                    </div>
                    <div className="confidence-bar">
                        <div className="confidence-bar-fill" style={{
                            width: `${damage.confidence * 100}%`,
                            backgroundColor: confidenceColor
                        }} />
                    </div>
                </div>

                {/* Cost estimate */}
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-xs text-[#64748B] mb-1">Estimated Repair Cost</p>
                    <p className="text-lg font-bold text-[#0F172A]">
                        {formatCurrency(damage.estimated_min)} — {formatCurrency(damage.estimated_max)}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}

export default function ResultsPage() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);
    const [hoveredDamage, setHoveredDamage] = useState<number | null>(null);
    const reportRef = useRef<HTMLDivElement>(null);

    const { data, isLoading, error } = useQuery({
        queryKey: ['assessment', id],
        queryFn: () => api.getAssessment(id),
        refetchInterval: (query) => {
            const status = query.state.data?.assessment?.status;
            return status === 'processing' || status === 'pending' ? 2000 : false;
        },
    });

    const assessment = data?.assessment;

    // Show processing screen if still processing
    if (assessment?.status === 'processing' || assessment?.status === 'pending') {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="relative w-24 h-24 mx-auto mb-8">
                        <div className="absolute inset-0 border-4 border-white/10 rounded-full" />
                        <div className="absolute inset-0 border-4 border-t-[#2563EB] rounded-full spin-slow" />
                        <div className="absolute inset-2 border-4 border-t-[#A78BFA] rounded-full spin-slow" style={{ animationDirection: 'reverse', animationDuration: '2s' }} />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Analyzing damage...</h2>
                    <p className="text-white/50">Running AI detection model</p>
                </motion.div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !assessment) {
        return (
            <div className="min-h-screen bg-[#F8FAFC]">
                <Navbar />
                <div className="pt-28 text-center">
                    <h2 className="text-2xl font-bold text-[#0F172A] mb-4">Assessment Not Found</h2>
                    <button onClick={() => router.push('/dashboard')} className="text-[#2563EB] font-medium hover:underline">
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (assessment.status === 'failed') {
        return (
            <div className="min-h-screen bg-[#F8FAFC]">
                <Navbar />
                <div className="pt-28 text-center">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Assessment Failed</h2>
                    <p className="text-[#64748B] mb-6">Something went wrong during processing.</p>
                    <button onClick={() => router.push('/upload')} className="px-6 py-3 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-all">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const avgConfidence = assessment.damages.length > 0
        ? assessment.damages.reduce((sum, d) => sum + d.confidence, 0) / assessment.damages.length
        : 0;

    const handleDownloadPDF = async () => {
        const { default: jsPDF } = await import('jspdf');
        const doc = new jsPDF();

        doc.setFontSize(24);
        doc.setTextColor(15, 23, 42);
        doc.text('AutoClaim AI', 20, 25);
        doc.setFontSize(14);
        doc.setTextColor(100, 116, 139);
        doc.text('Vehicle Damage Assessment Report', 20, 35);

        doc.setDrawColor(226, 232, 240);
        doc.line(20, 42, 190, 42);

        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        let y = 55;

        doc.text(`Assessment ID: #${assessment.id}`, 20, y);
        y += 8;
        doc.text(`Date: ${new Date(assessment.created_at).toLocaleDateString()}`, 20, y);
        y += 8;
        doc.text(`Status: ${assessment.status.toUpperCase()}`, 20, y);
        y += 15;

        doc.setFontSize(16);
        doc.text('Damage Summary', 20, y);
        y += 10;

        doc.setFontSize(11);
        assessment.damages.forEach((d) => {
            doc.setTextColor(15, 23, 42);
            doc.text(`${formatCarPart(d.car_part)} — ${formatDamageType(d.damage_type)}`, 20, y);
            y += 7;
            doc.setTextColor(100, 116, 139);
            doc.text(`  Severity: ${formatPercent(d.severity_score)} | Confidence: ${formatPercent(d.confidence)}`, 20, y);
            y += 7;
            doc.text(`  Est. Cost: ${formatCurrency(d.estimated_min)} - ${formatCurrency(d.estimated_max)}`, 20, y);
            y += 12;
        });

        y += 5;
        doc.setDrawColor(226, 232, 240);
        doc.line(20, y, 190, y);
        y += 10;

        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text(`Total Estimated Cost: ${formatCurrency(assessment.total_estimated_min)} - ${formatCurrency(assessment.total_estimated_max)}`, 20, y);
        y += 15;

        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text('Disclaimer: This estimate is generated by AI and should be used as a reference only.', 20, y);
        doc.text('Actual repair costs may vary. Consult a certified repair shop for accurate pricing.', 20, y + 5);

        doc.save(`autoclaim-report-${assessment.id}.pdf`);
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]" ref={reportRef}>
            <Navbar />

            <div className="pt-28 pb-16 px-4">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-8"
                    >
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-3xl font-bold text-[#0F172A]">Assessment Results</h1>
                                <span className="px-3 py-1 rounded-full bg-[#22C55E]/10 text-[#22C55E] text-sm font-semibold">
                                    Complete
                                </span>
                            </div>
                            <p className="text-[#64748B]">Assessment #{assessment.id} • {assessment.damages.length} damages detected</p>
                        </div>
                        <button
                            onClick={handleDownloadPDF}
                            className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white font-medium
                hover:bg-[#1E293B] transition-all hover:shadow-lg"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                            </svg>
                            Download Report
                        </button>
                    </motion.div>

                    {/* Two column layout */}
                    <div className="grid lg:grid-cols-5 gap-8">
                        {/* Left: Annotated Image */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="lg:col-span-3"
                        >
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
                                <div className="relative bg-[#F1F5F9]">
                                    {assessment.original_image_url ? (
                                        <img
                                            src={assessment.original_image_url}
                                            alt="Vehicle damage"
                                            className="w-full max-h-[500px] object-contain"
                                        />
                                    ) : (
                                        <div className="aspect-[4/3] flex items-center justify-center bg-gradient-to-br from-[#1E293B] to-[#334155]">
                                            <p className="text-white/40">Image preview</p>
                                        </div>
                                    )}

                                    {/* Bounding boxes overlay */}
                                    {assessment.damages.map((d, i) => {
                                        if (!d.bbox || d.bbox.length < 4) return null;
                                        const [x1, y1, x2, y2] = d.bbox;
                                        return (
                                            <motion.div
                                                key={i}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: hoveredDamage === i ? 1 : 0.7, scale: 1 }}
                                                transition={{ delay: 0.5 + i * 0.15 }}
                                                className={`absolute border-2 rounded-md cursor-pointer ${hoveredDamage === i ? 'border-[#EF4444] bg-red-500/10' : 'border-[#EF4444]/60'}`}
                                                style={{
                                                    left: `${(x1 / 800) * 100}%`,
                                                    top: `${(y1 / 600) * 100}%`,
                                                    width: `${((x2 - x1) / 800) * 100}%`,
                                                    height: `${((y2 - y1) / 600) * 100}%`,
                                                }}
                                                onMouseEnter={() => setHoveredDamage(i)}
                                                onMouseLeave={() => setHoveredDamage(null)}
                                            >
                                                {hoveredDamage === i && (
                                                    <div className="absolute -top-8 left-0 bg-[#0F172A] text-white text-xs px-2 py-1 rounded-md whitespace-nowrap z-10">
                                                        {formatCarPart(d.car_part)} — {formatDamageType(d.damage_type)}
                                                    </div>
                                                )}
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>

                        {/* Right: Damage Cards + Summary */}
                        <div className="lg:col-span-2 space-y-4">
                            {/* Total Cost */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-2xl p-6 text-white"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-white/60 text-sm font-medium">Total Estimated Cost</p>
                                    <ConfidenceBadge confidence={avgConfidence} />
                                </div>
                                <div className="text-3xl font-bold mb-1 count-animate">
                                    <CountUpCurrency value={assessment.total_estimated_min || 0} /> — <CountUpCurrency value={assessment.total_estimated_max || 0} />
                                </div>
                                <p className="text-white/40 text-xs mt-2">
                                    Estimated repair range based on {assessment.damages.length} detected damage{assessment.damages.length > 1 ? 's' : ''}
                                </p>
                            </motion.div>

                            {/* Damage cards */}
                            <div className="space-y-3">
                                {assessment.damages.map((damage, i) => (
                                    <div
                                        key={damage.id}
                                        onMouseEnter={() => setHoveredDamage(i)}
                                        onMouseLeave={() => setHoveredDamage(null)}
                                    >
                                        <DamageCard damage={damage} index={i} />
                                    </div>
                                ))}
                            </div>

                            {/* Download button mobile */}
                            <button
                                onClick={handleDownloadPDF}
                                className="w-full md:hidden flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0F172A] text-white font-semibold"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                                </svg>
                                Download Report
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
