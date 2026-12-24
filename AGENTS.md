# تعليمات لأي مساعد برمجة (ChatGPT / Codex وغيرهم)

ابدأ بـ[`docs/HANDOFF.md`](docs/HANDOFF.md)، وبعده [`CLAUDE.md`](CLAUDE.md) (قواعد المشروع كلها، ومش لـClaude بس)، وبعده [`TODO.md`](TODO.md).

**Rules that always apply**
- Work on branch `claude/gracious-pascal-p3rh50`, not `main`. Pushing to `main` or `test/**` starts a build: never do it without Islam's explicit approval (docs-only commits on `main` must contain `[skip ci]`).
- Never publish to Google Play, deploy `firestore.rules`, force-push, or delete branches.
- Never write secrets in code or commits. Never write religious text from memory. Never alter Quran text or fonts.
- Prove a bug with a failing test, make the smallest fix, keep the test in `tools/`. Say plainly what was not tested on a real phone.
- `www/index.html` is over 8,000 lines: use `bash tools/map.sh`, do not read it whole.
- Speak to Islam in simple Egyptian Arabic (masculine). All text shown in the app is formal Arabic.
