
"use strict";

/*
  Career Dashboard
  TCSS 490 - Artifact 5: The Moonshot
  Week 8: Full Backup and Restore
*/

// ==========================================
// CONFIGURATION AND DATA
// ==========================================

const $ = id => document.getElementById(id);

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

function loadData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Could not load saved data:", error);
    return [];
  }
}

let applications = loadData(STORAGE_KEYS.applications);
let interviews = loadData(STORAGE_KEYS.interviews);
let resumes = loadData(STORAGE_KEYS.resumes);

let draggedApplicationId = null;
let lastFocusedElement = null;
let toastTimer = null;

// ==========================================
// GENERAL HELPERS
// ==========================================

function showToast(message, error = false) {
  const toast = $("toast");

  if (!toast) {
    console.log(message);
    return;
  }

  clearTimeout(toastTimer);

  toast.textContent = message;
  toast.hidden = false;

  toast.style.background = error
    ? "#582d39"
    : "#173e37";

  toast.style.borderColor = error
    ? "#a14c61"
    : "#337763";

  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 4000);
}

function saveData() {
  try {
    const originals = Object.fromEntries(
      Object.entries(STORAGE_KEYS).map(([name, key]) => [
        name,
        localStorage.getItem(key)
      ])
    );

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
      for (const [name, key] of Object.entries(STORAGE_KEYS)) {
        try {
          if (originals[name] === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, originals[name]);
          }
        } catch (restoreError) {
          console.error(restoreError);
        }
      }

      throw error;
    }
  } catch (error) {
    console.error(error);
    showToast("Could not save changes.", true);
    return false;
  }
}

function makeId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2)
  );
}

function node(tag, className = "", text = null) {
  const element = document.createElement(tag);

  element.className = className;

  if (text !== null) {
    element.textContent = String(text);
  }

  return element;
}

function btn(text, className, callback) {
  const button = node("button", className, text);

  button.type = "button";
  button.addEventListener("click", callback);

  return button;
}

function on(id, event, callback) {
  const element = $(id);

  if (element) {
    element.addEventListener(event, callback);
  }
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

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function emptyState(title, description) {
  const container = node("div", "empty-state");

  container.append(
    node("h4", "", title),
    node("p", "", description)
  );

  return container;
}

// ==========================================
// NAVIGATION
// ==========================================

function closeSidebar() {
  const sidebar = $("sidebar");
  const backdrop = $("sidebar-backdrop");
  const menuButton = $("mobile-menu-btn");

  if (sidebar) {
    sidebar.classList.remove("open");
  }

  if (backdrop) {
    backdrop.hidden = true;
  }

  if (menuButton) {
    menuButton.setAttribute("aria-expanded", "false");
  }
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

  const title = $("current-page-title");

  if (title) {
    title.textContent = PAGE_TITLES[pageName];
  }

  closeSidebar();
  renderAll();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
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

on("mobile-menu-btn", "click", () => {
  const sidebar = $("sidebar");
  const backdrop = $("sidebar-backdrop");
  const menuButton = $("mobile-menu-btn");

  const open = sidebar.classList.toggle("open");

  backdrop.hidden = !open;

  menuButton.setAttribute(
    "aria-expanded",
    String(open)
  );
});

on("sidebar-backdrop", "click", closeSidebar);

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

  if (input) {
    input.focus();
  }
}

function closeModal(id) {
  const modal = $(id);

  if (!modal) return;

  modal.hidden = true;

  if (!document.querySelector(".modal-overlay:not([hidden])")) {
    document.body.style.overflow = "";
  }

  if (
    lastFocusedElement &&
    typeof lastFocusedElement.focus === "function"
  ) {
    lastFocusedElement.focus();
  }
}

["application", "interview", "resume"].forEach(name => {
  const modalId = `${name}-modal`;

  on(`close-${name}-modal`, "click", () => {
    closeModal(modalId);
  });

  on(`cancel-${name}`, "click", () => {
    closeModal(modalId);
  });

  on(modalId, "click", event => {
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

  $("application-id").value = application
    ? application.id
    : "";

  $("application-modal-title").textContent = application
    ? "Edit Application"
    : "Add Application";

  $("company").value = application?.company || "";
  $("position").value = application?.position || "";
  $("location").value = application?.location || "";
  $("status").value = application?.status || "Saved";

  $("application-date").value =
    application?.applicationDate || "";

  $("deadline").value = application?.deadline || "";
  $("job-url").value = application?.jobUrl || "";

  $("application-notes").value =
    application?.notes || "";

  openModal("application-modal");
}

[
  "top-add-application",
  "overview-add-btn",
  "applications-add-btn",
  "board-add-btn"
].forEach(id => {
  on(id, "click", () => openApplicationForm());
});

on("application-form", "submit", event => {
  event.preventDefault();

  const id = $("application-id").value;

  const company = $("company").value.trim();
  const position = $("position").value.trim();

  if (!company || !position) {
    showToast(
      "Company and position are required.",
      true
    );
    return;
  }

  const jobUrl = $("job-url").value.trim();

  if (jobUrl) {
    try {
      const url = new URL(jobUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid URL");
      }
    } catch {
      showToast("Enter a valid job URL.", true);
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

  if (!STATUSES.includes(data.status)) {
    showToast("Invalid application status.", true);
    return;
  }

  if (id) {
    const index = applications.findIndex(
      application => application.id === id
    );

    if (index < 0) return;

    applications[index] = {
      ...applications[index],
      ...data
    };
  } else {
    applications.unshift({
      id: makeId(),
      ...data,
      createdAt: now
    });
  }

  if (saveData()) {
    closeModal("application-modal");
    renderAll();

    showToast(
      id ? "Application updated." : "Application added."
    );
  }
});

function editApplication(id) {
  const application = applications.find(
    item => item.id === id
  );

  if (application) {
    openApplicationForm(application);
  }
}

function deleteApplication(id) {
  const application = applications.find(
    item => item.id === id
  );

  if (!application) return;

  if (
    !confirm(
      `Delete the application for ${application.company}?`
    )
  ) {
    return;
  }

  applications = applications.filter(
    item => item.id !== id
  );

  if (saveData()) {
    renderAll();
    showToast("Application deleted.");
  }
}

function updateApplicationStatus(id, newStatus) {
  if (!STATUSES.includes(newStatus)) return;

  const application = applications.find(
    item => item.id === id
  );

  if (!application) return;
  if (application.status === newStatus) return;

  const oldStatus = application.status;
  const oldUpdated = application.updatedAt;

  application.status = newStatus;
  application.updatedAt = new Date().toISOString();

  if (!saveData()) {
    application.status = oldStatus;
    application.updatedAt = oldUpdated;
  }

  renderAll();

  if (application.status === newStatus) {
    showToast(`Moved to ${newStatus}.`);
  }
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function countStatus(status) {
  return applications.filter(
    application => application.status === status
  ).length;
}

function renderStatistics() {
  const total = applications.length;

  const values = [
    ["stat-total", total],
    ["stat-applied", countStatus("Applied")],
    ["stat-interviewing", countStatus("Interviewing")],
    ["stat-offers", countStatus("Offer")],
    ["analytics-total", total],

    [
      "analytics-interview-rate",
      total
        ? Math.round(
            countStatus("Interviewing") / total * 100
          ) + "%"
        : "0%"
    ],

    [
      "analytics-offer-rate",
      total
        ? Math.round(
            countStatus("Offer") / total * 100
          ) + "%"
        : "0%"
    ]
  ];

  values.forEach(([id, value]) => {
    const target = $(id);

    if (target) {
      target.textContent = value;
    }
  });
}

function statusBadge(status) {
  const safeStatus = STATUSES.includes(status)
    ? status
    : "Saved";

  return node(
    "span",
    `status-badge status-${safeStatus.toLowerCase()}`,
    safeStatus
  );
}

function addEmptyRow(tbody, columns, message) {
  const row = node("tr");
  const cell = node("td", "empty-table", message);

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
      (b.createdAt || "").localeCompare(
        a.createdAt || ""
      )
    )
    .slice(0, 5);

  if (!recent.length) {
    addEmptyRow(
      tbody,
      4,
      "No applications yet. Add your first application."
    );
    return;
  }

  recent.forEach(application => {
    const row = node("tr");
    const statusCell = node("td");

    statusCell.appendChild(
      statusBadge(application.status)
    );

    row.append(
      node("td", "", application.company),
      node("td", "", application.position),
      statusCell,
      node(
        "td",
        "",
        formatDate(application.applicationDate)
      )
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

  const results = applications.filter(application => {
    const company = String(
      application.company || ""
    ).toLowerCase();

    const position = String(
      application.position || ""
    ).toLowerCase();

    const matchesSearch =
      company.includes(search) ||
      position.includes(search);

    const matchesStatus =
      status === "All" ||
      status === application.status;

    return matchesSearch && matchesStatus;
  });

  results.sort((a, b) => {
    if (sort === "company") {
      return a.company.localeCompare(b.company);
    }

    if (sort === "oldest") {
      return (a.createdAt || "").localeCompare(
        b.createdAt || ""
      );
    }

    return (b.createdAt || "").localeCompare(
      a.createdAt || ""
    );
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
    addEmptyRow(
      tbody,
      6,
      "No applications match your search."
    );
    return;
  }

  filtered.forEach(application => {
    const row = node("tr");
    const statusCell = node("td");
    const actionsCell = node("td");
    const actions = node("div", "table-actions");

    statusCell.appendChild(
      statusBadge(application.status)
    );

    actions.append(
      btn(
        "Edit",
        "",
        () => editApplication(application.id)
      ),

      btn(
        "Delete",
        "delete",
        () => deleteApplication(application.id)
      )
    );

    actionsCell.appendChild(actions);

    row.append(
      node("td", "", application.company),
      node("td", "", application.position),
      node(
        "td",
        "",
        application.location || "Not specified"
      ),
      statusCell,
      node(
        "td",
        "",
        formatDate(application.applicationDate)
      ),
      actionsCell
    );

    tbody.appendChild(row);
  });
}

[
  "application-search",
  "status-filter",
  "sort-applications"
].forEach(id => {
  on(
    id,
    id === "application-search"
      ? "input"
      : "change",
    renderApplicationsTable
  );
});

// ==========================================
// WEEK 7: DRAG AND DROP APPLICATION BOARD
// ==========================================

function clearDragStyles() {
  document.querySelectorAll(
    ".kanban-column"
  ).forEach(column => {
    column.classList.remove("drag-over");
    column.style.borderColor = "";
    column.style.backgroundColor = "";
  });

  document.querySelectorAll(
    ".kanban-card"
  ).forEach(card => {
    card.classList.remove("dragging");
    card.style.opacity = "";
  });
}

function createBoardCard(application) {
  const card = node("article", "kanban-card");

  card.dataset.applicationId = application.id;
  card.draggable = true;

  card.setAttribute(
    "aria-label",
    `${application.company}, ${application.position}, ${application.status}`
  );

  const select = node("select");

  select.setAttribute(
    "aria-label",
    `Change status for ${application.company}`
  );

  STATUSES.forEach(status => {
    const option = node("option", "", status);

    option.value = status;
    option.selected =
      status === application.status;

    select.appendChild(option);
  });

  select.addEventListener("change", event => {
    updateApplicationStatus(
      application.id,
      event.target.value
    );
  });

  card.append(
    node("h4", "", application.company),
    node("p", "", application.position),
    node(
      "span",
      "card-date",
      formatDate(application.applicationDate)
    ),
    select,

    btn(
      "Edit Details",
      "text-button",
      () => editApplication(application.id)
    )
  );

  card.addEventListener("dragstart", event => {
    if (event.target !== card) {
      event.preventDefault();
      return;
    }

    draggedApplicationId = application.id;

    event.dataTransfer.effectAllowed = "move";

    event.dataTransfer.setData(
      "text/plain",
      application.id
    );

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
  document.querySelectorAll(
    ".kanban-column"
  ).forEach(column => {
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
      if (
        column.contains(event.relatedTarget)
      ) {
        return;
      }

      column.classList.remove("drag-over");
      column.style.borderColor = "";
      column.style.backgroundColor = "";
    });

    column.addEventListener("drop", event => {
      event.preventDefault();

      const applicationId =
        draggedApplicationId ||
        event.dataTransfer.getData(
          "text/plain"
        );

      draggedApplicationId = null;
      clearDragStyles();

      if (
        applicationId &&
        STATUSES.includes(targetStatus)
      ) {
        updateApplicationStatus(
          applicationId,
          targetStatus
        );
      }
    });
  });
}

function renderBoard() {
  STATUSES.forEach(status => {
    const key = status.toLowerCase();

    const list = $(`board-${key}`);
    const count = $(`board-count-${key}`);

    if (!list || !count) return;

    list.replaceChildren();

    const matching = applications.filter(
      application =>
        application.status === status
    );

    count.textContent = matching.length;

    if (!matching.length) {
      list.appendChild(
        node(
          "p",
          "kanban-empty",
          "Drop applications here"
        )
      );
      return;
    }

    matching.forEach(application => {
      list.appendChild(
        createBoardCard(application)
      );
    });
  });
}

// ==========================================
// INTERVIEW MANAGEMENT
// ==========================================

function openInterviewForm(interview = null) {
  $("interview-form").reset();

  $("interview-id").value =
    interview?.id || "";

  $("interview-modal-title").textContent =
    interview
      ? "Edit Interview"
      : "Schedule Interview";

  const fields = [
    ["interview-company", "company"],
    ["interview-position", "position"],
    ["interview-date", "date"],
    ["interview-time", "time"],
    ["interview-type", "type"],
    ["interview-status", "status"],
    ["interview-notes", "notes"]
  ];

  if (interview) {
    fields.forEach(([id, key]) => {
      if (interview[key] != null) {
        $(id).value = interview[key];
      }
    });
  }

  openModal("interview-modal");
}

on("add-interview-btn", "click", () => {
  openInterviewForm();
});

on("interview-form", "submit", event => {
  event.preventDefault();

  const id = $("interview-id").value;

  const company = $("interview-company")
    .value.trim();

  const date = $("interview-date").value;

  if (!company || !date) {
    showToast(
      "Company and date are required.",
      true
    );
    return;
  }

  const data = {
    company,
    position: $("interview-position")
      .value.trim(),
    date,
    time: $("interview-time").value,
    type: $("interview-type").value,
    status: $("interview-status").value,
    notes: $("interview-notes").value.trim()
  };

  if (id) {
    const index = interviews.findIndex(
      item => item.id === id
    );

    if (index < 0) return;

    interviews[index] = {
      ...interviews[index],
      ...data
    };
  } else {
    interviews.push({
      id: makeId(),
      ...data,
      createdAt: new Date().toISOString()
    });
  }

  if (saveData()) {
    closeModal("interview-modal");
    renderAll();

    showToast(
      id
        ? "Interview updated."
        : "Interview scheduled."
    );
  }
});

function deleteInterview(id) {
  if (!confirm("Delete this interview?")) {
    return;
  }

  interviews = interviews.filter(
    interview => interview.id !== id
  );

  if (saveData()) {
    renderAll();
    showToast("Interview deleted.");
  }
}

function createInterviewCard(
  interview,
  editable = true
) {
  const card = node(
    "article",
    "interview-card"
  );

  const details = node("div");

  details.append(
    node("h4", "", interview.company),

    node(
      "p",
      "",
      interview.position || "Interview"
    ),

    node(
      "p",
      "",
      `${formatDate(interview.date)} ${
        interview.time
          ? "at " + interview.time
          : ""
      }`
    ),

    node(
      "p",
      "",
      `${interview.type || "Interview"} · ${
        interview.status || "Scheduled"
      }`
    )
  );

  if (interview.notes) {
    details.appendChild(
      node("p", "", interview.notes)
    );
  }

  card.appendChild(details);

  if (editable) {
    const actions = node(
      "div",
      "card-actions"
    );

    actions.append(
      btn(
        "Edit",
        "",
        () => openInterviewForm(interview)
      ),

      btn(
        "Delete",
        "delete",
        () => deleteInterview(interview.id)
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

  const sorted = [...interviews].sort(
    (a, b) => {
      const first =
        `${a.date}T${a.time || "00:00"}`;

      const second =
        `${b.date}T${b.time || "00:00"}`;

      return first.localeCompare(second);
    }
  );

  if (!sorted.length) {
    list.appendChild(
      emptyState(
        "No interviews yet",
        "Schedule an interview to start."
      )
    );
  } else {
    sorted.forEach(interview => {
      list.appendChild(
        createInterviewCard(interview)
      );
    });
  }

  const upcoming = sorted.filter(
    interview =>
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
        createInterviewCard(
          interview,
          false
        )
      );
    });
  }
}

// ==========================================
// RESUME MANAGEMENT
// ==========================================

function openResumeForm(resume = null) {
  $("resume-form").reset();

  $("resume-id").value =
    resume?.id || "";

  $("resume-modal-title").textContent =
    resume
      ? "Edit Resume"
      : "Add Resume";

  $("resume-name").value =
    resume?.name || "";

  $("resume-purpose").value =
    resume?.purpose || "";

  $("resume-notes").value =
    resume?.notes || "";

  openModal("resume-modal");
}

on("add-resume-btn", "click", () => {
  openResumeForm();
});

on("resume-form", "submit", event => {
  event.preventDefault();

  const id = $("resume-id").value;

  const name = $("resume-name")
    .value.trim();

  if (!name) {
    showToast(
      "Resume name is required.",
      true
    );
    return;
  }

  const data = {
    name,
    purpose: $("resume-purpose")
      .value.trim(),
    notes: $("resume-notes")
      .value.trim()
  };

  if (id) {
    const index = resumes.findIndex(
      resume => resume.id === id
    );

    if (index < 0) return;

    resumes[index] = {
      ...resumes[index],
      ...data
    };
  } else {
    resumes.push({
      id: makeId(),
      ...data,
      createdAt: new Date().toISOString()
    });
  }

  if (saveData()) {
    closeModal("resume-modal");
    renderAll();

    showToast(
      id
        ? "Resume updated."
        : "Resume added."
    );
  }
});

function deleteResume(id) {
  if (!confirm("Delete this resume entry?")) {
    return;
  }

  resumes = resumes.filter(
    resume => resume.id !== id
  );

  if (saveData()) {
    renderAll();
    showToast("Resume deleted.");
  }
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
    const card = node(
      "article",
      "resume-card"
    );

    const details = node("div");

    details.append(
      node("h4", "", resume.name),

      node(
        "p",
        "",
        resume.purpose || "General resume"
      )
    );

    if (resume.notes) {
      details.appendChild(
        node("p", "", resume.notes)
      );
    }

    const actions = node(
      "div",
      "card-actions"
    );

    actions.append(
      btn(
        "Edit",
        "",
        () => openResumeForm(resume)
      ),

      btn(
        "Delete",
        "delete",
        () => deleteResume(resume.id)
      )
    );

    card.append(
      details,
      actions
    );

    list.appendChild(card);
  });
}

// ==========================================
// ANALYTICS
// ==========================================

function renderChartRow(
  container,
  name,
  count,
  maximum
) {
  const row = node(
    "div",
    "chart-row"
  );

  const track = node(
    "div",
    "chart-bar"
  );

  const fill = node(
    "div",
    "chart-bar-fill"
  );

  fill.style.width = maximum
    ? `${count / maximum * 100}%`
    : "0%";

  track.appendChild(fill);

  row.append(
    node("span", "", name),
    track,
    node("strong", "", count)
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

    renderChartRow(
      chart,
      status,
      count,
      total
    );

    const row = node(
      "div",
      "status-row"
    );

    const track = node(
      "div",
      "status-track"
    );

    const fill = node(
      "div",
      "status-fill"
    );

    fill.style.width = total
      ? `${count / total * 100}%`
      : "0%";

    track.appendChild(fill);

    row.append(
      node("span", "", status),
      track,
      node("strong", "", count)
    );

    progress.appendChild(row);
  });

  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();

    date.setDate(1);
    date.setMonth(
      date.getMonth() - i
    );

    const key =
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

    const label = date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        year: "2-digit"
      }
    );

    months.push({
      key,
      label
    });
  }

  const monthlyCounts = months.map(month => {
    const count = applications.filter(
      application => {
        const date =
          application.applicationDate ||
          (application.createdAt || "")
            .slice(0, 10);

        return String(date).startsWith(
          month.key
        );
      }
    ).length;

    return {
      ...month,
      count
    };
  });

  const maximum = Math.max(
    1,
    ...monthlyCounts.map(
      month => month.count
    )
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
// JSON DOWNLOAD HELPER
// ==========================================

function downloadJSON(value, filename) {
  const content = JSON.stringify(
    value,
    null,
    2
  );

  const blob = new Blob(
    [content],
    {
      type: "application/json"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// ==========================================
// ORIGINAL APPLICATION EXPORT
// ==========================================

on("export-applications", "click", () => {
  if (!applications.length) {
    showToast(
      "No applications to export.",
      true
    );
    return;
  }

  downloadJSON(
    applications,
    `career-applications-${todayString()}.json`
  );

  showToast(
    "Application data exported."
  );
});

// ==========================================
// WEEK 8: FULL BACKUP AND RESTORE
// ==========================================

const BACKUP_VERSION = 1;

function exportFullBackup() {
  try {
    const backup = {
      format: "career-dashboard-backup",
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),

      applications,
      interviews,
      resumes
    };

    downloadJSON(
      backup,
      `career-dashboard-backup-${todayString()}.json`
    );

    showToast(
      "Full backup downloaded. Keep the file somewhere safe."
    );
  } catch (error) {
    console.error(error);

    showToast(
      "Backup could not be created.",
      true
    );
  }
}

// ==========================================
// BACKUP VALIDATION
// ==========================================

function validRecord(value, requiredFields) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    requiredFields.every(
      field => typeof value[field] === "string"
    )
  );
}

function validateBackup(data) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    data.format !== "career-dashboard-backup" ||
    data.version !== BACKUP_VERSION
  ) {
    throw new Error(
      "This is not a supported Career Dashboard backup."
    );
  }

  const sections = [
    "applications",
    "interviews",
    "resumes"
  ];

  for (const section of sections) {
    if (
      !Array.isArray(data[section]) ||
      data[section].length > 10000
    ) {
      throw new Error(
        `Invalid ${section} list.`
      );
    }
  }

  const validApplications = data.applications.every(
    application =>
      validRecord(
        application,
        ["company", "position", "status"]
      ) &&
      STATUSES.includes(application.status)
  );

  if (!validApplications) {
    throw new Error(
      "Invalid application entries."
    );
  }

  const validInterviews = data.interviews.every(
    interview =>
      validRecord(
        interview,
        ["company", "date"]
      )
  );

  if (!validInterviews) {
    throw new Error(
      "Invalid interview entries."
    );
  }

  const validResumes = data.resumes.every(
    resume =>
      validRecord(
        resume,
        ["name"]
      )
  );

  if (!validResumes) {
    throw new Error(
      "Invalid resume entries."
    );
  }

  for (const section of sections) {
    const ids = data[section].map(
      item => item.id
    );

    const uniqueIds = new Set(ids);

    if (uniqueIds.size !== ids.length) {
      throw new Error(
        `Duplicate IDs found in ${section}.`
      );
    }
  }

  return data;
}

// ==========================================
// RESTORE FULL BACKUP
// ==========================================

async function restoreFullBackup(file) {
  if (!file) return;

  const maximumSize = 5 * 1024 * 1024;

  if (file.size > maximumSize) {
    showToast(
      "The selected backup is too large. Maximum size is 5 MB.",
      true
    );

    return;
  }

  let backup;

  try {
    const content = await file.text();

    backup = validateBackup(
      JSON.parse(content)
    );
  } catch (error) {
    showToast(
      error.message ||
        "Unable to read the backup.",
      true
    );

    return;
  }

  const message =
    "Restore this backup?\n\n" +
    `Applications: ${backup.applications.length}\n` +
    `Interviews: ${backup.interviews.length}\n` +
    `Resume entries: ${backup.resumes.length}\n\n` +
    "This will REPLACE all data currently saved " +
    "in this browser.\n\n" +
    "Download a backup of your current data " +
    "before continuing.";

  const confirmed = confirm(message);

  if (!confirmed) {
    return;
  }

  const previousData = {
    applications,
    interviews,
    resumes
  };

  applications = backup.applications;
  interviews = backup.interviews;
  resumes = backup.resumes;

  const saved = saveData();

  if (!saved) {
    applications = previousData.applications;
    interviews = previousData.interviews;
    resumes = previousData.resumes;

    showToast(
      "Restore failed. Existing data was kept.",
      true
    );

    return;
  }

  renderAll();

  showToast(
    "Backup restored successfully."
  );
}

// ==========================================
// ADD BACKUP BUTTONS TO THE PAGE
// ==========================================

function setupBackupTools() {
  const exportButton = $("export-applications");

  if (!exportButton) {
    console.warn(
      "Export button not found. Backup tools were not added."
    );

    return;
  }

  if ($("export-full-backup")) {
    return;
  }

  const anchor = exportButton.parentElement;

  if (!anchor) return;

  const wrapper = node(
    "div",
    "backup-tools"
  );

  wrapper.style.cssText = `
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
  `;

  // Download button
  const downloadButton = btn(
    "Download Full Backup",
    "btn btn-secondary",
    exportFullBackup
  );

  downloadButton.id = "export-full-backup";

  // Hidden file input
  const fileInput = document.createElement(
    "input"
  );

  fileInput.type = "file";
  fileInput.accept = ".json,application/json";
  fileInput.hidden = true;
  fileInput.id = "backup-file-input";

  // Restore button
  const restoreButton = btn(
    "Restore Backup",
    "btn btn-secondary",
    () => fileInput.click()
  );

  restoreButton.id = "restore-full-backup";

  fileInput.addEventListener(
    "change",
    async () => {
      const file = fileInput.files?.[0];

      fileInput.value = "";

      if (file) {
        await restoreFullBackup(file);
      }
    }
  );

  // Explanation
  const helpText = node(
    "p",
    "",
    "Full backups include applications, interviews, " +
    "and resume entries. Restoring replaces this " +
    "browser's saved data."
  );

  helpText.style.cssText = `
    width: 100%;
    font-size: 12px;
    opacity: 0.8;
    margin: 0;
  `;

  wrapper.append(
    downloadButton,
    restoreButton,
    fileInput,
    helpText
  );

  anchor.insertAdjacentElement(
    "afterend",
    wrapper
  );
}

// ==========================================
// RENDER EVERYTHING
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

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

setupBoardDropZones();
setupBackupTools();
renderAll();

console.log(
  "Career Dashboard Week 8 loaded successfully."
);
