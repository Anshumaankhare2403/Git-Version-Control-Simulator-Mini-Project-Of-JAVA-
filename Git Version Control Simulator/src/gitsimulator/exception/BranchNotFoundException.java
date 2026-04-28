package gitsimulator.exception;

/**
 * Custom exception thrown when a requested branch is not found.
 */
public class BranchNotFoundException extends Exception {
    public BranchNotFoundException(String message) {
        super(message);
    }
}
