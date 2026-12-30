# Nova Messaging — prototype

Front-end prototype only. No real accounts, phone verification, SMS, server, messaging, invitations, or multi-device sync.

## Demo features
- Responsive Hebrew RTL interface
- Demo onboarding tour with previous/next navigation and illustrated interface callouts
- Chat, status, together, and contacts sections
- Shared Status demo spaces with up to four participants total
- Demo posts show the author's name
- Local media preview using temporary browser object URLs

## Privacy and deployment
Keep the GitHub source repository private. A public website can be deployed separately from that private repository, but client-side HTML/CSS/JavaScript delivered to visitors can be inspected and copied. Never place secrets or API keys in client-side files.

Before real users: implement a secure backend, Firebase Authentication phone verification, server-side authorization, private media storage rules, abuse controls, account recovery, privacy notice, and security review. Do not claim that phone numbers or content are completely risk-free.

## Run
Serve over HTTPS for service-worker/PWA behavior. Do not open the HTML as a local file.