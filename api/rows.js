export default async function handler(req, res) {
  const apiKey = req.headers["x-api-key"] || req.query.apiKey || "";
  const action = req.query.action || "rows";
  const tableId = req.query.tableId || "";
  const prefix = (req.query.prefix || "").trim();

  if (!apiKey) {
    return res.status(400).json({ error: "Укажите API-ключ" });
  }

  const headers = {
    "x-api-key": apiKey,
    "Accept": "application/json"
  };

  function apiUrl(parts) {
    return ["https:/", "nova-admin-rho.vercel.app", "api", "v1"].concat(parts).join("/");
  }

  try {
    if (action === "discover") {
      if (!prefix) {
        return res.status(400).json({ error: "Укажите ID проекта (proj-...)" });
      }

      const found = [];
      const seen = new Set();

      // Этап 1: пробуем стандартные маршруты проекта в API
      if (prefix.startsWith("proj-")) {
        const projEndpoints = [
          apiUrl(["projects", encodeURIComponent(prefix), "tables"]),
          apiUrl(["projects", encodeURIComponent(prefix)]),
          apiUrl(["tables"]) + "?projectId=" + encodeURIComponent(prefix)
        ];

        for (const url of projEndpoints) {
          try {
            const r = await fetch(url, { method: "GET", headers });
            if (r.ok) {
              const j = await r.json();
              const list = Array.isArray(j) ? j : (j.tables || (j.data && j.data.tables) || j.data || []);
              if (Array.isArray(list) && list.length > 0 && list[0].id) {
                for (const t of list) {
                  if (!seen.has(t.id)) {
                    seen.add(t.id);
                    found.push({
                      id: t.id,
                      name: t.name || t.title || t.id,
                      count: typeof t.rowCount === "number" ? t.rowCount : "?"
                    });
                  }
                }
                if (found.length > 0) {
                  return res.status(200).json({ tables: found });
                }
              }
            }
          } catch {}
        }
      }

      // Этап 2: если API проекта закрыт, вычисляем таблицы по timestamp из proj-<timestamp>
      const baseStr = prefix.replace(/^proj-/, "").replace(/^tbl-/, "").replace(/-\d+$/, "");
      const baseNum = Number(baseStr);

      if (!baseNum || isNaN(baseNum)) {
        return res.status(400).json({ error: "Неверный формат ID проекта. Ожидается proj-..." });
      }

      let foundBaseTimestamp = null;

      // Проверяем сам timestamp и окно +1..+180 секунд (шаг 1000 мс) параллельными пачками
      // Сначала проверяем точное совпадение (как в первом проекте)
      const exactTest = await fetch(apiUrl(["tables", "tbl-" + baseStr + "-0", "rows"]), { method: "GET", headers });
      if (exactTest.status === 401 || exactTest.status === 403) {
        return res.status(exactTest.status).json({ error: "Неверный API-ключ для этого проекта" });
      }
      if (exactTest.ok) {
        foundBaseTimestamp = baseStr;
      }

      // Если таблицы созданы чуть позже проекта (в течение 3 минут), ищем точный timestamp пачками по 30 запросов
      if (!foundBaseTimestamp) {
        for (let offset = 1; offset <= 180 && !foundBaseTimestamp; offset += 30) {
          const batch = [];
          for (let s = offset; s < offset + 30 && s <= 180; s++) {
            const ts = String(baseNum + s * 1000);
            batch.push(
              fetch(apiUrl(["tables", "tbl-" + ts + "-0", "rows"]), { method: "GET", headers })
                .then(r => (r.ok ? ts : null))
                .catch(() => null)
            );
          }
          const results = await Promise.all(batch);
          const hit = results.find(x => x !== null);
          if (hit) foundBaseTimestamp = hit;
        }
      }

      // Если нашли базовый timestamp таблиц, собираем все таблицы проекта (-0, -1, -2, ..., -15)
      if (foundBaseTimestamp) {
        const tablePromises = [];
        for (let i = 0; i < 15; i++) {
          const tid = "tbl-" + foundBaseTimestamp + "-" + i;
          tablePromises.push(
            fetch(apiUrl(["tables", tid, "rows"]), { method: "GET", headers })
              .then(async r => {
                if (!r.ok) return null;
                const json = await r.json();
                const rows = Array.isArray(json) ? json : (json.data || json.rows || []);
                const label = (json.table && (json.table.name || json.table.title)) || ("Таблица #" + (i + 1) + " (" + tid + ")");
                return { idx: i, id: tid, name: label, count: rows.length };
              })
              .catch(() => null)
          );
        }

        const resolved = (await Promise.all(tablePromises)).filter(Boolean);
        resolved.sort((a, b) => a.idx - b.idx);
        for (const item of resolved) {
          found.push({ id: item.id, name: item.name, count: item.count });
        }
      }

      return res.status(200).json({ tables: found });
    }

    // Загрузка строк выбранной таблицы
    if (!tableId) {
      return res.status(400).json({ error: "Не указан ID таблицы" });
    }

    const response = await fetch(apiUrl(["tables", encodeURIComponent(tableId), "rows"]), {
      method: "GET",
      headers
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
