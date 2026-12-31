/* BINAY SHARMA PORTFOLIO
   Navigation, skills, sprint animation, optional sound and gallery viewer.
   Sound is OFF by default. No autoplay.
*/

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // --------------------------------------------------
    // PAGE NAVIGATION
    // --------------------------------------------------

    const pages = $$(".page");
    const nav = $("#nav");
    const navLinks = nav ? $$('a[href^="#"]', nav) : [];
    const prev = $("#prev");
    const next = $("#next");
    const count = $("#count");
    const bar = $("#bar");
    const menu = $("#menu");

    let currentPage = Math.max(
      0,
      pages.findIndex(page => page.classList.contains("active"))
    );

    const pageIndexFromHash = () => {
      const hash = window.location.hash;
      if (!hash) return -1;

      return pages.findIndex(page => `#${page.id}` === hash);
    };

    const closeMenu = () => {
      if (!nav || !menu) return;

      nav.classList.remove("open", "show");
      menu.setAttribute("aria-expanded", "false");
    };

    const showPage = (index, updateHash = true) => {
      if (!pages.length) return;

      const safeIndex = Math.max(0, Math.min(index, pages.length - 1));
      currentPage = safeIndex;

      pages.forEach((page, i) => {
        page.classList.toggle("active", i === safeIndex);
        page.setAttribute("aria-hidden", i === safeIndex ? "false" : "true");
      });

      const activePage = pages[safeIndex];

      navLinks.forEach(link => {
        const isActive = link.getAttribute("href") === `#${activePage.id}`;
        link.classList.toggle("active", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      if (count) {
        count.textContent =
          `${String(safeIndex + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}`;
      }

      if (bar) {
        const progress = pages.length > 1
          ? ((safeIndex + 1) / pages.length) * 100
          : 100;

        bar.style.width = `${progress}%`;
      }

      if (prev) prev.disabled = safeIndex === 0;
      if (next) next.disabled = safeIndex === pages.length - 1;

      closeMenu();

      if (updateHash && activePage.id) {
        const newHash = `#${activePage.id}`;

        if (window.location.hash !== newHash) {
          history.pushState({ page: safeIndex }, "", newHash);
        }
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    if (prev) {
      prev.addEventListener("click", () => {
        showPage(currentPage - 1);
      });
    }

    if (next) {
      next.addEventListener("click", () => {
        showPage(currentPage + 1);
      });
    }

    navLinks.forEach(link => {
      link.addEventListener("click", event => {
        const hash = link.getAttribute("href");
        const index = pages.findIndex(page => `#${page.id}` === hash);

        if (index !== -1) {
          event.preventDefault();
          showPage(index);
        }
      });
    });

    window.addEventListener("popstate", () => {
      const index = pageIndexFromHash();
      if (index !== -1) showPage(index, false);
    });

    window.addEventListener("hashchange", () => {
      const index = pageIndexFromHash();
      if (index !== -1 && index !== currentPage) {
        showPage(index, false);
      }
    });

    // Keyboard navigation. Do not interfere with typing.
    document.addEventListener("keydown", event => {
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();

      const isTyping =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable;

      const dialog = $("#view");
      const dialogOpen = dialog?.open || dialog?.classList.contains("show");

      if (isTyping || dialogOpen || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showPage(currentPage + 1);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPage(currentPage - 1);
      }
    });

    // Mobile swipe navigation.
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener("touchstart", event => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }, { passive: true });

    document.addEventListener("touchend", event => {
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      if (Math.abs(deltaX) < 75 || Math.abs(deltaY) > Math.abs(deltaX)) {
        return;
      }

      const target = event.target;
      if (target?.closest("a, button, input, textarea, select, dialog")) {
        return;
      }

      if (deltaX < 0) {
        showPage(currentPage + 1);
      } else {
        showPage(currentPage - 1);
      }
    }, { passive: true });

    // Mobile navigation menu.
    if (menu && nav) {
      menu.setAttribute("aria-expanded", "false");

      menu.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        nav.classList.toggle("show", isOpen);
        menu.setAttribute("aria-expanded", String(isOpen));
      });
    }

    // Initial page.
    const hashIndex = pageIndexFromHash();

    if (hashIndex !== -1) {
      showPage(hashIndex, false);
    } else {
      showPage(currentPage, false);
    }

    // --------------------------------------------------
    // OPTIONAL SOUND — OFF BY DEFAULT
    // --------------------------------------------------

    const soundButton = $("#sound");
    const volumeSlider = $("#vol");

    let soundEnabled = false;
    let audioContext = null;
    let masterGain = null;

    const getAudioContext = () => {
      if (audioContext) return audioContext;

      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return null;

      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();

      masterGain.gain.value = volumeSlider
        ? Number(volumeSlider.value)
        : 0.2;

      masterGain.connect(audioContext.destination);

      return audioContext;
    };

    const updateVolume = () => {
      if (!masterGain) return;

      const volume = volumeSlider
        ? Number(volumeSlider.value)
        : 0.2;

      masterGain.gain.setTargetAtTime(
        Math.max(0, Math.min(1, volume)),
        audioContext.currentTime,
        0.03
      );
    };

    const playTone = (frequency = 440, duration = 0.12, type = "sine") => {
      if (!soundEnabled) return;

      const context = getAudioContext();
      if (!context || !masterGain) return;

      if (context.state === "suspended") {
        context.resume().catch(() => {});
      }

      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = type;
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.12,
        context.currentTime + 0.02
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(masterGain);

      oscillator.start();
      oscillator.stop(context.currentTime + duration + 0.03);
    };

    if (soundButton) {
      soundButton.setAttribute("aria-pressed", "false");

      soundButton.addEventListener("click", async () => {
        soundEnabled = !soundEnabled;

        if (soundEnabled) {
          const context = getAudioContext();

          if (!context) {
            soundEnabled = false;
            soundButton.textContent = "Sound unavailable";
            soundButton.setAttribute("aria-pressed", "false");
            return;
          }

          try {
            if (context.state === "suspended") {
              await context.resume();
            }
          } catch {
            soundEnabled = false;
          }
        }

        soundButton.textContent = soundEnabled ? "Sound on" : "Sound off";
        soundButton.setAttribute("aria-pressed", String(soundEnabled));

        if (soundEnabled) {
          updateVolume();
          playTone(660, 0.1);
        }
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener("input", updateVolume);
    }

    // --------------------------------------------------
    // SPRINT ANIMATION
    // --------------------------------------------------

    const runButton = $("#run");
    const runner = $(".runner");
    const track = $("#track");
    const call = $("#call");

    if (runButton && runner) {
      runButton.addEventListener("click", () => {
        runner.classList.remove("running");

        // Restart CSS animation reliably.
        void runner.offsetWidth;

        runner.classList.add("running");

        if (call) {
          call.textContent = "Sprint started! Keep pushing forward.";
        }

        if (soundEnabled) {
          playTone(520, 0.08, "triangle");

          window.setTimeout(() => {
            playTone(720, 0.1, "triangle");
          }, 120);
        }

        runner.addEventListener("animationend", () => {
          runner.classList.remove("running");

          if (call) {
            call.textContent = "Sprint complete. Excellent effort!";
          }
        }, { once: true });
      });
    }

    // --------------------------------------------------
    // SKILLS TABS
    // --------------------------------------------------

    const tabs = $("#tabs");
    const chips = $("#chips");

    const skillGroups = {
      Programming: ["Java", "Python", "C", "C++"],
      Web: ["HTML", "CSS", "JavaScript"],
      Database: ["MySQL", "Database Fundamentals"],
      Design: [
        "Graphic Design",
        "Adobe Photoshop",
        "CorelDRAW",
        "Layout Design"
      ],
      Productivity: [
        "MS Office",
        "Microsoft Word",
        "Microsoft Excel",
        "PowerPoint"
      ],
      Additional: [
        "Communication",
        "Team Coordination",
        "Problem Solving",
        "Typing — 38 WPM"
      ]
    };

    const renderSkills = groupName => {
      if (!chips) return;

      const skills = skillGroups[groupName];
      if (!skills) return;

      chips.replaceChildren();

      skills.forEach(skill => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = skill;
        chips.appendChild(chip);
      });
    };

    if (tabs) {
      const skillButtons = $$(".skill-tab", tabs);

      skillButtons.forEach(button => {
        button.addEventListener("click", () => {
          const groupName = button.dataset.skill;

          skillButtons.forEach(tab => {
            const selected = tab === button;
            tab.classList.toggle("active", selected);
            tab.setAttribute("aria-pressed", String(selected));
          });

          renderSkills(groupName);
        });
      });

      const activeTab =
        skillButtons.find(button => button.classList.contains("active")) ||
        skillButtons[0];

      if (activeTab) {
        skillButtons.forEach(button => {
          const selected = button === activeTab;
          button.classList.toggle("active", selected);
          button.setAttribute("aria-pressed", String(selected));
        });

        renderSkills(activeTab.dataset.skill);
      }
    }

    // --------------------------------------------------
    // PHOTO VIEWER
    // --------------------------------------------------

    const photoOpen = $("#photo-open");
    const viewer = $("#view");
    const closeViewer = $("#close-view");
    const stage = $("#stage");
    const caption = $("#cap");

    const openViewer = () => {
      if (!viewer) return;

      if (typeof viewer.showModal === "function") {
        if (!viewer.open) viewer.showModal();
      } else {
        viewer.classList.add("show");
        viewer.setAttribute("aria-hidden", "false");
      }
    };

    const closePhotoViewer = () => {
      if (!viewer) return;

      if (typeof viewer.close === "function" && viewer.open) {
        viewer.close();
      } else {
        viewer.classList.remove("show");
        viewer.setAttribute("aria-hidden", "true");
      }
    };

    if (photoOpen) {
      photoOpen.addEventListener("click", openViewer);
    }

    if (closeViewer) {
      closeViewer.addEventListener("click", closePhotoViewer);
    }

    if (viewer) {
      viewer.addEventListener("click", event => {
        if (event.target === viewer) {
          closePhotoViewer();
        }
      });
    }

    // Gallery tiles are intentionally not generated from guessed image paths.
    // Add verified original image paths here when available.
    if (stage && caption) {
      const stageImage = $("img", stage);

      if (stageImage && !caption.textContent.trim()) {
        caption.textContent = stageImage.alt || "Portfolio photograph";
      }
    }

    // --------------------------------------------------
    // REDUCED MOTION ACCESSIBILITY
    // --------------------------------------------------

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (reducedMotion.matches && runner) {
      runner.classList.remove("running");
    }

    // --------------------------------------------------
    // OPTIONAL STAT ANIMATION
    // --------------------------------------------------

    const statNumbers = $$("[data-count]");

    if ("IntersectionObserver" in window && statNumbers.length) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const element = entry.target;
          const target = Number(element.dataset.count);

          if (!Number.isFinite(target)) {
            observer.unobserve(element);
            return;
          }

          const decimals = String(element.dataset.count).includes(".")
            ? String(element.dataset.count).split(".")[1].length
            : 0;

          const duration = 900;
          const startTime = performance.now();

          const animate = now => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;

            element.textContent = value.toFixed(decimals);

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              element.textContent = target.toFixed(decimals);
            }
          };

          requestAnimationFrame(animate);
          observer.unobserve(element);
        });
      }, { threshold: 0.35 });

      statNumbers.forEach(element => observer.observe(element));
    }

  });
})();