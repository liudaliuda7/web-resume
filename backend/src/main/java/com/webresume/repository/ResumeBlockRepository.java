package com.webresume.repository;

import com.webresume.entity.ResumeBlock;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResumeBlockRepository extends JpaRepository<ResumeBlock, Long> {
    List<ResumeBlock> findByResumeIdOrderByBlockOrderAsc(Long resumeId);
    void deleteByResumeId(Long resumeId);
}
