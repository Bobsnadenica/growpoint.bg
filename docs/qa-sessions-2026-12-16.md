# GrowPoint session and mobile checks

16 December 2026

## What changed

| Reproduction | Previously observed | Verified result |
| --- | --- | --- |
| Open a long Bulgarian mentor introduction | A fixed character limit split “архитектура” | The desktop excerpt ends on a complete sentence. Mobile shows the full text under the profile actions. |
| Visit the directory at 390 px | Search and filters used 166 px | The controls use 46 px. The first result starts 120 px higher. |
| Apply a city, immediately type a new name and submit | Chromium could restore the previous search text | The new search and the applied city both persist. |
| Open sessions on a dashboard loaded before a new request | A page reload was needed to see the request | Opening the panel retrieves the request. The expert can also refresh it in place. |
| Reschedule or cancel a confirmed free session | The client response could still include the meeting URL | The client sees no URL while awaiting reconfirmation or after cancellation. |
| Export a calendar entry with Cyrillic text | The longest line in the test was 123 bytes | All lines fit 75 bytes. Unfolding preserves the text, updated start, duration and session destination. |

## Coverage

- **Browser checks passed.** Chromium and WebKit covered the homepage, directory, keyboard-operated filters and a mentor profile in both themes at 320, 375, 390, 430, 667, 760, 768, 1024 and 1440 CSS pixels. Eight automated accessibility scans found no violations in the tested states. This does not constitute a full accessibility audit or a physical device test.
- **36 isolated checks passed.** Two browser contexts used the built interface and application handler with synthetic records in DynamoDB Local, emulated object storage and captured email requests. The client requested a monthly free slot. The expert accepted, added a Zoom link and replaced it with a Teams link. Both parties received messages and notifications. The client uploaded a private file, shared it and revoked access. The expert downloaded matching bytes before revocation. An unrelated identity was denied access to chat, calendar and file downloads.
- **Scheduling passed in isolation.** The client moved the session and the expert reconfirmed. Calendar start and end matched the new time. Invoking the scheduler twice produced one reminder per participant. Cancellation released the slot, stopped new messages and calendar downloads, and preserved conversation history.
- **Email transport passed to the simulator.** The two generated reminder variants were separately submitted to the [Amazon SES mailbox simulator](https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html). SES accepted both. The production reminder schedule was enabled hourly.
- **Blocked in production.** No suitable bookable QA expert was available. No existing request, visibility or membership was changed. A complete production booking and receipt in both participants’ inboxes remain unverified.
- **Outside the run.** No video calls, card charges or real customer messages. The expert hosts the meeting. Revoking file access prevents new download URLs. Previously issued signed links can remain usable until expiry, and downloaded copies cannot be recalled.
