export default async function handler(req, res) {
  const tableId = req.query.tableId || "tbl-1796276709461-0";
  const API_KEY = "nova_live_e65896660eb0d2b9f15997b261a5c2c400497d30b21d4962";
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
      error: err.message
    });
  }
}
