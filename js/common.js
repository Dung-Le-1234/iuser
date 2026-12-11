/**
 * iUser - Tập lệnh dùng chung
 * Không lưu dữ liệu người dùng, mọi phép tính chạy trực tiếp trên trình duyệt.
 */

const iUser = {
  formatNumber(value, decimals = 0) {
    if (
      value === null ||
      value === undefined ||
      isNaN(value) ||
      !isFinite(value)
    )
      return "0";
    return Number(value).toLocaleString("vi-VN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  formatVND(value) {
    if (
      value === null ||
      value === undefined ||
      isNaN(value) ||
      !isFinite(value)
    )
      return "0 đ";
    return `${this.formatNumber(Math.round(value), 0)} đ`;
  },

  formatNumericInput(rawValue) {
    if (rawValue === null || rawValue === undefined) return "";
    let str = String(rawValue).trim();
    if (!str) return "";

    // Hỗ trợ trường hợp dán số định dạng dấu chấm hàng nghìn (vd: 15.000.000)
    if (/^-?\d{1,3}(\.\d{3})+$/.test(str)) {
      str = str.replace(/\./g, "");
    }

    const isNegative = str.startsWith("-");
    const cleaned = str.replace(/,/g, "").replace(/[^\d.]/g, "");
    if (!cleaned) return isNegative ? "-" : "";

    const dotIndex = cleaned.indexOf(".");
    let intPart = dotIndex >= 0 ? cleaned.slice(0, dotIndex) : cleaned;
    const decPart =
      dotIndex >= 0 ? cleaned.slice(dotIndex + 1).replace(/\./g, "") : "";

    if (intPart.length > 1) {
      intPart = intPart.replace(/^0+/, "") || "0";
    }
    if (!intPart && dotIndex >= 0) {
      intPart = "0";
    }

    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const prefix = isNegative ? "-" : "";

    if (dotIndex >= 0) {
      return `${prefix}${formattedInt}.${decPart}`;
    }
    return `${prefix}${formattedInt}`;
  },

  parseInput(rawValue) {
    if (typeof rawValue === "number") return isNaN(rawValue) ? 0 : rawValue;
    if (!rawValue) return 0;
    const str = String(rawValue).trim();
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(str)) {
      return parseFloat(str.replace(/\./g, "").replace(",", ".")) || 0;
    }
    const cleaned = str.replace(/,/g, "").replace(/[^\d.-]/g, "");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  },

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  initCatalogSearch() {
    const searchInput = document.getElementById("toolSearchInput");
    const toolCards = document.querySelectorAll(".tools-grid .tool-card");
    if (!searchInput || !toolCards.length) return;

    const emptyMessage = document.getElementById("emptySearchMessage");
    const topicHeading = document.getElementById("currentTopicHeading");
    const defaultHeading = topicHeading
      ? topicHeading.textContent
      : "Công cụ thiết yếu hằng ngày";

    searchInput.addEventListener("input", () => {
      const keyword = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      toolCards.forEach((card) => {
        const matchKeyword =
          !keyword || card.textContent.toLowerCase().includes(keyword);
        card.classList.toggle("hidden", !matchKeyword);
        if (matchKeyword) visibleCount++;
      });

      if (topicHeading) {
        topicHeading.textContent = keyword
          ? `Kết quả tìm "${searchInput.value.trim()}" (${visibleCount})`
          : defaultHeading;
      }

      if (emptyMessage) {
        emptyMessage.classList.toggle("hidden", visibleCount > 0);
      }
    });
  },

  initTopicPage(topicConfig) {
    const root = document.getElementById("topicAppRoot");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const toolId = params.get("tool");
    const toolsMap = topicConfig.tools;

    if (!toolId || !toolsMap[toolId]) {
      this.renderTopicCatalog(root, topicConfig);
      return;
    }

    this.renderSingleTool(root, topicConfig, toolsMap[toolId]);
  },

  renderTopicCatalog(root, topicConfig) {
    const cardsHtml = Object.values(topicConfig.tools)
      .map(
        (tool) => `
        <a href="index.html?tool=${this.escapeHtml(tool.id)}" class="tool-card">
          <div>
            <div class="tool-card-top">
              <span class="tool-category-tag">${this.escapeHtml(topicConfig.title)}</span>
              <span class="status-badge">Sẵn sàng</span>
            </div>
            <h3>${this.escapeHtml(tool.title)}</h3>
            <p>${this.escapeHtml(tool.shortDesc)}</p>
          </div>
          <div class="tool-card-footer">
            <span>Tính ngay</span>
            <span>→</span>
          </div>
        </a>`,
      )
      .join("");

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Đường dẫn">
        <a href="../index.html">Phổ biến</a>
        <span>/</span>
        <strong>${this.escapeHtml(topicConfig.title)}</strong>
      </nav>
      <div class="section-header">
        <div>
          <h1 class="section-title" style="font-size: 1.65rem;">${this.escapeHtml(topicConfig.title)}</h1>
          <p class="section-subtitle">${this.escapeHtml(topicConfig.subtitle)}</p>
        </div>
      </div>
      <div class="tools-grid">${cardsHtml}</div>
      ${topicConfig.disclaimer ? `<div class="notice-box">${this.escapeHtml(topicConfig.disclaimer)}</div>` : ""}
    `;
  },

  renderFieldHtml(field) {
    const id = `field_${field.name}`;
    const hint = field.hint
      ? `<span class="form-hint">${this.escapeHtml(field.hint)}</span>`
      : "";

    if (field.type === "select") {
      const optionsHtml = field.options
        .map(
          (opt) =>
            `<option value="${this.escapeHtml(opt.value)}" ${
              String(opt.value) === String(field.defaultValue) ? "selected" : ""
            }>${this.escapeHtml(opt.label)}</option>`,
        )
        .join("");
      return `
        <div class="form-group">
          <label for="${id}">${this.escapeHtml(field.label)}</label>
          <select id="${id}" name="${this.escapeHtml(field.name)}" class="form-control">${optionsHtml}</select>
          ${hint}
        </div>`;
    }

    if (field.type === "date") {
      return `
        <div class="form-group">
          <label for="${id}">${this.escapeHtml(field.label)}</label>
          <input type="date" id="${id}" name="${this.escapeHtml(field.name)}" class="form-control" value="${this.escapeHtml(
            field.defaultValue || "",
          )}" />
          ${hint}
        </div>`;
    }

    if (field.type === "time") {
      return `
        <div class="form-group">
          <label for="${id}">${this.escapeHtml(field.label)}</label>
          <input type="time" id="${id}" name="${this.escapeHtml(field.name)}" class="form-control" value="${this.escapeHtml(
            field.defaultValue || "06:30",
          )}" />
          ${hint}
        </div>`;
    }

    const formattedDefault = this.formatNumericInput(field.defaultValue);
    return `
      <div class="form-group">
        <label for="${id}">${this.escapeHtml(field.label)}</label>
        <input
          type="text"
          inputmode="decimal"
          data-numeric-input="1"
          id="${id}"
          name="${this.escapeHtml(field.name)}"
          class="form-control"
          value="${this.escapeHtml(formattedDefault)}"
        />
        ${hint}
      </div>`;
  },

  renderSingleTool(root, topicConfig, tool) {
    document.title = `${tool.title} – iUser`;

    const mainFieldsHtml = (tool.fields || [])
      .map((f) => this.renderFieldHtml(f))
      .join("");

    const customFieldsHtml =
      tool.customFields && tool.customFields.length
        ? `
        <div class="custom-params-box">
          <p class="custom-params-title">Tham số thực tế của riêng bạn (có thể tự sửa cho khớp thực tế):</p>
          <div class="form-grid">
            ${tool.customFields.map((f) => this.renderFieldHtml(f)).join("")}
          </div>
        </div>`
        : "";

    const rowsSectionHtml = tool.rowsConfig
      ? `
        <div style="margin-top: 8px;">
          <div id="dynamicRowsContainer" class="dynamic-rows"></div>
          <button type="button" id="addRowBtn" class="btn-secondary">+ ${this.escapeHtml(tool.rowsConfig.addLabel)}</button>
        </div>`
      : "";

    const understandHtml = tool.understand
      .map((item) => `<li>${this.escapeHtml(item)}</li>`)
      .join("");

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Đường dẫn">
        <a href="../index.html">Phổ biến</a>
        <span>/</span>
        <a href="index.html">${this.escapeHtml(topicConfig.title)}</a>
        <span>/</span>
        <strong>${this.escapeHtml(tool.title)}</strong>
      </nav>

      <div class="section-header">
        <div>
          <h1 class="section-title" style="font-size: 1.55rem;">${this.escapeHtml(tool.title)}</h1>
          <p class="section-subtitle">${this.escapeHtml(tool.shortDesc)}</p>
        </div>
        <a href="index.html" class="topic-link">← Tất cả công cụ ${this.escapeHtml(topicConfig.title)}</a>
      </div>

      <form id="toolForm" class="tool-workspace" novalidate>
        <div class="form-grid">${mainFieldsHtml}</div>
        ${rowsSectionHtml}
        ${customFieldsHtml}

        <div class="btn-actions">
          <button type="submit" class="btn-primary">Tính kết quả</button>
          <button type="button" id="resetToolBtn" class="btn-secondary">Đặt lại số mẫu</button>
        </div>

        <div id="toolResultBox" class="result-highlight hidden" hidden aria-live="polite"></div>
        <div id="toolAdviceBox" class="advice-box hidden" hidden aria-live="polite"></div>
      </form>

      <section class="info-block">
        <h2>Hiểu đúng con số</h2>
        <ul>${understandHtml}</ul>
      </section>

      <div class="meta-source">
        <strong>Nguồn công thức / ngưỡng tham chiếu:</strong> ${this.escapeHtml(tool.source)}
      </div>
    `;

    const form = document.getElementById("toolForm");
    const resultBox = document.getElementById("toolResultBox");
    const adviceBox = document.getElementById("toolAdviceBox");
    const rowsContainer = document.getElementById("dynamicRowsContainer");
    const addRowBtn = document.getElementById("addRowBtn");
    const resetBtn = document.getElementById("resetToolBtn");

    // Xử lý phím Backspace khi con trỏ nằm ngay sau dấu phẩy ngăn nghìn
    form.addEventListener("keydown", (e) => {
      const input = e.target;
      if (!input || input.getAttribute("data-numeric-input") !== "1") return;
      if (
        e.key === "Backspace" &&
        input.selectionStart === input.selectionEnd
      ) {
        const pos = input.selectionStart;
        if (pos > 0 && input.value[pos - 1] === ",") {
          input.setSelectionRange(pos - 1, pos - 1);
        }
      }
    });

    // Tự động định dạng dấu phẩy hàng nghìn khi nhập và giữ nguyên vị trí con trỏ
    form.addEventListener("input", (e) => {
      const input = e.target;
      if (!input || input.getAttribute("data-numeric-input") !== "1") return;

      const oldVal = input.value;
      const cursorPos = input.selectionStart ?? oldVal.length;
      const significantBeforeCursor = oldVal
        .slice(0, cursorPos)
        .replace(/[^0-9.-]/g, "").length;

      const formattedVal = this.formatNumericInput(oldVal);
      if (formattedVal === oldVal) return;

      input.value = formattedVal;

      let newCursorPos = 0;
      let counted = 0;
      while (
        newCursorPos < formattedVal.length &&
        counted < significantBeforeCursor
      ) {
        if (/[0-9.-]/.test(formattedVal[newCursorPos])) {
          counted++;
        }
        newCursorPos++;
      }
      input.setSelectionRange(newCursorPos, newCursorPos);
    });

    const hideOutput = () => {
      resultBox.classList.add("hidden");
      resultBox.hidden = true;
      adviceBox.classList.add("hidden");
      adviceBox.hidden = true;
    };

    const showOutput = () => {
      resultBox.classList.remove("hidden");
      resultBox.hidden = false;
      adviceBox.classList.remove("hidden");
      adviceBox.hidden = false;
    };

    const addDynamicRow = (rowData = {}) => {
      if (!rowsContainer || !tool.rowsConfig) return;
      const rowEl = document.createElement("div");
      const cols = tool.rowsConfig.columns;
      rowEl.className =
        cols.length === 2 ? "dynamic-row two-col" : "dynamic-row";

      rowEl.innerHTML =
        cols
          .map((col) => {
            const rawVal =
              rowData[col.key] !== undefined
                ? rowData[col.key]
                : col.defaultValue || "";
            const displayVal = col.numeric
              ? this.formatNumericInput(rawVal)
              : rawVal;
            return `<input
              type="text"
              inputmode="${col.numeric ? "decimal" : "text"}"
              ${col.numeric ? 'data-numeric-input="1"' : ""}
              data-col-key="${this.escapeHtml(col.key)}"
              data-col-numeric="${col.numeric ? "1" : "0"}"
              placeholder="${this.escapeHtml(col.placeholder)}"
              aria-label="${this.escapeHtml(col.placeholder)}"
              class="form-control"
              value="${this.escapeHtml(displayVal)}"
            />`;
          })
          .join("") +
        `<button type="button" class="btn-row-remove" title="Xóa dòng">×</button>`;

      rowEl.querySelector(".btn-row-remove").addEventListener("click", () => {
        if (rowsContainer.children.length > 1) {
          rowEl.remove();
        }
      });

      rowsContainer.appendChild(rowEl);
    };

    const seedRows = () => {
      if (!rowsContainer || !tool.rowsConfig) return;
      rowsContainer.innerHTML = "";
      tool.rowsConfig.defaultRows.forEach((r) => addDynamicRow(r));
    };

    const collectValues = () => {
      const values = {};
      const allFields = [...(tool.fields || []), ...(tool.customFields || [])];

      allFields.forEach((f) => {
        const el = form.elements[f.name];
        if (!el) return;
        if (f.type === "select" || f.type === "date" || f.type === "time") {
          values[f.name] = el.value;
        } else {
          values[f.name] = this.parseInput(el.value);
        }
      });

      if (rowsContainer && tool.rowsConfig) {
        values.rows = Array.from(rowsContainer.children).map((rowEl) => {
          const item = {};
          rowEl.querySelectorAll("input[data-col-key]").forEach((inp) => {
            const k = inp.getAttribute("data-col-key");
            const isNum = inp.getAttribute("data-col-numeric") === "1";
            item[k] = isNum ? this.parseInput(inp.value) : inp.value.trim();
          });
          return item;
        });
      }

      return values;
    };

    const computeAndRender = () => {
      const vals = collectValues();
      const res = tool.calculate(vals);
      const breakdownHtml = (res.breakdown || [])
        .map(
          (b) => `
          <div class="breakdown-item">
            <span class="breakdown-label">${this.escapeHtml(b.label)}</span>
            <span class="breakdown-val">${this.escapeHtml(b.value)}</span>
          </div>`,
        )
        .join("");

      resultBox.innerHTML = `
        <p class="result-main-label">${this.escapeHtml(res.mainLabel)}</p>
        <p class="result-main-value">${this.escapeHtml(res.mainValue)}</p>
        ${breakdownHtml ? `<div class="result-breakdown">${breakdownHtml}</div>` : ""}
        ${res.note ? `<p class="result-note">${this.escapeHtml(res.note)}</p>` : ""}
      `;

      const adviceItems =
        res.advice && res.advice.length ? res.advice : tool.tips || [];
      const isWarn = Boolean(res.warn);
      adviceBox.className = isWarn ? "advice-box is-warn" : "advice-box";
      adviceBox.innerHTML = `
        <div class="advice-header">
          <h2 class="advice-title">Lời khuyên</h2>
          <span class="advice-badge">${isWarn ? "Cần lưu ý điều chỉnh" : "Gợi ý theo số liệu của bạn"}</span>
        </div>
        <ul class="advice-list">
          ${adviceItems.map((item) => `<li>${this.escapeHtml(item)}</li>`).join("")}
        </ul>
      `;

      showOutput();
    };

    if (tool.rowsConfig) {
      seedRows();
      addRowBtn.addEventListener("click", () => {
        addDynamicRow();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      computeAndRender();
    });

    resetBtn.addEventListener("click", () => {
      form.reset();
      if (tool.rowsConfig) seedRows();
      hideOutput();
    });
  },
};

document.addEventListener("DOMContentLoaded", () => {
  iUser.initCatalogSearch();
});
