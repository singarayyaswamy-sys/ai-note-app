package com.aimeetingsummarizer.userservice.repository;

import com.aimeetingsummarizer.userservice.model.Meeting;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetingRepository extends MongoRepository<Meeting, String> {
    List<Meeting> findByUserId(String userId);
    List<Meeting> findByUserIdOrderByCreatedAtDesc(String userId);
}
