export default async function handler(req, res) {
  const apiKey = req.headers["x-api-key"] || req.query.apiKey || "";
  const tableId = (req.query.tableId || "").trim();

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ" });
  }
  if (!tableId) {
    return res.status(400).json({ error: "Укажите ID таблицы (tbl-...)" });
  }

  const targetUrl = [
    "https:/",
    "nova-admin-rho.vercel.app",
    "api",
    "v1",
    "tables",
    encodeURIComponent(tableId),
    "rows"
  ].join("/");

  try {
    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Accept": "application/json"
      }
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(response.status).json({
        error: "HTTP " + response.status + ": " + text.slice(0, 200)
      });
    }

    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
