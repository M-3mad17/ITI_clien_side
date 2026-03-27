function showToast(message, type) {
  var toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(function () {
    toast.remove();
  }, 3000);
}

var loginForm = document.getElementById("loginForm");
var emailInput = document.getElementById("email");
var passwordInput = document.getElementById("password");

loginForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  var loginData = {
    email: emailInput.value,
    password: passwordInput.value,
  };

  try {
    var response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginData),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }

    var data = await response.json();


    if (data.user.isActive === false) {
      showToast("Your account has been banned.__Contact support", "error");
      return;
    }

    localStorage.setItem("token", data.accessToken);
    localStorage.setItem("user", JSON.stringify(data.user));

    showToast("Login successful! Welcome back, " + data.user.name, "success");

    setTimeout(function () {
      if (data.user.role === "admin") {
        window.location.href = "adminDashboard.html";
      } else {
        window.location.href = "campaigns.html";
      }
    }, 1000);

  } catch (err) {
    console.error(err);
    showToast("Invalid email or password. Please try again.", "error");
  }
});

var guestBtn = document.getElementById("guestBtn");

guestBtn.addEventListener("click", function () {
  localStorage.setItem("token", "guest");
  localStorage.setItem("user", JSON.stringify({ role: "guest", name: "Guest" }));

  showToast("Browsing as Guest. You can view campaigns!", "info");

  setTimeout(function () {
    window.location.href = "campaigns.html";
  }, 1000);
});
