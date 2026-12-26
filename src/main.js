// Titik awal aplikasi: siapkan tampilan, periksa login, lalu buka halaman.
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/lesson.css';
import './styles/topics.css';
import { startDisplay } from './core/display.js';
import { html, render } from './core/html.js';
import { currentUser } from './core/auth.js';
import { clearUser, loadUser, state, watchConnection } from './core/store.js';
import { supabase } from './core/supabase.js';
import { addRoute, currentPath, go, setGuard, showPage, startRouter } from './core/router.js';
import { startMenu } from './components/header.js';
import { toast } from './components/overlays.js';
import { startThemeButtons } from './components/theme-button.js';
import { forgotPage, registerPage, signInPage } from './pages/sign-in.js';
import { learnHomePage } from './pages/learn-home.js';
import { curriculumPage, stagePage, topicPage } from './pages/curriculum.js';
import { topicLessonPage } from './pages/topic/lesson.js';
import { topicExamPage, topicProblemPage } from './pages/topic/work.js';
import { topicExplainPage, topicResultPage } from './pages/topic/result.js';
import { homePage, mapPage } from './pages/home.js';
import { trackDetailPage, tracksPage } from './pages/tracks.js';
import { sessionPage } from './pages/session/session.js';
import { recapPage } from './pages/session/recap.js';
import { gradesPage } from './pages/grades.js';
import { schedulePage } from './pages/schedule.js';
import { characterPage } from './pages/character.js';
import { freeEditorPage } from './pages/free-editor.js';

const PUBLIC_PAGES = ['masuk', 'daftar', 'lupa'];
const NEEDS_TRACK = ['materi-lama', 'jadwal'];

addRoute('masuk', signInPage);
addRoute('daftar', registerPage);
addRoute('lupa', forgotPage);
addRoute('beranda', learnHomePage);
addRoute('belajar', curriculumPage);
addRoute('tahap/:no', stagePage);
addRoute('tahap/:no/:tab', stagePage);
addRoute('topik/:id', topicPage);
addRoute('topik/:id/belajar/:lesson/:step', topicLessonPage);
addRoute('topik/:id/latihan/:problem', topicProblemPage);
addRoute('topik/:id/tes', topicExamPage);
addRoute('topik/:id/hasil', topicResultPage);
addRoute('topik/:id/jelaskan/:exam', topicExplainPage);
// Materi lama: sesi per tanggal, dengan jalur dan jadwalnya sendiri.
addRoute('materi-lama', homePage);
addRoute('jalur', tracksPage);
addRoute('jalur/:id', trackDetailPage);
addRoute('peta/:track/:part', mapPage);
addRoute('sesi/:id', sessionPage);
addRoute('sesi/:id/rekap', recapPage);
addRoute('sesi/:id/:step', sessionPage);
addRoute('nilai', gradesPage);
addRoute('jadwal', schedulePage);
addRoute('karakter', characterPage);
addRoute('editor', freeEditorPage);

// Siapa boleh membuka apa: belum masuk ke halaman login, materi lama butuh pilihan jalur.
setGuard((path) => {
  const first = path.split('/')[0];
  if (!state.user) {
    if (PUBLIC_PAGES.includes(first)) return null;
    return path && path !== 'beranda' ? `masuk?lanjut=${encodeURIComponent(path)}` : 'masuk';
  }
  if (first === 'masuk' || first === 'lupa' || first === '') return 'beranda';
  if (first === 'daftar') return 'beranda';
  if (!state.profile.track && NEEDS_TRACK.includes(first)) return 'jalur';
  return null;
});

// Setelah versi baru tayang, nama file lama hilang. Muat ulang sekali untuk mengambil yang baru.
addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('stasiun-muat-ulang') ?? 0);
  if (Date.now() - last < 30000) return;
  sessionStorage.setItem('stasiun-muat-ulang', String(Date.now()));
  event.preventDefault();
  location.reload();
});

async function start() {
  startDisplay();
  startMenu();
  startThemeButtons();
  watchConnection();
  const user = await currentUser();
  if (user) {
    try { await loadUser(user); } catch (error) { showLoadError(error); return; }
  }
  await startRouter();

  // Login berakhir di tengah jalan, misalnya karena kata sandi diganti di perangkat lain.
  supabase.auth.onAuthStateChange((event) => {
    if (event !== 'SIGNED_OUT' || !state.user) return;
    clearUser();
    toast('Waktu masukmu sudah berakhir. Jawaban terakhir aman di perangkat ini.');
    go(`masuk?lanjut=${encodeURIComponent(currentPath().path)}`);
  });
}

function showLoadError(error) {
  render(document.getElementById('app'), html`<div class="boot"><div style="max-width:380px;padding:16px;color:var(--ink)">
    <h1 class="is-small">Data belum bisa dimuat</h1><p class="secondary" style="margin:8px 0 20px">${error.message}</p>
    <div class="inline"><button type="button" class="button" id="retry">Coba lagi</button><button type="button" class="button is-quiet" id="leave">Keluar</button></div></div></div>`);
  document.getElementById('retry').addEventListener('click', () => location.reload());
  document.getElementById('leave').addEventListener('click', async () => {
    await supabase.auth.signOut({ scope: 'local' });
    clearUser();
    await startRouter();
    showPage();
  });
}

start();
