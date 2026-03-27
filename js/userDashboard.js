var token = localStorage.getItem("token");
var user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.role === "guest") {
    alert("Please login first!");
    window.location.href = "login.html";
}

function showToast(message, type) {
    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 3000);
}


function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

document.getElementById("welcomeMsg").textContent = "👋 Welcome, " + user.name;

document.getElementById("userName").value = user.name || "";
document.getElementById("userEmail").value = user.email || "";

document.getElementById("profileForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    var newName = document.getElementById("userName").value.trim();
    var newEmail = document.getElementById("userEmail").value.trim();
    var newPassword = document.getElementById("userPassword").value.trim();

    var updatedUser = {
        name: newName || user.name,
        email: newEmail || user.email,
    };

    if (newPassword) {
        if (newPassword.length < 6) {
            showToast("Password must be at least 6 characters.", "error");
            return;
        }
        updatedUser.password = newPassword;
    }

    try {
        var response = await fetch("http://localhost:3000/users/" + user.id, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            },
            body: JSON.stringify(updatedUser),
        });

        if (!response.ok) throw new Error("Failed to update");

        var data = await response.json();
        localStorage.setItem("user", JSON.stringify(data));

        showToast("Profile updated successfully!", "success");

        setTimeout(function () { window.location.reload(); }, 1200);

    } catch (err) {
        console.error(err);
        showToast("Failed to update profile. Please try again.", "error");
    }
});

async function fetchMyCampaigns() {
    try {
        var response = await fetch("http://localhost:3000/campaigns", {
            headers: { "Authorization": "Bearer " + token },
        });

        if (!response.ok) throw new Error("Failed to fetch campaigns");

        var campaigns = await response.json();

        // Show all my campaigns (approved and pending)
        var myCampaigns = campaigns.filter(function (c) { return c.creatorId === user.id; });

        displayCampaigns(myCampaigns);

    } catch (err) {
        console.error(err);
        document.getElementById("campaignsTable").innerHTML = `
      <tr><td colspan="7" class="loading-cell" style="color:red;">Failed to load campaigns.</td></tr>
    `;
    }
}

function displayCampaigns(campaigns) {
    var tbody = document.getElementById("campaignsTable");
    tbody.innerHTML = "";

    if (campaigns.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="loading-cell">You have no campaigns yet.</td></tr>`;
        return;
    }

    campaigns.forEach(function (c) {
        var row = document.createElement("tr");

        row.innerHTML = `
      <td><img src="${c.image}" alt="${c.title}" onerror="this.src='https://via.placeholder.com/60x50'"></td>
      <td>${c.title}</td>
      <td>$${c.goal}</td>
      <td>$${c.raised || 0}</td>
      <td>${c.deadline}</td>
      <td>
        ${c.isApproved
                ? '<span class="badge-approved">✅ Approved</span>'
                : '<span class="badge-pending">⏳ Pending</span>'}
      </td>
      <td>
        <button class="btn-edit" onclick="updateCampaign(${c.id})">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button class="btn-delete" onclick="deleteCampaign(${c.id})">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;

        tbody.appendChild(row);
    });
}

async function updateCampaign(id) {
    var newTitle = prompt("New title (leave blank to keep current):");
    var newDeadline = prompt("New deadline YYYY-MM-DD (leave blank to keep current):");

    if (!newTitle && !newDeadline) return;

    var updateData = {};
    if (newTitle) updateData.title = newTitle;
    if (newDeadline) updateData.deadline = newDeadline;

    try {
        var res = await fetch("http://localhost:3000/campaigns/" + id, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            },
            body: JSON.stringify(updateData),
        });

        if (!res.ok) throw new Error("Failed to update");

        showToast("Campaign updated successfully!", "success");
        fetchMyCampaigns();

    } catch (err) {
        console.error(err);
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

        if (!res.ok) throw new Error("Failed to delete");

        showToast("Campaign deleted.", "success");
        fetchMyCampaigns();

    } catch (err) {
        console.error(err);
        showToast("Failed to delete campaign.", "error");
    }
}

async function fetchMyPledges() {
    try {
        var pledgesRes = await fetch("http://localhost:3000/pledges?userId=" + user.id, {
            headers: { "Authorization": "Bearer " + token },
        });
        var campaignsRes = await fetch("http://localhost:3000/campaigns", {
            headers: { "Authorization": "Bearer " + token },
        });

        var pledges = await pledgesRes.json();
        var campaigns = await campaignsRes.json();

        displayPledges(pledges, campaigns);

    } catch (err) {
        console.error(err);
        document.getElementById("pledgesTable").innerHTML = `
      <tr><td colspan="3" class="loading-cell" style="color:red;">Failed to load donations.</td></tr>
    `;
    }
}

function displayPledges(pledges, campaigns) {
    var tbody = document.getElementById("pledgesTable");
    tbody.innerHTML = "";

    if (pledges.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="loading-cell">You haven't donated to any campaign yet.</td></tr>`;
        return;
    }

    pledges.forEach(function (p) {
        var campaign = campaigns.find(function (c) { return String(c.id) === String(p.campaignId); });

        var row = document.createElement("tr");
        row.innerHTML = `
      <td>${campaign ? campaign.title : "Unknown Campaign"}</td>
      <td style="color:#3ca707; font-weight:700;">$${p.amount}</td>
      <td>${p.date || "N/A"}</td>
    `;
        tbody.appendChild(row);
    });
}

fetchMyCampaigns();
fetchMyPledges();
