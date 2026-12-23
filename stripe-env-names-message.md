# Two empty setting names for invoice payments — SENT 23 Dec on Josh's "yes please ask emergent to give it"

Josh's app settings page (Emergent's deployment settings, Live / Test per name) shows only the existing names; he couldn't find a way to add new ones. He asked for Emergent to add the two names so he can paste the keys in himself.

---

## The message for Emergent

# Two new setting names for invoice payments (empty) — so Josh can fill them in

**Josh's rules, first:** no test runs on his account; nothing leaves; no key, secret or password is ever read, printed, written or put in a reply. The app and his account are live.

From the admin chat, on Josh's word. It is not an answer to your "next action items". Small and exact:

1. Add these two **names**, with **empty values**, wherever the app's settings come from, so that they show up on Josh's settings page next to `STRIPE_SECRET_KEY`, with a Live and a Test box he can fill in himself:
   - `STRIPE_CONNECT_SECRET_KEY`
   - `STRIPE_CONNECT_WEBHOOK_SECRET`
2. **Never** put a value in either. Don't open, print or copy any existing value. Check by name only (for example, count the lines that start with each name).
3. Josh fills the **Live** values on that page himself. The value he saves there must win over the empty one, and Publish must give it to the live app. If adding the empty name could hide a value he saves, **stop and say so** instead.
4. The preview must keep working. With both names empty, invoice payments fall back to `STRIPE_SECRET_KEY` and stay "Not set up on this server yet", exactly as now.
5. Touch nothing else: no code, no other setting (leave `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `STRIPE_PUBLISHABLE_KEY` exactly as they are).
6. **Reply in three lines:**
   - whether both names now show on the settings page
   - whether a value Josh saves there reaches the live app on Publish
   - anything he must do

No report file. No What's new card.
