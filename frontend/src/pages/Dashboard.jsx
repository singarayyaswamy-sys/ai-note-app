import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Calendar, Clock, Users, TrendingUp } from 'lucide-react';
import { meetingAPI } from '../services/api';
import toast from 'react-hot-toast';

function Dashboard() {
  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState({ total: 0, thisWeek: 0, totalHours: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const { data } = await meetingAPI.getAll();
      setMeetings(Array.isArray(data.meetings) ? data.meetings : []);
      setStats(data.stats || stats);
    } catch (error) {
      console.error('Failed to load meetings:', error);
      toast.error(error.response?.data?.message || 'Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const createMeeting = async () => {
    try {
      const { data } = await meetingAPI.create({ 
        title: 'New Meeting',
        createdAt: new Date().toISOString()
      });
      
      if (!data?.id) {
        throw new Error('Invalid response from server');
      }
      
      toast.success('Meeting created!');
      window.location.href = `/meeting/${data.id}`;
    } catch (error) {
      console.error('Failed to create meeting:', error);
      toast.error(error.response?.data?.message || 'Failed to create meeting');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">Manage your meetings and transcripts</p>
        </div>
        <button
          onClick={createMeeting}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Meeting
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Meetings</p>
              <p className="text-3xl font-bold mt-2">{stats.total}</p>
            </div>
            <Calendar className="w-12 h-12 text-primary opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-xl shadow-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">This Week</p>
              <p className="text-3xl font-bold mt-2">{stats.thisWeek}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-xl shadow-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Hours</p>
              <p className="text-3xl font-bold mt-2">{stats.totalHours}</p>
            </div>
            <Clock className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </motion.div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Meetings</h2>
        
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No meetings yet. Create your first meeting!
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <Link
                key={meeting.id}
                to={`/transcript/${meeting.id}`}
                className="block p-4 border rounded-lg hover:border-primary hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{meeting.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {meeting.duration || '0m'}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {meeting.participants || 0}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
