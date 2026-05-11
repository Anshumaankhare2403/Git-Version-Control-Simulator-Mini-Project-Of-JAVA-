package gitsimulator.core;

import com.fasterxml.jackson.databind.ObjectMapper;
import gitsimulator.exception.BranchNotFoundException;
import gitsimulator.exception.MergeConflictException;
import gitsimulator.model.Branch;
import gitsimulator.model.Commit;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class Repository {
    private final String REPO_PATH = "test-repo";
    private final String GIT_DIR = REPO_PATH + "/.gitsimulator";
    private final String COMMITS_DIR = GIT_DIR + "/commits";
    private final String BRANCHES_DIR = GIT_DIR + "/branches";
    private final String STAGING_DIR = GIT_DIR + "/staging";
    private final String METADATA_DIR = GIT_DIR + "/metadata";
    
    private final ObjectMapper mapper = new ObjectMapper();

    public Repository() {
        initRepo();
    }

    public void initRepo() {
        try {
            Files.createDirectories(Paths.get(COMMITS_DIR));
            Files.createDirectories(Paths.get(BRANCHES_DIR));
            Files.createDirectories(Paths.get(STAGING_DIR));
            Files.createDirectories(Paths.get(METADATA_DIR));
            
            File activeBranchFile = new File(METADATA_DIR + "/HEAD");
            if (!activeBranchFile.exists()) {
                Files.write(activeBranchFile.toPath(), "main".getBytes());
                Branch main = new Branch("main", null, null);
                saveBranch(main);
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    private String generateHexHash() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 7);
    }

    public String getActiveBranchName() {
        try {
            return new String(Files.readAllBytes(Paths.get(METADATA_DIR + "/HEAD"))).trim();
        } catch (IOException e) {
            return "main";
        }
    }

    private void setActiveBranchName(String branchName) throws IOException {
        Files.write(Paths.get(METADATA_DIR + "/HEAD"), branchName.getBytes());
    }

    public Branch getBranch(String name) {
        File file = new File(BRANCHES_DIR + "/" + name + ".json");
        if (!file.exists()) return null;
        try {
            return mapper.readValue(file, Branch.class);
        } catch (IOException e) {
            return null;
        }
    }

    public void saveBranch(Branch branch) {
        try {
            mapper.writeValue(new File(BRANCHES_DIR + "/" + branch.getName() + ".json"), branch);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public Commit getCommit(String id) {
        if (id == null) return null;
        File file = new File(COMMITS_DIR + "/" + id + "/metadata.json");
        if (!file.exists()) return null;
        try {
            return mapper.readValue(file, Commit.class);
        } catch (IOException e) {
            return null;
        }
    }

    public void saveCommit(Commit commit) {
        try {
            File commitDir = new File(COMMITS_DIR + "/" + commit.getCommitId());
            if (!commitDir.exists()) commitDir.mkdirs();
            mapper.writeValue(new File(commitDir, "metadata.json"), commit);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public Map<String, Branch> getBranches() {
        Map<String, Branch> map = new HashMap<>();
        File[] files = new File(BRANCHES_DIR).listFiles((dir, name) -> name.endsWith(".json"));
        if (files != null) {
            for (File f : files) {
                try {
                    Branch b = mapper.readValue(f, Branch.class);
                    map.put(b.getName(), b);
                } catch (IOException ignored) {}
            }
        }
        return map;
    }

    public List<Commit> getAllCommits() {
        List<Commit> list = new ArrayList<>();
        File[] dirs = new File(COMMITS_DIR).listFiles(File::isDirectory);
        if (dirs != null) {
            for (File d : dirs) {
                try {
                    Commit c = mapper.readValue(new File(d, "metadata.json"), Commit.class);
                    list.add(c);
                } catch (IOException ignored) {}
            }
        }
        return list;
    }

    public void stageFile(MultipartFile file) throws IOException {
        Files.createDirectories(Paths.get(STAGING_DIR));
        Path dest = Paths.get(STAGING_DIR, file.getOriginalFilename());
        file.transferTo(dest.toFile());
    }

    public List<String> getStagedFiles() {
        File[] files = new File(STAGING_DIR).listFiles();
        return files == null ? new ArrayList<>() : Arrays.stream(files).map(File::getName).collect(Collectors.toList());
    }

    public void commit(String message, String author) throws IOException {
        String branchName = getActiveBranchName();
        Branch branch = getBranch(branchName);
        if (branch == null) throw new RuntimeException("Branch not found");

        String commitId = generateHexHash();
        Commit parent = getCommit(branch.getHeadCommitId());
        
        List<String> filesInCommit = new ArrayList<>();
        
        File commitFilesDir = new File(COMMITS_DIR + "/" + commitId + "/files");
        commitFilesDir.mkdirs();

        if (parent != null) {
            File parentFilesDir = new File(COMMITS_DIR + "/" + parent.getCommitId() + "/files");
            if (parentFilesDir.exists() && parentFilesDir.listFiles() != null) {
                for (File f : parentFilesDir.listFiles()) {
                    Files.copy(f.toPath(), Paths.get(commitFilesDir.getPath(), f.getName()), StandardCopyOption.REPLACE_EXISTING);
                    filesInCommit.add(f.getName());
                }
            }
        }

        File[] stagedFiles = new File(STAGING_DIR).listFiles();
        if (stagedFiles != null) {
            for (File f : stagedFiles) {
                Files.copy(f.toPath(), Paths.get(commitFilesDir.getPath(), f.getName()), StandardCopyOption.REPLACE_EXISTING);
                if (!filesInCommit.contains(f.getName())) {
                    filesInCommit.add(f.getName());
                }
                f.delete();
            }
        }

        String type = branchName.equals("main") ? "Normal" : "Branch Commit";
        Commit newCommit = new Commit(commitId, message, author, parent != null ? parent.getCommitId() : null, branchName, type, filesInCommit);
        
        saveCommit(newCommit);
        
        branch.setHeadCommitId(commitId);
        saveBranch(branch);
    }

    public void createBranch(String branchName) {
        if (getBranch(branchName) != null) {
            throw new RuntimeException("Branch '" + branchName + "' already exists.");
        }
        String activeName = getActiveBranchName();
        Branch activeBranch = getBranch(activeName);
        
        Branch newBranch = new Branch(branchName, activeBranch.getHeadCommitId(), activeBranch.getHeadCommitId());
        saveBranch(newBranch);
    }

    public void switchBranch(String branchName) throws BranchNotFoundException, IOException {
        Branch target = getBranch(branchName);
        if (target == null) {
            throw new BranchNotFoundException("Branch '" + branchName + "' does not exist");
        }
        setActiveBranchName(branchName);
        checkoutCommit(target.getHeadCommitId());
    }

    public void checkoutCommit(String commitId) throws IOException {
        File repoDir = new File(REPO_PATH);
        File[] workspaceFiles = repoDir.listFiles((dir, name) -> !name.equals(".gitsimulator"));
        if (workspaceFiles != null) {
            for (File f : workspaceFiles) {
                f.delete();
            }
        }

        if (commitId != null) {
            File commitFilesDir = new File(COMMITS_DIR + "/" + commitId + "/files");
            if (commitFilesDir.exists() && commitFilesDir.listFiles() != null) {
                for (File f : commitFilesDir.listFiles()) {
                    Files.copy(f.toPath(), Paths.get(REPO_PATH, f.getName()), StandardCopyOption.REPLACE_EXISTING);
                }
            }
        }
    }

    public void merge(String sourceBranchName) throws BranchNotFoundException, MergeConflictException, IOException {
        Branch sourceBranch = getBranch(sourceBranchName);
        if (sourceBranch == null) {
            throw new BranchNotFoundException("Branch '" + sourceBranchName + "' does not exist");
        }
        
        String activeName = getActiveBranchName();
        Branch activeBranch = getBranch(activeName);

        Commit sourceHead = getCommit(sourceBranch.getHeadCommitId());
        Commit activeHead = getCommit(activeBranch.getHeadCommitId());

        if (sourceHead == null) {
            throw new RuntimeException("Nothing to merge.");
        }

        if (activeHead != null && sourceHead.getMessage().toLowerCase().contains("conflict")) {
            throw new MergeConflictException("Merge conflict detected!");
        }

        String commitId = generateHexHash();
        String mergeMessage = "Merge branch '" + sourceBranchName + "' into '" + activeName + "'";
        
        List<String> combinedFiles = new ArrayList<>();
        File commitFilesDir = new File(COMMITS_DIR + "/" + commitId + "/files");
        commitFilesDir.mkdirs();

        if (activeHead != null) {
            File activeFilesDir = new File(COMMITS_DIR + "/" + activeHead.getCommitId() + "/files");
            if (activeFilesDir.exists() && activeFilesDir.listFiles() != null) {
                for (File f : activeFilesDir.listFiles()) {
                    Files.copy(f.toPath(), Paths.get(commitFilesDir.getPath(), f.getName()), StandardCopyOption.REPLACE_EXISTING);
                    combinedFiles.add(f.getName());
                }
            }
        }

        File sourceFilesDir = new File(COMMITS_DIR + "/" + sourceHead.getCommitId() + "/files");
        if (sourceFilesDir.exists() && sourceFilesDir.listFiles() != null) {
            for (File f : sourceFilesDir.listFiles()) {
                Files.copy(f.toPath(), Paths.get(commitFilesDir.getPath(), f.getName()), StandardCopyOption.REPLACE_EXISTING);
                if (!combinedFiles.contains(f.getName())) combinedFiles.add(f.getName());
            }
        }

        Commit mergeCommit = new Commit(commitId, mergeMessage, "Auto-Merge", activeBranch.getHeadCommitId(), activeName, "Merge Commit", combinedFiles, sourceBranchName);
        saveCommit(mergeCommit);
        
        activeBranch.setHeadCommitId(commitId);
        saveBranch(activeBranch);
        
        checkoutCommit(commitId);
    }
}
