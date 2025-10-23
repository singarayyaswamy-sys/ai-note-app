import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Calendar, Clock } from 'lucide-react';
import { transcriptionAPI } from '../services/api';
import toast from 'react-hot-toast';

function Transcripts() {
  const [transcripts, setTranscripts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTranscripts();
  }, []);

  const fetchTranscripts = async () => {
    try {
      const { data } = await transcriptionAPI.getAll();
      setTranscripts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load transcripts:', error);
      toast.error(error.response?.data?.message || 'Failed to load transcripts');
    } finally {
      setLoading(false);
    }
  };

  const filteredTranscripts = transcripts.filter(t => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.title?.toLowerCase().includes(term) ||
      t.summary?.toLowerCase().includes(term) ||
      t.fullText?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Transcripts</h1>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search transcripts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 border rounded-lg hover:bg-gray-50">
            <Filter className="w-5 h-5" />
            Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : filteredTranscripts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No transcripts found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTranscripts.map((transcript) => (
            <Link
              key={transcript.id}
              to={`/transcript/${transcript.id}`}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="font-semibold text-lg mb-2">{transcript.title}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{transcript.summary}</p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(transcript.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {transcript.duration}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Transcripts;
