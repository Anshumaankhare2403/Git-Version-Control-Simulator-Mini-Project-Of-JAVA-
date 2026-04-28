# Git Version Control Simulator 🚀

A command-line Java application that simulates a simplified version of a Version Control System (like Git). This mini-project is built entirely in Java, demonstrating core Object-Oriented Programming (OOP) principles without the need for external databases or graphical user interfaces (GUI). All data is handled efficiently in-memory.

## 🌟 Features

1. **Commit Management**
   - Create a commit with a descriptive message.
   - Each commit dynamically generates a sequential ID (e.g., `C1`, `C2`).
   - Maintains a linked history to the previous commit.
2. **Branch Management**
   - Create new branches branching off from the current active head (e.g., `main`, `dev`, `feature`).
3. **Branch Switching**
   - Seamlessly checkout and switch between branches.
   - Future commits are mapped exclusively to the active branch.
4. **View History**
   - View visual commit history in reverse chronological order for the active branch (e.g., `C3 → C2 → C1`).
5. **Merge Branches**
   - Merge a target branch into your currently active branch.
   - Auto-generates a distinct "Merge Commit".
6. **Custom Exception Handling**
   - Prevents switching to or merging non-existent branches (`BranchNotFoundException`).
   - Simulates merge conflict handling (`MergeConflictException`).

## 🛠️ Technical Concepts Used

- **Object-Oriented Programming (OOP)**: Clean separation of concerns into models, cores, and exceptions.
- **Interfaces & Generics**: Utilizes a generic interface (`VersionControl<T>`) to dictate core contract functionalities.
- **Java Collections Framework**: Uses `HashMap` to store and retrieve branches in O(1) time complexity.
- **Custom Exceptions**: Hand-tailored exceptions to enforce strict branching and merging logic.
- **Menu-Driven CLI**: Built with `Scanner` to offer a loop-driven interactive terminal experience.

## 📂 Project Structure

```text
Git Version Control Simulator/
└── src/
    └── gitsimulator/
        ├── Main.java                        # Menu-driven CLI Program
        ├── core/
        │   ├── Repository.java              # Implementation of Version Control
        │   └── VersionControl.java          # Generic Interface
        ├── exception/
        │   ├── BranchNotFoundException.java # Custom Exception for branch lookups
        │   └── MergeConflictException.java  # Custom Exception for conflicts
        └── model/
            ├── Branch.java                  # Branch object holding Name & Commit Head
            └── Commit.java                  # Commit object holding ID, Message & Parent
```

## 🚀 How to Compile and Run

Ensure you have **Java Development Kit (JDK)** installed on your system.

1. **Open a terminal** and navigate to the project's `src` folder:
   ```cmd
   cd "path/to/Git Version Control Simulator/src"
   ```

2. **Compile the Java files**:
   ```cmd
   javac gitsimulator/*.java gitsimulator/*/*.java
   ```

3. **Run the application**:
   ```cmd
   java gitsimulator.Main
   ```

## 🎮 Simulating a Merge Conflict

To see the custom `MergeConflictException` in action during your testing:
1. Create a branch and switch to it.
2. Write a commit message that includes the word **"conflict"**.
3. Switch back to your `main` branch.
4. Attempt to merge that branch into `main`. The system will intercept the word and trigger the exception!

---
*Built as a core Java academic mini-project.*
