package gitsimulator.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class Commit {
    private String commitId;
    private String message;
    private String author;
    private String branchName;
    private String commitType;
    private String mergeSourceBranch;
    private String timestamp;
    private String parentCommitId;
    private List<String> files; // List of file names in this commit

    public Commit() {}

    public Commit(String commitId, String message, String author, String parentCommitId, String branchName, String commitType, List<String> files) {
        this.commitId = commitId;
        this.message = message;
        this.author = author;
        this.parentCommitId = parentCommitId;
        this.branchName = branchName;
        this.commitType = commitType;
        this.files = files;
        this.timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a"));
    }

    public Commit(String commitId, String message, String author, String parentCommitId, String branchName, String commitType, List<String> files, String mergeSourceBranch) {
        this(commitId, message, author, parentCommitId, branchName, commitType, files);
        this.mergeSourceBranch = mergeSourceBranch;
    }

    // Getters and Setters
    public String getCommitId() { return commitId; }
    public void setCommitId(String commitId) { this.commitId = commitId; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getBranchName() { return branchName; }
    public void setBranchName(String branchName) { this.branchName = branchName; }
    public String getCommitType() { return commitType; }
    public void setCommitType(String commitType) { this.commitType = commitType; }
    public String getMergeSourceBranch() { return mergeSourceBranch; }
    public void setMergeSourceBranch(String mergeSourceBranch) { this.mergeSourceBranch = mergeSourceBranch; }
    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    public String getParentCommitId() { return parentCommitId; }
    public void setParentCommitId(String parentCommitId) { this.parentCommitId = parentCommitId; }
    public List<String> getFiles() { return files; }
    public void setFiles(List<String> files) { this.files = files; }
}
