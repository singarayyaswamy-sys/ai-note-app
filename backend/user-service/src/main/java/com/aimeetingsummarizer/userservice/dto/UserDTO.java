package com.aimeetingsummarizer.userservice.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserDTO {
    private String id;
    private String name;
    private String email;
    private LocalDateTime createdAt;
}
