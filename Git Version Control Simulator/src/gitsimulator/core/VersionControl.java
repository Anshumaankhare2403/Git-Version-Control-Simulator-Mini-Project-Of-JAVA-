package gitsimulator.core;

import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;

/**
 * Generic interface defining the core functionalities of a Version Control System.
 * @param <T> The type of the commit message.
 */
public interface VersionControl<T> {
    void commit(T message);
    void createBranch(String branchName);
    void switchBranch(String branchName) throws BranchNotFoundException;
    void viewHistory();
    void merge(String sourceBranchName) throws BranchNotFoundException, MergeConflictException;
}
