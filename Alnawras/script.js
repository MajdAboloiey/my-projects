(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const header = doc.querySelector(".site-header");
  const menuToggle = doc.getElementById("menuToggle");
  const navLinks = doc.getElementById("navLinks");
  const progressBar = doc.getElementById("scrollProgressBar");
  const year = doc.getElementById("year");
  const contactForm = doc.getElementById("contactForm");
  const formNote = doc.getElementById("formNote");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // تحديث السنة تلقائياً
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  // شريط تقدم التصفح وظل القائمة
  let scrollQueued = false;

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || root.scrollTop;
    const maxScroll = root.scrollHeight - window.innerHeight;

    const progress = maxScroll > 0
      ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100))
      : 0;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    scrollQueued = false;
  };

  const onScroll = () => {
    if (scrollQueued) return;

    scrollQueued = true;
    window.requestAnimationFrame(updateScrollUI);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  updateScrollUI();

  // القائمة المتجاوبة للهاتف
  const setMenuOpen = (open) => {
    if (!menuToggle || !navLinks) return;

    navLinks.classList.toggle("open", open);

    menuToggle.setAttribute("aria-expanded", String(open));

    menuToggle.setAttribute(
      "aria-label",
      open ? "إغلاق القائمة" : "فتح القائمة"
    );
  };

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {
      setMenuOpen(
        menuToggle.getAttribute("aria-expanded") !== "true"
      );
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    // إغلاق القائمة بزر Escape
    doc.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    // إغلاق القائمة عند الضغط خارجها
    doc.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // ظهور العناصر تدريجياً عند التمرير
  const revealGroups = [
    [".hero-content > *", 85],
    [".hero-visual", 0],
    [".trust-items > div", 95],
    [".section-art", 0],
    [".section-content > *", 75],
    [".section-heading > *", 90],
    [".service-card", 110],
    [".why-grid > div", 100],
    [".why-list article", 100],
    [".contact-info > *", 70],
    [".contact-form", 0],
    [".footer-inner > *", 75],
  ];

  const revealElements = new Set();

  revealGroups.forEach(([selector, delayStep]) => {
    doc.querySelectorAll(selector).forEach((element, index) => {
      element.classList.add("reveal");

      element.style.setProperty(
        "--reveal-delay",
        `${Math.min(index, 5) * delayStep}ms`
      );

      revealElements.add(element);
    });
  });

  // مراقبة ظهور العناصر في الشاشة
  if (
    !reduceMotion &&
    "IntersectionObserver" in window &&
    revealElements.size
  ) {
    root.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");

          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px",
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });

  } else {
    revealElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  }

  // تمييز القسم الحالي في القائمة
  const sectionLinks = Array.from(
    doc.querySelectorAll('.nav-links a[href^="#"]')
  );

  const sections = sectionLinks
    .map((link) => ({
      link,
      section: doc.getElementById(
        link.getAttribute("href").slice(1)
      ),
    }))
    .filter((item) => item.section);

  if ("IntersectionObserver" in window && sections.length) {

    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          sections.forEach(({ link, section }) => {
            const active = section === entry.target;

            link.classList.toggle("active", active);

            if (active) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-28% 0px -62% 0px",
        threshold: 0,
      }
    );

    sections.forEach(({ section }) => {
      activeObserver.observe(section);
    });
  }

  // نموذج التواصل عبر البريد الإلكتروني
  if (contactForm) {

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      const recipientLink = doc.querySelector(
        '.contact-detail[href^="mailto:"]'
      );

      const recipient = recipientLink
        ? recipientLink.getAttribute("href").slice(7)
        : "";

      if (!recipient) {
        if (formNote) {
          formNote.textContent =
            "تعذّر العثور على بريد التواصل. يرجى استخدام معلومات الاتصال الظاهرة في الصفحة.";
        }

        return;
      }

      const data = new FormData(contactForm);

      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const message = String(data.get("message") || "").trim();

      const subject = `استفسار عبر موقع النورس - ${name}`;

      const body = [
        `الاسم: ${name}`,
        `البريد الإلكتروني: ${email}`,
        `رقم التواصل: ${phone || "غير محدد"}`,
        "",
        "الرسالة:",
        message,
      ].join("\n");

      if (formNote) {
        formNote.textContent =
          "سيتم فتح تطبيق البريد لديك مع تجهيز تفاصيل رسالتك.";
      }

      window.location.href =
        `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

})();