package gitsimulator;

import gitsimulator.core.Repository;
import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;

import java.util.Scanner;

/**
 * Main class providing a CLI for the Git Version Control Simulator.
 */
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Repository repo = new Repository();
        boolean running = true;

        System.out.println("=========================================");
        System.out.println("      Git Version Control Simulator      ");
        System.out.println("=========================================");

        while (running) {
            System.out.println("\n--- Current Branch: [" + repo.getActiveBranchName() + "] ---");
            System.out.println("1. Commit");
            System.out.println("2. Create Branch");
            System.out.println("3. Switch Branch");
            System.out.println("4. View History");
            System.out.println("5. Merge Branch");
            System.out.println("6. Exit");
            System.out.print("Select an option: ");

            String choice = scanner.nextLine();

            switch (choice) {
                case "1":
                    System.out.print("Enter commit message: ");
                    String message = scanner.nextLine();
                    if (!message.trim().isEmpty()) {
                        repo.commit(message);
                    } else {
                        System.out.println("Commit message cannot be empty.");
                    }
                    break;
                case "2":
                    System.out.print("Enter new branch name: ");
                    String newBranch = scanner.nextLine();
                    if (!newBranch.trim().isEmpty()) {
                        repo.createBranch(newBranch);
                    } else {
                        System.out.println("Branch name cannot be empty.");
                    }
                    break;
                case "3":
                    System.out.print("Enter branch name to switch to: ");
                    String switchBranch = scanner.nextLine();
                    try {
                        repo.switchBranch(switchBranch);
                    } catch (BranchNotFoundException e) {
                        System.out.println("Exception: " + e.getMessage());
                    }
                    break;
                case "4":
                    repo.viewHistory();
                    break;
                case "5":
                    System.out.print("Enter branch name to merge into current branch: ");
                    String mergeBranch = scanner.nextLine();
                    try {
                        repo.merge(mergeBranch);
                    } catch (BranchNotFoundException | MergeConflictException e) {
                        System.out.println("Exception: " + e.getMessage());
                    }
                    break;
                case "6":
                    running = false;
                    System.out.println("Exiting Simulator...");
                    break;
                default:
                    System.out.println("Invalid option. Try again.");
            }
        }
        
        scanner.close();
    }
}
