document.addEventListener('DOMContentLoaded', () => {
  // batas aman input & faktor aktivitas
  const LIMITS = {
    age: { min: 18, max: 100, label: 'Usia', unit: 'tahun' },
    height: { min: 120, max: 220, label: 'Tinggi badan', unit: 'cm' },
    weight: { min: 30, max: 250, label: 'Berat badan', unit: 'kg' },
  };

  const ACTIVITIES = [1.2, 1.375, 1.55, 1.725];

  // saran gizi default per kategori BMI
  const ADVICE_TEXT = {
    kurus:
      'Tingkatkan asupan energi secara bertahap dengan makanan padat gizi seperti nasi atau sumber karbohidrat utuh, lauk berprotein (telur, ikan, ayam, tahu, tempe), serta tambahan camilan sehat di antara jam makan.',
    normal:
      'Pertahankan berat badan ideal dengan pola makan seimbang sesuai panduan Isi Piringku, konsumsi sayur dan buah setiap hari, serta jaga aktivitas fisik rutin minimal 150 menit per minggu.',
    lebih:
      'Atur porsi makan secara seimbang dengan memperbanyak sayur berserat, memilih sumber protein rendah lemak, mengurangi makanan tinggi gula dan gorengan, serta menambah durasi aktivitas fisik secara bertahap.',
    obesitas:
      'Fokus pada defisit kalori yang aman tanpa melewatkan waktu makan, batasi minuman manis serta makanan ultra-proses, tingkatkan aktivitas fisik ringan hingga sedang secara konsisten, dan pertimbangkan pendampingan dokter atau ahli gizi.',
  };

  const ACTIVE_TAB =
    'min-h-11 rounded-full bg-primary px-4 py-2 font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-primary/30';
  const INACTIVE_TAB =
    'min-h-11 rounded-full border border-line bg-white px-4 py-2 font-medium text-ink transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';
  const CHIP_CLASS = 'inline-block rounded-full px-3.5 py-1 font-semibold text-ink';

  // ambil referensi elemen form, tab, & panel hasil
  const form = document.getElementById('calculator-form');
  const ageInput = document.getElementById('input-age');
  const genderSelect = document.getElementById('input-gender');
  const heightInput = document.getElementById('input-height');
  const weightInput = document.getElementById('input-weight');
  const activitySelect = document.getElementById('input-activity');

  const errorEls = {
    age: document.getElementById('error-age'),
    gender: document.getElementById('error-gender'),
    height: document.getElementById('error-height'),
    weight: document.getElementById('error-weight'),
    activity: document.getElementById('error-activity'),
  };

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = {
    bmi: document.getElementById('panel-bmi'),
    kalori: document.getElementById('panel-kalori'),
    air: document.getElementById('panel-air'),
  };

  const resultCard = document.getElementById('result-card');
  const resultEmpty = document.getElementById('result-empty');
  const resultContent = document.getElementById('result-content');

  const bmiValueEl = document.getElementById('bmi-value');
  const bmiChipEl = document.getElementById('bmi-chip');
  const idealWeightEl = document.getElementById('ideal-weight');
  const bmiAdviceEl = document.getElementById('bmi-advice');

  const scaleEls = {
    kurus: document.getElementById('bmi-scale-kurus'),
    normal: document.getElementById('bmi-scale-normal'),
    lebih: document.getElementById('bmi-scale-lebih'),
    obesitas: document.getElementById('bmi-scale-obesitas'),
  };

  const tdeeValueEl = document.getElementById('tdee-value');
  const bmrValueEl = document.getElementById('bmr-value');
  const calLoseEl = document.getElementById('cal-lose');
  const calMaintainEl = document.getElementById('cal-maintain');
  const calGainEl = document.getElementById('cal-gain');
  const calBmrNoteEl = document.getElementById('cal-bmr-note');

  const waterLitersEl = document.getElementById('water-liters');
  const waterMlEl = document.getElementById('water-ml');
  const waterNoteEl = document.getElementById('water-note');

  const saveBtn = document.getElementById('save-record-btn');
  const saveFeedbackEl = document.getElementById('save-feedback');

  let currentResult = null;

  // format angka ke standar Indonesia (koma desimal)
  function formatNum(value, decimals = 0) {
    return value.toLocaleString('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  // tampilkan atau sembunyikan pesan error input
  function setError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    errorEl.classList.toggle('hidden', !message);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  // validasi satu field angka (wajib isi, tipe, & rentang min-max)
  function checkNumber(raw, config, isInt) {
    const text = raw.trim();
    if (text === '') {
      return { valid: false, message: `${config.label} wajib diisi.` };
    }
    const num = Number(text);
    if (Number.isNaN(num)) {
      return { valid: false, message: `${config.label} harus berupa angka yang valid.` };
    }
    if (isInt && !Number.isInteger(num)) {
      return { valid: false, message: `${config.label} harus berupa bilangan bulat.` };
    }
    if (num < config.min || num > config.max) {
      return {
        valid: false,
        message: `${config.label} harus di antara ${config.min} sampai ${config.max} ${config.unit}.`,
      };
    }
    return { valid: true, value: num, message: '' };
  }

  // cek semua input form sebelum dihitung
  function validateInputs() {
    const ageCheck = checkNumber(ageInput.value, LIMITS.age, true);
    const heightCheck = checkNumber(heightInput.value, LIMITS.height, false);
    const weightCheck = checkNumber(weightInput.value, LIMITS.weight, false);

    const gender = genderSelect.value;
    const genderCheck =
      gender === 'male' || gender === 'female'
        ? { valid: true, value: gender, message: '' }
        : { valid: false, message: 'Pilih jenis kelamin terlebih dahulu.' };

    const activity = Number(activitySelect.value);
    const activityCheck = ACTIVITIES.includes(activity)
      ? { valid: true, value: activity, message: '' }
      : { valid: false, message: 'Pilih tingkat aktivitas terlebih dahulu.' };

    setError(ageInput, errorEls.age, ageCheck.message);
    setError(genderSelect, errorEls.gender, genderCheck.message);
    setError(heightInput, errorEls.height, heightCheck.message);
    setError(weightInput, errorEls.weight, weightCheck.message);
    setError(activitySelect, errorEls.activity, activityCheck.message);

    if (!ageCheck.valid || !genderCheck.valid || !heightCheck.valid || !weightCheck.valid || !activityCheck.valid) {
      return null;
    }

    return {
      age: ageCheck.value,
      gender: genderCheck.value,
      heightCm: heightCheck.value,
      weightKg: weightCheck.value,
      activityFactor: activityCheck.value,
    };
  }

  // klasifikasi BMI standar WHO Asia-Pasifik
  function getCategory(bmi) {
    if (bmi < 18.5) return { key: 'kurus', label: 'Kurus', chipBg: 'bg-warn' };
    if (bmi < 23) return { key: 'normal', label: 'Normal', chipBg: 'bg-accent/40' };
    if (bmi < 25) return { key: 'lebih', label: 'Berat badan lebih', chipBg: 'bg-warn' };
    return { key: 'obesitas', label: 'Obesitas', chipBg: 'bg-danger/40' };
  }

  // ambil teks saran gizi sesuai kategori BMI
  function getAdvice(key) {
    if (window.WELLPLATE_ADVICE && window.WELLPLATE_ADVICE[key]) {
      return window.WELLPLATE_ADVICE[key];
    }
    return ADVICE_TEXT[key] || '';
  }

  // hitung BMI, berat ideal, BMR (Mifflin-St Jeor), TDEE, & air
  function calculate(data) {
    const heightM = data.heightCm / 100;
    const heightSq = heightM * heightM;

    const bmi = Math.round((data.weightKg / heightSq) * 10) / 10;
    const category = getCategory(bmi);

    const idealMinKg = Math.round(18.5 * heightSq * 10) / 10;
    const idealMaxKg = Math.round(22.9 * heightSq * 10) / 10;

    const genderOffset = data.gender === 'male' ? 5 : -161;
    const bmrRaw = 10 * data.weightKg + 6.25 * data.heightCm - 5 * data.age + genderOffset;
    const bmr = Math.round(bmrRaw);

    const tdeeRaw = bmrRaw * data.activityFactor;
    const tdee = Math.round(tdeeRaw);
    const rawCut = Math.round(tdeeRaw - 500);
    const clampedToBmr = rawCut < bmr;
    const cutCalories = Math.max(bmr, rawCut);
    const maintainCalories = tdee;
    const gainCalories = Math.round(tdeeRaw + 500);

    const extraMl = data.activityFactor >= 1.55 ? 500 : 0;
    const waterMl = Math.round(30 * data.weightKg + extraMl);
    const waterLiters = Math.round((waterMl / 1000) * 100) / 100;

    return {
      input: data,
      bmi,
      category,
      idealMinKg,
      idealMaxKg,
      bmr,
      tdee,
      cutCalories,
      maintainCalories,
      gainCalories,
      clampedToBmr,
      waterMl,
      waterLiters,
      extraWater: extraMl > 0,
    };
  }

  // tampilkan semua angka & status hasil ke kartu kanan
  function showResults(res) {
    bmiValueEl.textContent = formatNum(res.bmi, 1);
    bmiChipEl.textContent = res.category.label;
    bmiChipEl.className = `${CHIP_CLASS} ${res.category.chipBg}`;

    Object.entries(scaleEls).forEach(([key, el]) => {
      if (!el) return;
      if (key === res.category.key) {
        el.classList.remove('opacity-50');
        el.classList.add('ring-2', 'ring-ink');
      } else {
        el.classList.add('opacity-50');
        el.classList.remove('ring-2', 'ring-ink');
      }
    });

    idealWeightEl.textContent = `${formatNum(res.idealMinKg, 1)} – ${formatNum(res.idealMaxKg, 1)} kg`;
    bmiAdviceEl.textContent = getAdvice(res.category.key);

    tdeeValueEl.textContent = formatNum(res.tdee);
    bmrValueEl.textContent = formatNum(res.bmr);
    calLoseEl.textContent = `${formatNum(res.cutCalories)} kkal`;
    calMaintainEl.textContent = `${formatNum(res.maintainCalories)} kkal`;
    calGainEl.textContent = `${formatNum(res.gainCalories)} kkal`;

    if (res.clampedToBmr) {
      calBmrNoteEl.textContent =
        'Catatan: Target turun berat disesuaikan ke angka BMR agar asupan energi harian tidak turun di bawah kebutuhan basal tubuh.';
      calBmrNoteEl.classList.remove('hidden');
    } else {
      calBmrNoteEl.textContent = '';
      calBmrNoteEl.classList.add('hidden');
    }

    const decimals = res.waterMl % 100 === 0 ? 1 : 2;
    waterLitersEl.textContent = formatNum(res.waterLiters, decimals);
    waterMlEl.textContent = `Setara ${formatNum(res.waterMl)} ml per hari.`;

    waterNoteEl.textContent = res.extraWater
      ? 'Perhitungan mencakup 30 ml per kg berat badan ditambah 500 ml ekstra karena tingkat aktivitasmu sedang hingga sangat aktif.'
      : 'Perhitungan didasarkan pada kebutuhan dasar 30 ml per kg berat badan. Tambahkan asupan air saat berolahraga atau berada di cuaca panas.';

    resultEmpty.classList.add('hidden');
    resultContent.classList.remove('hidden');
    saveFeedbackEl.classList.add('hidden');
    saveFeedbackEl.textContent = '';
  }

  // ganti tab aktif (BMI, Kalori, atau Air)
  function switchTab(tabKey) {
    const activeKey = Object.prototype.hasOwnProperty.call(panels, tabKey) ? tabKey : 'bmi';

    tabs.forEach((btn) => {
      const isSelected = btn.dataset.tab === activeKey;
      btn.setAttribute('aria-selected', String(isSelected));
      btn.className = isSelected ? ACTIVE_TAB : INACTIVE_TAB;
    });

    Object.entries(panels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle('hidden', key !== activeKey);
    });
  }

  // tampilkan kotak pesan status simpan riwayat
  function showFeedback(html, isError) {
    saveFeedbackEl.innerHTML = html;
    saveFeedbackEl.classList.remove('hidden', 'border-line', 'border-danger', 'bg-surface', 'bg-primary-light');
    saveFeedbackEl.classList.add(isError ? 'border-danger' : 'border-line');
    saveFeedbackEl.classList.add(isError ? 'bg-surface' : 'bg-primary-light');
  }

  // simpan hasil pemeriksaan ke localStorage kalau user sudah login
  function saveResult() {
    if (!currentResult) return;

    const storage = window.WellPlateStorage;
    const user = storage?.getUser?.();

    if (!user) {
      showFeedback(
        'Kamu belum masuk ke akun. Silakan masuk terlebih dahulu di halaman <a href="riwayat.html" class="font-semibold text-primary-dark underline">Riwayat</a> untuk menyimpan hasil pemeriksaan.',
        false
      );
      return;
    }

    if (typeof storage.saveRecord === 'function') {
      const saved = storage.saveRecord({
        bmi: currentResult.bmi,
        category: currentResult.category.label,
        calories: currentResult.tdee,
        waterLiters: currentResult.waterLiters,
        waterMl: currentResult.waterMl,
      });

      if (saved) {
        showFeedback(
          'Hasil pemeriksaan berhasil disimpan. Lihat daftar lengkapnya di halaman <a href="riwayat.html" class="font-semibold text-primary-dark underline">Riwayat</a>.',
          false
        );
      } else {
        showFeedback(
          'Gagal menyimpan hasil ke penyimpanan browser. Pastikan penyimpanan lokal tersedia.',
          true
        );
      }
    }
  }

  // buka tab otomatis kalau ada ?tab= di URL (dari tombol hero beranda)
  function checkTabParam() {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab) switchTab(tab.toLowerCase());
  }

  // pasang klik & navigasi tombol panah pada tab hasil
  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus();
        switchTab(next.dataset.tab);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        switchTab(prev.dataset.tab);
      }
    });
  });

  // bersihkan pesan error saat user mengubah isi form
  [
    [ageInput, errorEls.age],
    [heightInput, errorEls.height],
    [weightInput, errorEls.weight],
  ].forEach(([input, errEl]) => {
    input.addEventListener('input', () => setError(input, errEl, ''));
  });

  [
    [genderSelect, errorEls.gender],
    [activitySelect, errorEls.activity],
  ].forEach(([select, errEl]) => {
    select.addEventListener('change', () => setError(select, errEl, ''));
  });

  // proses form saat tombol hitung ditekan
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const validData = validateInputs();
    if (!validData) return;

    currentResult = calculate(validData);
    showResults(currentResult);

    if (window.matchMedia('(max-width: 767px)').matches && resultCard) {
      const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      resultCard.scrollIntoView({ behavior: noMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });

  saveBtn?.addEventListener('click', saveResult);

  checkTabParam();
});