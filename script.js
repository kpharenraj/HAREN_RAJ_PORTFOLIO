/* Shared site interactions: saved theme, mobile navigation, reveal motion, and page-specific behavior. */
document.documentElement.classList.add("js");

const root = document.documentElement;
const themeButtons = document.querySelectorAll(".theme-toggle");
const themeStorageKey = "haren-raj-portfolio-theme";

/* Restore the visitor's theme choice and keep every page in sync. */
function applyTheme(theme, saveChoice) {
    const selectedTheme = theme === "light" ? "light" : "dark";
    root.dataset.theme = selectedTheme;
    themeButtons.forEach((button) => {
        const nextTheme = selectedTheme === "dark" ? "light" : "dark";
        button.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
        button.querySelector(".theme-label").textContent = nextTheme === "light" ? "Light mode" : "Dark mode";
        button.querySelector(".theme-icon").textContent = nextTheme === "light" ? "☼" : "☾";
    });
    if (saveChoice) {
        try {
            localStorage.setItem(themeStorageKey, selectedTheme);
        } catch (error) {
            console.warn("Could not save the selected color theme.", error);
        }
    }
}

let storedTheme = null;
try {
    storedTheme = localStorage.getItem(themeStorageKey);
} catch (error) {
    console.warn("Could not read the saved color theme.", error);
}
applyTheme(storedTheme, false);
themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
});

/* Mobile menu toggles from the button, closes after navigation, and supports Escape. */
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");
function closeMenu() {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navMenu.classList.remove("is-open");
}
if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
        navMenu.classList.toggle("is-open", !isOpen);
    });
    navMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });
}

/* Reveal content as it enters the viewport; unsupported browsers keep content visible. */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* Home hero typing animation; reduced-motion users get a stable role instead. */
const typingTarget = document.querySelector(".typing-text");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (typingTarget && !prefersReducedMotion) {
    const roles = ["Code Artist", "Web Developer", "Java Developer"];
    let roleIndex = 0;
    let characterIndex = roles[0].length;
    let deleting = true;
    function typeNextCharacter() {
        const role = roles[roleIndex];
        typingTarget.textContent = role.slice(0, characterIndex);
        let delay = deleting ? 55 : 105;
        if (deleting && characterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = 350;
        } else if (!deleting && characterIndex === roles[roleIndex].length) {
            deleting = true;
            delay = 1500;
        }
        characterIndex += deleting ? -1 : 1;
        window.setTimeout(typeNextCharacter, delay);
    }
    window.setTimeout(typeNextCharacter, 1800);
}

/* Project content lives in one plain array so new cards need no markup duplication. */
const projects = [
    { name: "LocoUni", description: "A web app helping new university students discover faculty members and campus locations.", tags: ["Web App", "Student Experience"], demo: "https://loco-uni.vercel.app/", github: "", symbol: "⌖" },
    { name: "Portfolio Website", description: "A responsive personal site for sharing my work, interests, and learning journey.", tags: ["HTML", "CSS", "JavaScript"], demo: "https://kpharenraj.github.io/HAREN_RAJ_PORTFOLIO/", github: "https://github.com/kpharenraj/HAREN_RAJ_PORTFOLIO", symbol: "◈" },
    { name: "Secure Startup Vault", description: "A web experience for securely organizing startup ideas and sensitive project information.", tags: ["Web App", "Product Design"], demo: "https://secure-startup-vault-web.vercel.app/", github: "", symbol: "⌑" },
    { name: "Gather — Online Survey System", description: "A responsive survey system for collecting and analyzing user feedback.", tags: ["HTML", "CSS", "Java", "JavaScript"], demo: "https://online-survey-system-wxx7.onrender.com", github: "", symbol: "◎" },
    { name: "Audiobook", description: "A Python application that turns text from a file into a spoken audiobook.", tags: ["Python", "Text to Speech"], demo: "", github: "https://github.com/kpharenraj/AudioBook", symbol: "♫" },
    { name: "Face Recognition", description: "A Python and OpenCV experiment for recognizing faces in images and video.", tags: ["Python", "OpenCV"], demo: "", github: "https://github.com/kpharenraj/Face_Recognition", symbol: "◉" },
    { name: "Student Performance Prediction", description: "A machine-learning project exploring factors that influence student performance.", tags: ["Python", "Machine Learning"], demo: "", github: "https://github.com/kpharenraj/Student_Performance_Prediction", symbol: "↗" }
];

function makeProjectAction(label, url, primary) {
    if (!url) {
        const unavailable = document.createElement("button");
        unavailable.className = "button-disabled";
        unavailable.type = "button";
        unavailable.disabled = true;
        unavailable.textContent = `${label.replace(" ↗", "")} coming soon`;
        return unavailable;
    }
    const link = document.createElement("a");
    link.className = `button ${primary ? "button-primary" : "button-outline"}`;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    return link;
}

function renderProjects() {
    const gallery = document.querySelector("#project-grid");
    if (!gallery) return;
    projects.forEach((project, index) => {
        const card = document.createElement("article");
        card.className = "project-card reveal";
        const topLine = document.createElement("div");
        topLine.className = "project-topline";
        const number = document.createElement("span");
        number.className = "project-number";
        number.textContent = `PROJECT / ${String(index + 1).padStart(2, "0")}`;
        const symbol = document.createElement("span");
        symbol.className = "project-symbol";
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = project.symbol;
        topLine.append(number, symbol);
        const title = document.createElement("h2");
        title.textContent = project.name;
        const description = document.createElement("p");
        description.textContent = project.description;
        const tags = document.createElement("ul");
        tags.className = "project-tags";
        project.tags.forEach((tag) => {
            const item = document.createElement("li");
            item.textContent = tag;
            tags.append(item);
        });
        const actions = document.createElement("div");
        actions.className = "project-actions";
        actions.append(makeProjectAction("Live Demo ↗", project.demo, true));
        actions.append(makeProjectAction("GitHub ↗", project.github, false));
        card.append(topLine, title, description, tags, actions);
        gallery.append(card);
    });
}
renderProjects();

/* The homepage terminal responds only to these fixed commands; input is never evaluated as code. */
const terminalForm = document.querySelector("#terminal-form");
if (terminalForm) {
    const terminalInput = terminalForm.querySelector("#terminal-input");
    const terminalOutput = document.querySelector("#terminal-output");
    const commandHistory = [];
    let historyIndex = 0;
    const terminalCommands = new Map([
        ["help", () => [
            "Available commands:",
            "  about     — a little about me",
            "  skills    — technologies I work with",
            "  projects  — selected work",
            "  contact   — how to reach me",
            "  clear     — clear the terminal"
        ]],
        ["about", () => [
            "I'm KP Haren Raj, a developer who loves building cool, creative things.",
            "I'm currently learning full-stack development."
        ]],
        ["skills", () => [
            "Java · SQL · HTML · CSS · JavaScript · Git · Python · DSA · C · C++ · Operating Systems",
            "Currently learning: full-stack development."
        ]],
        ["projects", () => [
            ...projects.map((project, index) => `${String(index + 1).padStart(2, "0")}. ${project.name}`),
            "Explore the Projects page for demos and repositories."
        ]],
        ["contact", () => [
            "Email: koyalkarpulkalharenraj@gmail.com",
            "Open the Contact page to send a message or find my social links."
        ]]
    ]);

    function appendTerminalLine(text, className) {
        const line = document.createElement("p");
        line.className = className;
        line.textContent = text;
        terminalOutput.append(line);
    }

    function trimTerminalOutput() {
        while (terminalOutput.children.length > 80) {
            terminalOutput.firstElementChild.remove();
        }
    }

    terminalForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const rawCommand = terminalInput.value.trim();
        if (!rawCommand) return;

        if (commandHistory[commandHistory.length - 1] !== rawCommand) {
            commandHistory.push(rawCommand);
        }
        historyIndex = commandHistory.length;

        const entry = document.createElement("p");
        entry.className = "terminal-entry";
        const prompt = document.createElement("span");
        prompt.className = "terminal-prompt";
        prompt.textContent = "haren@portfolio:~$";
        const command = document.createElement("span");
        command.className = "terminal-command";
        command.textContent = rawCommand;
        entry.append(prompt, command);
        terminalOutput.append(entry);

        const normalizedCommand = rawCommand.toLowerCase();
        if (normalizedCommand === "clear") {
            terminalOutput.replaceChildren();
            appendTerminalLine('Terminal cleared. Type "help" to see available commands.', "terminal-response");
        } else {
            const response = terminalCommands.get(normalizedCommand);
            const lines = response
                ? response()
                : [`command not found: ${rawCommand}`, 'Type "help" to see the available commands.'];
            lines.forEach((line) => appendTerminalLine(line, "terminal-response"));
        }

        terminalInput.value = "";
        trimTerminalOutput();
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    });

    terminalInput.addEventListener("keydown", (event) => {
        if (event.key === "ArrowUp" && commandHistory.length) {
            event.preventDefault();
            historyIndex = Math.max(0, historyIndex - 1);
            terminalInput.value = commandHistory[historyIndex];
        } else if (event.key === "ArrowDown" && commandHistory.length) {
            event.preventDefault();
            historyIndex = Math.min(commandHistory.length, historyIndex + 1);
            terminalInput.value = commandHistory[historyIndex] || "";
        }
    });
}

/* Apply viewport entrance animations to cards created from project data. */
if ("IntersectionObserver" in window) {
    const projectObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    document.querySelectorAll("#project-grid .reveal").forEach((card) => projectObserver.observe(card));
} else {
    document.querySelectorAll("#project-grid .reveal").forEach((card) => card.classList.add("is-visible"));
}

/* Load every public repository page without requiring a token or build tooling. */
const repositoryGrid = document.querySelector("#github-repositories");
if (repositoryGrid) {
    const repositoryStatus = document.querySelector("#repository-status");
    const repositoryFallback = document.querySelector("#repository-fallback");
    const repositoryRetry = document.querySelector("#repository-retry");
    const repositoriesPerPage = 100;

    function createRepositoryCard(repository) {
        const url = new URL(repository.html_url);
        if (url.protocol !== "https:" || url.hostname !== "github.com" || !url.pathname.toLowerCase().startsWith("/kpharenraj/")) {
            throw new Error("GitHub returned an unexpected repository link.");
        }

        const card = document.createElement("article");
        card.className = "repo-card reveal";

        const title = document.createElement("h3");
        const titleLink = document.createElement("a");
        titleLink.href = url.href;
        titleLink.target = "_blank";
        titleLink.rel = "noopener noreferrer";
        titleLink.textContent = repository.name;
        title.append(titleLink);

        const description = document.createElement("p");
        description.className = "repo-description";
        description.textContent = repository.description || "No description provided.";

        const metadata = document.createElement("div");
        metadata.className = "repo-meta";
        const language = document.createElement("span");
        language.className = "repo-language";
        language.textContent = repository.language || "Not specified";
        const stars = document.createElement("span");
        stars.className = "repo-stars";
        const starIcon = document.createElement("span");
        starIcon.setAttribute("aria-hidden", "true");
        starIcon.textContent = "★";
        stars.append(starIcon, document.createTextNode(` ${new Intl.NumberFormat().format(repository.stargazers_count || 0)} stars`));
        metadata.append(language, stars);

        const link = document.createElement("a");
        link.className = "repo-link";
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View repository ↗";

        card.append(title, description, metadata, link);
        return card;
    }

    function observeRepositoryCards() {
        const cards = repositoryGrid.querySelectorAll(".repo-card.reveal");
        if (!("IntersectionObserver" in window)) {
            cards.forEach((card) => card.classList.add("is-visible"));
            return;
        }
        const observer = new IntersectionObserver((entries, activeObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    activeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        cards.forEach((card) => observer.observe(card));
    }

    async function loadPublicRepositories() {
        repositoryStatus.dataset.state = "loading";
        repositoryStatus.setAttribute("role", "status");
        repositoryStatus.textContent = "Loading public repositories from GitHub…";
        repositoryGrid.setAttribute("aria-busy", "true");
        repositoryGrid.replaceChildren();
        repositoryFallback.hidden = true;
        repositoryRetry.disabled = true;

        try {
            const repositories = [];
            let page = 1;
            let currentPage;
            do {
                const url = `https://api.github.com/users/kpharenraj/repos?type=owner&per_page=${repositoriesPerPage}&page=${page}&sort=updated`;
                const response = await fetch(url, {
                    headers: {
                        Accept: "application/vnd.github+json",
                        "X-GitHub-Api-Version": "2022-11-28"
                    }
                });
                if (!response.ok) {
                    throw new Error(`GitHub API returned status ${response.status}.`);
                }
                currentPage = await response.json();
                if (!Array.isArray(currentPage)) {
                    throw new TypeError("GitHub returned an invalid repository list.");
                }
                repositories.push(...currentPage);
                page += 1;
            } while (currentPage.length === repositoriesPerPage);

            if (repositories.length === 0) {
                repositoryStatus.textContent = "No public repositories found.";
                repositoryStatus.dataset.state = "empty";
            } else {
                const cards = repositories.map(createRepositoryCard);
                repositoryGrid.append(...cards);
                repositoryStatus.textContent = `Showing ${cards.length} public ${cards.length === 1 ? "repository" : "repositories"}, sorted by recently updated.`;
                repositoryStatus.dataset.state = "loaded";
                observeRepositoryCards();
            }
        } catch (error) {
            console.error("Could not load public GitHub repositories.", error);
            repositoryStatus.setAttribute("role", "alert");
            repositoryStatus.dataset.state = "error";
            repositoryStatus.textContent = "Could not load repositories from GitHub right now.";
            repositoryFallback.hidden = false;
        } finally {
            repositoryGrid.setAttribute("aria-busy", "false");
            repositoryRetry.disabled = false;
        }
    }

    repositoryRetry.addEventListener("click", loadPublicRepositories);
    loadPublicRepositories();
}

/* Pointer-follow cursor and gentle project-card tilt on precise pointers. */
const cursorDot = document.querySelector(".cursor-dot");
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (cursorDot && finePointer && !prefersReducedMotion) {
    let cursorFrame = 0;
    let pointerX = 0;
    let pointerY = 0;
    document.addEventListener("pointermove", (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!cursorFrame) {
            cursorFrame = window.requestAnimationFrame(() => {
                cursorDot.style.left = `${pointerX}px`;
                cursorDot.style.top = `${pointerY}px`;
                cursorDot.classList.add("is-visible");
                cursorFrame = 0;
            });
        }
    });
    document.addEventListener("pointerleave", () => cursorDot.classList.remove("is-visible"));
    document.querySelectorAll("a, button").forEach((element) => {
        element.addEventListener("pointerenter", () => cursorDot.classList.add("is-hovering"));
        element.addEventListener("pointerleave", () => cursorDot.classList.remove("is-hovering"));
    });
    document.querySelectorAll(".project-card").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const bounds = card.getBoundingClientRect();
            const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -4;
            const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 4;
            card.classList.add("is-tilting");
            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
        });
        card.addEventListener("pointerleave", () => {
            card.style.transform = "";
            card.classList.remove("is-tilting");
        });
    });
}

/* Cross-page fade is limited to same-site HTML links and preserves normal browser link behavior. */
document.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target || link.hasAttribute("download") || link.origin !== window.location.origin) return;
    const destination = new URL(link.href);
    if (!destination.pathname.endsWith(".html") || destination.href === window.location.href || prefersReducedMotion) return;
    event.preventDefault();
    root.classList.add("is-leaving");
    window.setTimeout(() => window.location.assign(destination.href), 160);
});

/* Keep the footer year current. */
document.querySelectorAll("[data-current-year]").forEach((year) => {
    year.textContent = String(new Date().getFullYear());
});

/* Formspree enhancement: configure the endpoint in contact.html, then submission uses that endpoint. */
const contactForm = document.querySelector("[data-contact-form]");
if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const status = contactForm.querySelector("[data-form-status]");
        const submitButton = contactForm.querySelector('[type="submit"]');
        const endpoint = contactForm.action;
        if (endpoint.includes("YOUR_FORM_ID")) {
            status.dataset.state = "error";
            status.textContent = "Form setup needed: replace YOUR_FORM_ID in contact.html with your Formspree form ID.";
            return;
        }
        status.dataset.state = "";
        status.textContent = "Sending your message…";
        submitButton.disabled = true;
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                body: new FormData(contactForm),
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error(`Formspree returned status ${response.status}.`);
            contactForm.reset();
            status.dataset.state = "success";
            status.textContent = "Thanks for your message! I’ll be in touch soon.";
        } catch (error) {
            console.error("Could not submit the contact form.", error);
            status.dataset.state = "error";
            status.textContent = "Your message could not be sent. Please try again or email me directly.";
        } finally {
            submitButton.disabled = false;
        }
    });
}
