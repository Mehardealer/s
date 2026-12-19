
const ADMIN_PIN = "Mehar786";

const STORAGE_KEY = "mehar_channels_data_v1";

const categories = [
  { name: "Education", icon: "📚" },
  { name: "Technology", icon: "💻" },
  { name: "News", icon: "📰" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Islamic", icon: "🕌" },
  { name: "Business", icon: "💼" },
  { name: "Sports", icon: "⚽" },
  { name: "Gaming", icon: "🎮" },
  { name: "Other", icon: "🌐" }
];

const demoChannels = [
  {
    id: "demo1",
    name: "Daily Education",
    category: "Education",
    description: "Learning resources and educational updates.",
    link: "https://whatsapp.com/channel/0029VaExample000000000000",
    status: "approved",
    demo: true
  },
  {
    id: "demo2",
    name: "Technology Updates",
    category: "Technology",
    description: "Technology news, tips and useful information.",
    link: "https://whatsapp.com/channel/0029VaExample000000000001",
    status: "approved",
    demo: true
  },
  {
    id: "demo3",
    name: "Sports World",
    category: "Sports",
    description: "Sports news and updates.",
    link: "https://whatsapp.com/channel/0029VaExample000000000002",
    status: "approved",
    demo: true
  },
  {
    id: "demo4",
    name: "Islamic Knowledge",
    category: "Islamic",
    description: "Islamic reminders and educational content.",
    link: "https://whatsapp.com/channel/0029VaExample000000000003",
    status: "approved",
    demo: true
  }
];

let channels = loadChannels();
let activeCategory = "All";
let adminLoggedIn = false;

function loadChannels() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Storage error:", error);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(demoChannels));
  return [...demoChannels];
}

function saveChannels() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(channels));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function validWhatsAppLink(value) {
  try {
    const url = new URL(value);
    return (
      ["https:", "http:"].includes(url.protocol) &&
      ["whatsapp.com", "www.whatsapp.com"].includes(url.hostname) &&
      /^\/channel\/[A-Za-z0-9]+\/?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function showPage(pageId, clickedButton) {
  if (pageId === "admin" && !adminLoggedIn) {
    openAdmin();
    return;
  }

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const page = document.getElementById(pageId);
  if (!page) return;

  page.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.remove("active");
  });

  if (clickedButton) {
    clickedButton.classList.add("active");
  } else {
    const navButton = [...document.querySelectorAll(".nav-item")]
      .find(button => button.getAttribute("onclick")?.includes(`'${pageId}'`));

    if (navButton) navButton.classList.add("active");
  }

  if (pageId === "home") renderHome();
  if (pageId === "channels") renderChannels();
  if (pageId === "categories") renderCategories();
  if (pageId === "admin") renderAdmin();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function channelCard(channel) {
  const name = escapeHTML(channel.name);
  const category = escapeHTML(channel.category);
  const description = escapeHTML(channel.description || "Explore this WhatsApp channel.");

  return `
    <article class="channel-card">
      <div class="channel-top">
        <div class="channel-avatar">${name.charAt(0).toUpperCase()}</div>
        <div>
          <h3>${name}</h3>
          <div class="category">${category}</div>
        </div>
      </div>
      <p>${description}</p>
      <a class="follow-btn"
         href="${escapeHTML(channel.link)}"
         target="_blank"
         rel="noopener noreferrer">
         Follow on WhatsApp →
      </a>
    </article>
  `;
}

function renderHome() {
  const approved = channels.filter(c => c.status === "approved");
  const container = document.getElementById("homeChannels");

  container.innerHTML = approved.length
    ? approved.slice(0, 6).map(channelCard).join("")
    : '<div class="empty-state">No approved channels yet.</div>';
}

function renderChannels() {
  const container = document.getElementById("allChannels");
  const search = document.getElementById("searchInput").value
    .trim().toLowerCase();

  const approved = channels.filter(channel => {
    const matchesSearch =
      channel.name.toLowerCase().includes(search) ||
      channel.category.toLowerCase().includes(search) ||
      (channel.description || "").toLowerCase().includes(search);

    const matchesCategory =
      activeCategory === "All" || channel.category === activeCategory;

    return channel.status === "approved" &&
      matchesSearch &&
      matchesCategory;
  });

  container.innerHTML = approved.length
    ? approved.map(channelCard).join("")
    : '<div class="empty-state">No channels found.</div>';

  renderFilters();
}

function renderFilters() {
  const container = document.getElementById("categoryFilters");

  container.innerHTML = ["All", ...categories.map(c => c.name)]
    .map(name => `
      <button class="filter-btn ${activeCategory === name ? "active" : ""}"
        onclick="selectCategory('${name}')">
        ${name}
      </button>
    `).join("");
}

function selectCategory(category) {
  activeCategory = category;
  renderChannels();
}

function renderCategories() {
  const container = document.getElementById("categoriesGrid");

  container.innerHTML = categories.map(category => {
    const count = channels.filter(c =>
      c.category === category.name && c.status === "approved"
    ).length;

    return `
      <div class="category-card"
        onclick="openCategory('${category.name}')">
        <div class="category-icon">${category.icon}</div>
        <h3>${escapeHTML(category.name)}</h3>
        <p>${count} Channels</p>
      </div>
    `;
  }).join("");
}

function openCategory(category) {
  activeCategory = category;
  document.getElementById("searchInput").value = "";
  showPage("channels");
}

function populateCategorySelect() {
  const select = document.getElementById("channelCategory");

  select.innerHTML =
    '<option value="">Choose Category</option>' +
    categories.map(category =>
      `<option value="${escapeHTML(category.name)}">${escapeHTML(category.name)}</option>`
    ).join("");
}

document.getElementById("channelLink").addEventListener("input", function() {
  // WhatsApp does not provide a reliable public method for
  // reading a channel name from its URL in browser-only JavaScript.
  // User enters the channel name manually.
});

document.getElementById("uploadForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("channelName").value.trim();
  const link = document.getElementById("channelLink").value.trim();
  const category = document.getElementById("channelCategory").value;
  const description = document.getElementById("channelDescription").value.trim();

  if (!name || !category || !validWhatsAppLink(link)) {
    showToast("Please enter valid channel details and WhatsApp link.");
    return;
  }

  const duplicate = channels.some(c =>
    c.link.replace(/\/$/, "") === link.replace(/\/$/, "")
  );

  if (duplicate) {
    showToast("This channel has already been submitted.");
    return;
  }

  channels.push({
    id: "channel_" + Date.now(),
    name,
    link,
    category,
    description,
    status: "pending",
    demo: false,
    createdAt: new Date().toISOString()
  });

  saveChannels();
  this.reset();

  showToast("Channel submitted for admin approval!");
  showPage("home");
});

function openAdmin() {
  if (adminLoggedIn) {
    showPage("admin");
    return;
  }

  const pin = prompt("Enter Admin PIN:");

  if (pin === null) return;

  if (pin === ADMIN_PIN) {
    adminLoggedIn = true;
    showToast("Admin login successful.");
    showPage("admin");
  } else {
    showToast("Incorrect Admin PIN.");
  }
}

function renderAdmin() {
  const total = channels.length;
  const pending = channels.filter(c => c.status === "pending").length;
  const approved = channels.filter(c => c.status === "approved").length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("approvedCount").textContent = approved;

  const container = document.getElementById("adminChannels");

  if (!channels.length) {
    container.innerHTML = '<div class="empty-state">No channels submitted.</div>';
    return;
  }

  container.innerHTML = channels.map(channel => `
    <div class="admin-item">
      <h3>${escapeHTML(channel.name)}</h3>
      <p>Category: ${escapeHTML(channel.category)}</p>
      <p>${escapeHTML(channel.description || "No description")}</p>
      <p>
        <a href="${escapeHTML(channel.link)}" target="_blank"
          rel="noopener noreferrer">Open Channel Link</a>
      </p>
      <span class="status ${channel.status}">${channel.status.toUpperCase()}</span>

      <div class="admin-actions">
        ${channel.status !== "approved"
          ? `<button class="approve-btn" onclick="updateStatus('${channel.id}','approved')">Approve</button>`
          : ""}
        ${channel.status !== "rejected"
          ? `<button class="reject-btn" onclick="updateStatus('${channel.id}','rejected')">Reject</button>`
          : ""}
        <button class="delete-btn" onclick="deleteChannel('${channel.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

function updateStatus(id, status) {
  const channel = channels.find(c => c.id === id);
  if (!channel) return;

  channel.status = status;
  saveChannels();
  renderAdmin();
  renderHome();
  renderChannels();
  renderCategories();

  showToast("Channel " + status + ".");
}

function deleteChannel(id) {
  if (!confirm("Are you sure you want to delete this channel?")) return;

  channels = channels.filter(c => c.id !== id);
  saveChannels();

  renderAdmin();
  renderHome();
  renderChannels();
  renderCategories();

  showToast("Channel deleted.");
}

function logoutAdmin() {
  adminLoggedIn = false;
  showToast("Admin logged out.");
  showPage("home");
}

populateCategorySelect();
renderHome();
renderChannels();
renderCategories();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("Service worker registration failed:", error));
  });
}
