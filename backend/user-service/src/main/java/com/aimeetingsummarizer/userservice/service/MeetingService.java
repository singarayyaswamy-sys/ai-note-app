package com.aimeetingsummarizer.userservice.service;

import com.aimeetingsummarizer.userservice.model.Meeting;
import com.aimeetingsummarizer.userservice.repository.MeetingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MeetingService {
    
    private final MeetingRepository meetingRepository;
    
    public Meeting createMeeting(String userId, Meeting meeting) {
        meeting.setUserId(userId);
        meeting.setStatus("CREATED");
        return meetingRepository.save(meeting);
    }
    
    public List<Meeting> getUserMeetings(String userId) {
        return meetingRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    public Meeting getMeetingById(String id) {
        return meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
    }
    
    public Meeting startRecording(String id) {
        Meeting meeting = getMeetingById(id);
        meeting.setStatus("RECORDING");
        meeting.setStartedAt(LocalDateTime.now());
        return meetingRepository.save(meeting);
    }
    
    public Meeting stopRecording(String id) {
        Meeting meeting = getMeetingById(id);
        meeting.setStatus("COMPLETED");
        meeting.setEndedAt(LocalDateTime.now());
        
        if (meeting.getStartedAt() != null) {
            long duration = java.time.Duration.between(
                meeting.getStartedAt(), 
                meeting.getEndedAt()
            ).toMinutes();
            meeting.setDuration((int) duration);
        }
        
        return meetingRepository.save(meeting);
    }
    
    public void deleteMeeting(String id) {
        meetingRepository.deleteById(id);
    }
}
