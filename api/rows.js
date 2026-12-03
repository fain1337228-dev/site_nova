export default async function handler(req, res) {
  const apiKey = (req.headers["x-api-key"] || req.query.apiKey || "").trim();
  const action = req.query.action || "rows";
  const projectId = (req.query.projectId || "").trim();
  const tableId = (req.query.tableId || "").trim();

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ (nova_live_...)" });
  }

  const SUPABASE_URL = ["https:/", "ezyfgrzmxhywxmolgvot.supabase.co", "rest", "v1", "admin_projects"].join("/");
  const SUPABASE_ANON = "sb_publishable_" + "RZnlJ5exHbbNZnVRnyqXpQ_uxK407HC";

  try {
    // 1. Получение всех таблиц проекта по введённому projectId (proj-...)
    if (action === "project") {
      if (!projectId) {
        return res.status(400).json({ error: "Введите ID проекта (например, proj-1796312428427)" });
      }

      const queryUrl = SUPABASE_URL + "?select=id,data&id=eq." + encodeURIComponent(projectId);
      const sbRes = await fetch(queryUrl, {
        method: "GET",
        headers: {
          "apikey": SUPABASE_ANON,
          "Authorization": "Bearer " + SUPABASE_ANON,
          "Accept": "application/json"
        }
      });

      const sbText = await sbRes.text();
      let projects;
      try {
        projects = JSON.parse(sbText);
      } catch {
        return res.status(sbRes.status).json({ error: "Ошибка ответа базы: " + sbText.slice(0, 200) });
      }

      if (!sbRes.ok) {
        return res.status(sbRes.status).json({ error: projects.message || ("Ошибка базы HTTP " + sbRes.status) });
      }

      if (!Array.isArray(projects) || projects.length === 0) {
        return res.status(404).json({
          error: "Проект " + projectId + " не найден (или закрыт правилами доступа RLS в Supabase)."
        });
      }

      const projData = projects[0].data || {};

      // Проверяем, совпадает ли API-ключ проекта с введённым
      if (projData.apiKey && projData.apiKey !== apiKey) {
        return res.status(401).json({ error: "Неверный API-ключ для проекта " + projectId });
      }

      const rawTables = Array.isArray(projData.tables) ? projData.tables : [];
      const tables = rawTables.map(t => ({
        id: t.id,
        name: t.name || t.title || t.id,
        count: Array.isArray(t.rows) ? t.rows.length : 0
      }));

      return res.status(200).json({
        projectName: projData.name || projectId,
        tables: tables
      });
    }

    // 2. Получение строк конкретной таблицы по её ID и API-ключу
    if (!tableId) {
      return res.status(400).json({ error: "Не указан ID таблицы" });
    }

    const rowsUrl = [
      "https:/",
      "nova-admin-rho.vercel.app",
      "api",
      "v1",
      "tables",
      encodeURIComponent(tableId),
      "rows"
    ].join("/");

    const response = await fetch(rowsUrl, {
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
      return res.status(response.status).json({ error: "HTTP " + response.status + ": " + text.slice(0, 200) });
    }

    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
