<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Categories — Nova Admin</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      padding: 24px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 24px;
    }
    .controls { display: flex; gap: 10px; flex-wrap: wrap; }
    input {
      padding: 10px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      font-size: 14px;
      background: #fff;
    }
    button {
      padding: 10px 18px;
      background: #2563eb;
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 14px;
      cursor: pointer;
    }
    button:hover { background: #1d4ed8; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }
    .card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
      display: flex;
      flex-direction: column;
    }
    .card img {
      width: 100%;
      height: 190px;
      object-fit: cover;
      background: #e2e8f0;
    }
    .no-img {
      width: 100%;
      height: 190px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #e2e8f0;
      color: #64748b;
      font-size: 13px;
    }
    .card-body { padding: 16px; display: flex; flex-direction: column; gap: 8px; }
    .badge {
      display: inline-block;
      background: #eff6ff;
      color: #1d4ed8;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      width: fit-content;
    }
    .title { font-size: 18px; font-weight: 700; }
    .meta { font-size: 13px; color: #64748b; }
    .box {
      padding: 24px;
      background: #fff;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      text-align: center;
      color: #475569;
    }
    .err { background: #fef2f2; color: #dc2626; border-color: #fecaca; text-align: left; white-space: pre-wrap; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>Categories</h1>
        <p class="meta" id="statusText">Загрузка...</p>
      </div>
      <div class="controls">
        <input id="tableId" value="tbl-1796307803979-0" placeholder="ID таблицы" />
        <button id="loadBtn" type="button">Обновить</button>
      </div>
    </div>

    <div id="output" class="box">Получение данных через сервер Vercel...</div>
  </div>

  <script>
    const output = document.getElementById("output");
    const statusText = document.getElementById("statusText");
    const tableIdInput = document.getElementById("tableId");
    const loadBtn = document.getElementById("loadBtn");

    async function load() {
      const id = tableIdInput.value.trim();
      statusText.textContent = "Запрос через /api/rows...";
      output.className = "box";
      output.textContent = "Загрузка карточек...";

      try {
        const res = await fetch(`/api/rows?tableId=${encodeURIComponent(id)}`);
        const text = await res.text();

        let json;
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
        }

        if (!res.ok) {
          throw new Error(json.error || json.message || `HTTP ${res.status}`);
        }

        const rows = Array.isArray(json) ? json : (json.data || json.rows || []);
        statusText.textContent = `Загружено записей: ${rows.length}`;

        if (!rows.length) {
          output.textContent = "Таблица пуста (0 записей). Проверьте ID таблицы в Nova Admin.";
          return;
        }

        output.className = "grid";
        output.innerHTML = rows.map(item => {
          const r = (item && typeof item.data === "object" && item.data !== null)
            ? { id: item.id, ...item.data }
            : item;

          const title = r.title || r.Title || r.name || "Без названия";
          const slug = r.slug || "";
          const img = r["Image URL"] || r.image_url || r.imageUrl || "";
          const score = r["Laughter Score"] ?? r.laughter_score ?? "";
          const cat = typeof r.Category === "object" && r.Category !== null
            ? (r.Category.title || r.Category.name || r.Category.id)
            : (r.Category || "");

          return `
            <div class="card">
              ${img ? `<img src="${img}" alt="${title}">` : `<div class="no-img">Нет фото</div>`}
              <div class="card-body">
                ${cat ? `<span class="badge">${cat}</span>` : ""}
                <div class="title">${title}</div>
                ${slug ? `<div class="meta">/${slug}</div>` : ""}
                ${score !== "" ? `<div class="meta">Laughter Score: <b>${score}</b></div>` : ""}
                <div class="meta">ID: ${r.id || "—"}</div>
              </div>
            </div>
          `;
        }).join("");
      } catch (e) {
        statusText.textContent = "Ошибка";
        output.className = "box err";
        output.textContent = "Ошибка: " + e.message;
      }
    }

    loadBtn.addEventListener("click", load);
    load();
  </script>
</body>
</html>
