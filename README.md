# Nova Messaging — prototype

Front-end prototype only. No real accounts, phone verification, SMS, server, real invitations, or multi-device sync yet.

## Demo features
- Responsive English interface for phones, tablets, and computers
- Demo onboarding tour with previous/next navigation and illustrated interface callouts
- Chats, Status, Together, and Contacts sections
- Living Chats and Listening Together demo interactions in Together
- Personal My Status, kept separate from Shared Status
- Shared Status demo spaces with up to four participants total
- Demo invitations that must be approved before a participant can post
- Demo posts in order, showing the author's name and profile initial
- Leave a Shared Status space
- Local photo/video preview using temporary browser object URLs
- Installable PWA structure with the square NOVA app icon

## Privacy and deployment
Keep the GitHub source repository private. A public website can be deployed separately from that private repository, but client-side HTML/CSS/JavaScript delivered to visitors can be inspected and copied. Never place secrets or API keys in client-side files.

Before real users: implement a secure backend, Firebase Authentication phone verification, server-side authorization, private media storage rules, abuse controls, account recovery, privacy notice, and security review. Do not claim that phone numbers or content are completely risk-free.

See `BACKUP-AND-PUBLISHING.md` for project backup, version history, restore points, and manual approved-version publishing.

## Run
Serve over HTTPS for service-worker/PWA behavior. Do not open the HTML as a local file.
