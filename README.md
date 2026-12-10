# Cloud Commander for Dopame OS

This port uses [Cloud Commander 19.25.1](https://github.com/coderaiser/cloudcmd) under the MIT license. See [LICENSE](LICENSE).

## Run and verify

Open the built application package with the Dopame OS app installer, confirm the installation, and launch Cloud Commander from the app launcher. It starts its Express and Socket.IO backend on the app's private Dopame channel. The two panels start in the app's own files directory. No separate service is required. For local development, run `bun install --frozen-lockfile` and `acdev dev`.

1. Press F7 to create a test directory. Double-click it in one panel and double-click `..` to return to its parent.
2. Use the context menu's New entry to create a text file. Use Rename to rename it and F8 to delete a test file.
3. Open different directories in the two panels. Select a test file and use F5 to copy it or F6 to move it. Check both panels after each operation.
4. Select a text file and press F4. Edit it, press Ctrl+S, and reopen it to check the saved text.
5. In the target panel, open the context menu, choose Upload and Browse, and select a local test file. Check the resulting name and contents. Close and reopen the app to check persistence.

## Dopame agent actions

Use fresh test names and a disposable text file for this sequence. Paths are relative to the application's private file tree, with a leading slash.

| Action | Example request to the Dopame agent | Expected result |
| --- | --- | --- |
| `list_directory` | List the contents of Cloud Commander's root directory. | The agent returns the entries in `/`. |
| `create_directory` | Create a folder named agent-review in Cloud Commander. | Refresh either panel to see `/agent-review`. |
| `save_text` | Replace the contents of `/agent-review/test.txt` with `Updated by Dopame`. | First create a disposable `test.txt` in that folder. After the call, open it with F4 and check the replacement text. The action is marked destructive because it overwrites file contents. |

All three actions were exercised locally with `acdev action`, including reading back saved text. Dopame OS agent review is pending.

## Port changes

The package includes the upstream templates, editor assets, and runtime dependencies. Bun patches correct two assignments in ext2fs and preserve Windows absolute paths in restafary. The console, terminal, cloud integrations, and configuration dialog are disabled for this local application.

Local verification used the Windows acdev runtime. A participant confirmed upload using the native file chooser. Installation on a clean Dopame OS environment is pending official review.

Codex assisted with implementation and verification.
