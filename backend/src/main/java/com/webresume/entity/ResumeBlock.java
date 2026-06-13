package com.webresume.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_blocks")
public class ResumeBlock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "block_id", nullable = false, length = 36)
    private String blockId;

    @Column(nullable = false, length = 20)
    private String type;

    @Column(nullable = false)
    private String label;

    @Column(length = 50)
    private String icon;

    @Column(nullable = false)
    private Boolean visible = true;

    @Column(name = "block_order", nullable = false)
    private Integer blockOrder;

    @Column(nullable = false)
    private Boolean removable = true;

    @Lob
    @Column(columnDefinition = "BLOB", nullable = false)
    private byte[] data;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBlockId() { return blockId; }
    public void setBlockId(String blockId) { this.blockId = blockId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public Boolean getVisible() { return visible; }
    public void setVisible(Boolean visible) { this.visible = visible; }
    public Integer getBlockOrder() { return blockOrder; }
    public void setBlockOrder(Integer blockOrder) { this.blockOrder = blockOrder; }
    public Boolean getRemovable() { return removable; }
    public void setRemovable(Boolean removable) { this.removable = removable; }
    public byte[] getData() { return data; }
    public void setData(byte[] data) { this.data = data; }
    public Resume getResume() { return resume; }
    public void setResume(Resume resume) { this.resume = resume; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
