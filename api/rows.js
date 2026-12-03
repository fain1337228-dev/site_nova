export default async function handler(req, res) {
  const apiKey = req.headers["x-api-key"] || req.query.apiKey || "";
  const action = req.query.action || "rows";
  const tableId = req.query.tableId || "";

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ" });
  }

  const headers = {
    "x-api-key": apiKey,
    "Accept": "application/json"
  };

  try {
    // 1. Получение списка всех таблиц по API-ключу
    if (action === "tables") {
      const candidateUrls = [
        ["https:/", "nova-admin-rho.vercel.app", "api", "v1", "tables"].join("/"),
        ["https:/", "nova-admin-rho.vercel.app", "api", "v1", "projects"].join("/")
      ];

      let lastError = "Не удалось получить список таблиц";

      for (const url of candidateUrls) {
        const response = await fetch(url, { method: "GET", headers });
        const text = await response.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          lastError = "HTTP " + response.status + ": " + text.slice(0, 200);
          continue;
        }

        if (!response.ok) {
          lastError = data.error || data.message || ("HTTP " + response.status);
          continue;
        }

        // Извлекаем массив таблиц из любого формата ответа
        let tables = [];
        if (Array.isArray(data)) {
          tables = data;
        } else if (Array.isArray(data.data)) {
          tables = data.data;
        } else if (Array.isArray(data.tables)) {
          tables = data.tables;
        }

        // Если вернулся список проектов с вложенными таблицами
        if (tables.length && Array.isArray(tables[0].tables)) {
          tables = tables.flatMap(p => p.tables || []);
        }

        return res.status(200).json({ tables });
      }

      return res.status(400).json({ error: lastError });
    }

    // 2. Получение строк выбранной таблицы
    if (!tableId) {
      return res.status(400).json({ error: "Не указан ID таблицы" });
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

    const response = await fetch(targetUrl, { method: "GET", headers });
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(response.status).json({
        error: "Не JSON (" + response.status + "): " + text.slice(0, 200)
      });
    }

    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
