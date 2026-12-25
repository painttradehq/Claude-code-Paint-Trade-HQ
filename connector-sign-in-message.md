# The connector: each person connects with their own Paint Trade HQ login — SENT 25 Dec on Josh's "do b" (lock kept)

Josh, 25 Dec: "i think having the conectore for from claude to pthq is great but this has so much extra stuff. can we just make the conector?" and "and each person can use thire log in to conect". The simple version: Connect in Claude → the app's sign-in → back in Claude. There's no Allow screen, no list in Settings, no Disconnect buttons and no prototype. Josh's current key connector stays as it is. Checked at `47578f2`.

Why it's needed: today the connector (`routes/mcp_server.py`) has one key (`MCP_API_KEY`) and one business (`MCP_OWNER_ADMIN_ID`). Whoever holds the key gets in as Josh. On a Claude Team plan only the Team's Owner can add a custom connector, it shows for every member, and Claude can't limit it to some members (Anthropic's docs, read 25 Dec). With sign-in, everyone in a Team sees it but only people with a Paint Trade HQ login get in, each as themselves.

---

## The message for Emergent

# The connector: each person connects with their own Paint Trade HQ login

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No stored row is rewritten.**
- **Do not run the whole suite.**
- **Never git stash.**
- **No key, secret, token, password or admin id in any reply or the report.**
- **The app is used by other businesses too.** Each person reaches only their own business.
- **No Stripe of any kind in this round.** The preview's settings may now hold live Stripe values, so don't call Stripe and never press Connect Stripe in the preview.

**Today:** `routes/mcp_server.py` (`/api/mcp`) lets one key in (`MCP_API_KEY`, as `Authorization: Bearer` or `X-API-Key`) and runs every call as one owner (`MCP_OWNER_ADMIN_ID`, built in `_owner_admin()` like `auth.get_current_user` builds an owner). The tools are in `services/connector_tools.py`, and each call writes an `ai_tool_audit` row with `via: "connector"`.

**Josh wants the simple version:**
1. In Claude, a person adds or opens the Paint Trade HQ connector and presses **Connect**.
2. The app's own sign-in opens. They sign in with **their own** Paint Trade HQ login and land back in Claude, connected.
3. From then on Claude works **as that person, in their own business**, with exactly what their login is allowed to do in the app.

Leave out: an Allow screen, a list in Settings, Disconnect buttons, new settings and any other screen.

## Part 1 — sign-in the way Claude's custom connectors expect (server)

Follow Anthropic's current requirements for a custom connector that signs in. Check them against Anthropic's own documentation at build time and note any difference in the report. The requirements, as read on 10 Nov:
1. **Discovery:** a call to `/api/mcp` with no valid token answers `401` with `WWW-Authenticate: Bearer resource_metadata="…"`. Serve the protected-resource metadata (RFC 9728), whose `resource` is exactly the connector's address, and the authorization-server metadata (RFC 8414) at `/.well-known/…`.
2. **Claude identifies itself** by Dynamic Client Registration (RFC 7591) or by Claude's Client ID Metadata Document. Support what Claude currently uses.
3. **Authorization code with PKCE (S256)**, always.
4. **Redirects go only to Claude's own addresses:** `https://claude.ai/api/mcp/auth_callback`, plus loopback `http://localhost:*` and `http://127.0.0.1:*` for Claude Code, and any other callback Anthropic documents for its apps. Refuse every other redirect. This is what makes it safe to have no Allow screen: a code only ever goes back to Claude.
5. **Token endpoint:** form-encoded, proper OAuth errors (`invalid_grant`, …). Short-lived access tokens (about an hour) and **rotating refresh tokens**. Store only hashes of tokens and codes. Discovery, registration and token answers within 10 seconds.
6. **Your call on the exact standards details, within the above.** Say what you chose in the report.

## Part 2 — the sign-in page

1. A plain page in the look of the app's **admin sign-in** (`app/admin/login.tsx` or a server-rendered copy of its look; your call), with one line on top: **"Sign in to connect Claude to Paint Trade HQ."**
2. It uses the **same checks as the app's admin sign-in** (`server.py` `/admin/login`): password, lock-outs, wrong-attempt limits, anything else that sign-in already does.
3. **Who can connect:** admin logins only — the owner and team admins. **A crew login can't connect.** It sees "Crew logins can't connect Claude." (Josh's rule: no AI for the crew.)
4. It asks for the password every time someone connects, never reusing an open app session silently.
5. After a successful sign-in it sends the person straight back to Claude. No Allow screen.

## Part 3 — every call runs as that person

1. For a sign-in token, build **that person's** principal exactly as `auth.get_current_user` builds it for them: an owner as owner, a team admin with **their own `access`** and `tenant_id`. Then run the same tools through the same route functions. A team admin without, say, invoices access gets the same refusal as in the app.
2. **On every call, check the person again:** still an admin of that business, not locked or deleted, and no password change since the token was issued. Otherwise answer `401`, so Claude asks them to connect again. Removing someone from the app, locking them or resetting their password therefore ends their connection with no screen.
3. **Isolation:** a token reaches only its own business. One business's token never sees another business's data.
4. **Audit:** no change. The existing `ai_tool_audit` row stays exactly as it is today; nothing is added to it.
5. Rate limit per token, as today.
6. **`_instructions`** names the person's business.

## Part 4 — Josh's key stays

The existing key path (`MCP_API_KEY` + `MCP_OWNER_ADMIN_ID`) keeps working exactly as today: a bearer that equals the key is the owner path. Every other bearer is treated as a sign-in token. Existing connector tests pass unchanged.

## Checks

In-process, through the dry-run server, TS_ only, with two TS_ businesses (A and B), A's owner, A's team admin with limited access, and A's crew member. Restart the preview's front end before any on-screen check. No CSS keyed on data-testid, no `!important`, no `:has()`.

1. **Discovery:** an unauthenticated `/api/mcp` call answers `401` with `resource_metadata`; both metadata documents are served and correct; registration (or the metadata document) works.
2. **Sign-in:** authorize → the sign-in page → A's owner signs in → code → token with PKCE → `initialize`, `tools/list` and one read and one write `tools/call` as A's owner.
3. **Access:** A's team admin connects; a tool outside their access is refused exactly as in the app; one inside it works.
4. **Crew:** A's crew member can't connect.
5. **Refusals:** a wrong redirect address, a missing or wrong PKCE verifier, and a used or expired code are all refused.
6. **Refresh** rotates, and the old refresh token stops working.
7. **Ending access:** after A's team admin's password is changed, their token answers `401`. Same after they're removed or locked.
8. **Isolation:** A's token never sees B's data.
9. **Josh's key path:** unchanged; existing connector test files pass.
10. **On screen at 1440 and 390:** the sign-in page and its crew message. Other pages must not change by a pixel. "Before" pictures come from a git worktree.

A real Claude session can't reach the preview from here, so say so in the report. Josh tries it himself after Publish.

## What's new

Draft line (do not publish): **"Claude connector: add Paint Trade HQ as a connector in Claude and sign in with your own Paint Trade HQ login — Claude then works in your business with what your login allows."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

- This round only — nothing from your own suggestion list.
- No notices or banners.
- Report: `memory/reports/connector-sign-in-report.md`, including the exact steps Josh follows to connect (claude.ai, and Claude Code).
- Save to GitHub and Publish are Josh's clicks.
