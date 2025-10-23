import { useState, useEffect } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { integrationAPI } from '../services/api';
import toast from 'react-hot-toast';

const INTEGRATIONS = [
  { id: 'zoom', name: 'Zoom', description: 'Connect your Zoom meetings', icon: '🎥' },
  { id: 'google-meet', name: 'Google Meet', description: 'Integrate with Google Meet', icon: '📹' },
  { id: 'teams', name: 'Microsoft Teams', description: 'Connect Microsoft Teams', icon: '👥' },
  { id: 'slack', name: 'Slack', description: 'Send summaries to Slack', icon: '💬' },
  { id: 'notion', name: 'Notion', description: 'Save notes to Notion', icon: '📝' },
  { id: 'google-calendar', name: 'Google Calendar', description: 'Sync with calendar', icon: '📅' },
  { id: 'salesforce', name: 'Salesforce', description: 'CRM integration', icon: '☁️' },
  { id: 'jira', name: 'Jira', description: 'Create tickets from action items', icon: '🎯' },
];

function Integrations() {
  const [connectedIntegrations, setConnectedIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const { data } = await integrationAPI.getAll();
      const providers = Array.isArray(data) ? data.map(i => i.provider).filter(Boolean) : [];
      setConnectedIntegrations(providers);
    } catch (error) {
      console.error('Failed to load integrations:', error);
      toast.error('Failed to load integrations');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (provider) => {
    if (!provider) return;
    
    try {
      await integrationAPI.connect(provider, {});
      setConnectedIntegrations(prev => [...prev, provider]);
      toast.success(`${provider} connected successfully!`);
    } catch (error) {
      console.error(`Failed to connect ${provider}:`, error);
      toast.error(error.response?.data?.message || `Failed to connect ${provider}`);
    }
  };

  const handleDisconnect = async (provider) => {
    if (!provider) return;
    
    try {
      await integrationAPI.disconnect(provider);
      setConnectedIntegrations(prev => prev.filter(p => p !== provider));
      toast.success(`${provider} disconnected successfully`);
    } catch (error) {
      console.error(`Failed to disconnect ${provider}:`, error);
      toast.error(error.response?.data?.message || `Failed to disconnect ${provider}`);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Integrations</h1>
        <p className="text-gray-600">Connect your favorite tools and services</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATIONS.map((integration) => {
            const isConnected = connectedIntegrations.includes(integration.id);
            
            return (
              <div
                key={integration.id}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{integration.icon}</div>
                  {isConnected && (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <Check className="w-4 h-4" />
                      Connected
                    </div>
                  )}
                </div>
                
                <h3 className="text-lg font-semibold mb-2">{integration.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{integration.description}</p>
                
                {isConnected ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDisconnect(integration.id)}
                      className="flex-1 px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Disconnect
                    </button>
                    <button className="px-4 py-2 border rounded-lg hover:bg-gray-50">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleConnect(integration.id)}
                    className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Integrations;
