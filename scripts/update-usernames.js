const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data.json');
const DISCORD_API = 'https://discord.com/api/v10';
const XBL_API = 'https://xbl.io/api/v2';

async function fetchDiscordUsername(token, userId) {
  try {
    const res = await fetch(`${DISCORD_API}/users/${userId}`, {
      headers: { Authorization: `Bot ${token}` }
    });
    if (!res.ok) return null;
    const user = await res.json();
    return user.discriminator === '0'
      ? `@${user.username}`
      : `${user.username}#${user.discriminator}`;
  } catch {
    return null;
  }
}

async function fetchXboxGamertag(apiKey, xuid) {
  try {
    const res = await fetch(`${XBL_API}/account/${xuid}`, {
      headers: { 'X-Authorization': apiKey }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.profileUsers?.[0]?.settings?.find(
      s => s.id === 'Gamertag'
    )?.value || null;
  } catch {
    return null;
  }
}

async function main() {
  const discordToken = process.env.DISCORD_TOKEN;
  const xblApiKey = process.env.XBL_API_KEY;

  if (!discordToken && !xblApiKey) {
    console.log('No API keys configured, skipping.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  let updated = false;

  for (const entry of data) {
    if (discordToken && entry.discordId) {
      const username = await fetchDiscordUsername(discordToken, entry.discordId);
      if (username && username !== entry.discordUsername) {
        console.log(`Discord: ${entry.discordUsername} -> ${username}`);
        entry.discordUsername = username;
        updated = true;
      }
      await new Promise(r => setTimeout(r, 500));
    }

    if (xblApiKey && entry.xuid) {
      const gamertag = await fetchXboxGamertag(xblApiKey, entry.xuid);
      if (gamertag && gamertag !== entry.xboxUsername) {
        console.log(`Xbox: ${entry.xboxUsername} -> ${gamertag}`);
        entry.xboxUsername = gamertag;
        updated = true;
      }
      await new Promise(r => setTimeout(r, 500));
    }
  }

  if (updated) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n');
    console.log('data.json updated.');
  } else {
    console.log('No changes.');
  }
}

main();
