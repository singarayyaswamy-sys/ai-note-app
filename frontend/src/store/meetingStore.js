import { create } from 'zustand';

export const useMeetingStore = create((set) => ({
  currentMeeting: null,
  transcripts: [],
  isRecording: false,
  isTranscribing: false,
  speakers: [],
  
  setCurrentMeeting: (meeting) => set({ currentMeeting: meeting }),
  
  addTranscript: (transcript) => set((state) => {
    if (!transcript || typeof transcript !== 'object') {
      console.error('Invalid transcript data');
      return state;
    }
    return {
      transcripts: [...state.transcripts, transcript]
    };
  }),
  
  updateTranscript: (id, updates) => set((state) => {
    if (!id || !updates) {
      console.error('Invalid update parameters');
      return state;
    }
    return {
      transcripts: state.transcripts.map(t => 
        t.id === id ? { ...t, ...updates } : t
      )
    };
  }),
  
  setRecording: (isRecording) => set({ isRecording }),
  
  setTranscribing: (isTranscribing) => set({ isTranscribing }),
  
  addSpeaker: (speaker) => set((state) => {
    if (!speaker || typeof speaker !== 'object') {
      console.error('Invalid speaker data');
      return state;
    }
    if (state.speakers.some(s => s.id === speaker.id)) {
      return state;
    }
    return {
      speakers: [...state.speakers, speaker]
    };
  }),
  
  clearMeeting: () => set({
    currentMeeting: null,
    transcripts: [],
    isRecording: false,
    isTranscribing: false,
    speakers: []
  }),
}));
