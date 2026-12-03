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
      throw new Error(`Сервер вернул не JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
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
