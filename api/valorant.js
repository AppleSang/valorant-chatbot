export default async function handler(req, res) {
  const apiKey = process.env.VALORANT_API_KEY;
  const name = req.query.name || 'á đù ăng Seng';
  const tag = req.query.tag || 'CKG';
  const region = req.query.region || 'ap';
  const platform = req.query.platform || 'pc';

  if (!apiKey) {
    res.status(500).send('Thiếu VALORANT_API_KEY trong env');
    return;
  }

  const url = `https://api.henrikdev.xyz/valorant/v3/mmr/${region}/${platform}/${encodeURIComponent(name)}/${tag}?api_key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 200 || !data.data) {
      res.status(400).send('Không lấy được dữ liệu MMR');
      return;
    }

    const { current } = data.data;
    const rank = current.tier.name;
    const rr = current.rr;
    const elo = current.elo;

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(`${rank} | RR: ${rr} | Elo: ${elo}`);
  } catch (error) {
    res.status(500).send('Lỗi khi gọi API');
  }
}
