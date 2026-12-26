// Penghubung halaman dengan worker Python dan SQL, termasuk batas waktu.

const TIME_LIMIT = { python: 15000, sql: 10000 };

class Runner {
  constructor(kind, createWorker) {
    this.kind = kind;
    this.createWorker = createWorker;
    this.worker = null;
    this.jobs = new Map();
    this.nextId = 1;
    this.stage = '';
    this.isReady = false;
    this.listeners = new Set();
  }

  onStage(listener) {
    this.listeners.add(listener);
    listener(this);
    return () => this.listeners.delete(listener);
  }
  setStage(stage) { this.stage = stage; this.listeners.forEach((listener) => listener(this)); }

  open() {
    if (this.worker) return;
    this.worker = this.createWorker();
    this.worker.onmessage = ({ data }) => {
      if (data.stage) { this.setStage(data.stage); return; }
      const job = this.jobs.get(data.id);
      if (!job) return;
      if (data.started) {
        this.setStage('');
        job.timer = setTimeout(() => this.stopSlowJob(data.id), TIME_LIMIT[this.kind]);
        return;
      }
      clearTimeout(job.timer);
      this.jobs.delete(data.id);
      this.setStage('');
      if (data.failure) { this.close(); job.reject(new Error(this.failureText(data.failure))); } else { this.isReady = true; this.setStage(''); job.resolve(data.result); }
    };
    this.worker.onerror = () => {
      const jobs = [...this.jobs.values()];
      this.close();
      jobs.forEach((job) => job.reject(new Error(this.failureText(''))));
    };
  }

  failureText(detail) {
    const name = this.kind === 'python' ? 'Python' : 'SQL';
    const offline = !navigator.onLine || /fetch|network|import/i.test(detail);
    return offline
      ? `${name} belum bisa dimuat. Periksa koneksi internetmu, lalu jalankan lagi.`
      : `${name} berhenti tiba-tiba. Jalankan lagi untuk memulai ulang.`;
  }

  // Satu-satunya cara menghentikan kode yang berputar tanpa henti adalah menutup workernya.
  stopSlowJob(id) {
    const job = this.jobs.get(id);
    this.jobs.delete(id);
    this.close();
    job.resolve({ timeout: true, seconds: TIME_LIMIT[this.kind] / 1000 });
    this.prepare().catch(() => {});
  }

  close() {
    this.worker?.terminate();
    this.worker = null;
    this.isReady = false;
    this.jobs.clear();
    this.setStage('');
  }

  send(message) {
    this.open();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.jobs.set(id, { resolve, reject });
      this.worker.postMessage({ ...message, id });
    });
  }
  prepare() { return this.isReady ? Promise.resolve(true) : this.send({ type: 'prepare' }); }
}

export const python = new Runner('python', () => new Worker(new URL('../workers/python-worker.js', import.meta.url), { type: 'module' }));
export const sql = new Runner('sql', () => new Worker(new URL('../workers/sql-worker.js', import.meta.url), { type: 'module' }));
