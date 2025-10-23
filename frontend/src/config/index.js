export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  wsUrl: import.meta.env.VITE_WS_URL || 'http://localhost:8080',
  environment: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  features: {
    enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    enableChat: import.meta.env.VITE_ENABLE_CHAT === 'true',
    enableNotifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS !== 'false',
  },
  app: {
    name: 'AI Meeting Summarizer',
    version: '1.0.0-beta',
    supportEmail: 'support@aimeetingsummarizer.com',
  },
  limits: {
    maxFileSize: 100 * 1024 * 1024,
    maxTranscriptLength: 50000,
  },
};

export default config;
