package gitsimulator.core;

import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;
import gitsimulator.model.Branch;
import gitsimulator.model.Commit;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@Service
public class Repository {
    private List<Commit> commits;
    private Map<String, Branch> branches;
    private List<String> stagedFiles;
    private String activeBranch;

    public Repository() {
        resetRepository();
    }

    public void initRepo() {
        resetRepository();
    }

    public void resetRepository() {
        this.commits = new ArrayList<>();
        this.branches = new HashMap<>();
        this.stagedFiles = new ArrayList<>();
        this.activeBranch = "main";
        
        Branch main = new Branch("main", null, null);
        branches.put("main", main);
    }

    private String generateHexHash() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 7);
    }

    public String getActiveBranchName() {
        return this.activeBranch;
    }

    public Branch getBranch(String name) {
        return branches.get(name);
    }

    public Commit getCommit(String id) {
        if (id == null) return null;
        return commits.stream().filter(c -> c.getCommitId().equals(id)).findFirst().orElse(null);
    }

    public Map<String, Branch> getBranches() {
        return this.branches;
    }

    public List<Commit> getAllCommits() {
        return this.commits;
    }

    public void stageFile(MultipartFile file) {
        if (file.getOriginalFilename() != null && !stagedFiles.contains(file.getOriginalFilename())) {
            stagedFiles.add(file.getOriginalFilename());
        }
    }

    public List<String> getStagedFiles() {
        return new ArrayList<>(stagedFiles);
    }

    public void commit(String message, String author) {
        Branch branch = getBranch(activeBranch);
        if (branch == null) throw new RuntimeException("Branch not found");

        String commitId = generateHexHash();
        Commit parent = getCommit(branch.getHeadCommitId());
        
        List<String> filesInCommit = new ArrayList<>();
        
        // Copy parent's files
        if (parent != null && parent.getFiles() != null) {
            filesInCommit.addAll(parent.getFiles());
        }

        // Add staged files (overwrite mock logic handled by Set or just adding)
        for (String file : stagedFiles) {
            if (!filesInCommit.contains(file)) {
                filesInCommit.add(file);
            }
        }

        // Clear staging area
        stagedFiles.clear();

        String type = activeBranch.equals("main") ? "Normal" : "Branch Commit";
        Commit newCommit = new Commit(commitId, message, author, parent != null ? parent.getCommitId() : null, activeBranch, type, filesInCommit);
        
        commits.add(newCommit);
        branch.setHeadCommitId(commitId);
    }

    public void createBranch(String branchName) {
        if (branches.containsKey(branchName)) {
            throw new RuntimeException("Branch '" + branchName + "' already exists.");
        }
        Branch active = getBranch(activeBranch);
        Branch newBranch = new Branch(branchName, active.getHeadCommitId(), active.getHeadCommitId());
        branches.put(branchName, newBranch);
    }

    public void switchBranch(String branchName) throws BranchNotFoundException {
        if (!branches.containsKey(branchName)) {
            throw new BranchNotFoundException("Branch '" + branchName + "' does not exist");
        }
        this.activeBranch = branchName;
    }

    public void merge(String sourceBranchName) throws BranchNotFoundException, MergeConflictException {
        Branch sourceBranch = getBranch(sourceBranchName);
        if (sourceBranch == null) {
            throw new BranchNotFoundException("Branch '" + sourceBranchName + "' does not exist");
        }
        
        Branch active = getBranch(activeBranch);
        Commit sourceHead = getCommit(sourceBranch.getHeadCommitId());
        Commit activeHead = getCommit(active.getHeadCommitId());

        if (sourceHead == null) {
            throw new RuntimeException("Nothing to merge.");
        }

        if (activeHead != null && sourceHead.getMessage().toLowerCase().contains("conflict")) {
            throw new MergeConflictException("Merge conflict detected!");
        }

        String commitId = generateHexHash();
        String mergeMessage = "Merge branch '" + sourceBranchName + "' into '" + activeBranch + "'";
        
        List<String> combinedFiles = new ArrayList<>();
        if (activeHead != null && activeHead.getFiles() != null) combinedFiles.addAll(activeHead.getFiles());
        
        if (sourceHead.getFiles() != null) {
            for (String f : sourceHead.getFiles()) {
                if (!combinedFiles.contains(f)) combinedFiles.add(f);
            }
        }

        Commit mergeCommit = new Commit(commitId, mergeMessage, "Auto-Merge", active.getHeadCommitId(), activeBranch, "Merge Commit", combinedFiles, sourceBranchName);
        commits.add(mergeCommit);
        
        active.setHeadCommitId(commitId);
    }
}
