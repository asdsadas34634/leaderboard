async function json(url, options) {
  const r = await fetch(url, options);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('platform rejected the request (' + r.status + ')');
  return j;
}
function need(...names) {
  if (names.some(n => !process.env[n])) throw new Error('not set up yet, add ' + names.join(', '));
  return names.map(n => process.env[n]);
}
const lookups = {
  async yt(user) {
    const [key] = need('YOUTUBE_API_KEY');
    const j = await json('https://www.googleapis.com/youtube/v3/channels?' +
      new URLSearchParams({ part: 'snippet,statistics', forHandle: user, key }));
    const c = j.items?.[0];
    return c && { count: c.statistics?.subscriberCount, avatar: c.snippet?.thumbnails?.default?.url };
  },
  async tw(user) {
    const [id, secret, refresh] = need('TWITCH_CLIENT_ID', 'TWITCH_CLIENT_SECRET', 'TWITCH_REFRESH_TOKEN');
    const t = await json('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: 'refresh_token' })
    });
    const headers = { 'Client-Id': id, Authorization: 'Bearer ' + t.access_token };
    const u = await json('https://api.twitch.tv/helix/users?' + new URLSearchParams({ login: user }), { headers });
    if (!u.data?.[0]) return;
    const f = await json('https://api.twitch.tv/helix/channels/followers?broadcaster_id=' + u.data[0].id, { headers });
    return { count: f.total, avatar: u.data[0].profile_image_url };
  },
  async ig(user) {
    const [id, token] = need('IG_USER_ID', 'IG_ACCESS_TOKEN');
    const j = await json(`https://graph.facebook.com/v27.0/${id}?` + new URLSearchParams({
      fields: `business_discovery.username(${user}){followers_count,profile_picture_url}`, access_token: token
    }));
    const b = j.business_discovery;
    return b && { count: b.followers_count, avatar: b.profile_picture_url };
  }
};
module.exports = async (req, res) => {
  const { platform, user } = req.query;
  if (!Object.hasOwn(lookups, platform) || typeof user !== 'string' || !/^[\w.\-]{1,50}$/.test(user))
    return res.status(400).json({ error: 'invalid platform or username' });
  try {
    const found = await lookups[platform](user);
    if (!found) return res.status(404).json({ error: 'account not found' });
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({
      count: found.count === undefined ? null : Number(found.count),
      avatar: found.avatar || ''
    });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
};
