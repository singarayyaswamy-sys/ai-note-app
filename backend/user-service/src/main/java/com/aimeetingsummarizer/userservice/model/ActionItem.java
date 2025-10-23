package com.aimeetingsummarizer.userservice.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Document(collection = "action_items")
public class ActionItem {
    @Id
    private String id;
    
    private String meetingId;
    private String text;
    private String assignee;
    private String priority;
    private boolean completed = false;
    private LocalDateTime dueDate;
    
    @CreatedDate
    private LocalDateTime createdAt;
}
