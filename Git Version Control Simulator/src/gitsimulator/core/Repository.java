package gitsimulator.core;

import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;
import gitsimulator.model.Branch;
import gitsimulator.model.Commit;

import java.util.HashMap;
import java.util.Map;

/**
 * Implementation of the Version Control interface.
 * Simulates an in-memory Git repository using Java Collections.
 */
public class Repository implements VersionControl<String> {
    // HashMap to store branches by their names
    private Map<String, Branch> branches;
    // Tracks the currently checked-out branch
    private Branch activeBranch;

    public Repository() {
        this.branches = new HashMap<>();
        // Initialize with default 'main' branch
        Branch mainBranch = new Branch("main", null);
        this.branches.put("main", mainBranch);
        this.activeBranch = mainBranch;
    }

    /**
     * Creates a new commit in the active branch.
     * @param message The commit message.
     */
    @Override
    public void commit(String message) {
        Commit newCommit = new Commit(message, activeBranch.getHead());
        activeBranch.setHead(newCommit);
        System.out.println("Commit created: " + newCommit.getCommitId());
    }

    /**
     * Creates a new branch pointing to the current head of the active branch.
     * @param branchName The name of the new branch.
     */
    @Override
    public void createBranch(String branchName) {
        if (branches.containsKey(branchName)) {
            System.out.println("Branch '" + branchName + "' already exists.");
            return;
        }
        Branch newBranch = new Branch(branchName, activeBranch.getHead());
        branches.put(branchName, newBranch);
        System.out.println("Branch '" + branchName + "' created");
    }

    /**
     * Switches to the specified branch.
     * @param branchName The name of the branch to switch to.
     * @throws BranchNotFoundException if the branch does not exist.
     */
    @Override
    public void switchBranch(String branchName) throws BranchNotFoundException {
        if (!branches.containsKey(branchName)) {
            throw new BranchNotFoundException("Branch '" + branchName + "' does not exist");
        }
        activeBranch = branches.get(branchName);
        System.out.println("Switched to '" + branchName + "'");
    }

    /**
     * Displays the commit history of the active branch in reverse order.
     */
    @Override
    public void viewHistory() {
        System.out.println("History:");
        Commit current = activeBranch.getHead();
        
        if (current == null) {
            System.out.println("No commits yet.");
            return;
        }
        
        StringBuilder historyBuilder = new StringBuilder();
        while (current != null) {
            historyBuilder.append(current.getCommitId());
            current = current.getPreviousCommit();
            if (current != null) {
                historyBuilder.append(" → ");
            }
        }
        System.out.println(historyBuilder.toString());
    }

    /**
     * Merges another branch into the currently active branch.
     * @param sourceBranchName The branch to merge from.
     * @throws BranchNotFoundException if the source branch doesn't exist.
     * @throws MergeConflictException if a conflict is detected.
     */
    @Override
    public void merge(String sourceBranchName) throws BranchNotFoundException, MergeConflictException {
        if (!branches.containsKey(sourceBranchName)) {
            throw new BranchNotFoundException("Branch '" + sourceBranchName + "' does not exist");
        }
        
        Branch sourceBranch = branches.get(sourceBranchName);
        Commit sourceHead = sourceBranch.getHead();
        Commit activeHead = activeBranch.getHead();

        if (sourceHead == null) {
            System.out.println("Nothing to merge from '" + sourceBranchName + "'.");
            return;
        }

        // Simulating a merge conflict:
        // Let's say if both branches have commits and the latest commit messages contain "conflict"
        if (activeHead != null && sourceHead.getMessage().toLowerCase().contains("conflict")) {
            throw new MergeConflictException("Merge conflict detected while trying to merge '" + sourceBranchName + "'.");
        }

        // Creating a merge commit
        String mergeMessage = "Merge branch '" + sourceBranchName + "' into '" + activeBranch.getName() + "'";
        Commit mergeCommit = new Commit(mergeMessage, activeHead);
        
        // Update head
        activeBranch.setHead(mergeCommit);
        System.out.println("Merge successful");
    }
    
    public String getActiveBranchName() {
        return activeBranch.getName();
    }
}
