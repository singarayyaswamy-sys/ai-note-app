import { motion } from 'framer-motion';
import { Mic, Zap, Shield, Globe, Users, Clock, FileText, BarChart, Sparkles, Brain, Lock, Cloud } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function Features() {
  const features = [
    {
      icon: Mic,
      title: 'Real-time Transcription',
      description: 'Instant, accurate transcription with 95%+ accuracy across 50+ languages',
      color: 'from-blue-500 to-cyan-500',
      details: ['Speaker diarization', 'Noise cancellation', 'Live captions', 'Custom vocabulary']
    },
    {
      icon: Brain,
      title: 'AI Summarization',
      description: 'Intelligent summaries powered by GPT-4 and Claude AI',
      color: 'from-purple-500 to-pink-500',
      details: ['Key points extraction', 'Action items', 'Decision tracking', 'Sentiment analysis']
    },
    {
      icon: Users,
      title: 'Collaboration',
      description: 'Real-time collaboration with your team members',
      color: 'from-green-500 to-emerald-500',
      details: ['Shared notes', 'Comments', 'Mentions', 'Team workspaces']
    },
    {
      icon: Globe,
      title: 'Multi-language Support',
      description: 'Transcribe and translate in 50+ languages automatically',
      color: 'from-orange-500 to-red-500',
      details: ['Auto-detection', 'Real-time translation', 'Dialect support', 'Custom glossaries']
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-level security with compliance certifications',
      color: 'from-indigo-500 to-blue-500',
      details: ['SOC 2 Type II', 'GDPR compliant', 'End-to-end encryption', 'SSO integration']
    },
    {
      icon: Zap,
      title: 'Integrations',
      description: 'Connect with your favorite tools seamlessly',
      color: 'from-yellow-500 to-orange-500',
      details: ['Zoom', 'Google Meet', 'Teams', 'Slack', 'Notion', 'Salesforce']
    },
    {
      icon: FileText,
      title: 'Smart Search',
      description: 'Find any meeting moment with AI-powered search',
      color: 'from-teal-500 to-green-500',
      details: ['Semantic search', 'Keyword highlighting', 'Time-stamped results', 'Filters']
    },
    {
      icon: BarChart,
      title: 'Analytics',
      description: 'Gain insights from your meeting data',
      color: 'from-pink-500 to-rose-500',
      details: ['Meeting metrics', 'Participation tracking', 'Topic analysis', 'Custom reports']
    },
    {
      icon: Clock,
      title: 'Automated Workflows',
      description: 'Save time with intelligent automation',
      color: 'from-violet-500 to-purple-500',
      details: ['Auto-scheduling', 'Follow-up reminders', 'Task creation', 'Email summaries']
    },
    {
      icon: Lock,
      title: 'Access Control',
      description: 'Granular permissions and role-based access',
      color: 'from-red-500 to-pink-500',
      details: ['Role management', 'Permission levels', 'Audit logs', 'Data retention']
    },
    {
      icon: Cloud,
      title: 'Cloud Storage',
      description: 'Unlimited storage for all your meetings',
      color: 'from-sky-500 to-blue-500',
      details: ['Unlimited recordings', 'Auto-backup', 'Version history', 'Export options']
    },
    {
      icon: Sparkles,
      title: 'AI Assistant',
      description: 'Your personal meeting assistant powered by AI',
      color: 'from-amber-500 to-yellow-500',
      details: ['Meeting prep', 'Smart suggestions', 'Follow-up drafts', 'Q&A']
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      
      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <span className="inline-block px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full text-sm font-semibold">
              ✨ Powerful Features
            </span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            Everything You Need
            <br />In One Platform
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Discover the comprehensive suite of features designed to transform your meeting experience
          </motion.p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold mb-3 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{feature.description}</p>
                
                <ul className="space-y-2">
                  {feature.details.map((detail, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
                      {detail}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-center shadow-2xl"
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Experience All Features?
            </h2>
            <p className="text-xl text-indigo-100 mb-8">
              Start your free 14-day trial today. No credit card required.
            </p>
            <a
              href="/register"
              className="inline-block px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Start Free Trial
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Features;
