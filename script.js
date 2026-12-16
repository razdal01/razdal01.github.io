/* ============ AYARLAR (burayı kendine göre düzenle) ============ */
const DISCORD_ID  = "";                    // Discord kullanıcı ID'n (sayılardan oluşur). Boşsa Discord kutusu gizli kalır.
const MUSIC_TITLE = "Arka Plan Müziği";    // Müzik çalarda görünecek şarkı adı (örn: "Şarkı Adı - Sanatçı")
const MUSIC_VOLUME = 0.5;                  // 0 ile 1 arası
const TEXTS = ["Demeyi unuttum da aşağıdakilerden bana ulasabilirsin!", ":D", "Şarkı dinlemek güzel", ".d"]; // Daktilo yazıları
/* =============================================================== */

const overlay = document.getElementById("overlay"),
      container = document.querySelector(".container"),
      card = document.getElementById("card"),
      bgMusic = document.getElementById("bgMusic"),
      clickSound = document.getElementById("clickSound"),
      visitorText = document.getElementById("visitorCount"),
      themeBtn = document.getElementById("themeBtn"),
      muteBtn = document.getElementById("muteBtn"),
      typewriterElement = document.getElementById("typewriter"),
      cursor = document.getElementById("cursor"),
      cursorBlur = document.getElementById("cursor-blur");

const SUPABASE_URL = "https://thlhymoqiiohoosxngjg.supabase.co",
      SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRobGh5bW9xaWlvaG9vc3huZ2pnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0MTI5NzUsImV4cCI6MjA4NDk4ODk3NX0.cqyxKvGKrfJrfbAh_yx0AygHynwWSVaZa1kg713ZdJg";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// İMLEÇ
document.addEventListener("mousemove", (e) => {
    if (cursor) { cursor.style.left = e.clientX + "px"; cursor.style.top = e.clientY + "px"; }
    if (cursorBlur) { cursorBlur.style.left = e.clientX + "px"; cursorBlur.style.top = e.clientY + "px"; }
});

// SES FADE
let isMuted = false, fadeTimer = null, currentVolume = MUSIC_VOLUME;
const volumeSlider = document.getElementById("volume");
volumeSlider.value = Math.round(MUSIC_VOLUME * 100);
function fadeAudio(targetVolume) {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(() => {
        const step = 0.05;
        if (bgMusic.volume < targetVolume) bgMusic.volume = Math.min(bgMusic.volume + step, targetVolume);
        else bgMusic.volume = Math.max(bgMusic.volume - step, targetVolume);
        if (Math.abs(bgMusic.volume - targetVolume) < 0.001) { bgMusic.volume = targetVolume; clearInterval(fadeTimer); }
    }, 50);
}

// GİRİŞ
if (overlay) {
    overlay.onclick = () => {
        clickSound.play().catch(() => {});
        bgMusic.volume = 0; bgMusic.play().catch(() => {});
        fadeAudio(currentVolume);

        overlay.classList.add("hidden");
        setTimeout(() => { container.classList.add("active"); }, 200);

        type();
        updateVisitors();
    };
}

// TYPEWRITER
let textIndex = 0, charIndex = 0, isDeleting = false;

function type() {
    if (!typewriterElement) return;
    const currentText = TEXTS[textIndex];
    typewriterElement.textContent = isDeleting ? currentText.substring(0, charIndex - 1) : currentText.substring(0, charIndex + 1);
    charIndex = isDeleting ? charIndex - 1 : charIndex + 1;
    let speed = isDeleting ? 50 : 100;
    if (!isDeleting && charIndex === currentText.length) { isDeleting = true; speed = 2000; }
    else if (isDeleting && charIndex === 0) { isDeleting = false; textIndex = (textIndex + 1) % TEXTS.length; speed = 500; }
    setTimeout(type, speed);
}

// BUTONLAR
function updateMuteIcon() {
    muteBtn.innerHTML = isMuted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
}
muteBtn.onclick = (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    if (!isMuted && currentVolume === 0) currentVolume = MUSIC_VOLUME;
    fadeAudio(isMuted ? 0 : currentVolume);
    volumeSlider.value = isMuted ? 0 : Math.round(currentVolume * 100);
    updateMuteIcon();
};
volumeSlider.addEventListener("input", () => {
    currentVolume = volumeSlider.value / 100;
    clearInterval(fadeTimer);
    isMuted = currentVolume === 0;
    bgMusic.volume = currentVolume;
    updateMuteIcon();
});
themeBtn.onclick = (e) => {
    e.stopPropagation();
    document.body.classList.toggle("light-theme");
    document.body.classList.toggle("dark-theme");
    themeBtn.textContent = document.body.classList.contains("light-theme") ? "🌙" : "☀️";
};

// Karttaki buton ve linklere tıklayınca tık sesi
card.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) { clickSound.currentTime = 0; clickSound.play().catch(() => {}); }
});

/* ============ 3D TILT (hafif ve zarif) ============ */
if (hasFinePointer && !prefersReducedMotion) {
    const MAX_TILT = 7;            // derece cinsinden en fazla eğim
    const EASE = 0.12;             // 0'a yakın = daha yumuşak/yavaş
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0, raf = null, hovering = false;

    function tiltLoop() {
        currentX += (targetX - currentX) * EASE;
        currentY += (targetY - currentY) * EASE;
        card.style.transform = `perspective(900px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;

        const settled = Math.abs(targetX - currentX) < 0.01 && Math.abs(targetY - currentY) < 0.01;
        if (!settled) { raf = requestAnimationFrame(tiltLoop); return; }
        raf = null;
        if (!hovering) card.style.transform = "";
    }
    function startTilt() { if (!raf) raf = requestAnimationFrame(tiltLoop); }

    card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;    // -0.5 ... 0.5
        const py = (e.clientY - r.top) / r.height - 0.5;
        targetY = px * MAX_TILT * 2;
        targetX = -py * MAX_TILT * 2;
        hovering = true;
        startTilt();
    });
    card.addEventListener("pointerleave", () => {
        targetX = 0; targetY = 0; hovering = false;
        startTilt();
    });
}

/* ============ PARÇACIK (KIVILCIM) EFEKTİ ============ */
(function particles() {
    const canvas = document.getElementById("particles");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, list = [];

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(fromBottom) {
        return {
            x: Math.random() * W,
            y: fromBottom ? H + 10 : Math.random() * H,
            r: Math.random() * 1.6 + 0.5,
            vy: Math.random() * 0.5 + 0.2,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: Math.random() * 0.01 + 0.004,
            alpha: Math.random() * 0.5 + 0.25
        };
    }
    function init() {
        resize();
        const count = W < 600 ? 25 : 50;
        list = Array.from({ length: count }, () => make(false));
    }
    function frame() {
        ctx.clearRect(0, 0, W, H);
        const rgb = document.body.classList.contains("light-theme") ? "209,18,18" : "0,162,255";
        for (let i = 0; i < list.length; i++) {
            const p = list[i];
            p.y -= p.vy;
            p.sway += p.swaySpeed;
            p.x += Math.sin(p.sway) * 0.3;
            if (p.y < -10) { list[i] = make(true); continue; }
            const a = p.alpha * Math.min(1, p.y / (H * 0.3));   // üst tarafta yavaşça sönsün
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb},${(a * 0.15).toFixed(3)})`; ctx.fill();
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; ctx.fill();
        }
        requestAnimationFrame(frame);
    }
    window.addEventListener("resize", init);
    init(); frame();
})();

/* ============ MÜZİK ÇALAR ============ */
(function player() {
    const playBtn = document.getElementById("playBtn"),
          title = document.getElementById("trackTitle"),
          bar = document.getElementById("bar"),
          fill = document.getElementById("barFill"),
          timeNow = document.getElementById("timeNow"),
          timeTotal = document.getElementById("timeTotal");

    title.textContent = MUSIC_TITLE;
    const fmt = (s) => { s = Math.floor(s || 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

    playBtn.onclick = (e) => { e.stopPropagation(); bgMusic.paused ? bgMusic.play().catch(() => {}) : bgMusic.pause(); };
    bgMusic.addEventListener("play", () => { playBtn.innerHTML = '<i class="fas fa-pause"></i>'; });
    bgMusic.addEventListener("pause", () => { playBtn.innerHTML = '<i class="fas fa-play"></i>'; });
    bgMusic.addEventListener("loadedmetadata", () => { timeTotal.textContent = fmt(bgMusic.duration); });
    bgMusic.addEventListener("timeupdate", () => {
        if (!bgMusic.duration) return;
        fill.style.width = (bgMusic.currentTime / bgMusic.duration * 100) + "%";
        timeNow.textContent = fmt(bgMusic.currentTime);
    });
    bar.addEventListener("click", (e) => {
        if (!bgMusic.duration) return;
        const r = bar.getBoundingClientRect();
        bgMusic.currentTime = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * bgMusic.duration;
    });
})();

/* ============ DISCORD CANLI DURUM (Lanyard) ============ */
(function discordStatus() {
    if (!DISCORD_ID) return;
    const box = document.getElementById("discordBox"),
          avatar = document.getElementById("dcAvatar"),
          dot = document.getElementById("dcDot"),
          nameEl = document.getElementById("dcName"),
          stateEl = document.getElementById("dcState");
    const LABELS = { online: "Çevrimiçi", idle: "Boşta", dnd: "Rahatsız etmeyin", offline: "Çevrimdışı" };

    async function refresh() {
        try {
            const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
            const json = await res.json();
            if (!json.success) return;      // Lanyard sunucusuna katılmamış olabilirsin
            const d = json.data, u = d.discord_user;

            const ext = u.avatar && u.avatar.startsWith("a_") ? "gif" : "png";
            avatar.src = u.avatar
                ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=128`
                : "https://cdn.discordapp.com/embed/avatars/0.png";
            nameEl.textContent = u.global_name || u.username;

            const status = LABELS[d.discord_status] ? d.discord_status : "offline";
            dot.className = "dc-dot " + status;

            let line = LABELS[status];
            const game = (d.activities || []).find(a => a.type === 0);
            const custom = (d.activities || []).find(a => a.type === 4);
            if (d.listening_to_spotify && d.spotify) line += `, Spotify'da ${d.spotify.song} dinliyor`;
            else if (game) line += `, ${game.name} oynuyor`;
            else if (custom && custom.state) line += `, ${custom.state}`;
            stateEl.textContent = line;

            box.hidden = false;
        } catch (e) { /* sessizce geç */ }
    }
    refresh();
    setInterval(refresh, 30000);
})();

// SAYAÇ
async function updateVisitors() {
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/visitors?id=eq.1`, { headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` } });
        const data = await res.json();
        if (data && data.length > 0) {
            let newCount = data[0].count + 1;
            await fetch(`${SUPABASE_URL}/rest/v1/visitors?id=eq.1`, { method: "PATCH", headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ count: newCount }) });
            if (visitorText) visitorText.textContent = newCount;
        }
    } catch (e) { if (visitorText) visitorText.textContent = "err"; }
}
