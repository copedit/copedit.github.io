/* Progressive, dependency-free table controls. All reported values live in results-data.js. */
(() => {
  "use strict";
  const data = window.COPEDIT_RESULTS;
  if (!data) return;
  const tableEl = document.getElementById("results-table");
  const context = document.getElementById("results-context");
  const state = { task: data.tasks[0].id, dataset: data.tables[0].id, condition: data.tables[0].conditions[0].id };
  const rememberedDatasets = {};
  const rememberedConditions = {};
  const make = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  function controls(id, items, current, select) {
    const host = document.getElementById(id);
    host.replaceChildren(...items.map(item => {
      const button = make("button", item.label);
      button.type = "button";
      button.dataset.value = item.id;
      button.setAttribute("aria-pressed", String(item.id === current));
      button.setAttribute("aria-controls", "results-table");
      button.addEventListener("click", () => {
        const focusedId = item.id;
        select(item.id);
        render();
        [...host.querySelectorAll("button")].find(b => b.dataset.value === focusedId)?.focus({preventScroll:true});
      });
      return button;
    }));
  }
  function render() {
    const task = data.tasks.find(t => t.id === state.task);
    const table = data.tables.find(t => t.id === state.dataset);
    const condition = table.conditions.find(c => c.id === state.condition);
    controls("task-controls", data.tasks, state.task, id => {
      rememberedDatasets[state.task] = state.dataset;
      state.task = id;
      state.dataset = rememberedDatasets[id] || data.tasks.find(t => t.id === id).datasets[0];
      const next = data.tables.find(t => t.id === state.dataset);
      state.condition = rememberedConditions[state.dataset] || next.conditions[0].id;
    });
    controls("dataset-controls", task.datasets.map(id => ({id, label:data.tables.find(t => t.id === id).dataset})), state.dataset, id => {
      state.dataset = id;
      state.condition = rememberedConditions[id] || data.tables.find(t => t.id === id).conditions[0].id;
    });
    controls("condition-controls", table.conditions, state.condition, id => {state.condition = id; rememberedConditions[state.dataset] = id;});
    const description = `${table.dataset} · ${condition.label} · Table ${table.tableNumber}`;
    context.textContent = description;
    tableEl.querySelector("caption").textContent = description;
    const header = make("tr");
    const methodHead = make("th", "Method"); methodHead.scope = "col"; header.append(methodHead);
    data.metrics.forEach(metric => {
      const cell = make("th", `${metric.label} ${metric.direction === "up" ? "↑" : "↓"}`);
      cell.scope = "col";
      if (metric.unit) cell.append(make("span", ` (${metric.unit})`, "metric-unit"));
      header.append(cell);
    });
    tableEl.tHead.replaceChildren(header);
    const best = data.metrics.map((metric,i) => {
      const numbers = table.rows.map(row => parseFloat(row.values[state.condition][i]));
      return metric.direction === "up" ? Math.max(...numbers) : Math.min(...numbers);
    });
    const groups = [];
    let currentGroup;
    let groupBody;
    let rowIndex = 0;
    table.rows.forEach(row => {
      const group = row.ours ? "Ours" : row.group.replace("methods", "baselines");
      if (group !== currentGroup) {
        currentGroup = group;
        rowIndex = 0;
        groupBody = make("tbody", undefined, "results-group");
        const headingRow = make("tr", undefined, "group-heading");
        const heading = make("th");
        heading.scope = "rowgroup";
        heading.colSpan = data.metrics.length + 1;
        heading.append(make("span", group, "group-label"));
        headingRow.append(heading);
        groupBody.append(headingRow);
        groups.push(groupBody);
      }
      const tr = make("tr", undefined, "data-row");
      if (rowIndex++ % 2 === 0) tr.classList.add("stripe");
      if (row.ours) tr.classList.add("ours");
      const name = make("th", row.method); name.scope = "row"; tr.append(name);
      row.values[state.condition].forEach((value, i) => {
        const cell = make("td");
        const [mean] = value.split(" ± ");
        cell.append(make(parseFloat(mean) === best[i] ? "strong" : "span", mean));
        tr.append(cell);
      });
      groupBody.append(tr);
    });
    [...tableEl.tBodies].forEach(body => body.remove());
    tableEl.append(...groups);
  }
  render();
})();
