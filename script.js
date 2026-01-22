let attendanceData = {};
const today = new Date().toISOString().split("T")[0];

/* LOAD DATA */
fetch("data.json")
  .then(res => res.json())
  .then(data => {
    attendanceData = data.attendanceByDate;
    createFilter();
    renderSummary();
    renderTotalSummary();
    setupAnalytics();
  });

/* FILTER */
const toggleBtn = document.getElementById("filterToggle");
const dropdown = document.getElementById("departmentFilter");

toggleBtn.onclick = e => {
  e.stopPropagation();
  dropdown.style.display = dropdown.style.display === "block" ? "none" : "block";
};

document.addEventListener("click", () => dropdown.style.display = "none");

/* CREATE FILTER */
function createFilter() {
  const dataToday = attendanceData[today];
  dropdown.innerHTML = `
    <label><input type="checkbox" id="all" checked> All</label>
  `;
  Object.keys(dataToday).forEach(d => {
    dropdown.innerHTML += `
      <label><input type="checkbox" class="dept-check" value="${d}" checked> ${d}</label>
    `;
  });
  dropdown.addEventListener("change", handleFilterChange);
}

function handleFilterChange(e) {
  const all = document.getElementById("all");
  const checks = document.querySelectorAll(".dept-check");

  if (e.target.id === "all") {
    checks.forEach(c => c.checked = all.checked);
  } else {
    all.checked = [...checks].every(c => c.checked);
  }
  renderSummary();
}

/* SUMMARY */
function renderSummary() {
  const table = document.getElementById("deptTable");
  const peopleCount = document.getElementById("peopleCountToday");
  const data = attendanceData[today];

  const active = [...document.querySelectorAll(".dept-check")]
    .filter(c => c.checked)
    .map(c => c.value);

  const filtered = Object.entries(data).filter(([d]) => active.includes(d));
  const total = filtered.reduce((s, [, v]) => s + v, 0);

  peopleCount.textContent = total;
  table.innerHTML = "";

  filtered.forEach(([dept, val], i) => {
    const occ = total ? ((val / total) * 100).toFixed(1) : 0;
    table.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${dept}</td>
        <td><div class="bar" style="width:${occ}%"></div> ${occ}%</td>
        <td>${val} / ${attendanceData[today][dept]}</td>
      </tr>
    `;
  });
}

/* ANALYTICS */
function setupAnalytics() {
  const picker = document.getElementById("datePicker");
  picker.value = today;
  picker.dispatchEvent(new Event("change"));

  picker.addEventListener("change", () => {
    const table = document.getElementById("attendanceTable");
    const totalEl = document.getElementById("analyticsTotal");
    table.innerHTML = "";

    const data = attendanceData[picker.value];
    if (!data) return;

    const total = Object.values(data).reduce((a,b)=>a+b,0);
    totalEl.textContent = total;

    let i=1;
    for (let d in data) {
      const occ = ((data[d]/total)*100).toFixed(1);
      table.innerHTML += `
        <tr>
          <td>${i++}</td>
          <td>${d}</td>
          <td><div class="bar" style="width:${occ}%"></div> ${occ}%</td>
          <td>${data[d]} / ${attendanceData[today][d]}</td>
        </tr>
      `;
    }
  });
}

/* TOTAL SUMMARY */
function renderTotalSummary() {
  const tables = [
    document.getElementById("totalSummaryTable"),
    document.getElementById("totalSummaryTableAnalytics")
  ];
  const data = attendanceData[today];

  tables.forEach(t => {
    t.innerHTML = "";
    let i=1;
    for (let d in data) {
      t.innerHTML += `
        <tr>
          <td>${i++}</td>
          <td>${d}</td>
          <td>${data[d]}</td>
        </tr>
      `;
    }
  });
}

/* DATE TIME */
setInterval(() => {
  const now = new Date();

  const formatted = now.toLocaleString("en-US", {
    weekday: "long",
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  document.getElementById("dtSummary").textContent = formatted;
  document.getElementById("dtAnalytics").textContent = formatted;
}, 1000);


/* TABS */
document.querySelectorAll(".tab").forEach(t => {
  t.onclick = () => {
    document.querySelectorAll(".tab,.tab-content")
      .forEach(e => e.classList.remove("active"));
    t.classList.add("active");
    document.getElementById(t.dataset.tab).classList.add("active");
  };
});
