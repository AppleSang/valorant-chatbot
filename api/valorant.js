let lastRequestAt = 0;

const COOLDOWN_MS = 30 * 1000;

export default async function handler(req, res) {
  const apiKey = process.env.VALORANT_API_KEY;
  const name = req.query.id;
  const rawTag = req.query.tag;
  const tag = rawTag ? String(rawTag).trim().replace(/^#/, '') : '';
  const region = req.query.region || 'ap';
  const platform = req.query.platform || 'pc';

  if (!apiKey) {
    res.status(500).send('Thiếu VALORANT_API_KEY trong env');
    return;
  }

  if (!name || !tag) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(400).send('Vui lòng request theo dạng: https://valorant-chatbot.vercel.app/?id=<tên người chơi>&tag=<tag>');
    return;
  }

  const now = Date.now();

  if (now - lastRequestAt < COOLDOWN_MS) {
    res.status(200).send('');
    return;
  }

  lastRequestAt = now;

  const url = `https://api.henrikdev.xyz/valorant/v3/mmr/${region}/${platform}/${encodeURIComponent(name)}/${tag}?api_key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 200 || !data.data) {
      res.status(400).send('Không lấy được dữ liệu');
      return;
    }

    const { account, current } = data.data;
    const rank = current.tier.name;
    const rr = current.rr;
    const elo = current.elo;

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(`${account.name}#${account.tag}: ${rank} | RR: ${rr} | Elo: ${elo}`);
  } catch (error) {
    res.status(500).send('Lỗi khi gọi API');
  }
}
