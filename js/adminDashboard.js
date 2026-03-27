
var token = localStorage.getItem("token");
var user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.role !== "admin") {
  alert("Admins only! Please login as admin.");
  window.location.href = "login.html";
}

var content = document.getElementById("content");
var usersBtn = document.getElementById("usersBtn");
var campaignsBtn = document.getElementById("campaignsBtn");
var pledgesBtn = document.getElementById("pledgesBtn");
var logoutBtn = document.getElementById("logoutBtn");

function formatNumber(num) {
  return num.toLocaleString();
}

function showToast(message, type) {
  var toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.innerHTML = '<i class="fa-solid fa-' + (type === 'success' ? 'check' : 'xmark') + '"></i> ' + message;
  document.body.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3500);
}

logoutBtn.addEventListener("click", function () {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
});

async function loadStats() {
  try {
    var usersRes = await fetch("http://localhost:3000/users", { headers: { "Authorization": "Bearer " + token } });
    var campaignsRes = await fetch("http://localhost:3000/campaigns", { headers: { "Authorization": "Bearer " + token } });
    var pledgesRes = await fetch("http://localhost:3000/pledges", { headers: { "Authorization": "Bearer " + token } });

    var users = await usersRes.json();
    var campaigns = await campaignsRes.json();
    var pledges = await pledgesRes.json();

    var pendingCount = campaigns.filter(function (c) { return !c.isApproved; }).length;
    var bannedCount = users.filter(function (u) { return u.isActive === false; }).length;

    document.getElementById("pendingCount").textContent = pendingCount > 0 ? pendingCount : "";
    document.getElementById("usersCount").textContent = bannedCount > 0 ? bannedCount : "";

    var totalRaised = pledges.reduce(function (sum, p) { return sum + (p.amount || 0); }, 0);

    var isMobile = window.innerWidth <= 420;

    var mobileStyles = isMobile ? 'style="width: 100% !important; flex: 0 0 100% !important; margin-bottom: 15px; display: flex;"' : '';

    var containerStyle = isMobile ? 'style="flex-direction: column !important; display: flex;"' : '';

    var statsBarInner = document.getElementById("statsBar");
    statsBarInner.setAttribute('style', isMobile ? "flex-direction: column !important; display: flex; width: 100%;" : "");

    statsBarInner.innerHTML = `
      <div class="stat-card" ${mobileStyles}>
        <div class="stat-icon green"><i class="fa-solid fa-users"></i></div>
        <div class="stat-info"><p>Total Users</p><span>${formatNumber(users.length)}</span></div>
      </div>
      <div class="stat-card" ${mobileStyles}>
        <div class="stat-icon red"><i class="fa-solid fa-rocket"></i></div>
        <div class="stat-info"><p>Campaigns</p><span>${formatNumber(campaigns.length)}</span></div>
      </div>
      <div class="stat-card" ${mobileStyles}>
        <div class="stat-icon amber"><i class="fa-solid fa-clock"></i></div>
        <div class="stat-info"><p>Pending Approval</p><span>${formatNumber(pendingCount)}</span></div>
      </div>
      <div class="stat-card" ${mobileStyles}>
        <div class="stat-icon blue"><i class="fa-solid fa-dollar-sign"></i></div>
        <div class="stat-info"><p>Total Raised</p><span>$${formatNumber(totalRaised)}</span></div>
      </div>
    `;

  } catch (err) {
    console.error("Stats error:", err);
  }
}


usersBtn.addEventListener("click", async function () {
  try {
    var res = await fetch("http://localhost:3000/users", { headers: { "Authorization": "Bearer " + token } });
    var users = await res.json();

    content.innerHTML = `
      <div class="table-container">
        <div class="content-header">
          <h2><i class="fa-solid fa-users"></i> Users Management</h2>
          <span class="count-badge">${users.length} total users</span>
        </div>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th>
                <th>Role</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(function (u) {
      return `
                <tr>
                  <td>#${u.id}</td>
                  <td><strong>${u.name}</strong></td>
                  <td>${u.email}</td>
                  <td>
                    ${u.role === "admin"
          ? '<span class="badge-admin"><i class="fa-solid fa-shield-halved"></i> Admin</span>'
          : '<span class="badge-user"><i class="fa-solid fa-user"></i> User</span>'}
                  </td>
                  <td>
                    ${u.isActive !== false
          ? '<span class="status-active"><i class="fa-solid fa-circle-check"></i> Active</span>'
          : '<span class="status-banned"><i class="fa-solid fa-ban"></i> Banned</span>'}
                  </td>
                  <td>
                    <button class="action-btn ${u.isActive !== false ? 'ban-btn' : 'unban-btn'}"
                      data-id="${u.id}" data-active="${u.isActive}">
                      ${u.isActive !== false
          ? '<i class="fa-solid fa-ban"></i> Ban'
          : '<i class="fa-solid fa-check"></i> Unban'}
                    </button>
                    <button class="action-btn role-btn" data-id="${u.id}" data-role="${u.role}">
                      ${u.role === "admin"
          ? '<i class="fa-solid fa-user-minus"></i> Remove Admin'
          : '<i class="fa-solid fa-user-shield"></i> Make Admin'}
                    </button>
                  </td>
                </tr>
              `;
    }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.querySelectorAll(".ban-btn, .unban-btn").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var id = btn.dataset.id;
        var isActive = btn.dataset.active === "true";
        await banUser(id, !isActive);
      });
    });

    document.querySelectorAll(".role-btn").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var id = btn.dataset.id;
        var role = btn.dataset.role;
        var newRole = role === "admin" ? "user" : "admin";
        await changeRole(id, newRole);
      });
    });

  } catch (err) {
    content.innerHTML = `<p style="padding:2em; color:#e74c3c;">Failed to load users.</p>`;
  }
});

async function banUser(id, activate) {
  try {
    var res = await fetch("http://localhost:3000/users/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ isActive: activate }),
    });
    if (!res.ok) throw new Error("Failed");
    showToast(activate ? "User unbanned successfully." : "User banned.", "success");
    usersBtn.click();
    loadStats();
  } catch (err) {
    showToast("Failed to update user.", "error");
  }
}

async function changeRole(id, newRole) {
  try {
    var res = await fetch("http://localhost:3000/users/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ role: newRole }),
    });
    if (!res.ok) throw new Error("Failed");
    showToast("Role updated to " + newRole + ".", "success");
    usersBtn.click();
    loadStats();
  } catch (err) {
    showToast("Failed to change role.", "error");
  }
}

campaignsBtn.addEventListener("click", async function () {
  try {
    var res = await fetch("http://localhost:3000/campaigns", { headers: { "Authorization": "Bearer " + token } });
    var campaigns = await res.json();

    content.innerHTML = `
      <div class="table-container">
        <div class="content-header">
          <h2><i class="fa-solid fa-rocket"></i> Campaigns Management</h2>
          <span class="count-badge">${campaigns.length} total campaigns</span>
        </div>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Title</th><th>Category</th>
                <th>Goal</th><th>Raised</th><th>Deadline</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${campaigns.map(function (c) {
      return `
                <tr>
                  <td>#${c.id}</td>
                  <td><strong>${c.title}</strong></td>
                  <td>${c.category || "—"}</td>
                  <td>$${(c.goal || 0).toLocaleString()}</td>
                  <td>$${(c.raised || 0).toLocaleString()}</td>
                  <td>${c.deadline}</td>
                  <td>
                    ${c.isApproved
          ? '<span class="status-approved"><i class="fa-solid fa-circle-check"></i> Approved</span>'
          : '<span class="status-pending"><i class="fa-solid fa-clock"></i> Pending</span>'}
                  </td>
                  <td>
                    <button class="action-btn ${c.isApproved ? 'unapprove' : 'approve'} approve-btn"
                      data-id="${c.id}" data-status="${c.isApproved}">
                      ${c.isApproved
          ? '<i class="fa-solid fa-xmark"></i> Unapprove'
          : '<i class="fa-solid fa-check"></i> Approve'}
                    </button>
                    <button class="action-btn delete delete-campaign-btn" data-id="${c.id}">
                      <i class="fa-solid fa-trash"></i> Delete
                    </button>
                  </td>
                </tr>
              `;
    }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.querySelectorAll(".approve-btn").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        await toggleApprove(btn.dataset.id, btn.dataset.status === "true");
      });
    });

    document.querySelectorAll(".delete-campaign-btn").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        await deleteCampaign(btn.dataset.id);
      });
    });

  } catch (err) {
    content.innerHTML = `<p style="padding:2em; color:#e74c3c;">Failed to load campaigns.</p>`;
  }
});

async function toggleApprove(id, status) {
  try {
    var res = await fetch("http://localhost:3000/campaigns/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ isApproved: !status }),
    });
    if (!res.ok) throw new Error("Failed");
    showToast(status ? "Campaign unapproved." : "Campaign approved!", "success");
    campaignsBtn.click();
    loadStats();
  } catch (err) {
    showToast("Failed to update campaign.", "error");
  }
}

async function deleteCampaign(id) {
  if (!confirm("Are you sure you want to delete this campaign?")) return;
  try {
    var res = await fetch("http://localhost:3000/campaigns/" + id, {
      method: "DELETE",
      headers: { "Authorization": "Bearer " + token },
    });
    if (!res.ok) throw new Error("Failed");
    showToast("Campaign deleted.", "success");
    campaignsBtn.click();
    loadStats();
  } catch (err) {
    showToast("Failed to delete campaign.", "error");
  }
}

pledgesBtn.addEventListener("click", async function () {
  try {
    var pledgesRes = await fetch("http://localhost:3000/pledges", { headers: { "Authorization": "Bearer " + token } });
    var usersRes = await fetch("http://localhost:3000/users", { headers: { "Authorization": "Bearer " + token } });
    var campaignsRes = await fetch("http://localhost:3000/campaigns", { headers: { "Authorization": "Bearer " + token } });

    var pledges = await pledgesRes.json();
    var users = await usersRes.json();
    var campaigns = await campaignsRes.json();

    var totalAmount = pledges.reduce(function (sum, p) { return sum + (p.amount || 0); }, 0);

    content.innerHTML = `
      <div class="table-container">
        <div class="content-header">
          <h2><i class="fa-solid fa-hand-holding-dollar"></i> Pledges Overview</h2>
          <span class="count-badge">${pledges.length} pledges &mdash; $${totalAmount.toLocaleString()} total</span>
        </div>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr><th>ID</th><th>Campaign</th><th>Donor</th><th>Amount</th><th>Date</th></tr>
            </thead>
            <tbody>
              ${pledges.map(function (p) {
      var u = users.find(function (x) { return String(x.id) === String(p.userId); });
      var c = campaigns.find(function (x) { return String(x.id) === String(p.campaignId); });
      return `
                  <tr>
                    <td>#${p.id}</td>
                    <td><strong>${c ? c.title : "Unknown"}</strong></td>
                    <td>${u ? u.name : "Unknown"}</td>
                    <td style="color:var(--green); font-weight:700;">$${(p.amount || 0).toLocaleString()}</td>
                    <td>${p.date || "—"}</td>
                  </tr>
                `;
    }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

  } catch (err) {
    content.innerHTML = `<p style="padding:2em; color:#e74c3c;">Failed to load pledges.</p>`;
  }
});

loadStats();

window.addEventListener('resize', loadStats);


