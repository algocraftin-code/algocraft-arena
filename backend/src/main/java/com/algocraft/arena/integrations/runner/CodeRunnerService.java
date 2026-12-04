package com.algocraft.arena.integrations.runner;

import com.algocraft.arena.common.error.BadRequestException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;

/**
 * Isolated local process runner for Java, JavaScript (Node), and Python solutions.
 * Runs each submission inside a temporary directory with strict wall-clock timeouts.
 */
@Service
public class CodeRunnerService {

    private static final long TIMEOUT_SECONDS = 4L;

    public ExecutionResult execute(String language, String sourceCode, String stdinInput) {
        String lang = language == null ? "" : language.strip().toLowerCase();
        if (!List.of("java", "javascript", "python").contains(lang)) {
            throw new BadRequestException("Unsupported language '" + language + "'. Use java, javascript, or python.");
        }

        Path workDir = null;
        long startNanos = System.nanoTime();
        try {
            workDir = Files.createTempDirectory("algocraft-run-");
            return switch (lang) {
                case "java" -> runJava(workDir, sourceCode, stdinInput, startNanos);
                case "javascript" -> runScript(resolveBinary("node"), "solution.mjs", workDir, sourceCode, stdinInput, startNanos);
                case "python" -> runScript(resolveBinary("python3"), "solution.py", workDir, sourceCode, stdinInput, startNanos);
                default -> throw new BadRequestException("Unsupported language: " + lang);
            };
        } catch (IOException ex) {
            return new ExecutionResult("RUNTIME_ERROR", "", ex.getMessage(), elapsedMs(startNanos));
        } finally {
            deleteQuietly(workDir);
        }
    }

    private ExecutionResult runJava(Path workDir, String sourceCode, String stdinInput, long startNanos)
            throws IOException {
        Path mainFile = workDir.resolve("Main.java");
        Files.writeString(mainFile, sourceCode, StandardCharsets.UTF_8);

        String javacBin = resolveBinary("javac");
        ExecOutput compile = runProcess(List.of(javacBin, mainFile.toString()), workDir, "");
        if (compile.timedOut()) {
            return new ExecutionResult("TIME_LIMIT_EXCEEDED", "", "Compilation timed out", elapsedMs(startNanos));
        }
        if (compile.exitCode() != 0) {
            return new ExecutionResult("COMPILE_ERROR", compile.stdout(), compile.stderr(), elapsedMs(startNanos));
        }

        String javaBin = resolveBinary("java");
        ExecOutput run = runProcess(List.of(javaBin, "-Xmx128m", "-cp", workDir.toString(), "Main"), workDir, stdinInput);
        return toResult(run, startNanos);
    }

    private ExecutionResult runScript(
            String bin, String filename, Path workDir, String sourceCode, String stdinInput, long startNanos)
            throws IOException {
        Path script = workDir.resolve(filename);
        Files.writeString(script, sourceCode, StandardCharsets.UTF_8);
        ExecOutput run = runProcess(List.of(bin, script.toString()), workDir, stdinInput);
        return toResult(run, startNanos);
    }

    private static ExecutionResult toResult(ExecOutput out, long startNanos) {
        long ms = elapsedMs(startNanos);
        if (out.timedOut()) {
            return new ExecutionResult("TIME_LIMIT_EXCEEDED", out.stdout(), "Execution timed out (>4s)", ms);
        }
        if (out.exitCode() != 0) {
            return new ExecutionResult("RUNTIME_ERROR", out.stdout(), out.stderr(), ms);
        }
        return new ExecutionResult("OK", out.stdout().strip(), out.stderr().strip(), ms);
    }

    private static ExecOutput runProcess(List<String> command, Path workDir, String stdin) throws IOException {
        ProcessBuilder pb = new ProcessBuilder(command);
        pb.directory(workDir.toFile());
        Process proc = pb.start();
        if (stdin != null && !stdin.isEmpty()) {
            proc.getOutputStream().write(stdin.getBytes(StandardCharsets.UTF_8));
        }
        proc.getOutputStream().close();

        try {
            boolean finished = proc.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            if (!finished) {
                proc.destroyForcibly();
                return new ExecOutput(-1, "", "", true);
            }
            String stdout = new String(proc.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            String stderr = new String(proc.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
            return new ExecOutput(proc.exitValue(), stdout, stderr, false);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            proc.destroyForcibly();
            return new ExecOutput(-1, "", "Interrupted", true);
        }
    }

    private static String resolveBinary(String name) {
        if ("javac".equals(name) || "java".equals(name)) {
            Path localJdk = Path.of("/Users/anushka/Documents/AlgoCraft/.tools/jdk21/bin", name);
            if (Files.isExecutable(localJdk)) return localJdk.toString();
            String javaHome = System.getenv("JAVA_HOME");
            if (javaHome != null && !javaHome.isBlank()) {
                Path homeBin = Path.of(javaHome, "bin", name);
                if (Files.isExecutable(homeBin)) return homeBin.toString();
            }
        }
        if ("node".equals(name)) {
            Path localNode = Path.of("/Users/anushka/Documents/viral studio/.tools/node/bin/node");
            if (Files.isExecutable(localNode)) return localNode.toString();
        }
        return name;
    }

    private static long elapsedMs(long startNanos) {
        return Math.max(1L, (System.nanoTime() - startNanos) / 1_000_000L);
    }

    private static void deleteQuietly(Path dir) {
        if (dir == null || !Files.exists(dir)) return;
        try (Stream<Path> walk = Files.walk(dir)) {
            walk.sorted(Comparator.reverseOrder()).forEach(path -> {
                try {
                    Files.deleteIfExists(path);
                } catch (IOException ignored) {
                }
            });
        } catch (IOException ignored) {
        }
    }

    private record ExecOutput(int exitCode, String stdout, String stderr, boolean timedOut) {}

    public record ExecutionResult(String status, String stdout, String stderr, long runtimeMs) {}
}
