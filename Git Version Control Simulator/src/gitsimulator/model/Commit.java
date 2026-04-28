package gitsimulator.model;

/**
 * Represents a single commit in the version control system.
 */
public class Commit {
    // Static counter to generate IDs like C1, C2, etc.
    private static int idCounter = 1;

    private String commitId;
    private String message;
    private Commit previousCommit;

    public Commit(String message, Commit previousCommit) {
        this.commitId = "C" + (idCounter++);
        this.message = message;
        this.previousCommit = previousCommit;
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
}
