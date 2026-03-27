var token = localStorage.getItem("token");
var user = JSON.parse(localStorage.getItem("user"));

function showToast(message, type) {
  var toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3000);
}

function buildNavbar() {
  var navButtons = document.getElementById("navButtons");

  if (!token || !user || user.role === "guest") {
    navButtons.innerHTML = `
      <button class="btn-back" onclick="window.location.href='login.html'">
        <i class="fa-solid fa-right-to-bracket"></i> Login
      </button>
    `;
  } else {
    navButtons.innerHTML = `
      <span style="color:#555;
       font-size:0.9rem; 
       font-weight:600; 
                background: linear-gradient(135deg, #3b82f6, #2563eb);
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 600;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                margin-right: 10px;
                     ">
        <i class="fa-solid fa-user-circle" style="color:#3ca707 "></i> ${user.name}
      </span>
      <button class="btn-back" onclick="logout()" style="border-color:#ffcdd2; color:#e53935;">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
    `;
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

var urlParams = new URLSearchParams(window.location.search);
var campaignId = urlParams.get("id");

if (!campaignId) {
  window.location.href = "campaigns.html";
}

async function fetchCampaignDetails() {
  try {
    var response = await fetch("http://localhost:3000/campaigns/" + campaignId);

    if (!response.ok) throw new Error("Campaign not found");

    var campaign = await response.json();

    displayCampaign(campaign);

  } catch (err) {
    console.error(err);
    document.getElementById("campaignContent").innerHTML = `
      <p style="text-align:center; color:#e53935; padding:3em;">
        <i class="fa-solid fa-circle-exclamation"></i> Campaign not found.
      </p>
    `;
  }
}

function displayCampaign(campaign) {
  var raised = campaign.raised || 0;
  var goal = campaign.goal || 1;
  var percent = Math.min(Math.round((raised / goal) * 100), 100);
  var isGoalMet = raised >= campaign.goal;

  var content = document.getElementById("campaignContent");

  content.innerHTML = `
    <div class="details-hero">
      <img src="${campaign.image}" alt="${campaign.title}" onerror="this.src='https://via.placeholder.com/900x380?text=No+Image'">
    </div>

    <div class="details-body">
      <div class="details-top">
        <span class="category-badge">${campaign.category || "general"}</span>
        <span class="deadline-badge">
          <i class="fa-regular fa-calendar"></i> Deadline: ${campaign.deadline}
        </span>
      </div>

      <h1>${campaign.title}</h1>
      <p class="creator-info">
        <i class="fa-solid fa-user"></i> Campaign ID: ${campaign.id}
      </p>

      <div class="big-progress">
        <div class="progress-numbers">
          <span class="raised-amount">$${raised}</span>
          <span class="goal-amount">of $${campaign.goal} goal</span>
        </div>
        <div class="big-bar">
          <div class="big-bar-fill" style="width: ${percent}%"></div>
        </div>
        <p class="progress-text">
          <strong>${percent}%</strong> funded &nbsp;|&nbsp; $${Math.max(campaign.goal - raised, 0)} remaining
        </p>
      </div>

      <div class="description-section">
        <h2><i class="fa-solid fa-align-left"></i> About this Campaign</h2>
        <p>${campaign.description || "No description provided."}</p>
      </div>

      <div class="donate-action">
        <button class="btn-donate-big" id="donateBtn" ${isGoalMet ? "disabled" : ""}>
          ${isGoalMet ? "✅ This Campaign is Fully Funded!" : '<i class="fa-solid fa-heart"></i> Donate Now'}
        </button>
      </div>
    </div>
  `;

  if (!isGoalMet) {
    document.getElementById("donateBtn").addEventListener("click", function () {
      if (!token || !user || user.role === "guest") {
        document.getElementById("guestModal").style.display = "flex";
        return;
      }
      window.location.href = "pledges.html?campaignId=" + campaign.id;
    });
  }
}

buildNavbar();
fetchCampaignDetails();
