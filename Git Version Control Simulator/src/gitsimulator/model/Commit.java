package gitsimulator.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Represents a single commit in the version control system.
 */
public class Commit {
    // Static counter to generate IDs like C1, C2, etc.
    private static int idCounter = 1;

    private String commitId;
    private String message;
    private Commit previousCommit;
    
    private String branchName;
    private String commitType;
    private String mergeSourceBranch;
    private LocalDateTime timestamp;

    public Commit(String message, Commit previousCommit, String branchName, String commitType) {
        this.commitId = "C" + (idCounter++);
        this.message = message;
        this.previousCommit = previousCommit;
        this.branchName = branchName;
        this.commitType = commitType;
        this.timestamp = LocalDateTime.now();
    }
    
    public Commit(String message, Commit previousCommit, String branchName, String commitType, String mergeSourceBranch) {
        this(message, previousCommit, branchName, commitType);
        this.mergeSourceBranch = mergeSourceBranch;
    }

    public String getCommitId() {
        return commitId;
    }

    public String getMessage() {
        return message;
    }

    public Commit getPreviousCommit() {
        return previousCommit;
    }

    public String getBranchName() {
        return branchName;
    }

    public String getCommitType() {
        return commitType;
    }

    public String getMergeSourceBranch() {
        return mergeSourceBranch;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public String getFormattedDate() {
        return timestamp.format(DateTimeFormatter.ofPattern("dd-MMM-yyyy"));
    }
    
    public String getFormattedTime() {
        return timestamp.format(DateTimeFormatter.ofPattern("hh:mm a"));
    }
    
    public String getFormattedTimestamp() {
        return timestamp.format(DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a"));
    }
}
