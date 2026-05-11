package gitsimulator.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Branch {
    private String name;
    private String headCommitId;
    private String createdFromCommitId;
    private String createdAt;

    public Branch() {}

    public Branch(String name, String headCommitId, String createdFromCommitId) {
        this.name = name;
        this.headCommitId = headCommitId;
        this.createdFromCommitId = createdFromCommitId;
        this.createdAt = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a"));
    }

    // Getters and Setters
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getHeadCommitId() { return headCommitId; }
    public void setHeadCommitId(String headCommitId) { this.headCommitId = headCommitId; }
    public String getCreatedFromCommitId() { return createdFromCommitId; }
    public void setCreatedFromCommitId(String createdFromCommitId) { this.createdFromCommitId = createdFromCommitId; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
