import { motion } from 'framer-motion';
import { Upload, Mic, Sparkles, Download, ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: Upload,
      title: 'Upload or Record',
      description: 'Upload your audio/video file or connect to live meetings via Zoom, Teams, or Google Meet',
      features: ['Drag & drop files', 'Live meeting integration', 'Multiple file formats', 'Batch upload'],
      color: 'from-blue-500 to-cyan-500',
    },
    {
      number: '02',
      icon: Mic,
      title: 'AI Transcription',
      description: 'Our AI instantly transcribes your meeting with 95%+ accuracy and speaker identification',
      features: ['Real-time transcription', 'Speaker diarization', '50+ languages', 'Noise cancellation'],
      color: 'from-purple-500 to-pink-500',
    },
    {
      number: '03',
      icon: Sparkles,
      title: 'Smart Summarization',
      description: 'Get AI-powered summaries, key points, action items, and decisions automatically',
      features: ['Key insights', 'Action items', 'Decision tracking', 'Sentiment analysis'],
      color: 'from-orange-500 to-red-500',
    },
    {
      number: '04',
      icon: Download,
      title: 'Share & Export',
      description: 'Share with your team, export in multiple formats, or integrate with your favorite tools',
      features: ['Multiple formats', 'Team collaboration', 'Integrations', 'Secure sharing'],
      color: 'from-green-500 to-emerald-500',
    },
  ];

  const integrations = [
    { name: 'Zoom', icon: '🎥', desc: 'Auto-join meetings' },
    { name: 'Google Meet', icon: '📹', desc: 'Seamless integration' },
    { name: 'Teams', icon: '👥', desc: 'Microsoft Teams' },
    { name: 'Slack', icon: '💬', desc: 'Send summaries' },
    { name: 'Notion', icon: '📝', desc: 'Save notes' },
    { name: 'Salesforce', icon: '☁️', desc: 'CRM sync' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      
      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            How It Works
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600"
          >
            Transform your meetings in 4 simple steps
          </motion.p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-20 last:mb-0"
            >
              <div className={`flex flex-col ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-12`}>
                {/* Content */}
                <div className="flex-1">
                  <div className="text-6xl font-bold text-gray-200 mb-4">{step.number}</div>
                  
                  <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${step.color} rounded-2xl mb-6`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h2 className="text-3xl font-bold mb-4">{step.title}</h2>
                  <p className="text-xl text-gray-600 mb-6">{step.description}</p>
                  
                  <ul className="space-y-3">
                    {step.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Visual */}
                <div className="flex-1">
                  <motion.div
                    whileHover={{ scale: 1.05, rotate: 2 }}
                    className={`aspect-square bg-gradient-to-br ${step.color} rounded-3xl shadow-2xl flex items-center justify-center`}
                  >
                    <step.icon className="w-32 h-32 text-white opacity-20" />
                  </motion.div>
                </div>
              </div>

              {/* Arrow */}
              {idx < steps.length - 1 && (
                <div className="flex justify-center my-12">
                  <ArrowRight className="w-8 h-8 text-gray-300 rotate-90" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Integrations */}
      <section className="py-20 px-6 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Seamless Integrations
            </h2>
            <p className="text-xl text-gray-600">
              Connect with your favorite tools
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {integrations.map((integration, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.05 }}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all text-center"
              >
                <div className="text-4xl mb-3">{integration.icon}</div>
                <h3 className="font-bold mb-1">{integration.name}</h3>
                <p className="text-sm text-gray-600">{integration.desc}</p>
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
              Ready to Get Started?
            </h2>
            <p className="text-xl text-indigo-100 mb-8">
              Join thousands of teams already using AI Meeting Summarizer
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default HowItWorks;
