export default async function handler(req, res) {
  const apiKey = (req.headers["x-api-key"] || req.query.apiKey || "").trim();
  const action = req.query.action || "rows";
  const projectId = (req.query.projectId || "").trim();
  const tableId = (req.query.tableId || "").trim();

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ (nova_live_...)" });
  }

  const targetId = action === "project" ? projectId : tableId;
  if (!targetId) {
    return res.status(400).json({
      error: action === "project" ? "Введите ID проекта (proj-...)" : "Не указан ID таблицы"
    });
  }

  const targetUrl = [
    "https:/",
    "nova-admin-rho.vercel.app",
    "api",
    "v1",
    "tables",
    encodeURIComponent(targetId),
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
