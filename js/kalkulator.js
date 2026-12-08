// Logika validasi, perhitungan gizi, dan pengelolaan tab halaman Kalkulator
document.addEventListener('DOMContentLoaded', () => {
  const LIMITS = {
    age: { min: 18, max: 100, label: 'Usia', unit: 'tahun' },
    height: { min: 120, max: 220, label: 'Tinggi badan', unit: 'cm' },
    weight: { min: 30, max: 250, label: 'Berat badan', unit: 'kg' },
  };

  const VALID_ACTIVITIES = [1.2, 1.375, 1.55, 1.725];

  const DEFAULT_ADVICE = {
    kurus:
      'Tingkatkan asupan energi secara bertahap dengan makanan padat gizi seperti nasi atau sumber karbohidrat utuh, lauk berprotein (telur, ikan, ayam, tahu, tempe), serta tambahan camilan sehat di antara jam makan.',
    normal:
      'Pertahankan berat badan ideal dengan pola makan seimbang sesuai panduan Isi Piringku, konsumsi sayur dan buah setiap hari, serta jaga aktivitas fisik rutin minimal 150 menit per minggu.',
    lebih:
      'Atur porsi makan secara seimbang dengan memperbanyak sayur berserat, memilih sumber protein rendah lemak, mengurangi makanan tinggi gula dan gorengan, serta menambah durasi aktivitas fisik secara bertahap.',
    obesitas:
      'Fokus pada defisit kalori yang aman tanpa melewatkan waktu makan, batasi minuman manis serta makanan ultra-proses, tingkatkan aktivitas fisik ringan hingga sedang secara konsisten, dan pertimbangkan pendampingan dokter atau ahli gizi.',
  };

  const TAB_ACTIVE_CLASS =
    'min-h-11 rounded-full bg-primary px-4 py-2 font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-primary/30';
  const TAB_INACTIVE_CLASS =
    'min-h-11 rounded-full border border-line bg-white px-4 py-2 font-medium text-ink transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';
  const CHIP_BASE_CLASS = 'inline-block rounded-full px-3.5 py-1 font-semibold text-ink';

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

  const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = {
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

  const saveRecordBtn = document.getElementById('save-record-btn');
  const saveFeedbackEl = document.getElementById('save-feedback');

  let latestResult = null;

  function formatNumber(value, decimals = 0) {
    return value.toLocaleString('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      inputEl.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      inputEl.removeAttribute('aria-invalid');
    }
  }

  function validateNumericField(rawValue, config, requireInteger) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { valid: false, message: `${config.label} wajib diisi.` };
    }
    const num = Number(trimmed);
    if (Number.isNaN(num)) {
      return { valid: false, message: `${config.label} harus berupa angka yang valid.` };
    }
    if (requireInteger && !Number.isInteger(num)) {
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

  function validateForm() {
    const ageCheck = validateNumericField(ageInput.value, LIMITS.age, true);
    const heightCheck = validateNumericField(heightInput.value, LIMITS.height, false);
    const weightCheck = validateNumericField(weightInput.value, LIMITS.weight, false);

    const genderValue = genderSelect.value;
    const genderCheck =
      genderValue === 'male' || genderValue === 'female'
        ? { valid: true, value: genderValue, message: '' }
        : { valid: false, message: 'Pilih jenis kelamin terlebih dahulu.' };

    const activityNum = Number(activitySelect.value);
    const activityCheck = VALID_ACTIVITIES.includes(activityNum)
      ? { valid: true, value: activityNum, message: '' }
      : { valid: false, message: 'Pilih tingkat aktivitas terlebih dahulu.' };

    setFieldError(ageInput, errorEls.age, ageCheck.message);
    setFieldError(genderSelect, errorEls.gender, genderCheck.message);
    setFieldError(heightInput, errorEls.height, heightCheck.message);
    setFieldError(weightInput, errorEls.weight, weightCheck.message);
    setFieldError(activitySelect, errorEls.activity, activityCheck.message);

    const isValid =
      ageCheck.valid &&
      genderCheck.valid &&
      heightCheck.valid &&
      weightCheck.valid &&
      activityCheck.valid;

    if (!isValid) {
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

  function getBmiCategory(bmiRounded) {
    if (bmiRounded < 18.5) {
      return { key: 'kurus', label: 'Kurus', chipBg: 'bg-warn' };
    }
    if (bmiRounded < 23) {
      return { key: 'normal', label: 'Normal', chipBg: 'bg-accent/40' };
    }
    if (bmiRounded < 25) {
      return { key: 'lebih', label: 'Berat badan lebih', chipBg: 'bg-warn' };
    }
    return { key: 'obesitas', label: 'Obesitas', chipBg: 'bg-danger/40' };
  }

  function getAdviceText(categoryKey) {
    if (window.WELLPLATE_ADVICE && window.WELLPLATE_ADVICE[categoryKey]) {
      return window.WELLPLATE_ADVICE[categoryKey];
    }
    return DEFAULT_ADVICE[categoryKey] || '';
  }

  function calculateNutrition(data) {
    const heightM = data.heightCm / 100;
    const heightMSquared = heightM * heightM;

    // BMI WHO Asia-Pasifik
    const bmiRaw = data.weightKg / heightMSquared;
    const bmi = Math.round(bmiRaw * 10) / 10;
    const category = getBmiCategory(bmi);

    // Rentang berat ideal (BMI 18,5 - 22,9)
    const idealMinKg = Math.round(18.5 * heightMSquared * 10) / 10;
    const idealMaxKg = Math.round(22.9 * heightMSquared * 10) / 10;

    // BMR Mifflin-St Jeor
    const genderOffset = data.gender === 'male' ? 5 : -161;
    const bmrRaw = 10 * data.weightKg + 6.25 * data.heightCm - 5 * data.age + genderOffset;
    const bmr = Math.round(bmrRaw);

    // TDEE dan target kalori
    const tdeeRaw = bmrRaw * data.activityFactor;
    const tdee = Math.round(tdeeRaw);
    const rawCutCalories = Math.round(tdeeRaw - 500);
    const isCutClampedToBmr = rawCutCalories < bmr;
    const cutCalories = Math.max(bmr, rawCutCalories);
    const maintainCalories = tdee;
    const gainCalories = Math.round(tdeeRaw + 500);

    // Kebutuhan air: 30 ml/kg + 500 ml jika aktivitas >= 1,55
    const extraWaterMl = data.activityFactor >= 1.55 ? 500 : 0;
    const waterMl = Math.round(30 * data.weightKg + extraWaterMl);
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
      isCutClampedToBmr,
      waterMl,
      waterLiters,
      hasExtraActivityWater: extraWaterMl > 0,
    };
  }

  function renderResults(result) {
    // Panel BMI
    bmiValueEl.textContent = formatNumber(result.bmi, 1);
    bmiChipEl.textContent = result.category.label;
    bmiChipEl.className = `${CHIP_BASE_CLASS} ${result.category.chipBg}`;

    Object.entries(scaleEls).forEach(([key, el]) => {
      if (!el) return;
      if (key === result.category.key) {
        el.classList.remove('opacity-50');
        el.classList.add('ring-2', 'ring-ink');
      } else {
        el.classList.add('opacity-50');
        el.classList.remove('ring-2', 'ring-ink');
      }
    });

    idealWeightEl.textContent = `${formatNumber(result.idealMinKg, 1)} – ${formatNumber(result.idealMaxKg, 1)} kg`;
    bmiAdviceEl.textContent = getAdviceText(result.category.key);

    // Panel Kalori
    tdeeValueEl.textContent = formatNumber(result.tdee);
    bmrValueEl.textContent = formatNumber(result.bmr);
    calLoseEl.textContent = `${formatNumber(result.cutCalories)} kkal`;
    calMaintainEl.textContent = `${formatNumber(result.maintainCalories)} kkal`;
    calGainEl.textContent = `${formatNumber(result.gainCalories)} kkal`;

    if (result.isCutClampedToBmr) {
      calBmrNoteEl.textContent =
        'Catatan: Target turun berat disesuaikan ke angka BMR agar asupan energi harian tidak turun di bawah kebutuhan basal tubuh.';
      calBmrNoteEl.classList.remove('hidden');
    } else {
      calBmrNoteEl.textContent = '';
      calBmrNoteEl.classList.add('hidden');
    }

    // Panel Air
    const literDecimals = result.waterMl % 100 === 0 ? 1 : 2;
    waterLitersEl.textContent = formatNumber(result.waterLiters, literDecimals);
    waterMlEl.textContent = `Setara ${formatNumber(result.waterMl)} ml per hari.`;

    if (result.hasExtraActivityWater) {
      waterNoteEl.textContent =
        'Perhitungan mencakup 30 ml per kg berat badan ditambah 500 ml ekstra karena tingkat aktivitasmu sedang hingga sangat aktif.';
    } else {
      waterNoteEl.textContent =
        'Perhitungan didasarkan pada kebutuhan dasar 30 ml per kg berat badan. Tambahkan asupan air saat berolahraga atau berada di cuaca panas.';
    }

    resultEmpty.classList.add('hidden');
    resultContent.classList.remove('hidden');
    saveFeedbackEl.classList.add('hidden');
    saveFeedbackEl.textContent = '';
  }

  function activateTab(tabKey) {
    const validKey = Object.prototype.hasOwnProperty.call(tabPanels, tabKey) ? tabKey : 'bmi';

    tabButtons.forEach((btn) => {
      const isTarget = btn.dataset.tab === validKey;
      btn.setAttribute('aria-selected', String(isTarget));
      btn.className = isTarget ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
    });

    Object.entries(tabPanels).forEach(([key, panelEl]) => {
      if (!panelEl) return;
      panelEl.classList.toggle('hidden', key !== validKey);
    });
  }

  function showSaveFeedback(messageHtml, isError) {
    saveFeedbackEl.innerHTML = messageHtml;
    saveFeedbackEl.classList.remove('hidden', 'border-line', 'border-danger', 'bg-surface', 'bg-primary-light');
    if (isError) {
      saveFeedbackEl.classList.add('border-danger', 'bg-surface');
    } else {
      saveFeedbackEl.classList.add('border-line', 'bg-primary-light');
    }
  }

  function handleSaveRecord() {
    if (!latestResult) return;

    const storage = window.WellPlateStorage;
    const activeUser = storage && typeof storage.getUser === 'function' ? storage.getUser() : null;

    if (!activeUser) {
      showSaveFeedback(
        'Kamu belum masuk ke akun. Silakan masuk terlebih dahulu di halaman <a href="riwayat.html" class="font-semibold text-primary-dark underline">Riwayat</a> untuk menyimpan hasil pemeriksaan.',
        false
      );
      return;
    }

    if (typeof storage.saveRecord === 'function') {
      const saved = storage.saveRecord({
        bmi: latestResult.bmi,
        category: latestResult.category.label,
        calories: latestResult.tdee,
        waterLiters: latestResult.waterLiters,
        waterMl: latestResult.waterMl,
      });

      if (saved) {
        showSaveFeedback(
          'Hasil pemeriksaan berhasil disimpan. Lihat daftar lengkapnya di halaman <a href="riwayat.html" class="font-semibold text-primary-dark underline">Riwayat</a>.',
          false
        );
      } else {
        showSaveFeedback(
          'Gagal menyimpan hasil ke penyimpanan browser. Pastikan penyimpanan lokal tersedia.',
          true
        );
      }
    }
  }

  function applyQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      activateTab(tabParam.toLowerCase());
    }
  }

  // Event tab klik dan navigasi keyboard panah kiri/kanan
  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      activateTab(btn.dataset.tab);
    });

    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextBtn = tabButtons[(index + 1) % tabButtons.length];
        nextBtn.focus();
        activateTab(nextBtn.dataset.tab);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevBtn = tabButtons[(index - 1 + tabButtons.length) % tabButtons.length];
        prevBtn.focus();
        activateTab(prevBtn.dataset.tab);
      }
    });
  });

  // Bersihkan pesan error saat kolom diubah
  [
    [ageInput, errorEls.age],
    [heightInput, errorEls.height],
    [weightInput, errorEls.weight],
  ].forEach(([inputEl, errorEl]) => {
    inputEl.addEventListener('input', () => setFieldError(inputEl, errorEl, ''));
  });

  [
    [genderSelect, errorEls.gender],
    [activitySelect, errorEls.activity],
  ].forEach(([selectEl, errorEl]) => {
    selectEl.addEventListener('change', () => setFieldError(selectEl, errorEl, ''));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const validData = validateForm();
    if (!validData) {
      return;
    }

    latestResult = calculateNutrition(validData);
    renderResults(latestResult);

    if (window.matchMedia('(max-width: 767px)').matches && resultCard) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      resultCard.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });

  if (saveRecordBtn) {
    saveRecordBtn.addEventListener('click', handleSaveRecord);
  }

  applyQueryParams();
});
