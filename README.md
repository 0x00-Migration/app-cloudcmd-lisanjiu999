# Cloud Commander for Dopame OS

This port uses [Cloud Commander 19.25.1](https://github.com/coderaiser/cloudcmd) under the MIT license. See [LICENSE](LICENSE).

## Run and verify

Install the package produced by the GitHub Actions build and open Cloud Commander. It starts its Express and Socket.IO backend on the app's private Dopame channel. The two panels start in the app's own files directory. No separate service is required. For local development, run `bun install --frozen-lockfile` and `acdev dev`.

1. Press F7 to create a test directory. Double-click it in one panel and double-click `..` to return to its parent.
2. Use the context menu's New entry to create a text file. Use Rename to rename it and F8 to delete a test file.
3. Open different directories in the two panels. Select a test file and use F5 to copy it or F6 to move it. Check both panels after each operation.
4. Select a text file and press F4. Edit it, press Ctrl+S, and reopen it to check the saved text.
5. In the target panel, open the context menu, choose Upload and Browse, and select a local test file. Check the resulting name and contents. Close and reopen the app to check persistence.

## Port changes

The package includes the upstream templates, editor assets, and runtime dependencies. Bun patches correct two assignments in ext2fs and preserve Windows absolute paths in restafary. The console, terminal, cloud integrations, and configuration dialog are disabled for this local application.

Local verification used the Windows acdev runtime. The native file chooser and a clean Dopame OS installation still need end-to-end verification. The upload endpoint was checked with test data.

Codex assisted with implementation and verification.
