(function () {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const topbar = document.getElementById("topbar");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const bioCard = document.getElementById("bioCard");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toast = document.getElementById("toast");

  /* Theme Toggle */
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {
      // Ignore storage errors (e.g., private mode)
    }
    if (themeToggle) {
      const next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " mode");
      themeToggle.setAttribute("title", "Switch to " + next + " mode");
    }
  }

  if (themeToggle) {
    setTheme(root.getAttribute("data-theme") || "dark");
    themeToggle.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      setTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* Scroll state for header */
  function handleScroll() {
    if (topbar) {
      topbar.classList.toggle("scrolled", window.scrollY > 24);
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* Active navigation highlight */
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              link.classList.toggle("active", link.getAttribute("data-section") === id);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0.05 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* Scroll reveal animations */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Subtle spotlight glow on Bio Data card */
  if (bioCard && window.matchMedia("(pointer: fine)").matches) {
    bioCard.addEventListener("pointermove", function (e) {
      const rect = bioCard.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      bioCard.style.setProperty("--mouse-x", x + "%");
      bioCard.style.setProperty("--mouse-y", y + "%");
    });
  }

  /* Toast helper */
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  /* Copy email button */
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      const value = copyEmailBtn.getAttribute("data-copy");
      if (!value) return;

      function markCopied() {
        copyEmailBtn.classList.add("copied");
        showToast("Email copied to clipboard");
        setTimeout(function () {
          copyEmailBtn.classList.remove("copied");
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(markCopied).catch(function () {
          fallbackCopy(value, markCopied);
        });
      } else {
        fallbackCopy(value, markCopied);
      }
    });
  }

  /* Force-download resume PDF to device (with native fallback) */
  const downloadPdfBtns = Array.from(document.querySelectorAll("[data-download-pdf]"));
  downloadPdfBtns.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (window.location.protocol === "file:") {
        showToast("Downloading Mahesh_Mendegar_Resume.pdf...");
        return;
      }

      e.preventDefault();
      const url = btn.getAttribute("href") || "resume.pdf";
      const fileName = btn.getAttribute("download") || "Mahesh_Mendegar_Resume.pdf";

      fetch(url)
        .then(function (res) {
          if (!res.ok) throw new Error("PDF fetch failed");
          return res.blob();
        })
        .then(function (blob) {
          const downloadBlob = new Blob([blob], { type: "application/octet-stream" });
          const blobUrl = URL.createObjectURL(downloadBlob);
          const tempLink = document.createElement("a");
          tempLink.href = blobUrl;
          tempLink.download = fileName;
          tempLink.style.display = "none";
          document.body.appendChild(tempLink);
          tempLink.click();
          document.body.removeChild(tempLink);
          setTimeout(function () {
            URL.revokeObjectURL(blobUrl);
          }, 1500);
          showToast("Resume saved as " + fileName);
        })
        .catch(function () {
          const fallbackLink = document.createElement("a");
          fallbackLink.href = url;
          fallbackLink.download = fileName;
          document.body.appendChild(fallbackLink);
          fallbackLink.click();
          document.body.removeChild(fallbackLink);
          showToast("Downloading " + fileName + "...");
        });
    });
  });

  function fallbackCopy(text, onSuccess) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      if (typeof onSuccess === "function") onSuccess();
    } catch (e) {
      showToast("Could not copy email");
    }
    document.body.removeChild(temp);
  }
})();
