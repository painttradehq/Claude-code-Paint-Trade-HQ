# Round C22 — verdict: ACCEPTED (28 Dec 2026)

Read from GitHub main 1ed024a (round's last commit 6d8be22, 22 Dec).

- Code: only `backend/content/legal/crew-notice.md` (the four changes, word for word; 1.1-draft, 22 December 2026) and `test_09` in `backend/tests/test_crew_signup_audit.py`. The saved spec is byte-for-byte what was sent. The new words are in the committed picture.
- Agent's count: 35 passed, 0 failed (not re-run by me).
- Now agent-tested at both sizes: the whole joining form then no gate, and "No connection. Try again." Both were Unverified in C21.
- Outside the brief, reported by the agent: it removed 46 stored test pictures from that day's runs whose business no longer exists. The test tear-down leaves such pictures behind; fix is in `backend/tests/seed.py` (parked).
- Still untested: real phones.
