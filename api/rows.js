export default async function handler(req, res) {
  const apiKey = req.headers["x-api-key"] || req.query.apiKey || "";
  const action = req.query.action || "rows";
  const tableId = req.query.tableId || "";
  const prefix = req.query.prefix || "";

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ" });
  }

  const headers = {
    "x-api-key": apiKey,
    "Accept": "application/json"
  };

  function buildUrl(tId) {
    return [
      "https:/",
      "nova-admin-rho.vercel.app",
      "api",
      "v1",
      "tables",
      encodeURIComponent(tId),
      "rows"
    ].join("/");
  }

  try {
    // Автопоиск всех таблиц проекта по префиксу (например, proj-1796276709461 -> tbl-1796276709461-0, -1, -2...)
    if (action === "discover") {
      const cleanPrefix = prefix.replace(/^proj-/, "").replace(/^tbl-/, "").replace(/-\d+$/, "");
      if (!cleanPrefix) {
        return res.status(400).json({ error: "Укажите ID проекта или первой таблицы (например, proj-1796276709461)" });
      }

      const found = [];
      for (let i = 0; i < 15; i++) {
        const candidateId = "tbl-" + cleanPrefix + "-" + i;
        const r = await fetch(buildUrl(candidateId), { method: "GET", headers });
        if (r.status === 401 || r.status === 403) {
          return res.status(r.status).json({ error: "Неверный API-ключ для этого проекта" });
        }
        if (!r.ok) {
          break; // Таблицы с таким индексом больше нет
        }
        const json = await r.json();
        const rows = Array.isArray(json) ? json : (json.data || json.rows || []);
        const label = (json.table && (json.table.name || json.table.title)) || ("Таблица #" + (i + 1) + " (" + candidateId + ")");
        found.push({ id: candidateId, name: label, count: rows.length });
      }

      return res.status(200).json({ tables: found });
    }

    // Загрузка строк конкретной таблицы
    if (!tableId) {
      return res.status(400).json({ error: "Не указан ID таблицы" });
    }

    const response = await fetch(buildUrl(tableId), { method: "GET", headers });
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
