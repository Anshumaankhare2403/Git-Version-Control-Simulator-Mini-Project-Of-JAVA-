package gitsimulator.controller;

import gitsimulator.core.Repository;
import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;
import gitsimulator.model.Branch;
import gitsimulator.model.Commit;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class GitSimulatorController {

    @Autowired
    private Repository repository;

    @PostMapping("/repo/init")
    public ResponseEntity<?> initRepo() {
        repository.initRepo();
        return ResponseEntity.ok(Map.of("message", "Repository initialized"));
    }

    @PostMapping("/files/add")
    public ResponseEntity<?> addFile(@RequestParam("file") MultipartFile file) {
        try {
            repository.stageFile(file);
            return ResponseEntity.ok(Map.of("message", "File staged successfully"));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "File upload failed"));
        }
    }

    @GetMapping("/files/staged")
    public ResponseEntity<?> getStagedFiles() {
        return ResponseEntity.ok(repository.getStagedFiles());
    }

    @PostMapping("/commit")
    public ResponseEntity<?> commit(@RequestBody CommitRequest request) {
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Empty commit message"));
        }
        try {
            repository.commit(request.getMessage(), request.getAuthor() != null ? request.getAuthor() : "Developer");
            return ResponseEntity.ok(Map.of("message", "Commit successful"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/branch/create")
    public ResponseEntity<?> createBranch(@RequestBody BranchRequest request) {
        try {
            repository.createBranch(request.getBranchName());
            return ResponseEntity.ok(Map.of("message", "Branch created successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/branch/switch")
    public ResponseEntity<?> switchBranch(@RequestBody BranchRequest request) {
        try {
            repository.switchBranch(request.getBranchName());
            return ResponseEntity.ok(Map.of("message", "Switched to branch " + request.getBranchName()));
        } catch (BranchNotFoundException | IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/branch/delete")
    public ResponseEntity<?> deleteBranch(@RequestParam String branchName) {
        // Implementation for deletion if needed
        return ResponseEntity.ok(Map.of("message", "Branch deletion not implemented yet"));
    }

    @PostMapping("/merge")
    public ResponseEntity<?> merge(@RequestBody MergeRequest request) {
        try {
            repository.merge(request.getSourceBranch());
            return ResponseEntity.ok(Map.of("message", "Merged successfully"));
        } catch (BranchNotFoundException | MergeConflictException | IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/branches")
    public ResponseEntity<?> getBranches() {
        Map<String, Branch> branches = repository.getBranches();
        List<Map<String, Object>> response = branches.values().stream().map(b -> {
            Map<String, Object> map = new HashMap<>();
            map.put("name", b.getName());
            map.put("headCommitId", b.getHeadCommitId());
            map.put("createdFrom", b.getCreatedFromCommitId());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/active-branch")
    public ResponseEntity<?> getActiveBranch() {
        return ResponseEntity.ok(Map.of("activeBranch", repository.getActiveBranchName()));
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        List<Commit> allCommits = repository.getAllCommits();
        List<Map<String, Object>> response = allCommits.stream()
                .sorted((c1, c2) -> {
                    int id1 = Integer.parseInt(c1.getCommitId().substring(1));
                    int id2 = Integer.parseInt(c2.getCommitId().substring(1));
                    return Integer.compare(id1, id2);
                })
                .map(c -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", c.getCommitId());
                    map.put("message", c.getMessage());
                    map.put("branchName", c.getBranchName());
                    map.put("type", c.getCommitType());
                    map.put("timestamp", c.getTimestamp());
                    map.put("parentId", c.getParentCommitId());
                    map.put("mergeSourceBranch", c.getMergeSourceBranch());
                    map.put("files", c.getFiles());
                    return map;
                }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/commit/{id}")
    public ResponseEntity<?> getCommitDetails(@PathVariable String id) {
        Commit c = repository.getCommit(id);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @PostMapping("/restore/{id}")
    public ResponseEntity<?> restoreCommit(@PathVariable String id) {
        try {
            repository.checkoutCommit(id);
            return ResponseEntity.ok(Map.of("message", "Restored to commit " + id));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Failed to restore"));
        }
    }

    static class CommitRequest {
        private String message;
        private String author;
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
    }

    static class BranchRequest {
        private String branchName;
        public String getBranchName() { return branchName; }
        public void setBranchName(String branchName) { this.branchName = branchName; }
    }

    static class MergeRequest {
        private String sourceBranch;
        public String getSourceBranch() { return sourceBranch; }
        public void setSourceBranch(String sourceBranch) { this.sourceBranch = sourceBranch; }
    }
}
