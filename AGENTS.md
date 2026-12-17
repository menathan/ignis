# menathan/ignis

A fork of [Nystik-gh/ignis](https://github.com/Nystik-gh/ignis), kept to run an
audited Ignis with a few patches. Nothing is built or published from here: a
Mac builds the image from a pinned commit of this repo's `main`.

- `docs/audit.md` — the audit of upstream at the tag this fork started from,
  and the list of our patches. Every patch is named there.
- `apps/ignis-server/scripts/obsidian-sha256.txt` — the SHA-256 of each
  Obsidian download the image may take, one `<version> <sha256>` line each.
  The start script refuses any other download.

## Taking in an upstream release

1. Merge upstream's release tag into `main` once the release is 14 days old,
   with a merge commit, never a rebase.
2. Review the diff: read every change to `apps/ignis-server/`,
   `packages/server-core/`, the Dockerfile and `scripts/entrypoint.sh` in full;
   search the rest for new outside addresses and new `fetch`,
   `XMLHttpRequest` and `WebSocket` calls. Add what you find to
   `docs/audit.md`, and check each of our patches still holds.
3. When the release pins another Obsidian version (`IGNIS_OBSIDIAN_PIN` in the
   Dockerfile), add its line to `obsidian-sha256.txt`: GitHub's digest of
   `obsidian-<version>.asar.gz` on Obsidian's release, from
   `gh api repos/obsidianmd/obsidian-releases/releases/tags/v<version>`.
4. Push `main`.
5. Move the pin that builds the image to the merge commit.
