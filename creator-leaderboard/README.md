# Creator Leaderboard

## Deploy
1. Upload the contents of this folder to a GitHub repository (keep `api/followers.js` inside `api`).
2. On vercel.com, import the repository.
3. Add the variables below under Settings > Environment Variables, then redeploy.

## YouTube: YOUTUBE_API_KEY
In Google Cloud Console, create a project, enable "YouTube Data API v3", create an API key.

## Twitch: TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET, TWITCH_REFRESH_TOKEN
1. At dev.twitch.tv/console, register a confidential app with redirect URL `http://localhost`.
2. Open in your browser (replace CLIENT_ID):
   https://id.twitch.tv/oauth2/authorize?client_id=CLIENT_ID&redirect_uri=http://localhost&response_type=code&scope=
3. Approve. Copy the `code` value from the address bar (the page itself will not load).
4. In a terminal:
   curl -X POST https://id.twitch.tv/oauth2/token -d client_id=CLIENT_ID -d client_secret=SECRET -d code=CODE -d grant_type=authorization_code -d redirect_uri=http://localhost
5. Copy `refresh_token` from the reply.

## Instagram: IG_USER_ID, IG_ACCESS_TOKEN
Needs your own Instagram Business or Creator account linked to a Facebook Page, and a Meta developer app.
Follow Meta's "Business Discovery" guide to get your Instagram user ID and an access token.
Only Business/Creator accounts can be looked up. Tokens expire, so replace it when lookups start failing.

## TikTok
Enter counts by hand.

Platforms you have not set up can still be entered by hand.
