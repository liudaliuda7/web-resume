package com.webresume.dto;

import java.util.List;

public class VersionDiffResponse {
    private Integer fromVersion;
    private Integer toVersion;
    private List<DiffEntry> changes;

    public VersionDiffResponse() {}

    public VersionDiffResponse(Integer fromVersion, Integer toVersion, List<DiffEntry> changes) {
        this.fromVersion = fromVersion;
        this.toVersion = toVersion;
        this.changes = changes;
    }

    public Integer getFromVersion() { return fromVersion; }
    public void setFromVersion(Integer fromVersion) { this.fromVersion = fromVersion; }
    public Integer getToVersion() { return toVersion; }
    public void setToVersion(Integer toVersion) { this.toVersion = toVersion; }
    public List<DiffEntry> getChanges() { return changes; }
    public void setChanges(List<DiffEntry> changes) { this.changes = changes; }

    public static class DiffEntry {
        private String path;
        private DiffType type;
        private String oldValue;
        private String newValue;

        public DiffEntry() {}

        public DiffEntry(String path, DiffType type, String oldValue, String newValue) {
            this.path = path;
            this.type = type;
            this.oldValue = oldValue;
            this.newValue = newValue;
        }

        public String getPath() { return path; }
        public void setPath(String path) { this.path = path; }
        public DiffType getType() { return type; }
        public void setType(DiffType type) { this.type = type; }
        public String getOldValue() { return oldValue; }
        public void setOldValue(String oldValue) { this.oldValue = oldValue; }
        public String getNewValue() { return newValue; }
        public void setNewValue(String newValue) { this.newValue = newValue; }
    }

    public enum DiffType {
        ADDED,
        REMOVED,
        MODIFIED
    }
}
