(() => {
  const form = document.getElementById('generator-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('student-name').value.trim();
    const studentClass = document.getElementById('student-class').value.trim();

    if (!name || !studentClass) {
      window.showToast?.('Nama dan kelas wajib diisi.');
      return;
    }
    if (typeof QRCode === 'undefined') {
      window.showToast?.('Library QR belum termuat. Periksa koneksi internet.');
      return;
    }

    const payload = {
      type: 'QR-CODE-SYSTEM',
      version: 1,
      name,
      class: studentClass
    };

    const target = document.getElementById('qrcode');
    target.innerHTML = '';
    new QRCode(target, {
      text: JSON.stringify(payload),
      width: 220,
      height: 220,
      colorDark: '#10264a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });

    document.getElementById('qr-name').textContent = name;
    document.getElementById('qr-class').textContent = studentClass;
    document.getElementById('qr-placeholder').classList.add('hidden');
    document.getElementById('qr-output').classList.remove('hidden');
    window.showToast?.('QR Code berhasil dibuat.');

    document.getElementById('download-qr').onclick = () => {
      const canvas = target.querySelector('canvas');
      const img = target.querySelector('img');
      const dataUrl = canvas ? canvas.toDataURL('image/png') : img?.src;
      if (!dataUrl) {
        window.showToast?.('QR belum siap diunduh.');
        return;
      }
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `QR-${name.replace(/[^a-z0-9_-]/gi, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    };
  });
})();
