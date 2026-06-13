package com.webresume.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

public class ResumeBatchUpdateRequest {

    @NotNull
    private List<ResumeBatchItem> items;

    public List<ResumeBatchItem> getItems() { return items; }
    public void setItems(List<ResumeBatchItem> items) { this.items = items; }

    public static class ResumeBatchItem {
        @NotNull
        private Long id;

        @NotNull
        private byte[] data;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public byte[] getData() { return data; }
        public void setData(byte[] data) { this.data = data; }
    }
}
