let token = localStorage.getItem("token");
let user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.role === "guest") {
    alert("You must be logged in to create a campaign.");
    window.location.href = "login.html";
}

function showToast(message, type) {
    let toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 3000);
}

let imageInput = document.getElementById("campaignImage");
let imagePreview = document.getElementById("imagePreview");

imageInput.addEventListener("change", function () {
    let file = imageInput.files[0];

    if (!file) return;

    let reader = new FileReader();
    reader.onload = function (e) {
        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
});

function toBase64(file) {
    return new Promise(function (resolve, reject) {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function (err) { reject(err); };
    });
}

let deadlineInput = document.getElementById("campaignDeadline");
let today = new Date().toISOString().split("T")[0];
deadlineInput.min = today;

document.getElementById("campaignForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    let imageFile = document.getElementById("campaignImage").files[0];
    let title = document.getElementById("campaignTitle").value.trim();
    let description = document.getElementById("campaignDescription").value.trim();
    let category = document.getElementById("campaignCategory").value;
    let goal = document.getElementById("campaignGoal").value;
    let deadline = document.getElementById("campaignDeadline").value;

    if (!imageFile) {
        showToast("Please upload a campaign image.", "error");
        return;
    }

    if (title.length < 5) {
        showToast("Title must be at least 5 characters.", "error");
        return;
    }

    if (description.length < 20) {
        showToast("Description must be at least 20 characters.", "error");
        return;
    }

    if (parseFloat(goal) < 100) {
        showToast("Minimum goal is $100.", "error");
        return;
    }

    let base64Image = await toBase64(imageFile);

    let campaign = {
        id: Date.now(),
        title: title,
        description: description,
        category: category,
        creatorId: user.id,
        goal: parseFloat(goal),
        raised: 0,
        deadline: deadline,
        image: base64Image,
        isApproved: false,
    };

    try {
        let response = await fetch("http://localhost:3000/campaigns", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            },
            body: JSON.stringify(campaign),
        });

        if (!response.ok) throw new Error("Failed to create campaign");


        showToast("Campaign submitted! Waiting for admin approval.", "success");

        setTimeout(function () {
            window.location.href = "campaigns.html";
        }, 1500);


    } catch (err) {
        console.error(err);
        showToast("Something went wrong. Please try again.", "error");
    }
});
