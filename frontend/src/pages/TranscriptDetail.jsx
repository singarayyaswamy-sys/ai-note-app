import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Share, Edit, Sparkles, CheckSquare } from 'lucide-react';
import { transcriptionAPI, summaryAPI, actionItemAPI } from '../services/api';
import toast from 'react-hot-toast';

function TranscriptDetail() {
  const { id } = useParams();
  const [transcript, setTranscript] = useState(null);
  const [summary, setSummary] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingSummary, setGeneratingSummary] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [transcriptRes, summaryRes, actionItemsRes] = await Promise.all([
        transcriptionAPI.getById(id),
        summaryAPI.getByTranscription(id),
        actionItemAPI.getByMeeting(id),
      ]);
      
      setTranscript(transcriptRes.data);
      setSummary(summaryRes.data);
      setActionItems(actionItemsRes.data || []);
    } catch (error) {
      toast.error('Failed to load transcript');
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = async () => {
    setGeneratingSummary(true);
    try {
      const { data } = await summaryAPI.generate(id);
      setSummary(data);
      toast.success('Summary generated!');
    } catch (error) {
      toast.error('Failed to generate summary');
    } finally {
      setGeneratingSummary(false);
    }
  };

  const exportTranscript = async (format) => {
    try {
      const { data } = await transcriptionAPI.export(id, format);
      const blob = new Blob([data], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${id}.${format}`;
      a.click();
      toast.success('Transcript exported!');
    } catch (error) {
      toast.error('Failed to export transcript');
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">{transcript?.title}</h1>
            <p className="text-gray-600">
              {new Date(transcript?.createdAt).toLocaleDateString()} • {transcript?.duration}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportTranscript('txt')}
              className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50">
              <Share className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">AI Summary</h2>
                <button
                  onClick={generateSummary}
                  disabled={generatingSummary}
                  className="flex items-center gap-2 text-primary hover:text-primary-dark"
                >
                  <Sparkles className="w-4 h-4" />
                  {generatingSummary ? 'Generating...' : 'Regenerate'}
                </button>
              </div>
              
              {summary ? (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed">{summary.content}</p>
                  
                  {summary.keyPoints && (
                    <div className="mt-4">
                      <h3 className="font-semibold mb-2">Key Points:</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {summary.keyPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={generateSummary}
                  className="w-full py-8 border-2 border-dashed rounded-lg hover:border-primary hover:bg-gray-50 transition-colors"
                >
                  <Sparkles className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-gray-600">Generate AI Summary</p>
                </button>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Full Transcript</h2>
              <div className="space-y-4">
                {transcript?.segments?.map((segment, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm flex-shrink-0">
                      {segment.speaker?.[0] || 'S'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{segment.speaker}</span>
                        <span className="text-xs text-gray-500">{segment.timestamp}</span>
                      </div>
                      <p className="text-gray-700">{segment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckSquare className="w-5 h-5" />
                Action Items
              </h2>
              
              {actionItems.length === 0 ? (
                <p className="text-gray-500 text-sm">No action items yet</p>
              ) : (
                <div className="space-y-3">
                  {actionItems.map((item) => (
                    <div key={item.id} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => actionItemAPI.markComplete(item.id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <p className={`text-sm ${item.completed ? 'line-through text-gray-400' : ''}`}>
                          {item.text}
                        </p>
                        {item.assignee && (
                          <p className="text-xs text-gray-500 mt-1">@{item.assignee}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">Participants</h2>
              <div className="space-y-2">
                {transcript?.participants?.map((participant, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm">
                      {participant[0]}
                    </div>
                    <span className="text-sm">{participant}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TranscriptDetail;
