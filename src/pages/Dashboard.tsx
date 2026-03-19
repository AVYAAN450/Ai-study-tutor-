import React from 'react';
import { useStudyContext } from '../context/StudyContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { motion } from 'framer-motion';

const mockPerformanceData = [
  { name: 'W1', score: 65 },
  { name: 'W2', score: 72 },
  { name: 'W3', score: 78 },
  { name: 'W4', score: 85 },
  { name: 'W5', score: 92 },
];

const mockSubjectData = [
  { subject: 'Math', score: 88, target: 95 },
  { subject: 'Physics', score: 75, target: 90 },
  { subject: 'Chemistry', score: 82, target: 90 },
];

export default function Dashboard() {
  const { profile } = useStudyContext();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="space-y-20 2xl:space-y-32 relative"
    >
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 -z-10 w-1/2 h-1/2 bg-gradient-to-bl from-luxury-ink/5 via-transparent to-transparent opacity-50 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 w-1/2 h-1/2 bg-gradient-to-tr from-luxury-ink/5 via-transparent to-transparent opacity-50 blur-3xl" />

      {/* Hero Section */}
      <header className="relative pt-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl"
        >
          <div className="flex items-center gap-4 mb-8">
            <span className="w-12 h-px bg-luxury-ink/20" />
            <p className="micro-label opacity-60 uppercase tracking-[0.4em]">System Online // {new Date().toLocaleDateString()}</p>
          </div>
          
          <h1 className="text-6xl md:text-8xl 2xl:text-[10rem] font-bold tracking-tighter text-luxury-ink leading-[0.85] mb-12">
            Welcome back.<br />
            <span className="italic font-serif font-light text-luxury-muted">Let’s win today.</span>
          </h1>

          <div className="flex flex-wrap items-center gap-8">
            <div className="px-8 py-4 glass-panel rounded-full flex items-center gap-4 border border-luxury-ink/5 shadow-2xl">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.3em]">Elite Status Active</span>
            </div>
            <p className="font-serif text-2xl text-luxury-muted italic opacity-60">
              Examination in {Math.ceil((new Date(profile.examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days.
            </p>
          </div>
        </motion.div>
      </header>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <StatCard 
          icon="🔥" 
          label="Study Streak" 
          value={profile.streak} 
          unit="Days" 
          trend="+1 from yesterday"
          color="text-orange-500"
        />
        <StatCard 
          icon="⏳" 
          label="Focus Time" 
          value={profile.studyHours.toFixed(1)} 
          unit="Hours" 
          trend="Top 5% of students"
          color="text-indigo-500"
        />
        <StatCard 
          icon="📈" 
          label="Performance" 
          value={`${profile.averageScore.toFixed(0)}%`} 
          unit="Accuracy" 
          trend="Improving steadily"
          color="text-emerald-500"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left Column: Progress & Weaknesses */}
        <div className="lg:col-span-8 space-y-16">
          <div className="glass-panel p-12 2xl:p-20 rounded-[3rem] border border-luxury-ink/5 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-luxury-ink/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            
            <div className="flex justify-between items-end mb-20 relative z-10">
              <div>
                <h3 className="text-4xl font-bold tracking-tight mb-3">Academic Trajectory</h3>
                <p className="text-luxury-muted font-sans font-light text-lg">Real-time performance metrics across all disciplines.</p>
              </div>
              <div className="text-right">
                <p className="micro-label mb-2">Current Level</p>
                <p className="text-5xl font-bold tracking-tighter">Lvl {profile.level}</p>
              </div>
            </div>
            
            <div className="h-96 2xl:h-[600px] w-full relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockPerformanceData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="glass-dark p-6 rounded-2xl border border-white/10 shadow-2xl">
                            <p className="text-white/40 font-display text-[8px] uppercase tracking-[0.3em] mb-2">{payload[0].payload.name}</p>
                            <p className="text-white text-3xl font-bold tracking-tighter">{payload[0].value}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#0A0A0A" 
                    strokeWidth={6} 
                    dot={false}
                    activeDot={{ r: 10, fill: '#0A0A0A', strokeWidth: 4, stroke: '#fff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="glass-panel p-12 rounded-[2.5rem] border border-luxury-ink/5">
              <h4 className="micro-label mb-10 opacity-60">Weak Topics // Red Alert</h4>
              <div className="space-y-6">
                {profile.weakAreas.map((area, idx) => (
                  <div key={idx} className="flex items-center justify-between p-6 rounded-3xl bg-red-50/50 border border-red-100/50 group hover:bg-red-50 transition-colors cursor-default">
                    <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-red-600">{area}</span>
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-panel p-12 rounded-[2.5rem] border border-luxury-ink/5">
              <h4 className="micro-label mb-10 opacity-60">Next Milestone</h4>
              <div className="space-y-8">
                <div className="flex justify-between items-end">
                  <p className="text-3xl font-bold tracking-tighter">Level {profile.level + 1}</p>
                  <p className="text-luxury-muted text-xs font-display uppercase tracking-widest font-bold">
                    {profile.xp} / {(profile.level) * 1000} XP
                  </p>
                </div>
                <div className="h-3 w-full bg-luxury-ink/5 rounded-full overflow-hidden p-0.5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(profile.xp / (profile.level * 1000)) * 100}%` }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                    className="h-full bg-luxury-ink rounded-full shadow-[0_0_15px_rgba(10,10,10,0.2)]"
                  />
                </div>
                <p className="text-sm text-luxury-muted font-serif italic leading-relaxed opacity-60">
                  Earn {profile.level * 1000 - profile.xp} more XP to reach Elite Tier {profile.level + 1}.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Achievements & Quick Actions */}
        <div className="lg:col-span-4 space-y-10">
          <div className="glass-dark p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <h4 className="font-display text-[10px] uppercase tracking-[0.4em] font-bold mb-12 opacity-40">Prestige Badges</h4>
            <div className="grid grid-cols-2 gap-6">
              {profile.achievements.map((ach, idx) => (
                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }}
                  key={idx} 
                  className="aspect-square rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center justify-center p-6 text-center group hover:bg-white/10 transition-all"
                >
                  <div className="text-4xl mb-4 grayscale group-hover:grayscale-0 transition-all duration-500">🏆</div>
                  <p className="font-display text-[9px] uppercase tracking-[0.2em] font-bold leading-tight opacity-60 group-hover:opacity-100">{ach}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-12 rounded-[3rem] border border-luxury-ink/5 shadow-xl">
            <h4 className="micro-label mb-10 opacity-60">Quick Directives</h4>
            <div className="space-y-6">
              <button className="w-full px-8 py-6 rounded-2xl bg-luxury-ink text-white font-display text-[10px] uppercase tracking-[0.3em] font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-2xl">
                Start Deep Work
              </button>
              <button className="w-full px-8 py-6 rounded-2xl border border-luxury-ink text-luxury-ink font-display text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-luxury-ink hover:text-white transition-all">
                Review Weak Topics
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, unit, trend, color }: { icon: string, label: string, value: string | number, unit: string, trend: string, color: string }) {
  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.02 }}
      className="glass-panel p-12 rounded-[3rem] relative overflow-hidden group border border-luxury-ink/5 shadow-xl"
    >
      <div className="absolute top-0 right-0 p-10 text-5xl opacity-5 group-hover:opacity-10 transition-all duration-500 rotate-12 group-hover:rotate-0">
        {icon}
      </div>
      <p className="micro-label mb-10 opacity-60">{label}</p>
      <div className="flex items-baseline gap-3 mb-4">
        <h4 className="text-6xl font-bold tracking-tighter text-luxury-ink">{value}</h4>
        <span className="text-luxury-muted font-display text-xs uppercase tracking-[0.2em] font-bold opacity-40">{unit}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full bg-current ${color}`} />
        <p className={`text-[10px] uppercase tracking-[0.2em] font-bold ${color}`}>{trend}</p>
      </div>
    </motion.div>
  );
}

function ProgressMetric({ label, achieved }: { label: string, achieved: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-1.5 h-1.5 rounded-full ${achieved ? 'bg-luxury-gold' : 'bg-luxury-border'}`} />
      <span className={`font-display text-[10px] 2xl:text-xs uppercase tracking-widest ${achieved ? 'text-luxury-ink' : 'text-luxury-muted'}`}>
        {label}
      </span>
    </div>
  );
}
