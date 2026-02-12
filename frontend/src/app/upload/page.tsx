'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/stores';

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');
    const fileRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    const handleFile = useCallback((f: File) => {
        if (!f.type.startsWith('image/')) {
            setError('Please upload an image file (JPG, PNG)');
            return;
        }
        if (f.size > 10 * 1024 * 1024) {
            setError('File size must be under 10MB');
            return;
        }
        setError('');
        setFile(f);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result as string);
        reader.readAsDataURL(f);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
    }, [handleFile]);

    const handleUpload = async () => {
        if (!file) return;
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        setUploading(true);
        setProgress(0);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setProgress(p => Math.min(p + Math.random() * 15, 90));
        }, 200);

        try {
            const data = await api.createAssessment(file);
            clearInterval(progressInterval);
            setProgress(100);

            setTimeout(() => {
                router.push(`/results/${data.assessment.id}`);
            }, 500);
        } catch (err: unknown) {
            clearInterval(progressInterval);
            setError(err instanceof Error ? err.message : 'Upload failed');
            setUploading(false);
            setProgress(0);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Navbar />

            <div className="pt-28 pb-16 px-4">
                <div className="max-w-2xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-10"
                    >
                        <h1 className="text-3xl font-bold text-[#0F172A] mb-3">Upload Vehicle Image</h1>
                        <p className="text-[#64748B]">Upload a clear photo of the damaged area for analysis</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        {error && (
                            <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            {!file ? (
                                <motion.div
                                    key="dropzone"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className={`drop-zone p-16 cursor-pointer text-center ${dragOver ? 'active' : ''}`}
                                    onClick={() => fileRef.current?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                    onDragLeave={() => setDragOver(false)}
                                    onDrop={handleDrop}
                                >
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                                    />

                                    <div className="w-16 h-16 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center mx-auto mb-6">
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                                        </svg>
                                    </div>

                                    <p className="text-lg font-semibold text-[#0F172A] mb-2">
                                        Drag & Drop or Click to Upload
                                    </p>
                                    <p className="text-sm text-[#94A3B8] mb-1">Supported formats: JPG, PNG, WebP</p>
                                    <p className="text-sm text-[#94A3B8]">Maximum file size: 10MB</p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="preview"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="glass-card overflow-hidden"
                                >
                                    {/* Image preview */}
                                    <div className="relative">
                                        <img
                                            src={preview!}
                                            alt="Vehicle damage preview"
                                            className="w-full max-h-[400px] object-contain bg-[#F1F5F9]"
                                        />
                                        {!uploading && (
                                            <button
                                                onClick={() => { setFile(null); setPreview(null); }}
                                                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center
                          hover:bg-black/70 transition-colors"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>

                                    {/* File info + upload */}
                                    <div className="p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="font-medium text-[#0F172A] text-sm">{file.name}</p>
                                                <p className="text-xs text-[#94A3B8]">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                            </div>
                                            {!uploading && (
                                                <button
                                                    onClick={() => fileRef.current?.click()}
                                                    className="text-sm text-[#2563EB] hover:text-[#1D4ED8] font-medium"
                                                >
                                                    Change
                                                </button>
                                            )}
                                        </div>

                                        {uploading && (
                                            <div className="mb-4">
                                                <div className="progress-bar">
                                                    <motion.div
                                                        className="progress-bar-fill"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${progress}%` }}
                                                        transition={{ duration: 0.3 }}
                                                    />
                                                </div>
                                                <p className="text-xs text-[#64748B] mt-2 text-center">
                                                    {progress < 90 ? 'Uploading & analyzing...' : 'Processing complete!'}
                                                </p>
                                            </div>
                                        )}

                                        <button
                                            onClick={handleUpload}
                                            disabled={uploading}
                                            className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-semibold
                        hover:bg-[#1D4ED8] transition-all disabled:opacity-50
                        hover:shadow-lg hover:shadow-blue-500/30 flex items-center justify-center gap-2"
                                        >
                                            {uploading ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Analyzing...
                                                </>
                                            ) : (
                                                <>
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M12 2a10 10 0 110 20 10 10 0 010-20zM12 6v6l4 2" />
                                                    </svg>
                                                    Start Assessment
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
