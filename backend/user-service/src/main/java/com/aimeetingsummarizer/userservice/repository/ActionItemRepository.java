package com.aimeetingsummarizer.userservice.repository;

import com.aimeetingsummarizer.userservice.model.ActionItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActionItemRepository extends MongoRepository<ActionItem, String> {
    List<ActionItem> findByMeetingId(String meetingId);
}
