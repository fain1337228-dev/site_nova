export default async function handler(req, res) {
  const tableId = req.query.tableId || "tbl-1796307803979-0";
  const API_KEY = "nova_live_299b2e1ebe5edd49a226e74f26910d667d8c03d05227779f";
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
        "x-api-key": API_KEY,
        "Accept": "application/json"
      }
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(response.status).json({
        error: "Не JSON (" + response.status + "): " + text.slice(0, 300)
      });
    }

    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({
      error: err.message + " | URL: " + targetUrl
    });
  }
}
