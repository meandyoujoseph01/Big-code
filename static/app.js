// BigVideo - AI Video Generator Frontend

const POLL_INTERVAL_MS = 3000;

const promptEl = document.getElementById("prompt");
const charCountEl = document.getElementById("charCount");
const durationEl = document.getElementById("duration");
const ratioEl = document.getElementById("ratio");
const generateBtn = document.getElementById("generateBtn");

const statusSection = document.getElementById("statusSection");
const statusText = document.getElementById("statusText");
const statusDetail = document.getElementById("statusDetail");
const progressBar = document.getElementById("progressBar");
const spinner = document.getElementById("spinner");

const resultSection = document.getElementById("resultSection");
const resultVideo = document.getElementById("resultVideo");
const downloadBtn = document.getElementById("downloadBtn");
const newVideoBtn = document.getElementById("newVideoBtn");

const errorSection = document.getElementById("errorSection");
const errorText = document.getElementById("errorText");
const retryBtn = document.getElementById("retryBtn");

const gallery = document.getElementById("gallery");

let pollTimer = null;
let generatedVideos = JSON.parse(localStorage.getItem("bigvideo_gallery") || "[]");

// -- Init --
promptEl.addEventListener("input", () => {
    charCountEl.textContent = promptEl.value.length;
});

generateBtn.addEventListener("click", handleGenerate);
newVideoBtn.addEventListener("click", resetUI);
retryBtn.addEventListener("click", resetUI);

renderGallery();

// -- Generate --
async function handleGenerate() {
    const prompt = promptEl.value.trim();
    if (!prompt) {
        promptEl.focus();
        return;
    }

    generateBtn.disabled = true;
    hideAll();
    statusSection.classList.remove("hidden");
    statusText.textContent = "Starting generation...";
    statusDetail.textContent = "Sending prompt to Runway ML. This may take 1-2 minutes.";
    progressBar.style.width = "5%";

    try {
        const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt,
                duration: parseInt(durationEl.value),
                ratio: ratioEl.value,
            }),
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Failed to start generation");
        }

        const data = await res.json();
        startPolling(data.task_id, prompt);
    } catch (e) {
        showError(e.message);
    }
}

// -- Polling --
function startPolling(taskId, prompt) {
    if (pollTimer) clearInterval(pollTimer);

    pollTimer = setInterval(async () => {
        try {
            const res = await fetch(`/api/tasks/${taskId}`);
            if (!res.ok) throw new Error("Failed to check status");

            const task = await res.json();
            updateStatus(task, prompt);
        } catch (e) {
            clearInterval(pollTimer);
            showError(e.message);
        }
    }, POLL_INTERVAL_MS);
}

function updateStatus(task, prompt) {
    const statusMap = {
        PENDING: "Queued...",
        THROTTLED: "Waiting in queue...",
        RUNNING: "Generating your video...",
        SUCCEEDED: "Video ready!",
        FAILED: "Generation failed",
    };

    statusText.textContent = statusMap[task.status] || task.status;

    if (task.progress != null) {
        progressBar.style.width = `${Math.max(5, task.progress * 100)}%`;
    } else if (task.status === "RUNNING") {
        progressBar.style.width = "50%";
    }

    if (task.status === "SUCCEEDED" && task.video_url) {
        clearInterval(pollTimer);
        showResult(task.video_url, prompt);
    } else if (task.status === "FAILED") {
        clearInterval(pollTimer);
        showError(task.error || "Video generation failed. Please try again.");
    }
}

// -- Result --
function showResult(videoUrl, prompt) {
    hideAll();
    resultSection.classList.remove("hidden");
    resultVideo.src = videoUrl;
    downloadBtn.href = videoUrl;

    // Save to gallery
    generatedVideos.unshift({
        url: videoUrl,
        prompt: prompt,
        date: new Date().toISOString(),
    });
    if (generatedVideos.length > 20) generatedVideos = generatedVideos.slice(0, 20);
    localStorage.setItem("bigvideo_gallery", JSON.stringify(generatedVideos));
    renderGallery();

    generateBtn.disabled = false;
}

// -- Error --
function showError(message) {
    hideAll();
    errorSection.classList.remove("hidden");
    errorText.textContent = message;
    generateBtn.disabled = false;
}

// -- Gallery --
function renderGallery() {
    if (generatedVideos.length === 0) {
        gallery.innerHTML = '<p class="gallery-empty">No videos generated yet. Create your first one above!</p>';
        return;
    }

    gallery.innerHTML = generatedVideos
        .map(
            (v) => `
        <div class="gallery-item" onclick="playGalleryVideo('${v.url}')">
            <video src="${v.url}" muted preload="metadata"></video>
            <div class="gallery-item-info">
                <p title="${v.prompt}">${v.prompt}</p>
            </div>
        </div>
    `
        )
        .join("");
}

function playGalleryVideo(url) {
    hideAll();
    resultSection.classList.remove("hidden");
    resultVideo.src = url;
    downloadBtn.href = url;
}

// -- UI Helpers --
function hideAll() {
    statusSection.classList.add("hidden");
    resultSection.classList.add("hidden");
    errorSection.classList.add("hidden");
}

function resetUI() {
    hideAll();
    generateBtn.disabled = false;
    progressBar.style.width = "0%";
}
