'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { useEffect, useState } from 'react';

const DEMO_DAMAGES = [
  { part: 'Front Bumper', type: 'Dent', confidence: 0.94, x: 25, y: 60, w: 30, h: 20 },
  { part: 'Hood', type: 'Scratch', confidence: 0.87, x: 35, y: 30, w: 25, h: 15 },
  { part: 'Headlight', type: 'Crack', confidence: 0.91, x: 10, y: 50, w: 15, h: 12 },
];

function AnimatedBBox({ delay, x, y, w, h }: { delay: number; x: number; y: number; w: number; h: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5, repeat: Infinity, repeatType: 'reverse', repeatDelay: 3 }}
      className="absolute border-2 border-[#EF4444] rounded-md"
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
    >
      <div className="absolute -top-5 left-0 bg-[#EF4444] text-white text-[10px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap">
        Damage detected
      </div>
    </motion.div>
  );
}

function CountUp({ end, prefix = '', suffix = '', duration = 2 }: { end: number; prefix?: string; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = end / (duration * 60);
    const interval = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(interval);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(interval);
  }, [end, duration]);
  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="gradient-bg min-h-screen flex items-center relative overflow-hidden">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-600/5 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />

        <div className="container mx-auto px-6 py-32 grid lg:grid-cols-2 gap-16 items-center relative z-10">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 mb-6">
              <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="text-white/70 text-sm font-medium">AI-Powered Assessment</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
              Vehicle Damage
              <br />
              <span className="bg-gradient-to-r from-[#3B82F6] to-[#A78BFA] bg-clip-text text-transparent">
                Estimation
              </span>
            </h1>

            <p className="text-lg text-white/60 max-w-lg mb-10 leading-relaxed">
              Upload a photo. Get a repair cost estimate in seconds.
              Powered by advanced computer vision and machine learning.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/register"
                className="group px-8 py-4 rounded-2xl bg-[#2563EB] text-white font-semibold text-lg
                  hover:bg-[#1D4ED8] transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30
                  flex items-center gap-2">
                Start Assessment
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link href="/login"
                className="px-8 py-4 rounded-2xl border border-white/20 text-white font-semibold text-lg
                  hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
                Sign In
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16">
              {[
                { label: 'Assessments', value: 12500, suffix: '+' },
                { label: 'Accuracy', value: 95, suffix: '%' },
                { label: 'Avg Time', value: 5, suffix: 's' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl lg:text-3xl font-bold text-white">
                    <CountUp end={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm text-white/40 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Demo Animation */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative hidden lg:block"
          >
            <div className="glass-card-dark p-6 relative overflow-hidden" style={{ borderRadius: '24px' }}>
              {/* Fake car image placeholder */}
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-[#1E293B] to-[#334155]">
                {/* Grid overlay */}
                <div className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                  }} />

                {/* Car silhouette */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg width="300" height="150" viewBox="0 0 300 150" fill="none">
                    <path d="M30 100 L60 60 L120 40 L200 40 L250 60 L280 100 L280 120 L20 120 Z"
                      fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                    <circle cx="80" cy="120" r="18" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                    <circle cx="230" cy="120" r="18" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  </svg>
                </div>

                {/* Animated bounding boxes */}
                {DEMO_DAMAGES.map((d, i) => (
                  <AnimatedBBox key={i} delay={i * 0.5} x={d.x} y={d.y} w={d.w} h={d.h} />
                ))}
              </div>

              {/* Detection results */}
              <div className="mt-4 space-y-2">
                {DEMO_DAMAGES.map((d, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 + i * 0.3 }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
                      <span className="text-white/80 text-sm font-medium">{d.part}</span>
                      <span className="text-white/40 text-sm">— {d.type}</span>
                    </div>
                    <span className="text-[#22C55E] text-sm font-mono">{Math.round(d.confidence * 100)}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl font-bold text-[#0F172A] mb-4">How It Works</h2>
            <p className="text-lg text-[#64748B] max-w-2xl mx-auto">
              Three simple steps to get your vehicle damage estimate
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                title: 'Upload Photo',
                desc: 'Take a photo of the damaged area and upload it to our platform.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'AI Analysis',
                desc: 'Our AI detects damaged areas, classifies damage type, and measures severity.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                    <path d="M12 2a10 10 0 110 20 10 10 0 010-20zM12 6v6l4 2" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Get Estimate',
                desc: 'Receive a detailed breakdown with repair cost range and downloadable report.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                    <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative p-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB]/30
                  hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group"
              >
                <div className="text-xs font-bold text-[#2563EB]/40 tracking-widest mb-4">{item.step}</div>
                <div className="w-12 h-12 rounded-xl bg-[#2563EB]/10 flex items-center justify-center mb-4
                  group-hover:bg-[#2563EB]/20 transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">{item.title}</h3>
                <p className="text-[#64748B] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-[#0F172A] to-[#1E293B]">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-lg text-white/60 max-w-xl mx-auto mb-10">
              Join thousands of users who trust AutoClaim AI for accurate vehicle damage estimation.
            </p>
            <Link href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#2563EB] text-white font-semibold text-lg
                hover:bg-[#1D4ED8] transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30">
              Create Free Account
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-[#0F172A] border-t border-white/5">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#2563EB] to-[#7C3AED]" />
            <span className="text-white/60 text-sm">AutoClaim AI © 2026</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-white/40 hover:text-white/80 transition-colors">Privacy</a>
            <a href="#" className="text-sm text-white/40 hover:text-white/80 transition-colors">Terms</a>
            <a href="#" className="text-sm text-white/40 hover:text-white/80 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
