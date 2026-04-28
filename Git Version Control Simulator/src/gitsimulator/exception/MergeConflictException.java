package gitsimulator.exception;

/**
 * Custom exception thrown when a merge conflict occurs.
 */
public class MergeConflictException extends Exception {
    public MergeConflictException(String message) {
        super(message);
    }
}
