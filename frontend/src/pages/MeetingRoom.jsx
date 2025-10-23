import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, MicOff, Square, Play, Users, Download } from 'lucide-react';
import { useMeetingStore } from '../store/meetingStore';
import { meetingAPI, transcriptionAPI } from '../services/api';
import websocketService from '../services/websocket';
import toast from 'react-hot-toast';

function MeetingRoom() {
  const { id } = useParams();
  const { transcripts, isRecording, setRecording, addTranscript } = useMeetingStore();
  const [meeting, setMeeting] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    const initializeMeeting = async () => {
      try {
        await loadMeeting();
        const socket = websocketService.connect();
        
        if (socket) {
          websocketService.joinMeeting(id);
          websocketService.on('transcript-update', (data) => {
            addTranscript(data);
          });
        }
      } catch (error) {
        console.error('Failed to initialize meeting:', error);
        toast.error('Failed to initialize meeting');
      }
    };

    initializeMeeting();

    return () => {
      try {
        websocketService.leaveMeeting(id);
        websocketService.disconnect();
      } catch (error) {
        console.error('Cleanup error:', error);
      }
    };
  }, [id]);

  const loadMeeting = async () => {
    try {
      const { data } = await meetingAPI.getById(id);
      setMeeting(data);
    } catch (error) {
      console.error('Failed to load meeting:', error);
      toast.error(error.response?.data?.message || 'Failed to load meeting');
      throw error;
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        throw new Error('Audio recording not supported in this browser');
      }
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          await uploadAudio(audioBlob);
          audioChunksRef.current = [];
        } catch (error) {
          console.error('Error processing recording:', error);
          toast.error('Failed to process recording');
        }
      };

      mediaRecorderRef.current.onerror = (event) => {
        console.error('MediaRecorder error:', event.error);
        toast.error('Recording error occurred');
      };

      mediaRecorderRef.current.start(1000);
      setRecording(true);
      await meetingAPI.startRecording(id);
      toast.success('Recording started');
    } catch (error) {
      console.error('Failed to start recording:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied');
      } else if (error.name === 'NotFoundError') {
        toast.error('No microphone found');
      } else {
        toast.error(error.message || 'Failed to start recording');
      }
    }
  };

  const stopRecording = async () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        setRecording(false);
        await meetingAPI.stopRecording(id);
        toast.success('Recording stopped');
      } catch (error) {
        console.error('Failed to stop recording:', error);
        toast.error('Failed to stop recording');
      }
    }
  };

  const uploadAudio = async (audioBlob) => {
    if (!audioBlob || audioBlob.size === 0) {
      console.error('Invalid audio blob');
      return;
    }

    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('meetingId', id);

    try {
      await transcriptionAPI.upload(formData);
      toast.success('Audio uploaded for transcription');
    } catch (error) {
      console.error('Failed to upload audio:', error);
      toast.error(error.response?.data?.message || 'Failed to upload audio');
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{meeting?.title || 'Meeting Room'}</h1>
            <p className="text-gray-600 mt-1">
              {new Date().toLocaleDateString()} • {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Users className="w-5 h-5" />
              <span>{meeting?.participants || 1}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Live Transcription</h2>
            
            {transcripts.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                {isRecording ? 'Listening...' : 'Start recording to see transcription'}
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-auto">
                {transcripts.map((transcript, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">
                        {transcript.speaker?.[0] || 'S'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{transcript.speaker || 'Speaker'}</span>
                          <span className="text-xs text-gray-500">{transcript.timestamp}</span>
                        </div>
                        <p className="text-gray-700">{transcript.text}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={isMuted ? () => setIsMuted(false) : () => setIsMuted(true)}
                className={`p-4 rounded-full ${isMuted ? 'bg-red-500' : 'bg-gray-200'} hover:opacity-80 transition-opacity`}
              >
                {isMuted ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6" />}
              </button>

              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full hover:bg-primary-dark transition-colors"
                >
                  <Play className="w-6 h-6" />
                  Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-2 bg-red-500 text-white px-8 py-4 rounded-full hover:bg-red-600 transition-colors animate-pulse"
                >
                  <Square className="w-6 h-6" />
                  Stop Recording
                </button>
              )}

              <button className="p-4 rounded-full bg-gray-200 hover:opacity-80 transition-opacity">
                <Download className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MeetingRoom;
