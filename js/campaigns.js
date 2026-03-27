
let token = localStorage.getItem("token");
let user = JSON.parse(localStorage.getItem("user"));

function showToast(message, type) {
    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.innerHTML = '<i class="fa-solid fa-' + (type === 'success' ? 'check' : type === 'error' ? 'xmark' : 'info') + '"></i> ' + message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 3500);
}

function closeModal() {
    document.getElementById("guestModal").style.display = "none";
}

function buildNavbar() {
    var navButtons = document.getElementById("navButtons");

    if (!token || !user) {
        navButtons.innerHTML = `
      <button class="btn-login" onclick="window.location.href='login.html'">
        <i class="fa-solid fa-right-to-bracket"></i> Login
      </button>
      <button class="btn-register" onclick="window.location.href='register.html'">
        <i class="fa-solid fa-user-plus"></i> Register
      </button>
    `;
    } else if (user.role === "guest") {
        navButtons.innerHTML = `
      <span class="guest-pill"><i class="fa-solid fa-user-secret"></i> Guest</span>
      <button class="btn-logout" onclick="logout()">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
      <button class="btn-login" onclick="window.location.href='login.html'">
        <i class="fa-solid fa-right-to-bracket"></i> Login
      </button>
      <button class="btn-register" onclick="window.location.href='register.html'">
        <i class="fa-solid fa-user-plus"></i> Register
      </button>
    `;
    } else if (user.role === "admin") {
        navButtons.innerHTML = `
      <span class="user-pill">
        <span class="user-avatar">${user.name.charAt(0).toUpperCase()}</span>
        ${user.name}
      </span>
      <button class="btn-dashboard" onclick="window.location.href='adminDashboard.html'">
        <i class="fa-solid fa-gauge-high"></i> Admin Panel
      </button>
      <button class="btn-logout" onclick="logout()">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
    `;
    } else {
        navButtons.innerHTML = `
      <span class="user-pill">
        <span class="user-avatar">${user.name.charAt(0).toUpperCase()}</span>
        ${user.name}
      </span>
      <button class="btn-all-campaigns" id="allCampaignsBtn">
        <i class="fa-solid fa-globe"></i> All
      </button>
      <button class="btn-my-campaigns" id="myCampaignsBtn">
        <i class="fa-solid fa-heart"></i> Mine
      </button>
      <button class="btn-create" onclick="window.location.href='create-campaign.html'">
        <i class="fa-solid fa-plus"></i> Create
      </button>
      <button class="btn-dashboard" onclick="window.location.href='userDashboard.html'">
        <i class="fa-solid fa-gauge"></i> Dashboard
      </button>
      <button class="btn-logout" onclick="logout()">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
    `;

        document.getElementById("allCampaignsBtn").addEventListener("click", function () {
            currentFilter = "all";
            document.getElementById("pageTitle").textContent = "All Campaigns";
            applyFilters();
        });

        document.getElementById("myCampaignsBtn").addEventListener("click", function () {
            currentFilter = "my";
            document.getElementById("pageTitle").textContent = "My Campaigns";
            applyFilters();
        });
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

var allCampaigns = [];
var currentFilter = "all";

async function fetchCampaigns() {
    try {
        var headers = {};
        if (token && token !== "guest") {
            headers["Authorization"] = "Bearer " + token;
        }

        var response = await fetch("http://localhost:3000/campaigns", { headers: headers });
        if (!response.ok) throw new Error("Failed to fetch");

        var campaigns = await response.json();
        allCampaigns = campaigns.filter(function (c) { return c.isApproved === true; });
        applyFilters();

    } catch (err) {
        console.error(err);
        document.getElementById("campaignsList").innerHTML = `
      <p class="error-msg"><i class="fa-solid fa-circle-exclamation"></i> Failed to load campaigns. Make sure the server is running on port 3000.</p>
    `;
    }
}

function applyFilters() {
    var searchValue = document.getElementById("searchInput").value.toLowerCase();
    var categoryValue = document.getElementById("categoryFilter").value;
    var sortValue = document.getElementById("sortFilter").value;

    var filtered = allCampaigns.slice();

    if (currentFilter === "my" && user && user.role === "user") {
        filtered = filtered.filter(function (c) { return c.creatorId === user.id; });
    }

    if (searchValue) {
        filtered = filtered.filter(function (c) {
            return c.title.toLowerCase().includes(searchValue);
        });
    }

    if (categoryValue !== "all") {
        filtered = filtered.filter(function (c) { return c.category === categoryValue; });
    }

    if (sortValue === "goal") {
        filtered.sort(function (a, b) { return b.goal - a.goal; });
    } else if (sortValue === "deadline") {
        filtered.sort(function (a, b) { return new Date(a.deadline) - new Date(b.deadline); });
    }

    displayCampaigns(filtered);
}

function displayCampaigns(campaigns) {
    var list = document.getElementById("campaignsList");

    if (campaigns.length === 0) {
        list.innerHTML = `
      <p class="empty-msg">
        <i class="fa-solid fa-folder-open" style="font-size:2.5rem; display:block; margin-bottom:12px; opacity:.3;"></i>
        No campaigns found.
      </p>
    `;
        return;
    }

    list.innerHTML = "";

    campaigns.forEach(function (campaign) {
        var raised = campaign.raised || 0;
        var goal = campaign.goal || 1;
        var percent = Math.min(Math.round((raised / goal) * 100), 100);
        var isGoalMet = raised >= campaign.goal;

        var card = document.createElement("div");
        card.className = "campaign-card";

        card.innerHTML = `
      <img src="${campaign.image}" alt="${campaign.title}" onerror="this.src='https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400&h=210&fit=crop'">
      <div class="card-body">
        <span class="category-badge">${campaign.category || "general"}</span>
        <h3>${campaign.title}</h3>
        <p class="description">${(campaign.description || "").substring(0, 90)}...</p>
        <div class="progress-container">
          <div class="progress-bar">
            <div class="progress-fill" style="width:${percent}%"></div>
          </div>
          <div class="progress-info">
            <span>$${raised.toLocaleString()} raised</span>
            <span>${percent}% of $${goal.toLocaleString()}</span>
          </div>
        </div>
        <p class="deadline">
          <i class="fa-regular fa-calendar"></i> Deadline: ${campaign.deadline}
        </p>
        <div class="card-buttons">
          <button class="btn-details" onclick="window.location.href='campaign-details.html?id=${campaign.id}'">
            <i class="fa-solid fa-eye"></i> Details
          </button>
          <button class="btn-donate-card ${isGoalMet ? '' : ''}" ${isGoalMet ? "disabled" : ""} data-id="${campaign.id}">
            ${isGoalMet ? "✅ Fully Funded" : '<i class="fa-solid fa-heart"></i> Donate'}
          </button>
        </div>
      </div>
    `;

        var donateBtn = card.querySelector(".btn-donate-card");
        if (!isGoalMet) {
            donateBtn.addEventListener("click", function () {
                if (!token || !user || user.role === "guest") {
                    document.getElementById("guestModal").style.display = "flex";
                    return;
                }
                window.location.href = "pledges.html?campaignId=" + campaign.id;
            });
        }

        list.appendChild(card);
    });
}

document.getElementById("searchInput").addEventListener("input", applyFilters);
document.getElementById("categoryFilter").addEventListener("change", applyFilters);
document.getElementById("sortFilter").addEventListener("change", applyFilters);

buildNavbar();
fetchCampaigns();
