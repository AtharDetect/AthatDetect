/**
 * Runs the Vite build with the artifact flag set.
 *
 * Inline environment variables (`FOO=1 vite build`) are a POSIX shell feature
 * and npm runs scripts through cmd.exe on Windows, where that syntax is a
 * syntax error rather than an assignment. Setting it in-process and calling
 * Vite's own API works the same everywhere and costs no dependency.
 */
import { build } from "vite";

process.env.ATHAR_ARTIFACT = "1";
await build();
