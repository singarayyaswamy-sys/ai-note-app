package com.aimeetingsummarizer.userservice.controller;

import com.aimeetingsummarizer.userservice.model.Meeting;
import com.aimeetingsummarizer.userservice.service.MeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MeetingController {
    
    private final MeetingService meetingService;
    
    @PostMapping
    public ResponseEntity<Meeting> createMeeting(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody Meeting meeting) {
        return ResponseEntity.ok(meetingService.createMeeting(userId, meeting));
    }
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllMeetings(
            @RequestHeader("X-User-Id") String userId) {
        List<Meeting> meetings = meetingService.getUserMeetings(userId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("meetings", meetings);
        response.put("stats", Map.of(
            "total", meetings.size(),
            "thisWeek", meetings.stream().filter(m -> 
                m.getCreatedAt().isAfter(java.time.LocalDateTime.now().minusWeeks(1))
            ).count(),
            "totalHours", meetings.stream()
                .mapToInt(m -> m.getDuration() != null ? m.getDuration() : 0)
                .sum() / 60
        ));
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Meeting> getMeeting(@PathVariable String id) {
        return ResponseEntity.ok(meetingService.getMeetingById(id));
    }
    
    @PostMapping("/{id}/record")
    public ResponseEntity<Meeting> startRecording(@PathVariable String id) {
        return ResponseEntity.ok(meetingService.startRecording(id));
    }
    
    @PostMapping("/{id}/stop")
    public ResponseEntity<Meeting> stopRecording(@PathVariable String id) {
        return ResponseEntity.ok(meetingService.stopRecording(id));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable String id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.ok().build();
    }
}
