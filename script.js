const $ = (s) => document.querySelector(s);
const SUPABASE_URL = "https://wzaoimbbdhbeoneafuao.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qbxPd5wl8YR4RH2z63ywwA_hs7zTLSN";
let db = null, player = null, musicOn = false;

// YouTube player: browser policy allows sound after the visitor presses Enter.
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('ytFrame', {
    events: { onReady: () => console.log('YouTube ready') },
    playerVars: { playsinline: 1 }
  });
};
function playMusic() {
  if (!player || !player.playVideo) { toast('الأغنية لسه بتحمّل… جربي تاني بعد لحظات 🎵'); return; }
  player.unMute(); player.setVolume(55); player.playVideo(); musicOn = true; updateMusicButtons();
}
function pauseMusic() { if (player?.pauseVideo) player.pauseVideo(); musicOn = false; updateMusicButtons(); }
function toggleMusic() { musicOn ? pauseMusic() : playMusic(); }
function updateMusicButtons() {
  $('#musicToggle span').textContent = musicOn ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
  $('#dockPlay').textContent = musicOn ? 'Ⅱ' : '▶';
}
$('#musicToggle').addEventListener('click', toggleMusic);
$('#dockPlay').addEventListener('click', toggleMusic);
$('#enterBtn').addEventListener('click', () => {
  $('#home').classList.add('entered');
  playMusic();
  $('#wish').scrollIntoView({behavior:'smooth'});
  toast('أهلًا بيكي في سنتك الجديدة يا جنى ♡');
});

function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3000);
}

// Supabase is optional for preview; configure it to receive wishes across devices.
if (window.supabase && !SUPABASE_URL.startsWith('PASTE_') && !SUPABASE_ANON_KEY.startsWith('PASTE_')) {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
const localKey = 'jana_2027_wishes_preview';
function getLocalWishes() { try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch { return []; } }
function renderWish(wish, date) {
  const card = document.createElement('article'); card.className = 'wish-item';
  const small = document.createElement('small'); small.textContent = date || 'أمنية جديدة ✦';
  const body = document.createElement('div'); body.textContent = wish;
  card.append(small, body); $('#wishesWall').prepend(card);
}
async function loadWishes() {
  // Wishes stay private in Supabase; this browser only shows wishes entered here.
  const items = getLocalWishes(); items.forEach(x => renderWish(x.wish, x.date)); $('#wishCount').textContent = items.length;
}
$('#wishInput').addEventListener('input', e => $('#charCount').textContent = `${e.target.value.length} / 500`);
$('#sendWish').addEventListener('click', async () => {
  const input = $('#wishInput'), wish = input.value.trim(), status = $('#wishStatus');
  if (!wish) { status.textContent = 'اكتبي أمنيتك الأول يا جنى ✨'; return; }
  const button = $('#sendWish'); button.disabled = true; status.textContent = 'بنحفظ أمنيتك…';
  let savedOnline = false;
  if (db) {
    const { error } = await db.from('jana_wishes').insert({ wish });
    if (!error) savedOnline = true; else console.error(error);
  }
  if (!savedOnline) {
    const items = getLocalWishes(); items.push({wish, date:new Date().toLocaleDateString('ar-EG')});
    localStorage.setItem(localKey, JSON.stringify(items));
  }
  renderWish(wish, new Date().toLocaleDateString('ar-EG'));
  $('#wishCount').textContent = Number($('#wishCount').textContent) + 1;
  input.value = ''; $('#charCount').textContent = '0 / 500';
  status.textContent = savedOnline ? 'أمنيتك اتحفظت ووصلت للمكان الصح ♡' : 'اتحفظت على الجهاز ده. اربطي Supabase عشان توصلك على جهازك.';
  button.disabled = false;
});
$('#surpriseBtn').addEventListener('click', () => {
  $('#surpriseText').hidden = false; $('#surpriseBtn').textContent = 'المفاجأة ليكي دايمًا ♡';
  $('#surpriseText').scrollIntoView({behavior:'smooth',block:'center'});
});
const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);} }), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
loadWishes();
