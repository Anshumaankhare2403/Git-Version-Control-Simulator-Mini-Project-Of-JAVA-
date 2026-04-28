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
        String type = activeBranch.getName().equals("main") ? "Normal" : "Branch Commit";
        Commit newCommit = new Commit(message, activeBranch.getHead(), activeBranch.getName(), type);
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
        System.out.println("\n=========================================");
        System.out.println("          COMMIT GRAPH VISUALIZATION     ");
        System.out.println("=========================================");
        
        // Collect all commits from all branches
        java.util.Set<Commit> allCommitsSet = new java.util.HashSet<>();
        for (Branch b : branches.values()) {
            Commit curr = b.getHead();
            while (curr != null) {
                allCommitsSet.add(curr);
                curr = curr.getPreviousCommit();
            }
        }
        
        if (allCommitsSet.isEmpty()) {
            System.out.println("No commits yet.");
            return;
        }
        
        java.util.List<Commit> sortedCommits = new java.util.ArrayList<>(allCommitsSet);
        sortedCommits.sort((c1, c2) -> {
            int id1 = Integer.parseInt(c1.getCommitId().substring(1));
            int id2 = Integer.parseInt(c2.getCommitId().substring(1));
            return Integer.compare(id1, id2); // oldest to newest for the graph
        });
        
        for (Branch b : branches.values()) {
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("%-10s: ", b.getName()));
            
            for (int i = 0; i < sortedCommits.size(); i++) {
                Commit c = sortedCommits.get(i);
                if (c.getBranchName().equals(b.getName())) {
                    // Check if there is another commit for this branch later
                    boolean hasNext = false;
                    for (int j = i + 1; j < sortedCommits.size(); j++) {
                        if (sortedCommits.get(j).getBranchName().equals(b.getName())) {
                            hasNext = true;
                            break;
                        }
                    }
                    if (hasNext) {
                        sb.append(String.format("%-8s", c.getCommitId() + " ->"));
                    } else {
                        sb.append(String.format("%-8s", c.getCommitId()));
                    }
                } else {
                    sb.append(String.format("%-8s", ""));
                }
            }
            System.out.println(sb.toString());
        }

        System.out.println("\n=========================================");
        System.out.println("             BRANCH CREATION INFO        ");
        System.out.println("=========================================");
        java.util.List<Branch> sortedBranches = new java.util.ArrayList<>(branches.values());
        sortedBranches.sort(java.util.Comparator.comparing(Branch::getCreatedAt));
        
        for (Branch b : sortedBranches) {
            if (b.getCreatedFrom() != null) {
                System.out.println("Branch '" + b.getName() + "' created from Commit " + b.getCreatedFrom().getCommitId());
            } else {
                System.out.println("Branch '" + b.getName() + "' created as root branch");
            }
            System.out.println("Created On: " + b.getFormattedCreatedAt());
            System.out.println();
        }

        System.out.println("=========================================");
        System.out.println("            DETAILED COMMIT HISTORY      ");
        System.out.println("=========================================");
        
        // Sort from latest to oldest for detailed history
        sortedCommits.sort((c1, c2) -> {
            int id1 = Integer.parseInt(c1.getCommitId().substring(1));
            int id2 = Integer.parseInt(c2.getCommitId().substring(1));
            return Integer.compare(id2, id1);
        });

        for (Commit c : sortedCommits) {
            System.out.println("---");
            System.out.printf("%-17s: %s%n", "Commit ID", c.getCommitId());
            System.out.printf("%-17s: %s%n", "Message", c.getMessage());
            System.out.printf("%-17s: %s%n", "Branch", c.getBranchName());
            if (c.getPreviousCommit() != null) {
                System.out.printf("%-17s: %s%n", "Parent Commit", c.getPreviousCommit().getCommitId());
            } else {
                System.out.printf("%-17s: %s%n", "Parent Commit", "None");
            }
            System.out.printf("%-17s: %s%n", "Type", c.getCommitType());
            if (c.getMergeSourceBranch() != null) {
                System.out.printf("%-17s: %s%n", "Merged From", c.getMergeSourceBranch());
            }
            System.out.printf("%-17s: %s%n", "Commit Date", c.getFormattedDate());
            System.out.printf("%-17s: %s%n", "Commit Time", c.getFormattedTime());
            System.out.printf("%-17s: %s%n", "Full Timestamp", c.getFormattedTimestamp());
            System.out.println("---------------------------------------");
            
            if ("Merge Commit".equals(c.getCommitType()) && c.getMergeSourceBranch() != null) {
                System.out.println("Merged branch '" + c.getMergeSourceBranch() + "' into '" + c.getBranchName() + "'");
                System.out.println("Created Merge Commit: " + c.getCommitId());
                System.out.println("Merged On: " + c.getFormattedTimestamp());
                System.out.println("---------------------------------------");
            }
        }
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
        Commit mergeCommit = new Commit(mergeMessage, activeHead, activeBranch.getName(), "Merge Commit", sourceBranchName);
        
        // Update head
        activeBranch.setHead(mergeCommit);
        System.out.println("Merge successful");
    }
    
    public String getActiveBranchName() {
        return activeBranch.getName();
    }
}
