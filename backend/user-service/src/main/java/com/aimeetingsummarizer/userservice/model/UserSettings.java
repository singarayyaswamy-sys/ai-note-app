package com.aimeetingsummarizer.userservice.model;

import lombok.Data;

@Data
public class UserSettings {
    private String language = "en";
    private boolean autoTranscribe = true;
    private boolean notifications = true;
    private String theme = "light";
}
