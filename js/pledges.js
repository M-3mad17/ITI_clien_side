var token = localStorage.getItem("token");
var user = JSON.parse(localStorage.getItem("user"));


if (!token || !user || user.role === "guest") {
    alert("You must be logged in to donate.");
    window.location.href = "login.html";
}

function showToast(message, type) {
    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 3000);
}

var urlParams = new URLSearchParams(window.location.search);
var campaignId = parseInt(urlParams.get("campaignId"));

if (!campaignId) {
    window.location.href = "campaigns.html";
}

async function loadCampaignInfo() {
    try {
        var response = await fetch("http://localhost:3000/campaigns/" + campaignId);
        var campaign = await response.json();

        document.getElementById("campaignInfo").innerHTML = `
      <p><i class="fa-solid fa-rocket"></i> Donating to: <strong>${campaign.title}</strong></p>
      <p><i class="fa-solid fa-dollar-sign"></i> Goal: <strong>$${campaign.goal}</strong> &nbsp;|&nbsp; Raised: <strong>$${campaign.raised || 0}</strong></p>
    `;
    } catch (err) {
        console.error(err);
    }
}

var amountInput = document.getElementById("amount");

document.querySelectorAll(".amount-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
        document.querySelectorAll(".amount-btn").forEach(function (b) {
            b.classList.remove("active");
        });
        btn.classList.add("active");
        amountInput.value = btn.dataset.amount;
    });
});

var paymentForm = document.getElementById("paymentForm");

paymentForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    var name = document.getElementById("name").value.trim();
    var cardNumber = document.getElementById("cardNumber").value.trim();
    var expiry = document.getElementById("expiry").value;
    var cvv = document.getElementById("cvv").value.trim();
    var amount = parseFloat(document.getElementById("amount").value);

    if (name.length < 3) {
        showToast("Please enter a valid cardholder name.", "error");
        return;
    }

    if (cardNumber.length !== 16 || isNaN(cardNumber)) {
        showToast("Card number must be exactly 16 digits.", "error");
        return;
    }

    if (cvv.length !== 3 || isNaN(cvv)) {
        showToast("CVV must be exactly 3 digits.", "error");
        return;
    }

    if (!amount || amount <= 0) {
        showToast("Please enter a valid donation amount.", "error");
        return;
    }

    try {
        var pledgeObj = {
            campaignId: campaignId,
            userId: user.id,
            amount: amount,
            date: new Date().toISOString().split("T")[0],
        };

        var pledgeResponse = await fetch("http://localhost:3000/pledges", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            },
            body: JSON.stringify(pledgeObj),
        });

        if (!pledgeResponse.ok) throw new Error("Failed to create pledge");

        var campaignResponse = await fetch("http://localhost:3000/campaigns/" + campaignId);
        var campaign = await campaignResponse.json();

        var newRaised = (campaign.raised || 0) + amount;

        await fetch("http://localhost:3000/campaigns/" + campaignId, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            },
            body: JSON.stringify({ raised: newRaised }),
        });

        showToast("Thank you " + name + "! Donation of $" + amount + " was successful!", "success");

        setTimeout(function () {
            window.location.href = "campaigns.html";
        }, 2000);

    } catch (err) {
        console.error(err);
        showToast("Payment failed. Please try again.", "error");
    }
});

loadCampaignInfo();
