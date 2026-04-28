package gitsimulator.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Represents a branch which contains a name and points to the latest commit (head).
 */
public class Branch {
    private String name;
    private Commit head;
    private Commit createdFrom;
    private LocalDateTime createdAt;

    public Branch(String name, Commit head) {
        this.name = name;
        this.head = head;
        this.createdFrom = head;
        this.createdAt = LocalDateTime.now();
    }

    public String getName() {
        return name;
    }

    public Commit getHead() {
        return head;
    }

    public void setHead(Commit head) {
        this.head = head;
    }

    public Commit getCreatedFrom() {
        return createdFrom;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public String getFormattedCreatedAt() {
        return createdAt.format(DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a"));
    }
}
