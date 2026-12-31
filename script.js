// Four-digit anniversary PIN. A playful front-end gate, not secure authentication.
const SECRET_PASSWORD = "0101";
const pages = ["passwordPage", "messagePage", "galleryPage", "futurePage"];
let currentPageId = "passwordPage";
let isTransitioning = false;

// Smooth page-to-page transition
function showPage(pageId) {
  if (pageId === currentPageId || isTransitioning) return;

  const currentEl = document.getElementById(currentPageId);
  const nextEl = document.getElementById(pageId);
  if (!currentEl || !nextEl) return;

  isTransitioning = true;
  currentEl.classList.remove("visible");
  currentEl.classList.add("exiting");

  setTimeout(() => {
    currentEl.classList.remove("active", "exiting");
    nextEl.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Trigger reflow so the enter transition plays smoothly
    void nextEl.offsetWidth;
    requestAnimationFrame(() => {
      nextEl.classList.add("visible");
      currentPageId = pageId;
      isTransitioning = false;
    });
  }, 320);
}

// Ensure the initial page fades in smoothly
window.addEventListener("DOMContentLoaded", () => {
  const firstPage = document.getElementById(currentPageId);
  if (firstPage) {
    requestAnimationFrame(() => firstPage.classList.add("visible"));
  }
});

// Background Music Integration (Autoplay on entry + unlock fallback)
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = musicToggle.querySelector(".music-label");
const musicNotice = document.getElementById("musicNotice");
let musicStarted = false;
let userPausedMusic = false;

function showMusicToast(show) {
  if (!musicNotice) return;
  musicNotice.classList.toggle("show", show);
}

function updateMusicUI(isPlaying) {
  musicToggle.classList.toggle("playing", isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicLabel.textContent = isPlaying ? "Pause music" : "Play music";
  if (isPlaying) {
    showMusicToast(false);
  }
}

function tryPlayMusic(force = false) {
  if (!bgMusic) return;
  if (userPausedMusic && !force) return;

  bgMusic.volume = 0.6;
  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        musicStarted = true;
        userPausedMusic = false;
        updateMusicUI(true);
      })
      .catch(() => {
        updateMusicUI(false);
        if (!userPausedMusic) {
          showMusicToast(true);
        }
      });
  }
}

// Attempt autoplay as soon as the website is entered
window.addEventListener("DOMContentLoaded", () => {
  tryPlayMusic();
});
window.addEventListener("load", () => {
  if (!bgMusic.paused) {
    updateMusicUI(true);
  } else {
    tryPlayMusic();
  }
});
window.addEventListener("pageshow", () => {
  tryPlayMusic();
});

bgMusic.addEventListener("play", () => {
  musicStarted = true;
  updateMusicUI(true);
});
bgMusic.addEventListener("pause", () => {
  updateMusicUI(false);
});

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    userPausedMusic = false;
    tryPlayMusic(true);
  } else {
    userPausedMusic = true;
    bgMusic.pause();
    updateMusicUI(false);
  }
});

// Retry automatically on the first interaction if the browser blocked autoplay
function unlockAudioOnce() {
  if (!musicStarted && !userPausedMusic) {
    tryPlayMusic();
  }
}
document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
document.addEventListener("keydown", unlockAudioOnce, { passive: true });
document.addEventListener("touchstart", unlockAudioOnce, { passive: true });

// PIN & Modal Logic
const pinInput = document.getElementById("passwordInput");
const passwordError = document.getElementById("passwordError");
const modal = document.getElementById("messageModal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalFlower = document.getElementById("modalFlower");
const modalAction = document.getElementById("modalAction");
let correctPinEntered = false;

function openMessageBox(isCorrect) {
  correctPinEntered = isCorrect;
  if (isCorrect) {
    modalEyebrow.textContent = "YOU FOUND OUR LITTLE SECRET";
    modalTitle.textContent = "Yay! That's right! ♡";
    modalText.textContent = "You remembered our special numbers. Your little anniversary surprise is ready babe.";
    modalFlower.textContent = "🌷";
    modalAction.textContent = "Open our story →";
  } else {
    modalEyebrow.textContent = "OOPSIE, LITTLE BABE";
    modalTitle.textContent = "Not quite, babe! 🐱";
    modalText.textContent = "That's not our secret code. Don't worry, take another little try. I am cheering for you! 🐢";
    modalFlower.textContent = "🐱";
    modalAction.textContent = "I'll try again ♡";
  }
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  modalAction.focus();
}

function closeMessageBox() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (correctPinEntered) {
    pinInput.value = "";
    userPausedMusic = false;
    tryPlayMusic(true);
    showPage("messagePage");
  } else {
    pinInput.value = "";
    pinInput.focus();
  }
}

function addDigit(digit) {
  if (pinInput.value.length < 4) {
    pinInput.value += digit;
    passwordError.textContent = " ";
  }
}

document.getElementById("passwordForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if (pinInput.value.length !== 4) {
    openMessageBox(false);
    return;
  }
  openMessageBox(pinInput.value === SECRET_PASSWORD);
});

document.querySelectorAll(".number-key").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.digit !== undefined) {
      addDigit(button.dataset.digit);
    } else if (button.dataset.action === "clear") {
      pinInput.value = "";
      passwordError.textContent = "Cleared! Take your time ♡";
    } else if (button.dataset.action === "delete") {
      pinInput.value = pinInput.value.slice(0, -1);
      passwordError.textContent = " ";
    }
  });
});

pinInput.addEventListener("input", () => {
  pinInput.value = pinInput.value.replace(/[^0-9]/g, "").slice(0, 4);
  passwordError.textContent = " ";
});

modalAction.addEventListener("click", closeMessageBox);
modal.querySelector(".modal-backdrop").addEventListener("click", () => {
  if (!correctPinEntered) closeMessageBox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open") && !correctPinEntered) {
    closeMessageBox();
  }
});

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.next));
});
document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.back));
});

// Preview the seven selected photos in their cards
document.querySelectorAll(".photo-card input").forEach((input) => {
  input.addEventListener("change", function () {
    const file = this.files && this.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    const card = this.closest(".photo-card");
    const placeholder = card.querySelector(".photo-placeholder");
    const reader = new FileReader();

    reader.onload = (event) => {
      placeholder.style.backgroundImage = `url("${event.target.result}")`;
      card.classList.add("has-image");
      placeholder.innerHTML = "";
    };
    reader.readAsDataURL(file);
  });
});

document.getElementById("restartButton").addEventListener("click", () => {
  pinInput.value = "";
  passwordError.textContent = "Four little numbers hold a little surprise ♡";
  showPage("passwordPage");
});
