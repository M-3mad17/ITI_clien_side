

let token = localStorage.getItem("token");
let user = JSON.parse(localStorage.getItem("user"));

let navbar = document.getElementById("navbar");

window.addEventListener("scroll", function () {
    if (window.scrollY > 50) {
        navbar.classList.add("solid");
    } else {
        navbar.classList.remove("solid");
    }
});

let menuToggle = document.getElementById("menuToggle");
let navDrawer = document.getElementById("navDrawer");

menuToggle.addEventListener("click", function () {
    navDrawer.classList.toggle("open");
});

navDrawer.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
        navDrawer.classList.remove("open");
    });
});

function buildNavbar() {
    let navButtons = document.querySelector(".btn-signup");

    if (!token || !user) {
        return;
    }

    let isMobile = window.innerWidth <= 500;

    if (isMobile) {
        navButtons.innerHTML = "";
        updateDrawerForRole(user.role, user);
        return; 
    }

    if (user.role === "guest") {
        navButtons.innerHTML = `
            <span class="guest-pill" style="
                background: linear-gradient(135deg, #f59e0b, #d97706);
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 600;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                margin-right: 10px;
            ">
                <i class="fa-solid fa-user-secret"></i> Guest
            </span>
            <a href="./login.html" class="login-btn" onclick="logout()">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
        updateDrawerForUser("guest");
    }

    else if (user.role === "admin") {
        let firstLetter = user.name ? user.name.charAt(0).toUpperCase() : 'A';
        navButtons.innerHTML = `
            <span class="user-pill" style="
                background: linear-gradient(135deg, #10b981, #059669);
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
                <span style="
                    width: 28px;
                    height: 28px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                ">${firstLetter}</span>
                ${user.name}
            </span>
            <a href="./adminDashboard.html" class="login-btn" style="
                background: linear-gradient(135deg, #8b5cf6, #7c3aed);
                margin-right: 8px;
            ">
                <i class="fa-solid fa-gauge-high"></i> Admin
            </a>
            <a href="#" class="login-btn" onclick="logout(); return false;" style="
                background: linear-gradient(135deg, #ef4444, #dc2626);
            ">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
        updateDrawerForUser("admin", user);
    }

    else {
        let firstLetter = user.name ? user.name.charAt(0).toUpperCase() : 'U';
        navButtons.innerHTML = `
            <span class="user-pill" style="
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
                <span style="
                    width: 28px;
                    height: 28px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                ">${firstLetter}</span>
                ${user.name}
            </span>
            <a href="./userDashboard.html" class="login-btn" style="
                background: linear-gradient(135deg, #10b981, #059669);
                margin-right: 8px;
            ">
                <i class="fa-solid fa-gauge"></i> Dashboard
            </a>
            <a href="#" class="login-btn" onclick="logout(); return false;" style="
                background: linear-gradient(135deg, #ef4444, #dc2626);
            ">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
        updateDrawerForUser("user", user);
    }
}

function updateDrawerForRole(role, userData) {
    updateDrawerForUser(role, userData);
}

function updateDrawerForUser(role, userData = null) {
    let navDrawer = document.getElementById("navDrawer");

    if (role === "guest") {
        navDrawer.innerHTML = `
            <div style="padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 10px;">
                <span style="color: #f59e0b; font-weight: 600;">
                    <i class="fa-solid fa-user-secret"></i> Guest Mode
                </span>
            </div>
            <a href="#home">Home</a>
            <a href="#about-us">About</a>
            <a href="campaigns.html">Campaigns</a>
            <a href="#services">Services</a>
            <a href="#testimonials">Testimonials</a>
            <a href="login.html" style="color:var(--amber)">
                <i class="fa-solid fa-right-to-bracket"></i> Login
            </a>
            <a href="register.html">
                <i class="fa-solid fa-user-plus"></i> Sign Up
            </a>
            <a href="#" onclick="logout(); return false;" style="color: #ef4444;">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
    }
    else if (role === "admin") {
        navDrawer.innerHTML = `
            <div style="padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 10px;">
                <span style="color: #10b981; font-weight: 600;">
                    <i class="fa-solid fa-user-shield"></i> ${userData.name}
                </span>
                <br><small style="color: #8b5cf6;">Administrator</small>
            </div>
            <a href="#home">Home</a>
            <a href="#about-us">About</a>
            <a href="campaigns.html">Campaigns</a>
            <a href="#services">Services</a>
            <a href="adminDashboard.html" style="color: #8b5cf6;">
                <i class="fa-solid fa-gauge-high"></i> Admin Panel
            </a>
            <a href="#" onclick="logout(); return false;" style="color: #ef4444;">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
    }
    else if (role === "user") {
        navDrawer.innerHTML = `
            <div style="padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 10px;">
                <span style="color: #3b82f6; font-weight: 600;">
                    <i class="fa-solid fa-user"></i> ${userData.name}
                </span>
            </div>
            <a href="#home">Home</a>
            <a href="#about-us">About</a>
            <a href="campaigns.html">Campaigns</a>
            <a href="#services">Services</a>
            <a href="userDashboard.html" style="color: #10b981;">
                <i class="fa-solid fa-gauge"></i> My Dashboard
            </a>
            <a href="create-campaign.html" style="color: #f59e0b;">
                <i class="fa-solid fa-plus"></i> Create Campaign
            </a>
            <a href="#" onclick="logout(); return false;" style="color: #ef4444;">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
            </a>
        `;
    }

    
    navDrawer.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            if (!link.getAttribute("href").startsWith("#") && !link.getAttribute("onclick")) {
                navDrawer.classList.remove("open");
            }
        });
    });
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", function () {
    buildNavbar();
});


window.addEventListener("resize", function () {
    buildNavbar();
});

function animateCounters() {
    const counters = document.querySelectorAll('.stat-count');
    const speed = 200;
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText.replace('+', '').replace('$', '').replace(',', '');
            const inc = target / speed;
            if (count < target) {
                const newValue = Math.ceil(count + inc);
                if (target === 800) {
                    counter.innerText = `$${newValue}K+`;
                } else {
                    counter.innerText = `${newValue.toLocaleString()}+`;
                }
                setTimeout(updateCount, 15);
            } else {
                counter.innerText = (target === 800 ? `$${target}K+` : `${target.toLocaleString()}+`);
            }
        };
        updateCount();
    });
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            startCounter(entry.target);
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

function startCounter(el) {
    const target = +el.getAttribute('data-target');
    const duration = 2000;
    const frameRate = 1000 / 60;
    const totalFrames = Math.round(duration / frameRate);
    let currentFrame = 0;

    const updateCount = () => {
        currentFrame++;
        const progress = currentFrame / totalFrames;
        const currentCount = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        if (currentFrame <= totalFrames) {
            el.innerText = (target === 800 ? `$${currentCount}K+` : currentCount.toLocaleString() + "+");
            requestAnimationFrame(updateCount);
        } else {
            el.innerText = (target === 800 ? `$${target}K+` : target.toLocaleString() + "+");
        }
    };
    updateCount();
}

window.addEventListener('DOMContentLoaded', () => {
    const allNumbers = document.querySelectorAll('.hero-stat-num, .count');
    allNumbers.forEach(num => {
        if (num.hasAttribute('data-target')) {
            statsObserver.observe(num);
        }
    });
    animateCounters();
});