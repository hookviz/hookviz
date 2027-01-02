import { button, element, field } from "./cloud.js";

// The preview has no network dependency. Only the browser reads this file.
export function setupPreview() {
  const video = /** @type {HTMLVideoElement} */ (element("video"));
  const file = field("localVideoFile");
  const drop = element("drop");
  const timeline = field("timeline");
  const play = button("play");
  const sound = button("sound");
  const status = element("fileStatus");
  const remove = button("removeFile");
  let url = "";
  /** @param {number} seconds */
  function time(seconds) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  }
  function updateSound() {
    sound.title = video.muted ? "Unmute" : "Mute";
    sound.setAttribute("aria-label", sound.title);
    const icons = sound.querySelectorAll("span");
    if (icons[0] && icons[1]) {
      icons[0].hidden = !video.muted;
      icons[1].hidden = video.muted;
    }
  }
  function reset() {
    video.pause();
    video.onloadedmetadata = video.onerror = null;
    video.removeAttribute("src");
    if (url) {
      video.load();
      URL.revokeObjectURL(url);
    }
    url = "";
    file.value = "";
    video.muted = true;
    updateSound();
    play.textContent = "Play";
    element("pick").hidden = false;
    element("player").hidden = remove.hidden = true;
    status.textContent = "";
  }
  function unsupported() {
    reset();
    status.textContent =
      "This browser can’t play the file. Choose a different video or continue with text.";
    button("chooseFile").focus();
  }
  /** @param {File | undefined} selected */
  function choose(selected) {
    if (!selected) return;
    reset();
    if (!selected.size || !selected.type.startsWith("video/")) return unsupported();
    url = URL.createObjectURL(selected);
    status.textContent = "Reading the video on this device…";
    video.onerror = unsupported;
    video.onloadedmetadata = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.videoWidth)
        return unsupported();
      timeline.max = String(video.duration);
      status.textContent = `${selected.name} (${time(video.duration)})`;
      update();
      element("pick").hidden = true;
      element("player").hidden = remove.hidden = false;
      play.focus();
    };
    video.src = url;
  }
  function update() {
    const label = time(video.currentTime);
    element("clock").textContent = label;
    timeline.value = String(video.currentTime);
    timeline.setAttribute("aria-valuetext", label);
  }
  play.onclick = async () => {
    if (!video.paused) {
      video.pause();
      return;
    }
    const playing = url;
    try {
      await video.play();
    } catch {
      if (playing && playing === url) unsupported();
    }
  };
  video.onplay = () => {
    play.textContent = "Pause";
  };
  video.onpause = () => {
    play.textContent = "Play";
  };
  video.ontimeupdate = update;
  timeline.oninput = () => {
    video.currentTime = timeline.valueAsNumber;
    update();
  };
  sound.onclick = () => {
    video.muted = !video.muted;
    updateSound();
  };
  button("chooseFile").onclick = () => file.click();
  file.onchange = () => choose(file.files?.[0]);
  remove.onclick = () => {
    reset();
    button("chooseFile").focus();
  };
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add("drag");
  };
  drop.ondragleave = () => drop.classList.remove("drag");
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("drag");
    if (!element("workspaceMain").hidden) choose(e.dataTransfer?.files[0]);
  };
  return reset;
}
