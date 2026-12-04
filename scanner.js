(() => {
  let scanner = null;
  let isRunning = false;
  let lastDecodedText = '';
  let lastScanAt = 0;

  const startButton = document.getElementById('start-scan');
  const stopButton = document.getElementById('stop-scan');
  const status = document.getElementById('scanner-status');

  function playTingTung() {
    // Audio dibuat setelah interaksi pengguna (tombol Mulai Kamera).
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const notes = [{ frequency: 880, start: 0 }, { frequency: 1174.66, start: 0.17 }];
    notes.forEach(note => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = note.frequency;
      gain.gain.setValueAtTime(0.0001, context.currentTime + note.start);
      gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + note.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + note.start + 0.22);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + note.start);
      oscillator.stop(context.currentTime + note.start + 0.24);
    });
    setTimeout(() => context.close(), 700);
  }

  function showStudent(data) {
    document.getElementById('empty-result').classList.add('hidden');
    document.getElementById('scan-result').classList.remove('hidden');
    document.getElementById('result-name').textContent = data.name;
    document.getElementById('result-class').textContent = data.class;
    document.getElementById('result-initial').textContent = data.name.trim().charAt(0).toUpperCase() || '?';
    playTingTung();
    window.showToast?.(`Berhasil membaca QR: ${data.name}`);
  }

  function onScanSuccess(decodedText) {
    const now = Date.now();
    if (decodedText === lastDecodedText && now - lastScanAt < 2500) return;
    lastDecodedText = decodedText;
    lastScanAt = now;

    let data;
    try {
      data = JSON.parse(decodedText);
    } catch {
      window.showToast?.('QR terbaca, tetapi formatnya bukan QR Code System.');
      return;
    }

    if (
      data?.type !== 'QR-CODE-SYSTEM' ||
      data?.version !== 1 ||
      typeof data.name !== 'string' ||
      typeof data.class !== 'string' ||
      !data.name.trim() ||
      !data.class.trim()
    ) {
      window.showToast?.('QR tidak valid atau bukan QR dari sistem ini.');
      return;
    }
    showStudent(data);
  }

  async function stopScanner() {
    if (!scanner || !isRunning) return;
    try {
      await scanner.stop();
      await scanner.clear();
    } catch (error) {
      console.warn('Gagal menghentikan scanner:', error);
    }
    isRunning = false;
    startButton.disabled = false;
    stopButton.disabled = true;
    status.textContent = 'Status: kamera dihentikan.';
  }

  startButton.addEventListener('click', async () => {
    if (typeof Html5Qrcode === 'undefined') {
      status.textContent = 'Library scanner belum termuat. Periksa koneksi internet.';
      return;
    }
    if (isRunning) return;

    try {
      scanner = new Html5Qrcode('reader');
      status.textContent = 'Status: meminta izin kamera...';
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 }, aspectRatio: 1.0 },
        onScanSuccess,
        () => {}
      );
      isRunning = true;
      startButton.disabled = true;
      stopButton.disabled = false;
      status.textContent = 'Status: kamera aktif, arahkan ke QR Code.';
    } catch (error) {
      console.error(error);
      status.textContent = 'Kamera gagal dibuka. Izinkan akses kamera dan gunakan HTTPS atau localhost.';
      window.showToast?.('Tidak dapat mengakses kamera.');
      if (scanner) {
        try { await scanner.clear(); } catch {}
        scanner = null;
      }
    }
  });

  stopButton.addEventListener('click', stopScanner);
  document.getElementById('clear-result').addEventListener('click', () => {
    document.getElementById('scan-result').classList.add('hidden');
    document.getElementById('empty-result').classList.remove('hidden');
    lastDecodedText = '';
    window.showToast?.('Hasil pemindaian dibersihkan.');
  });

  window.addEventListener('beforeunload', () => {
    if (scanner && isRunning) scanner.stop().catch(() => {});
  });
})();
