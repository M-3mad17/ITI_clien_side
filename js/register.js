function showToast(message, type) {
    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () {
        toast.remove();
    }, 5000);
}

let registerForm = document.getElementById("registerForm");
let fullnameInput = document.getElementById("fullname");
let emailInput = document.getElementById("email");
let passwordInput = document.getElementById("password");
let confirmPassInput = document.getElementById("confirmPassword");


registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    var name = fullnameInput.value.trim();
    var email = emailInput.value.trim();
    var password = passwordInput.value.trim();
    var confirmPassword = confirmPassInput.value.trim();

    if (name.length < 3) {
        showToast("Name must be at least 3 characters.", "error");
        return;
    }

    if (password.length < 6) {
        showToast("Password must be at least 6 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showToast("Passwords do not match!", "error");
        return;
    }

    var userData = {
        name: name,
        email: email,
        password: password,
        role: "user",
        isActive: true,
    };

    try {
        var response = await fetch("http://localhost:3000/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData),
        });

        if (!response.ok) {
            throw new Error("Registration failed");
        }

        var data = await response.json();
        console.log("Registered:", data);

        showToast("Welcome " + name + "! Account created successfully.", "success");

        setTimeout(function () {
            window.location.href = "login.html";
        }, 2000);

    } catch (err) {
        console.error(err);
        showToast("Registration failed. Email may already be in use.", "error");
    }
});




