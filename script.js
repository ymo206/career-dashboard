
"use strict";

/*
  Career Dashboard
  TCSS 490 Artifact 5: Moonshot
  Week 7 Update

  Application tracking, drag and drop board,
  interviews, resumes, analytics, and local storage.
*/

const STORAGE_KEYS = {
  applications: "careerDashboard_applications_v2",
  interviews: "careerDashboard_interviews_v2",
  resumes: "careerDashboard_resumes_v2"
};

const STATUSES = [
  "Saved",
  "Applied",
  "Interviewing",
  "Offer",
  "Rejected"
];

const PAGE_TITLES = {
  overview: "Overview",
  applications: "Applications",
  board: "Application Board",
  interviews: "Interviews",
  analytics: "Analytics",
  resumes: "Resumes"
};

const $ = id => document.getElementById(id);

function loadData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Unable to load data:", error);
    return [];
  }
}

let applications = loadData(STORAGE_KEYS.applications);
let interviews = loadData(STORAGE_KEYS.interviews);
let resumes = loadData(STORAGE_KEYS.resumes);

let draggedApplicationId = null;
let lastFocusedElement = null;
let toastTimer = null;

function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.applications,
      JSON.stringify(applications)
    );

    localStorage.setItem(
      STORAGE_KEYS.interviews,
      JSON.stringify(interviews)
    );

    localStorage.setItem(
      STORAGE_KEYS.resumes,
      JSON.stringify(resumes)
    );

    return true;
  } catch (error) {
    console.error("Unable to save:", error);
    showToast("Unable to save changes.", true);
    return false;
  }
}

function createId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

function element(tag, className = "", text = null) {
  const node = document.createElement(tag);
  node.className = className;

  if (text !== null) {
    node.textContent = String(text);
  }

  return node;
}

function button(text, className, callback) {
  const node = element("button", className, text);
  node.type = "button";
  node.addEventListener("click", callback);
  return node;
}

function formatDate(value) {
  if (!value) return "Not set";

  const date = new Date(value + "T12:00:00");

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function todayString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function showToast(message, error = false) {
  const toast = $("toast");

  if (!toast) return;

  clearTimeout(toastTimer);

  toast.textContent = message;
  toast.hidden = false;

  toast.style.background = error ? "#582d39" : "#173e37";
  toast.style.borderColor = error ? "#a14c61" : "#337763";

  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

function emptyState(title, description) {
  const container = element("div", "empty-state");

  container.append(
    element("h4", "", title),
    element("p", "", description)
  );

  return container;
}

// ==========================================
// NAVIGATION
// ==========================================

function closeSidebar() {
  $("sidebar").classList.remove("open");
  $("sidebar-backdrop").hidden = true;

  $("mobile-menu-btn").setAttribute(
    "aria-expanded",
    "false"
  );
}

function navigateTo(pageName) {
  if (!PAGE_TITLES[pageName]) return;

  document.querySelectorAll(".page").forEach(page => {
    const active = page.id === `page-${pageName}`;

    page.hidden = !active;
    page.classList.toggle("active", active);
  });

  document.querySelectorAll(".nav-item").forEach(item => {
    const active = item.dataset.page === pageName;

    item.classList.toggle("active", active);

    if (active) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  $("current-page-title").textContent = PAGE_TITLES[pageName];

  closeSidebar();
  renderAll();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    navigateTo(item.dataset.page);
  });
});

document.querySelectorAll("[data-navigate]").forEach(item => {
  item.addEventListener("click", () => {
    navigateTo(item.dataset.navigate);
  });
});

$("mobile-menu-btn").addEventListener("click", () => {
  const sidebar = $("sidebar");
  const open = sidebar.classList.toggle("open");

  $("sidebar-backdrop").hidden = !open;

  $("mobile-menu-btn").setAttribute(
    "aria-expanded",
    String(open)
  );
});

$("sidebar-backdrop").addEventListener(
  "click",
  closeSidebar
);

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    closeSidebar();
  }
});

// ==========================================
// MODALS
// ==========================================

function openModal(id) {
  const modal = $(id);

  if (!modal) return;

  lastFocusedElement = document.activeElement;

  modal.hidden = false;
  document.body.style.overflow = "hidden";

  const input = modal.querySelector(
    "input:not([type='hidden']), select, textarea"
  );

  if (input) input.focus();
}

function closeModal(id) {
  const modal = $(id);

  if (!modal) return;

  modal.hidden = true;

  if (!document.querySelector(".modal-overlay:not([hidden])")) {
    document.body.style.overflow = "";
  }

  if (lastFocusedElement &&
      typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

["application", "interview", "resume"].forEach(name => {
  const modalId = `${name}-modal`;

  $(`close-${name}-modal`).addEventListener(
    "click",
    () => closeModal(modalId)
  );

  $(`cancel-${name}`).addEventListener(
    "click",
    () => closeModal(modalId)
  );

  $(modalId).addEventListener("click", event => {
    if (event.target === $(modalId)) {
      closeModal(modalId);
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;

  const activeModal = document.querySelector(
    ".modal-overlay:not([hidden])"
  );

  if (activeModal) {
    closeModal(activeModal.id);
  } else {
    closeSidebar();
  }
});

// ==========================================
// APPLICATION MANAGEMENT
// ==========================================

function openApplicationForm(application = null) {
  $("application-form").reset();
  $("application-id").value = "";

  $("application-modal-title").textContent =
    application ? "Edit Application" : "Add Application";

  if (application) {
    $("application-id").value = application.id;
    $("company").value = application.company;
    $("position").value = application.position;
    $("location").value = application.location || "";
    $("status").value = application.status;
    $("application-date").value =
      application.applicationDate || "";
    $("deadline").value = application.deadline || "";
    $("job-url").value = application.jobUrl || "";
    $("application-notes").value = application.notes || "";
  } else {
    $("status").value = "Saved";
  }

  openModal("application-modal");
}

[
  "top-add-application",
  "overview-add-btn",
  "applications-add-btn",
  "board-add-btn"
].forEach(id => {
  $(id).addEventListener("click", () => {
    openApplicationForm();
  });
});

$("application-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("application-id").value;
  const company = $("company").value.trim();
  const position = $("position").value.trim();

  if (!company || !position) {
    showToast("Company and position are required.", true);
    return;
  }

  const jobUrl = $("job-url").value.trim();

  if (jobUrl) {
    try {
      const url = new URL(jobUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid link");
      }
    } catch {
      showToast("Enter a valid job posting URL.", true);
      return;
    }
  }

  const now = new Date().toISOString();

  const data = {
    company,
    position,
    location: $("location").value.trim(),
    status: $("status").value,
    applicationDate: $("application-date").value,
    deadline: $("deadline").value,
    jobUrl,
    notes: $("application-notes").value.trim(),
    updatedAt: now
  };

  if (id) {
    const index = applications.findIndex(app => app.id === id);

    if (index < 0) {
      showToast("Application not found.", true);
      return;
    }

    applications[index] = {
      ...applications[index],
      ...data
    };
  } else {
    applications.unshift({
      id: createId(),
      ...data,
      createdAt: now
    });
  }

  saveData();
  closeModal("application-modal");
  renderAll();

  showToast(id ? "Application updated." : "Application added.");
});

function editApplication(id) {
  const app = applications.find(item => item.id === id);

  if (app) openApplicationForm(app);
}

function deleteApplication(id) {
  const app = applications.find(item => item.id === id);

  if (!app) return;

  if (!confirm(`Delete the application for ${app.company}?`)) {
    return;
  }

  applications = applications.filter(item => item.id !== id);

  saveData();
  renderAll();
  showToast("Application deleted.");
}

function updateApplicationStatus(id, newStatus) {
  if (!STATUSES.includes(newStatus)) return;

  const application = applications.find(app => app.id === id);

  if (!application) return;

  if (application.status === newStatus) return;

  const oldStatus = application.status;

  application.status = newStatus;
  application.updatedAt = new Date().toISOString();

  if (!saveData()) {
    application.status = oldStatus;
    renderAll();
    return;
  }

  renderAll();
  showToast(`Moved to ${newStatus}.`);
}

// ==========================================
// APPLICATION STATISTICS
// ==========================================

function countStatus(status) {
  return applications.filter(
    app => app.status === status
  ).length;
}

function renderStatistics() {
  const total = applications.length;
  const applied = countStatus("Applied");
  const interviewing = countStatus("Interviewing");
  const offers = countStatus("Offer");

  $("stat-total").textContent = total;
  $("stat-applied").textContent = applied;
  $("stat-interviewing").textContent = interviewing;
  $("stat-offers").textContent = offers;

  $("analytics-total").textContent = total;

  const interviewRate = total
    ? Math.round((interviewing / total) * 100)
    : 0;

  const offerRate = total
    ? Math.round((offers / total) * 100)
    : 0;

  $("analytics-interview-rate").textContent =
    `${interviewRate}%`;

  $("analytics-offer-rate").textContent =
    `${offerRate}%`;
}

function statusBadge(status) {
  const safeStatus = STATUSES.includes(status)
    ? status
    : "Saved";

  return element(
    "span",
    `status-badge status-${safeStatus.toLowerCase()}`,
    safeStatus
  );
}

function appendEmptyRow(tbody, columns, message) {
  const row = element("tr");
  const cell = element("td", "empty-table", message);

  cell.colSpan = columns;
  row.appendChild(cell);
  tbody.appendChild(row);
}

// ==========================================
// RECENT APPLICATIONS
// ==========================================

function renderRecentApplications() {
  const tbody = $("recent-applications-body");
  tbody.replaceChildren();

  const recent = [...applications]
    .sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    )
    .slice(0, 5);

  if (!recent.length) {
    appendEmptyRow(
      tbody,
      4,
      "No applications yet. Add your first application."
    );
    return;
  }

  recent.forEach(app => {
    const row = element("tr");
    const status = element("td");

    status.appendChild(statusBadge(app.status));

    row.append(
      element("td", "", app.company),
      element("td", "", app.position),
      status,
      element("td", "", formatDate(app.applicationDate))
    );

    tbody.appendChild(row);
  });
}

// ==========================================
// APPLICATION TABLE
// ==========================================

function getFilteredApplications() {
  const search = $("application-search")
    .value.trim().toLowerCase();

  const status = $("status-filter").value;
  const sort = $("sort-applications").value;

  const results = applications.filter(app => {
    const matchesSearch =
      app.company.toLowerCase().includes(search) ||
      app.position.toLowerCase().includes(search);

    const matchesStatus =
      status === "All" || app.status === status;

    return matchesSearch && matchesStatus;
  });

  results.sort((a, b) => {
    if (sort === "company") {
      return a.company.localeCompare(b.company);
    }

    const first = a.createdAt || "";
    const second = b.createdAt || "";

    return sort === "oldest"
      ? first.localeCompare(second)
      : second.localeCompare(first);
  });

  return results;
}

function renderApplicationsTable() {
  const tbody = $("applications-table-body");
  tbody.replaceChildren();

  const filtered = getFilteredApplications();

  $("application-count").textContent =
    `Showing ${filtered.length} of ${applications.length} applications`;

  if (!filtered.length) {
    appendEmptyRow(
      tbody,
      6,
      "No applications match your search."
    );
    return;
  }

  filtered.forEach(app => {
    const row = element("tr");
    const status = element("td");
    const actions = element("td");
    const actionGroup = element("div", "table-actions");

    status.appendChild(statusBadge(app.status));

    actionGroup.append(
      button("Edit", "", () => editApplication(app.id)),
      button("Delete", "delete", () =>
        deleteApplication(app.id)
      )
    );

    actions.appendChild(actionGroup);

    row.append(
      element("td", "", app.company),
      element("td", "", app.position),
      element("td", "", app.location || "Not specified"),
      status,
      element("td", "", formatDate(app.applicationDate)),
      actions
    );

    tbody.appendChild(row);
  });
}

[
  "application-search",
  "status-filter",
  "sort-applications"
].forEach(id => {
  $(id).addEventListener(
    id === "application-search" ? "input" : "change",
    renderApplicationsTable
  );
});

// ==========================================
// WEEK 7: DRAG AND DROP APPLICATION BOARD
// ==========================================

function clearDragStyles() {
  document.querySelectorAll(".kanban-column").forEach(column => {
    column.classList.remove("drag-over");
    column.style.borderColor = "";
    column.style.backgroundColor = "";
  });

  document.querySelectorAll(".kanban-card").forEach(card => {
    card.classList.remove("dragging");
    card.style.opacity = "";
  });
}

function createBoardCard(app) {
  const card = element("article", "kanban-card");

  card.dataset.applicationId = app.id;
  card.draggable = true;

  card.setAttribute(
    "aria-label",
    `${app.company}, ${app.position}, ${app.status}`
  );

  const company = element("h4", "", app.company);
  const position = element("p", "", app.position);
  const date = element(
    "span",
    "card-date",
    formatDate(app.applicationDate)
  );

  const select = element("select");

  select.setAttribute(
    "aria-label",
    `Change status for ${app.company}`
  );

  STATUSES.forEach(status => {
    const option = element("option", "", status);
    option.value = status;
    option.selected = status === app.status;

    select.appendChild(option);
  });

  select.addEventListener("change", event => {
    updateApplicationStatus(app.id, event.target.value);
  });

  const edit = button(
    "Edit Details",
    "text-button",
    () => editApplication(app.id)
  );

  card.append(company, position, date, select, edit);

  // Start dragging an application.
  card.addEventListener("dragstart", event => {
    if (event.target !== card) {
      event.preventDefault();
      return;
    }

    draggedApplicationId = app.id;

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", app.id);

    requestAnimationFrame(() => {
      card.classList.add("dragging");
      card.style.opacity = "0.45";
    });
  });

  card.addEventListener("dragend", () => {
    draggedApplicationId = null;
    clearDragStyles();
  });

  return card;
}

function setupBoardDropZones() {
  document.querySelectorAll(".kanban-column").forEach(column => {
    const targetStatus = column.dataset.status;

    column.addEventListener("dragover", event => {
      if (!draggedApplicationId) return;

      event.preventDefault();
      event.dataTransfer.dropEffect = "move";

      clearDragStyles();

      column.classList.add("drag-over");
      column.style.borderColor = "#64adff";
      column.style.backgroundColor = "#172943";
    });

    column.addEventListener("dragleave", event => {
      if (column.contains(event.relatedTarget)) return;

      column.classList.remove("drag-over");
      column.style.borderColor = "";
      column.style.backgroundColor = "";
    });

    column.addEventListener("drop", event => {
      event.preventDefault();

      const applicationId =
        draggedApplicationId ||
        event.dataTransfer.getData("text/plain");

      draggedApplicationId = null;
      clearDragStyles();

      if (!applicationId || !STATUSES.includes(targetStatus)) {
        return;
      }

      updateApplicationStatus(applicationId, targetStatus);
    });
  });
}

function renderBoard() {
  STATUSES.forEach(status => {
    const key = status.toLowerCase();

    const list = $(`board-${key}`);
    const count = $(`board-count-${key}`);

    list.replaceChildren();

    const matching = applications.filter(
      app => app.status === status
    );

    count.textContent = matching.length;

    if (!matching.length) {
      list.appendChild(
        element("p", "kanban-empty", "Drop applications here")
      );
      return;
    }

    matching.forEach(app => {
      list.appendChild(createBoardCard(app));
    });
  });
}

// ==========================================
// INTERVIEW MANAGEMENT
// ==========================================

function openInterviewForm(interview = null) {
  $("interview-form").reset();
  $("interview-id").value = "";

  $("interview-modal-title").textContent =
    interview ? "Edit Interview" : "Schedule Interview";

  if (interview) {
    $("interview-id").value = interview.id;
    $("interview-company").value = interview.company;
    $("interview-position").value = interview.position || "";
    $("interview-date").value = interview.date;
    $("interview-time").value = interview.time || "";
    $("interview-type").value = interview.type;
    $("interview-status").value = interview.status;
    $("interview-notes").value = interview.notes || "";
  }

  openModal("interview-modal");
}

$("add-interview-btn").addEventListener("click", () => {
  openInterviewForm();
});

$("interview-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("interview-id").value;
  const company = $("interview-company").value.trim();
  const date = $("interview-date").value;

  if (!company || !date) {
    showToast("Company and date are required.", true);
    return;
  }

  const data = {
    company,
    position: $("interview-position").value.trim(),
    date,
    time: $("interview-time").value,
    type: $("interview-type").value,
    status: $("interview-status").value,
    notes: $("interview-notes").value.trim()
  };

  if (id) {
    const index = interviews.findIndex(item => item.id === id);

    if (index < 0) return;

    interviews[index] = {
      ...interviews[index],
      ...data
    };
  } else {
    interviews.push({
      id: createId(),
      ...data,
      createdAt: new Date().toISOString()
    });
  }

  saveData();
  closeModal("interview-modal");
  renderAll();

  showToast(id ? "Interview updated." : "Interview scheduled.");
});

function deleteInterview(id) {
  if (!confirm("Delete this interview?")) return;

  interviews = interviews.filter(item => item.id !== id);

  saveData();
  renderAll();
  showToast("Interview deleted.");
}

function createInterviewCard(interview, actionsEnabled = true) {
  const card = element("article", "interview-card");
  const details = element("div");

  details.append(
    element("h4", "", interview.company),
    element("p", "", interview.position || "Interview"),
    element(
      "p",
      "",
      `${formatDate(interview.date)} ${
        interview.time ? "at " + interview.time : ""
      }`
    ),
    element(
      "p",
      "",
      `${interview.type} · ${interview.status}`
    )
  );

  if (interview.notes) {
    details.appendChild(
      element("p", "", interview.notes)
    );
  }

  card.appendChild(details);

  if (actionsEnabled) {
    const actions = element("div", "card-actions");

    actions.append(
      button("Edit", "", () => openInterviewForm(interview)),
      button("Delete", "delete", () =>
        deleteInterview(interview.id)
      )
    );

    card.appendChild(actions);
  }

  return card;
}

function renderInterviews() {
  const list = $("interview-list");
  const overview = $("overview-interviews");

  list.replaceChildren();
  overview.replaceChildren();

  const sorted = [...interviews].sort((a, b) => {
    const first = `${a.date}T${a.time || "00:00"}`;
    const second = `${b.date}T${b.time || "00:00"}`;

    return first.localeCompare(second);
  });

  if (!sorted.length) {
    list.appendChild(
      emptyState(
        "No interviews yet",
        "Schedule an interview to start."
      )
    );
  } else {
    sorted.forEach(interview => {
      list.appendChild(createInterviewCard(interview));
    });
  }

  const upcoming = sorted.filter(interview =>
    interview.status === "Scheduled" &&
    interview.date >= todayString()
  );

  if (!upcoming.length) {
    overview.appendChild(
      emptyState(
        "No upcoming interviews",
        "Scheduled interviews will appear here."
      )
    );
  } else {
    upcoming.slice(0, 3).forEach(interview => {
      overview.appendChild(
        createInterviewCard(interview, false)
      );
    });
  }
}

// ==========================================
// RESUME ORGANIZATION
// ==========================================

function openResumeForm(resume = null) {
  $("resume-form").reset();
  $("resume-id").value = "";

  $("resume-modal-title").textContent =
    resume ? "Edit Resume" : "Add Resume";

  if (resume) {
    $("resume-id").value = resume.id;
    $("resume-name").value = resume.name;
    $("resume-purpose").value = resume.purpose || "";
    $("resume-notes").value = resume.notes || "";
  }

  openModal("resume-modal");
}

$("add-resume-btn").addEventListener("click", () => {
  openResumeForm();
});

$("resume-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = $("resume-id").value;
  const name = $("resume-name").value.trim();

  if (!name) {
    showToast("Resume name is required.", true);
    return;
  }

  const data = {
    name,
    purpose: $("resume-purpose").value.trim(),
    notes: $("resume-notes").value.trim()
  };

  if (id) {
    const index = resumes.findIndex(item => item.id === id);

    if (index < 0) return;

    resumes[index] = {
      ...resumes[index],
      ...data
    };
  } else {
    resumes.push({
      id: createId(),
      ...data,
      createdAt: new Date().toISOString()
    });
  }

  saveData();
  closeModal("resume-modal");
  renderAll();

  showToast(id ? "Resume updated." : "Resume added.");
});

function deleteResume(id) {
  if (!confirm("Delete this resume entry?")) return;

  resumes = resumes.filter(item => item.id !== id);

  saveData();
  renderAll();
  showToast("Resume deleted.");
}

function renderResumes() {
  const list = $("resume-list");
  list.replaceChildren();

  if (!resumes.length) {
    list.appendChild(
      emptyState(
        "No resumes added",
        "Add a resume entry to organize your versions."
      )
    );
    return;
  }

  resumes.forEach(resume => {
    const card = element("article", "resume-card");
    const details = element("div");

    details.append(
      element("h4", "", resume.name),
      element("p", "", resume.purpose || "General resume")
    );

    if (resume.notes) {
      details.appendChild(
        element("p", "", resume.notes)
      );
    }

    const actions = element("div", "card-actions");

    actions.append(
      button("Edit", "", () => openResumeForm(resume)),
      button("Delete", "delete", () => deleteResume(resume.id))
    );

    card.append(details, actions);
    list.appendChild(card);
  });
}

// ==========================================
// ANALYTICS
// ==========================================

function renderChartRow(container, name, count, total) {
  const row = element("div", "chart-row");
  const track = element("div", "chart-bar");
  const fill = element("div", "chart-bar-fill");

  fill.style.width = total
    ? `${(count / total) * 100}%`
    : "0%";

  track.appendChild(fill);

  row.append(
    element("span", "", name),
    track,
    element("strong", "", count)
  );

  container.appendChild(row);
}

function renderAnalytics() {
  const chart = $("analytics-status-chart");
  const activity = $("analytics-activity-chart");
  const progress = $("overview-status-bars");

  chart.replaceChildren();
  activity.replaceChildren();
  progress.replaceChildren();

  const total = applications.length;

  STATUSES.forEach(status => {
    const count = countStatus(status);

    renderChartRow(chart, status, count, total);

    const row = element("div", "status-row");
    const track = element("div", "status-track");
    const fill = element("div", "status-fill");

    fill.style.width = total
      ? `${(count / total) * 100}%`
      : "0%";

    track.appendChild(fill);

    row.append(
      element("span", "", status),
      track,
      element("strong", "", count)
    );

    progress.appendChild(row);
  });

  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    months.push({
      key: `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`,

      label: date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit"
      })
    });
  }

  const monthlyCounts = months.map(month => ({
    ...month,

    count: applications.filter(app => {
      const date = app.applicationDate ||
        (app.createdAt || "").slice(0, 10);

      return date.startsWith(month.key);
    }).length
  }));

  const maximum = Math.max(
    1,
    ...monthlyCounts.map(month => month.count)
  );

  monthlyCounts.forEach(month => {
    renderChartRow(
      activity,
      month.label,
      month.count,
      maximum
    );
  });
}

// ==========================================
// EXPORT DATA
// ==========================================

$("export-applications").addEventListener("click", () => {
  if (!applications.length) {
    showToast("No applications to export.", true);
    return;
  }

  const blob = new Blob(
    [JSON.stringify(applications, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `career-applications-${todayString()}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  showToast("Application data exported.");
});

// ==========================================
// INITIALIZE
// ==========================================

function renderAll() {
  renderStatistics();
  renderRecentApplications();
  renderApplicationsTable();
  renderBoard();
  renderInterviews();
  renderResumes();
  renderAnalytics();
}

setupBoardDropZones();
renderAll();

console.log("Career Dashboard Week 7 initialized.");
