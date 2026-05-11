# MINI PROJECT REPORT

**PROJECT TITLE:**  
**CLI Git Version Control Simulator**

**Submitted By:**  
[Your Name / Roll Number]

**Submitted To:**  
[Professor's Name / Department]

**Course:**  
Master of Computer Applications (MCA)

---

## 1. Cover Page
*(This page can be centered and formatted with university logos when exporting to Word)*  
**CLI Git Version Control Simulator**  
A Mini Project Report submitted in partial fulfillment of the requirements for the degree of Master of Computer Applications.  
**Developed by:** [Your Name]  
**Department of Computer Science**  
**[University/College Name]**  
**[Academic Year]**

---

## 2. Certificate Page
**CERTIFICATE**  
This is to certify that the mini project entitled **"CLI Git Version Control Simulator"** is a bonafide work carried out by **[Your Name]**, under my supervision and guidance, in partial fulfillment of the requirements for the MCA program.  

**Signature of Guide:** ______________________  
**Date:** ______________________  

---

## 3. Acknowledgement
I would like to express my sincere gratitude to my project guide, **[Professor's Name]**, for their invaluable guidance, continuous support, and encouragement throughout this project. I also extend my thanks to the Department of Computer Science for providing the necessary resources to successfully complete this project.

---

## 4. Abstract
The **CLI Git Version Control Simulator** is a robust, Java-based command-line application that replicates the fundamental operations of the Git version control system. Developed using core Java Object-Oriented Programming (OOP) principles, the system allows users to create commits, initialize branches, switch between branches, and execute branch merges. A standout feature is its detailed commit history visualization, which dynamically generates a graph of commits and merges, complete with real-time timestamps using `java.time`. The project leverages advanced Java features including Generics, Collections, and Custom Exception Handling to deliver a professional and crash-resistant environment, demonstrating a deep understanding of software engineering and Java fundamentals.

---

## 5. Table of Contents
1. Introduction
2. Problem Definition
3. Existing System
4. Proposed System
5. Objectives of the Project
6. Scope of the Project
7. Functional Requirements
8. Non-Functional Requirements
9. System Design
10. Class Diagram Explanation
11. Flowchart
12. Module Description
13. OOP Concepts Used
14. Advanced Java Features Used
15. Exception Handling Strategy
16. Generics Implementation
17. File Handling / Data Storage
18. Sample Input and Output Screens
19. Testing and Validation
20. Advantages of the Project
21. Limitations
22. Future Enhancements
23. Conclusion
24. Viva Questions with Answers
25. Bibliography / References

---

## 6. Introduction
Version control systems are the backbone of modern software development, allowing multiple developers to collaborate without overwriting each other's work. This project aims to demystify how these complex systems operate internally by building a simplified, in-memory Git simulator from scratch. By interacting with a Command Line Interface (CLI), users can experience the lifecycle of branches and commits, gaining a fundamental understanding of repository management.

---

## 7. Problem Definition
Understanding the internal tree structure of version control systems (like Git) is often challenging for computer science students. While many know how to run Git commands, few understand how commits are chained using references, how branches act as moving pointers to commits, and how merge logic resolves divergent histories. There is a need for an educational tool that visibly models these operations using clean Java code.

---

## 8. Existing System
Existing solutions are either full-scale, production-ready systems like Git, Subversion, or Mercurial, which are too complex to study for basic OOP learning, or they are highly abstracted graphical tools that hide the underlying logic. There is a lack of intermediate, academic-level projects that bridge the gap between learning Java collections/OOP and understanding version control data structures.

---

## 9. Proposed System
The proposed system is a Java CLI Git Version Control Simulator. It strips away network protocols and file system hashing to focus purely on the **Data Structures and OOP modeling** of a repository. It implements a linked-list-like structure for commits and a pointer system for branches. The system provides immediate, visual CLI feedback, generating a dynamic commit graph that illustrates exactly how branches diverge and converge.

---

## 10. Objectives of the Project
* To accurately model Version Control concepts (Commits, Branches, Merges) using Java objects.
* To provide an interactive Command Line Interface for repository management.
* To implement complex history tracking that visually renders branch timelines and merge intersections.
* To enforce robust error handling using custom Java exceptions.
* To apply theoretical Java syllabus concepts (Generics, OOP, `java.time`) in a practical scenario.

---

## 11. Scope of the Project
The project is scoped as an in-memory repository simulator. It does not perform actual file I/O tracking or diffing of files. Instead, it tracks the metadata of the version history (Commit IDs, messages, branch associations, parent relationships, and precise timestamps). It is designed as an educational and demonstration tool for Java programming.

---

## 12. Functional Requirements
* **Commit Management:** Users must be able to create commits with messages.
* **Branch Management:** Users must be able to create new branches from the current commit state.
* **Branch Switching:** Users must be able to switch the active working branch.
* **Merging:** Users must be able to merge a target branch into the active branch, generating a merge commit.
* **History Visualization:** The system must render a visual graph of all commits, showing chronological alignment, branch origins, and merge paths.

---

## 13. Non-Functional Requirements
* **Performance:** Operations should be near-instantaneous (O(1) for branch switching, O(N) for history generation).
* **Usability:** The CLI must be highly readable, properly indented, and user-friendly.
* **Reliability:** The application must not crash on invalid inputs or unknown branch names.
* **Maintainability:** Code must be modular, adhering to SOLID principles.

---

## 14. System Design
The system architecture revolves around a central `Repository` which implements a generic `VersionControl` interface. The `Repository` manages a collection (HashMap) of `Branch` objects. Each `Branch` maintains a reference to its `head` `Commit`. `Commit` objects store recursive references to their `previousCommit`, effectively building a Directed Acyclic Graph (DAG) in memory.

---

## 15. Class Diagram Explanation
* **`VersionControl<T>` (Interface):** Defines the contract for version control operations (commit, branch, merge, history). It uses Generics `<T>` to allow flexible commit message types (used as `String` in implementation).
* **`Repository` (Class):** Implements `VersionControl<String>`. Holds the state of the system, including `activeBranch` and a `Map<String, Branch> branches`. Contains the core logic for traversing the commit tree to generate visual graphs.
* **`Branch` (Class):** Represents a development branch. Contains properties: `name`, `head` (current Commit), `createdFrom` (parent Commit at creation), and `createdAt` (Timestamp).
* **`Commit` (Class):** Represents a snapshot in time. Contains `commitId` (auto-incremented), `message`, `previousCommit` (reference to parent), `branchName`, `commitType` (Normal/Merge/Branch), and `timestamp`.
* **`Main` (Class):** Provides the CLI loop and `Scanner` implementation for user interaction.
* **`BranchNotFoundException` & `MergeConflictException` (Classes):** Custom exceptions extending `Exception` to handle domain-specific errors.

---

## 16. Flowchart
1. **Start** -> Initialize Repository (Creates 'main' branch).
2. **Display Menu** -> User selects option (1 to 6).
3. **If 1 (Commit):** Read message -> Create Commit object linked to current Head -> Update Branch Head.
4. **If 2 (Branch):** Read branch name -> Create Branch object pointing to current Head -> Add to Map.
5. **If 3 (Switch):** Read branch name -> Check if exists -> Update activeBranch.
6. **If 4 (History):** Traverse all branches -> Sort all commits by ID/Time -> Print formatted graphical tree -> Print detailed metadata.
7. **If 5 (Merge):** Read source branch -> Validate -> Create Merge Commit linking source and active branches.
8. **If 6 (Exit):** Terminate program.

---

## 17. Module Description
* **Core Module:** Manages the logical data structures (`Repository`). It dictates how commits are linked and how branch heads move.
* **Model Module:** Contains the plain old Java objects (POJOs) like `Commit` and `Branch`. They encapsulate the state and provide formatting methods for timestamps.
* **Exception Module:** Isolates custom error definitions to ensure clean failure states.
* **CLI/View Module:** (`Main.java` and `viewHistory` logic) Formats internal data into professional, human-readable terminal output.

---

## 18. OOP Concepts Used
* **Encapsulation:** All fields in `Commit` and `Branch` are `private` and accessed only via getter methods. The `Repository` hides the complexity of the `HashMap` from the `Main` class.
* **Abstraction:** The `VersionControl` interface hides the implementation details of how commits and branches are stored. `Main` interacts purely with these high-level methods.
* **Polymorphism:** The `Commit` class utilizes overloaded constructors (one for regular commits, one for merge commits that requires an additional `mergeSourceBranch` parameter).
* **Inheritance:** Custom exceptions (`BranchNotFoundException`, `MergeConflictException`) inherit from Java's base `Exception` class.

---

## 19. Advanced Java Features Used
* **Java Collections Framework:** Uses `HashMap` for O(1) branch retrieval, `HashSet` to gather unique commits from multiple branch timelines, and `ArrayList` with custom `Comparator` sorting for chronological graph generation.
* **`java.time` API:** Replaced legacy `Date` classes with `LocalDateTime` and `DateTimeFormatter` to securely and accurately track commit timestamps, formatting them professionally (e.g., `dd-MMM-yyyy hh:mm a`).
* **String Formatting:** Uses `String.format("%-17s", ...)` and `StringBuilder` extensively to create perfectly aligned, dynamic ASCII graphs in the terminal.

---

## 20. Exception Handling Strategy
The system uses checked custom exceptions to enforce domain rules securely:
* **`BranchNotFoundException`:** Thrown explicitly when a user attempts to switch to or merge a non-existent branch.
* **`MergeConflictException`:** Designed to halt a merge if conflicting states are detected (simulated in this environment), preventing data corruption.
* These are caught gracefully in the `Main` `switch-case` block, printing a user-friendly error message rather than a stack trace, ensuring the CLI does not crash.

---

## 21. Generics Implementation
The `VersionControl<T>` interface is generic. This architectural decision makes the system extensible. Currently, it is implemented as `VersionControl<String>` in `Repository` where the commit message is text. In the future, this allows the creation of a `BinaryRepository implements VersionControl<byte[]>` or `FileRepository implements VersionControl<FileSnapshot>` without altering the core interface structure.

---

## 22. File Handling / Data Storage
*Currently, the system is an In-Memory Simulator.* Data is transient and stored within RAM using Java Collections during the execution lifecycle. This fulfills the scope of the project, which is to model algorithmic structure rather than persist database states. 

*(Future Enhancement: Incorporating `ObjectOutputStream` to serialize the `Repository` state to a `.dat` file).*

---

## 23. Sample Input and Output Screens
**Output: Commit Graph Visualization**
```text
=========================================
          COMMIT GRAPH VISUALIZATION     
=========================================
feature   :                 C3                      
main      : C1 ->   C2 ->           C4 ->   C5      

=========================================
             BRANCH CREATION INFO        
=========================================
Branch 'main' created as root branch
Created On: 28-Apr-2026 06:41 PM

Branch 'feature' created from Commit C2
Created On: 28-Apr-2026 06:41 PM
```

**Output: Detailed History Block**
```text
---
Commit ID        : C5
Message          : Merge branch 'feature' into 'main'
Branch           : main
Parent Commit    : C4
Type             : Merge Commit
Merged From      : feature
Commit Date      : 28-Apr-2026
Commit Time      : 06:41 PM
Full Timestamp   : 28-Apr-2026 06:41 PM
---------------------------------------
Merged branch 'feature' into 'main'
Created Merge Commit: C5
Merged On: 28-Apr-2026 06:41 PM
---------------------------------------
```

---

## 24. Testing and Validation
* **Test Case 1 (Branch Switch):** Attempt to switch to branch `dev` before creating it. **Result:** Gracefully caught by `BranchNotFoundException`.
* **Test Case 2 (Chronological Sorting):** Commits made on `main`, then `feature`, then `main`. **Result:** `viewHistory()` accurately aligns `C1, C2, C4` on `main` and leaves empty padding for `C3` to maintain accurate chronological graphing.
* **Test Case 3 (Merge Parentage):** Merge `feature` into `main`. **Result:** The `mergeSourceBranch` is successfully tracked in the `Commit` object, explicitly printing merge details.

---

## 25. Advantages of the Project
* Highly visual and educational; demystifies Git architecture.
* Extremely fast and lightweight as it operates in-memory.
* Adheres strictly to Java OOP principles, making the codebase highly readable and maintainable.
* Provides a crash-proof user interface.

---

## 26. Limitations
* Data is not persisted across sessions (loss of data on exit).
* Does not perform actual diffing or staging of physical files on the hard drive.
* Cannot revert or checkout past commits (HEAD detachment is not supported yet).

---

## 27. Future Enhancements
* **File Serialization:** Save the `Repository` object to the local disk to preserve state across application restarts.
* **File Diffing:** Integrate actual file tracking by hashing file contents (using SHA-1) similar to real Git.
* **Checkout/Revert Logic:** Add functionality to revert to previous commits, altering the active branch's `head` pointer to a historical commit.

---

## 28. Conclusion
The **CLI Git Version Control Simulator** successfully translates the complex concepts of version control into a clean, educational Java application. By leveraging advanced Object-Oriented design, the system efficiently models a Directed Acyclic Graph (DAG) for commits and handles branching logic seamlessly. The custom CLI visualization effectively maps out chronological commit data, making it an excellent demonstration of Java Collections, interfaces, and logical tree traversal.

---

## 29. Viva Questions with Answers

**Q1: How are the commits linked in your project?**
**Answer:** They are linked using a self-referential class structure. Each `Commit` object has a property `Commit previousCommit`. This acts similarly to a linked list, forming a chain back to the root commit.

**Q2: Why did you use a HashMap for branches?**
**Answer:** A `HashMap` stores key-value pairs (Branch Name -> Branch Object). This provides O(1) time complexity for branch lookups, making switching branches (`repo.switchBranch()`) extremely efficient compared to searching through a List.

**Q3: How did you align the Commit Graph visualization horizontally?**
**Answer:** I collected all commits from all branches into a `HashSet` to ensure uniqueness, transferred them to an `ArrayList`, and sorted them chronologically by their ID. Then, for each branch, I iterate through the sorted global list. If the commit belongs to the current branch, I print it; if not, I print empty spaces (`String.format("%-8s", "")`), ensuring everything aligns perfectly.

**Q4: Explain the use of Generics in your project.**
**Answer:** I defined the core interface as `VersionControl<T>`. This allows the interface to be flexible regarding what a commit actually contains. My `Repository` implements it as `VersionControl<String>`, passing Strings as messages, but it guarantees the architecture can be reused for other data types without rewriting the interface.

**Q5: How does your Custom Exception work?**
**Answer:** I created classes like `BranchNotFoundException` that `extends Exception`. In `Repository.java`, if a branch doesn't exist in the Map, I use the `throw` keyword to trigger the exception. This forces the `Main` class to handle it using a `try-catch` block, separating business logic from error handling.

---

## 30. Bibliography / References
1. Schildt, Herbert. *Java: The Complete Reference*. McGraw-Hill Education.
2. Oracle Java SE Documentation - `java.util.Collections`, `java.time.LocalDateTime`.
3. Chacon, Scott, and Ben Straub. *Pro Git*. Apress. (For conceptual understanding of Git's branch pointers and DAG logic).
4. StackOverflow & GeeksforGeeks for specific Java string padding (`String.format`) techniques.

---
*End of Document*
