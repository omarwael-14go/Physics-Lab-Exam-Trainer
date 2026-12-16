import { makeRng, roundTo, formatNumber, linearRegression, percentError } from './math.js';

/**
 * Helper to auto-detect the steep linear region on a P-N junction forward curve.
 * Picks points from the steep upper part (typically >= 15% of max current, at least 2 points).
 */
export function detectPnLinearRegion(points) {
  const forward = points
    .filter((p) => p.x > 0 && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);
  if (forward.length < 2) {
    return { minV: 0, maxV: 1 };
  }
  const maxI = Math.max(...forward.map((p) => p.y));
  if (maxI <= 0) {
    return { minV: forward[0].x, maxV: forward[forward.length - 1].x };
  }
  // Steep points: current >= 12% of max current, ensuring at least last 2 forward points
  let steep = forward.filter((p) => p.y >= maxI * 0.12);
  if (steep.length < 2) {
    steep = forward.slice(-2);
  }
  // If more than 4 steep points, check local slopes and keep the steepest consecutive tail
  if (steep.length > 4) {
    steep = steep.slice(-4);
  }
  return {
    minV: steep[0].x,
    maxV: steep[steep.length - 1].x
  };
}

function makeGraphConfigBase({ xLabel, yLabel, xUnit, yUnit, points, pnMode = false, pnRange = null }) {
  return {
    xLabel,
    yLabel,
    xUnit,
    yUnit,
    points,
    pnMode,
    pnRange,
    includeOrigin: true,
    showBestFit: true,
    extendToAxes: true,
    connectPoints: pnMode,
    smoothCurve: pnMode
  };
}

export const EXPERIMENTS = [
  // =========================================================================
  // E1 — Meter Bridge (Electricity, NO graph)
  // =========================================================================
  {
    id: 'E1',
    code: 'Exp 1',
    lab: 'electricity',
    hasGraph: false,
    name: {
      ar: 'تعيين مقاومة مجهولة والمقاومة النوعية بالقنطرة المترية',
      en: 'Unknown Resistance & Resistivity via Meter Bridge'
    },
    shortName: {
      ar: 'القنطرة المترية',
      en: 'Meter Bridge'
    },
    objective: {
      ar: 'تعيين قيمة مقاومة مجهولة R′ باستخدام قنطرة مترية (قنطرة ويتستون)، ثم تعيين المقاومة النوعية ρ لسلك معدني.',
      en: 'Determine an unknown resistance R′ using a Meter Bridge, and find the resistivity ρ of a metallic wire.'
    },
    formulas: [
      {
        label: { ar: 'شرط الاتزان (الجزء الأول)', en: 'Balance condition (Part 1)' },
        latex: String.raw`\frac{R}{R'} = \frac{L}{L'}, \quad L' = 100 - L \implies R' = R \cdot \frac{L'}{L}`
      },
      {
        label: { ar: 'مساحة مقطع السلك والمقاومة النوعية (الجزء الثاني)', en: 'Cross-section & Resistivity (Part 2)' },
        latex: String.raw`A = \pi r^2, \qquad \rho = \frac{R'_{\text{wire}} \cdot A}{\ell}`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى في الجزء الأول: مقاومة معلومة R (Ω) وطول الاتزان L (cm). احسب المكمل L′ = 100 − L.',
        'المطلوب الأول: المقاومة المجهولة R′ = R × (L′ / L). خلي بالك L′ في البسط و L في المقام!',
        'المعطى في الجزء الثاني: R و L للسلك، ونصف قطره r (mm) وطوله ℓ (m أو cm).',
        'المطلوب الثاني: احسب R′_wire بنفس القانون، وحوّل r من mm إلى m (× 10⁻³) عشان تحسب A = πr² بالمتر المربع، وبعدها ρ = R′_wire · A / ℓ.'
      ],
      en: [
        'Part 1 given: known resistance R (Ω) and balance length L (cm). Compute L′ = 100 − L.',
        'Find unknown resistance: R′ = R × (L′ / L). Careful not to invert the ratio!',
        'Part 2 given: R and L for the wire, radius r (mm), and wire length ℓ (m).',
        'Convert r from mm to m (× 10⁻³), compute A = πr², then ρ = R′_wire · A / ℓ.'
      ]
    },
    stepsGuide: {
      ar: [
        'الجزء (1): احسب L′ = 100 − L (بوحدة cm).',
        'عوض في R′ = R × (L′ / L) وطلع R′ بالأوم (Ω).',
        'الجزء (2): احسب L′_2 = 100 − L_2 ثم R′_wire = R_2 × (L′_2 / L_2).',
        'حوّل نصف القطر: r(m) = r(mm) × 10⁻³ واحسب A = π × r².',
        'تأكد إن طول السلك ℓ بالمتر، ثم احسب ρ = R′_wire × A / ℓ (الناتج بوحدة Ω·m أو ×10⁻⁶ Ω·m).'
      ],
      en: [
        'Part 1: Compute L′ = 100 − L (in cm).',
        'Substitute into R′ = R × (L′ / L) to find R′ in Ω.',
        'Part 2: Compute L′_2 = 100 − L_2 and R′_wire = R_2 × (L′_2 / L_2).',
        'Convert radius r(m) = r(mm) × 10⁻³ and compute A = πr².',
        'Ensure wire length ℓ is in meters, then compute ρ = R′_wire × A / ℓ.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'طول سلك القنطرة كله 100 cm: نسبة L′/L بدون وحدة، بس لازم L و L′ يكونوا بنفس الوحدة (cm).',
        'فخ شائع: r بتبقى بالـ mm → اضرب في 10⁻³ عشان تبقى بالمتر قبل ما تربعها!',
        'لو لقيت طول السلك ℓ مكتوب بالـ cm (مثلاً 50 cm)، اقسم على 100 عشان يبقى 0.5 m.'
      ],
      en: [
        'Bridge wire total length is 100 cm: L and L′ must share the same unit.',
        'Unit trap: radius r is in mm → multiply by 10⁻³ to convert to meters before squaring!',
        'If wire length ℓ is given in cm, divide by 100 to get meters.'
      ]
    },
    commonMistakes: {
      ar: [
        'عكس النسبة وكتابة R · L / L′ بدل R · L′ / L.',
        'نسيان تحويل r من mm إلى m (بيعمل خطأ مقداره 10⁶ في ρ!).',
        'التعويض بـ L القنطرة بدل طول السلك المعدني ℓ في قانون المقاومة النوعية.'
      ],
      en: [
        'Inverting the ratio as R · L / L′ instead of R · L′ / L.',
        'Forgetting mm → m conversion for radius r (off by 10⁶!).',
        'Using bridge length L instead of wire length ℓ in ρ = R·A/ℓ.'
      ]
    },
    inputsSchema: [
      {
        key: 'R_unknown',
        symbol: "R'",
        label: { ar: 'المقاومة المجهولة (الجزء ١)', en: 'Unknown Resistance (Part 1)' },
        unit: 'Ω',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '7.26',
        decimals: 2
      },
      {
        key: 'R_wire',
        symbol: "R'_wire",
        label: { ar: 'مقاومة السلك (الجزء ٢)', en: 'Wire Resistance (Part 2)' },
        unit: 'Ω',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '3.79',
        decimals: 2
      },
      {
        key: 'rho',
        symbol: 'ρ',
        label: { ar: 'المقاومة النوعية للسلك (× 10⁻⁶)', en: 'Wire Resistivity (× 10⁻⁶)' },
        unit: '× 10⁻⁶ Ω·m',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '1.49',
        decimals: 3
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'E1-PDF-1',
        R1: 23,
        L1: 76,
        R2: 10,
        L2: 72.5,
        r_mm: 0.25,
        ell_m: 0.5
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'E1-PRESET-2',
        R1: 15,
        L1: 42,
        R2: 12,
        L2: 64,
        r_mm: 0.3,
        ell_m: 0.8
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'E1-PRESET-3',
        R1: 35,
        L1: 58.5,
        R2: 18,
        L2: 68,
        r_mm: 0.22,
        ell_m: 0.65
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const R1 = rng.int(8, 45);
      const R1True = rng.range(6, 40);
      let L1 = (100 * R1) / (R1 + R1True) * rng.noise(0.015);
      L1 = roundTo(Math.max(30, Math.min(70, L1)), 1);

      const R2 = rng.int(5, 25);
      const r_mm = roundTo(rng.range(0.2, 0.4), 2);
      const ell_m = roundTo(rng.range(0.5, 1.0), 2);
      const rhoTrue = rng.range(0.45, 1.45) * 1e-6;
      const area = Math.PI * (r_mm * 1e-3) ** 2;
      const rWireTrue = (rhoTrue * ell_m) / area;
      let L2 = (100 * R2) / (R2 + rWireTrue) * rng.noise(0.015);
      L2 = roundTo(Math.max(30, Math.min(70, L2)), 1);

      return { seed, R1, L1, R2, L2, r_mm, ell_m };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'الجزء ١ — R (المقاومة المعلومة)', en: 'Part 1 — Known R' }, value: `${d.R1} Ω` },
          { label: { ar: 'الجزء ١ — طول الاتزان L', en: 'Part 1 — Balance L' }, value: `${d.L1} cm` },
          { label: { ar: 'الجزء ٢ — R للسلك', en: 'Part 2 — Known R' }, value: `${d.R2} Ω` },
          { label: { ar: 'الجزء ٢ — طول الاتزان L_wire', en: 'Part 2 — Balance L_wire' }, value: `${d.L2} cm` },
          { label: { ar: 'نصف قطر السلك r', en: 'Wire radius r' }, value: `${d.r_mm} mm` },
          { label: { ar: 'طول السلك ℓ', en: 'Wire length ℓ' }, value: `${d.ell_m} m` }
        ]
      };
    },
    solve(d) {
      const L1p = roundTo(100 - d.L1, 4);
      const R_unknown = (d.R1 * L1p) / d.L1;

      const L2p = roundTo(100 - d.L2, 4);
      const R_wire = (d.R2 * L2p) / d.L2;
      const r_m = d.r_mm * 1e-3;
      const A = Math.PI * r_m * r_m;
      const rho_full = (R_wire * A) / d.ell_m;
      const rho = rho_full * 1e6; // in 10^-6 Ω·m

      const steps = {
        ar: [
          `الجزء (١): L' = 100 - ${d.L1} = ${formatNumber(L1p, 2)} cm`,
          `R' = R × (L'/L) = ${d.R1} × (${formatNumber(L1p, 2)} / ${d.L1}) = ${formatNumber(R_unknown, 3)} Ω`,
          `الجزء (٢): L'_2 = 100 - ${d.L2} = ${formatNumber(L2p, 2)} cm ← R'_wire = ${d.R2} × (${formatNumber(L2p, 2)} / ${d.L2}) = ${formatNumber(R_wire, 3)} Ω`,
          `تحويل نصف القطر: r = ${d.r_mm} mm = ${r_m.toExponential(2)} m ← A = πr² = ${A.toExponential(3)} m²`,
          `ρ = (R'_wire × A) / ℓ = (${formatNumber(R_wire, 3)} × ${A.toExponential(3)}) / ${d.ell_m} = ${formatNumber(rho, 3)} × 10⁻⁶ Ω·m`
        ],
        en: [
          `Part 1: L' = 100 - ${d.L1} = ${formatNumber(L1p, 2)} cm`,
          `R' = R × (L'/L) = ${d.R1} × (${formatNumber(L1p, 2)} / ${d.L1}) = ${formatNumber(R_unknown, 3)} Ω`,
          `Part 2: L'_2 = 100 - ${d.L2} = ${formatNumber(L2p, 2)} cm → R'_wire = ${d.R2} × (${formatNumber(L2p, 2)} / ${d.L2}) = ${formatNumber(R_wire, 3)} Ω`,
          `Convert radius: r = ${d.r_mm} mm = ${r_m.toExponential(2)} m → A = πr² = ${A.toExponential(3)} m²`,
          `ρ = (R'_wire × A) / ℓ = (${formatNumber(R_wire, 3)} × ${A.toExponential(3)}) / ${d.ell_m} = ${formatNumber(rho, 3)} × 10⁻⁶ Ω·m`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        const invR1 = (d.R1 * d.L1) / L1p;
        if (Number.isFinite(user.R_unknown) && percentError(user.R_unknown, invR1) < 3) {
          hints.push(lang === 'ar'
            ? 'ممكن تكون عكست النسبة وحسبت R·L/L′ بدل R·L′/L.'
            : 'You likely inverted the ratio as R·L/L′ instead of R·L′/L.');
        }
        if (Number.isFinite(user.rho) && percentError(user.rho, rho * 1e6) < 5) {
          hints.push(lang === 'ar'
            ? 'ممكن تكون نسيت تحول r من mm إلى m قبل حساب المساحة A = πr².'
            : 'You likely forgot to convert r from mm to m before computing A = πr².');
        }
        if (Number.isFinite(user.rho) && percentError(user.rho, rho * 1e-6) < 5) {
          hints.push(lang === 'ar'
            ? 'الوحدة جنب الخانة مضروبة بالفعل في 10⁻⁶، فاكتب الرقم الأساسي فقط (مثلاً 1.49).'
            : 'The input unit already includes × 10⁻⁶, so enter the mantissa only (e.g. 1.49).');
        }
        return hints;
      };

      return {
        answers: { R_unknown, R_wire, rho },
        intermediates: { L1p, L2p, A, rho_full },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // E5 — Electrical Equivalent of Heat J (Electricity, NO graph)
  // =========================================================================
  {
    id: 'E5',
    code: 'Exp 5',
    lab: 'electricity',
    hasGraph: false,
    name: {
      ar: 'تعيين المكافئ الكهربائي للحرارة (J)',
      en: 'Electrical Equivalent of Heat (J)'
    },
    shortName: {
      ar: 'المكافئ الكهربائي للحرارة J',
      en: 'Electrical Equivalent of Heat'
    },
    objective: {
      ar: 'إيجاد معامل التحويل بين الطاقة الكهربائية بالجول والطاقة الحرارية بالسعر (J ≈ 4.18 J/cal).',
      en: 'Determine the conversion factor J between electrical energy (Joules) and heat energy (Calories), accepted ≈ 4.18 J/cal.'
    },
    formulas: [
      {
        label: { ar: 'معادلة المكافئ الكهربائي للحرارة', en: 'Electrical equivalent of heat' },
        latex: String.raw`J = \frac{V \cdot I \cdot t}{(w \cdot c_w + m \cdot s)(T_2 - T_1)}`
      },
      {
        label: { ar: 'كتلة الماء والثوابت', en: 'Water mass & constants' },
        latex: String.raw`w = m_{\text{total}} - m, \quad c_w = 1\text{ cal/g}\cdot^\circ\text{C}, \quad s = 0.1\text{ cal/g}\cdot^\circ\text{C}`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: كتلة المسعر الفارغ m، كتلة المسعر + الماء (m+w)، التيار I، الجهد V، الزمن t، ودرجتي الحرارة T₁ و T₂.',
        'أول خطوة: اطرح m من (m+w) عشان تجيب كتلة الماء w بالجرام.',
        'تأكد إن الزمن t بالثانية (لو بالدقايق اضرب × 60).',
        'احسب الطاقة الكهربائية V·I·t (بالجول) واقسمها على الحرارة المكتسبة (w·1 + m·0.1)(T₂ − T₁) بالسعر.'
      ],
      en: [
        'Given: empty calorimeter mass m, total mass (m+w), current I, voltage V, time t, temperatures T₁ and T₂.',
        'First subtract m from total mass to get water mass w in grams.',
        'Make sure time t is in seconds (multiply minutes by 60).',
        'Divide electrical energy V·I·t (J) by thermal energy (w·c_w + m·s)(T₂ − T₁) (cal).'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب كتلة الماء: w = m_total − m.',
        'لو الزمن t بالدقائق، حوله للثواني: t(s) = t(min) × 60.',
        'احسب فرق الحرارة: ΔT = T₂ − T₁.',
        'احسب البسط (الطاقة الكهربائية): E = V × I × t.',
        'احسب المقام (الحرارة بالسعر): H = (w × 1 + m × 0.1) × ΔT.',
        'اقسم: J = E / H بوحدة J/cal، وقارن بالقيمة النظرية 4.18 J/cal.'
      ],
      en: [
        'Find water mass: w = m_total − m.',
        'Convert time to seconds if given in minutes.',
        'Compute temperature rise: ΔT = T₂ − T₁.',
        'Compute electrical work: E = V × I × t.',
        'Compute heat gained: H = (w × 1 + m × 0.1) × ΔT.',
        'Divide: J = E / H in J/cal (compare with 4.18 J/cal).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'الزمن t لازم يكون بالثانية! 20 دقيقة = 1200 ثانية، 15 دقيقة = 900 ثانية، 10 دقائق = 600 ثانية.',
        'ماتنساش السعة الحرارية للمسعر نفسه (m × s = 0.1 m) في المقام!',
        'المعطى في الجدول هو (كتلة المسعر + الماء)، مش كتلة الماء لوحدها!'
      ],
      en: [
        'Time t MUST be in seconds (20 min = 1200 s).',
        'Do not forget the calorimeter term (m × s = 0.1 m) in the denominator!',
        'The sheet gives (calorimeter + water) mass, so subtract m first.'
      ]
    },
    commonMistakes: {
      ar: [
        'استخدام t بالدقائق بدل الثواني.',
        'إهمال m · s من المقام.',
        'التعويض بكتلة (المسعر + الماء) مباشرة مكان w من غير طرح m.'
      ],
      en: [
        'Forgetting to convert minutes to seconds.',
        'Omitting calorimeter heat capacity m·s.',
        'Using total mass directly instead of subtracting m to get w.'
      ]
    },
    inputsSchema: [
      {
        key: 'J',
        symbol: 'J',
        label: { ar: 'المكافئ الكهربائي للحرارة', en: 'Electrical Equivalent of Heat' },
        unit: 'J/cal',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '4.31',
        decimals: 2,
        acceptedRef: 4.18
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'E5-PDF-1',
        m: 129,
        m_total: 323,
        I: 0.22,
        V: 16.87,
        t_val: 1200,
        t_unit: 's',
        T1: 25,
        T2: 30,
        s: 0.1
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'E5-PRESET-2',
        m: 115,
        m_total: 295,
        I: 0.35,
        V: 14.2,
        t_val: 15,
        t_unit: 'min',
        T1: 22.5,
        T2: 28.1,
        s: 0.1
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'E5-PRESET-3',
        m: 140,
        m_total: 360,
        I: 0.42,
        V: 18.0,
        t_val: 600,
        t_unit: 's',
        T1: 24,
        T2: 28.6,
        s: 0.1
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const m = rng.int(100, 150);
      const w = rng.int(150, 250);
      const m_total = m + w;
      const s = 0.1;
      const t_sec = rng.pick([600, 900, 1200]);
      const showMin = rng.next() > 0.5;
      const t_val = showMin ? t_sec / 60 : t_sec;
      const t_unit = showMin ? 'min' : 's';

      const I = roundTo(rng.range(0.22, 0.48), 2);
      const V = roundTo(rng.range(11.0, 19.5), 2);
      const T1 = roundTo(rng.range(20, 27), 1);
      const Jtarget = rng.range(3.98, 4.48);
      const heatCap = w * 1 + m * s;
      let deltaT = (V * I * t_sec) / (Jtarget * heatCap);
      deltaT = roundTo(Math.max(4.0, Math.min(8.0, deltaT)), 1);
      // Adjust V slightly if deltaT was clamped so J lands comfortably in 3.9–4.6
      const Jcheck = (V * I * t_sec) / (heatCap * deltaT);
      let finalV = V;
      if (Jcheck < 3.92 || Jcheck > 4.55) {
        finalV = roundTo((Jtarget * heatCap * deltaT) / (I * t_sec), 2);
      }
      const T2 = roundTo(T1 + deltaT, 1);

      return { seed, m, m_total, I, V: finalV, t_val, t_unit, T1, T2, s };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'كتلة المسعر الفارغ m', en: 'Empty calorimeter mass m' }, value: `${d.m} g` },
          { label: { ar: 'كتلة المسعر + الماء (m + w)', en: 'Calorimeter + water (m + w)' }, value: `${d.m_total} g` },
          { label: { ar: 'شدة التيار I', en: 'Current I' }, value: `${d.I} A` },
          { label: { ar: 'فرق الجهد V', en: 'Voltage V' }, value: `${d.V} V` },
          { label: { ar: 'الزمن t', en: 'Time t' }, value: `${d.t_val} ${d.t_unit}` },
          { label: { ar: 'درجة الحرارة الابتدائية T₁', en: 'Initial temp T₁' }, value: `${d.T1} °C` },
          { label: { ar: 'درجة الحرارة النهائية T₂', en: 'Final temp T₂' }, value: `${d.T2} °C` },
          { label: { ar: 'الحرارة النوعية للمسعر s', en: 'Calorimeter specific heat s' }, value: `${d.s} cal/(g·°C)` }
        ]
      };
    },
    solve(d) {
      const w = d.m_total - d.m;
      const t_sec = d.t_unit === 'min' ? d.t_val * 60 : d.t_val;
      const dT = d.T2 - d.T1;
      const E = d.V * d.I * t_sec;
      const heatCap = w * 1 + d.m * d.s;
      const H = heatCap * dT;
      const J = E / H;
      const errVsAccepted = percentError(J, 4.18);

      const steps = {
        ar: [
          `كتلة الماء: w = ${d.m_total} - ${d.m} = ${formatNumber(w, 2)} g`,
          `الزمن بالثواني: t = ${d.t_unit === 'min' ? `${d.t_val} × 60 = ${t_sec}` : t_sec} s`,
          `الطاقة الكهربائية: E = V·I·t = ${d.V} × ${d.I} × ${t_sec} = ${formatNumber(E, 2)} J`,
          `الحرارة المكتسبة: H = (w·1 + m·s)(T₂ - T₁) = (${w} + ${formatNumber(d.m * d.s, 2)}) × (${d.T2} - ${d.T1}) = ${formatNumber(heatCap, 2)} × ${formatNumber(dT, 2)} = ${formatNumber(H, 2)} cal`,
          `J = ${formatNumber(E, 2)} / ${formatNumber(H, 2)} = ${formatNumber(J, 3)} J/cal (نسبة الفرق عن 4.18 = ${formatNumber(errVsAccepted, 2)}%)`
        ],
        en: [
          `Water mass: w = ${d.m_total} - ${d.m} = ${formatNumber(w, 2)} g`,
          `Time in seconds: t = ${d.t_unit === 'min' ? `${d.t_val} × 60 = ${t_sec}` : t_sec} s`,
          `Electrical energy: E = V·I·t = ${d.V} × ${d.I} × ${t_sec} = ${formatNumber(E, 2)} J`,
          `Heat gained: H = (w·1 + m·s)(T₂ - T₁) = (${w} + ${formatNumber(d.m * d.s, 2)}) × ${formatNumber(dT, 2)} = ${formatNumber(H, 2)} cal`,
          `J = ${formatNumber(E, 2)} / ${formatNumber(H, 2)} = ${formatNumber(J, 3)} J/cal (diff vs 4.18 = ${formatNumber(errVsAccepted, 2)}%)`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (!Number.isFinite(user.J)) return hints;
        if (d.t_unit === 'min' && percentError(user.J, J / 60) < 5) {
          hints.push(lang === 'ar'
            ? 'ممكن تكون نسيت تحول الزمن t من دقايق لثواني (× 60).'
            : 'You likely forgot to convert time t from minutes to seconds (× 60).');
        }
        const noCal = E / (w * dT);
        if (percentError(user.J, noCal) < 2 && percentError(user.J, J) > 3) {
          hints.push(lang === 'ar'
            ? 'ممكن تكون نسيت تجمع السعة الحرارية للمسعر (m·s) في المقام.'
            : 'You likely forgot to include calorimeter capacity (m·s) in the denominator.');
        }
        const usedTotal = E / ((d.m_total + d.m * d.s) * dT);
        if (percentError(user.J, usedTotal) < 4) {
          hints.push(lang === 'ar'
            ? 'استخدمت كتلة (المسعر + الماء) مباشرة بدل ما تطرح m عشان تجيب w.'
            : 'You used total mass directly instead of subtracting m to get water mass w.');
        }
        return hints;
      };

      return {
        answers: { J },
        intermediates: { w, t_sec, dT, E, H, errVsAccepted },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // E6 — P-N Junction Characteristics (Electricity, WITH graph)
  // =========================================================================
  {
    id: 'E6',
    code: 'Exp 6',
    lab: 'electricity',
    hasGraph: true,
    name: {
      ar: 'خصائص الوصلة الثنائية (P-N Junction) وتعيين جهد الحاجز Vγ',
      en: 'P-N Junction Characteristics & Threshold Voltage Vγ'
    },
    shortName: {
      ar: 'وصلة P-N (جهد الحاجز Vγ)',
      en: 'P-N Junction'
    },
    objective: {
      ar: 'رسم المنحنى المميز للوصلة الثنائية في الانحياز الأمامي والعكسي، وتعيين جهد الحاجز (Threshold Voltage Vγ).',
      en: 'Plot the forward & reverse I–V characteristic curve of a P-N junction and determine its threshold voltage Vγ.'
    },
    formulas: [
      {
        label: { ar: 'تعيين جهد الحاجز بيانياً', en: 'Graphical Threshold Voltage' },
        latex: String.raw`I = m \cdot V + b \quad (\text{steep linear part}) \implies V_\gamma = -\frac{b}{m} \quad (\text{at } I = 0)`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: جدول قراءات للانحياز الأمامي (+V و I بالملي أمبير) والانحياز العكسي (−V و I ≈ 0).',
        'ارسم المحاور متقاطعة عند (0, 0): الأمامي على اليمين (+V) والعكسي على الشمال (−V).',
        'المطلوب: جهد الحاجز Vγ — مهم جداً: Vγ مش هو أول نقطة التيار فيها مش صفر!',
        'اسحب سلايدر "المنطقة الخطية" على الجزء المستقيم الحاد في المنحنى الأمامي ومد المماس لحد ما يقطع محور الجهد (I = 0) — نقطة التقاطع هي Vγ.'
      ],
      en: [
        'Given: Forward bias (+V, I in mA) and Reverse bias (−V, I ≈ 0) tables.',
        'Plot with axes crossing at (0, 0): forward on +V, reverse on −V.',
        'Important: Vγ is NOT the first non-zero current point!',
        'Select the steep linear region and extrapolate the tangent down to I = 0; the V-intercept is Vγ.'
      ]
    },
    stepsGuide: {
      ar: [
        'ارسم نقط الانحياز الأمامي على الربع الأول ونقط العكسي على محور −V.',
        'لاحظ إن التيار في البداية قريب من الصفر وبعدها بيزيد بشدة بشكل شبه خطي.',
        'استخدم أداة اختيار المنطقة الخطية وحدد الجزء المستقيم الحاد (أعلى نقط في المنحنى).',
        'اقرأ تقاطع الخط المتقطع مع محور X (عند I = 0): ده جهد الحاجز Vγ (في السيليكون ≈ 0.55–0.75 V).'
      ],
      en: [
        'Plot forward points (+V) and reverse points (−V) on millimeter paper.',
        'Notice current stays near zero initially then rises steeply and nearly linearly.',
        'Use the Linear Region selector on the steep upper part.',
        'Read the V-intercept where the dashed tangent hits I = 0: that is Vγ (≈ 0.55–0.75 V for Si).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'التيار I بالملي أمبير (mA) والجهد V بالفولت (V)، تقاطع X هيطلع مباشرة بالفولت.',
        'قيمة Vγ المتوقعة لدايود السيليكون ≈ 0.6–0.7 V (وللجرمانيوم ≈ 0.2–0.3 V).'
      ],
      en: [
        'Current is in mA and voltage in V; the x-intercept directly gives Vγ in Volts.',
        'Typical Si diode Vγ ≈ 0.6–0.7 V (Ge ≈ 0.2–0.3 V).'
      ]
    },
    commonMistakes: {
      ar: [
        'أخذ أول جهد بيظهر عنده تيار صغير (مثل 0.4 V) على إنه Vγ — ده غلط، لازم تمد الجزء المستقيم الحاد لحد I = 0.',
        'عدم رسم الجزء العكسي (−V) على شمال محور التيار.'
      ],
      en: [
        'Reading the turn-on knee (e.g. 0.4 V) instead of extrapolating the steep linear segment to I = 0.',
        'Forgetting to plot the reverse bias region on the negative V axis.'
      ]
    },
    inputsSchema: [
      {
        key: 'V_gamma',
        symbol: 'Vγ',
        label: { ar: 'جهد الحاجز للوصلة', en: 'Threshold Voltage' },
        unit: 'V',
        tolerance: { type: 'abs', value: 0.05 },
        placeholder: '0.60',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'E6-PDF-1',
        forwardV: [0.2, 0.4, 0.6, 0.8],
        forwardI: [0, 0.13, 6.3, 37.1],
        reverseV: [0.2, 0.4, 0.6, 0.8],
        reverseI: [0, 0, 0, 0]
      },
      {
        label: { ar: 'بيانات #2 (Si)', en: 'Dataset #2 (Si)' },
        seed: 'E6-PRESET-2',
        forwardV: [0, 0.2, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
        forwardI: [0, 0, 0.2, 1.1, 4.8, 13.5, 24.8, 36.4, 48.2],
        reverseV: [0.2, 0.4, 0.6, 0.8, 1.0],
        reverseI: [0, 0, 0, 0, 0]
      },
      {
        label: { ar: 'بيانات #3 (Si)', en: 'Dataset #3 (Si)' },
        seed: 'E6-PRESET-3',
        forwardV: [0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4],
        forwardI: [0, 0.1, 2.4, 14.2, 31.0, 48.5, 65.4],
        reverseV: [0.2, 0.4, 0.6, 0.8, 1.0],
        reverseI: [0, 0, 0, 0, 0]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const VgammaTrue = rng.range(0.55, 0.75);
      const RsSlope = rng.range(45, 95); // mA / V in steep linear region
      const useFine = rng.next() > 0.4;
      const forwardV = useFine
        ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
        : [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4];

      const forwardI = forwardV.map((v) => {
        if (v <= VgammaTrue - 0.25) return 0;
        // Smooth diode turn-on transitioning into linear series-resistance slope
        const delta = v - VgammaTrue;
        const smooth = delta > -0.22
          ? RsSlope * 0.045 * Math.log(1 + Math.exp(delta / 0.045))
          : 0;
        const noisy = smooth * rng.noise(0.03);
        return noisy < 0.05 ? 0 : roundTo(noisy, 2);
      });

      const reverseV = [0.2, 0.4, 0.6, 0.8, 1.0];
      const reverseI = [0, 0, 0, 0, 0];
      return { seed, forwardV, forwardI, reverseV, reverseI };
    },
    prepareDisplayData(d) {
      const points = [
        ...d.reverseV.map((v, i) => ({ x: -v, y: d.reverseI[i] })).reverse(),
        ...d.forwardV.map((v, i) => ({ x: v, y: d.forwardI[i] }))
      ];
      const pnRange = detectPnLinearRegion(points);
      return {
        tables: [
          {
            title: { ar: 'الانحياز الأمامي (Forward Bias)', en: 'Forward Bias' },
            headers: ['V (V)', ...d.forwardV.map((v) => String(v))],
            rows: [['I (mA)', ...d.forwardI.map((i) => String(i))]]
          },
          {
            title: { ar: 'الانحياز العكسي (Reverse Bias)', en: 'Reverse Bias' },
            headers: ['−V (V)', ...d.reverseV.map((v) => String(v))],
            rows: [['I (mA)', ...d.reverseI.map((i) => String(i))]]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: 'V',
          yLabel: 'I',
          xUnit: 'V',
          yUnit: 'mA',
          points,
          pnMode: true,
          pnRange
        })
      };
    },
    solve(d) {
      const forwardPts = d.forwardV.map((v, i) => ({ x: v, y: d.forwardI[i] }));
      const region = detectPnLinearRegion(forwardPts);
      const steepPts = forwardPts.filter((p) => p.x >= region.minV - 1e-9 && p.x <= region.maxV + 1e-9);
      const reg = linearRegression(steepPts);
      const V_gamma = reg.xIntercept;

      const steps = {
        ar: [
          `نحدد المنطقة الخطية الحادة في المنحنى الأمامي: من V = ${region.minV} V إلى V = ${region.maxV} V (${steepPts.length} نقط).`,
          `ميل المماس في المنطقة الحادة: slope = ${formatNumber(reg.slope, 2)} mA/V، والجزء المقطوع من Y = ${formatNumber(reg.intercept, 2)} mA.`,
          `بتمديد المماس لحد I = 0: Vγ = -b / slope = ${formatNumber(-reg.intercept, 2)} / ${formatNumber(reg.slope, 2)} = ${formatNumber(V_gamma, 3)} V.`
        ],
        en: [
          `Select steep linear region in forward bias: V ∈ [${region.minV}, ${region.maxV}] V (${steepPts.length} points).`,
          `Tangent line fit: slope = ${formatNumber(reg.slope, 2)} mA/V, intercept b = ${formatNumber(reg.intercept, 2)} mA.`,
          `Extrapolate to I = 0: Vγ = -b / slope = ${formatNumber(V_gamma, 3)} V.`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (!Number.isFinite(user.V_gamma)) return hints;
        const firstNonZero = forwardPts.find((p) => p.y > 0);
        if (firstNonZero && Math.abs(user.V_gamma - firstNonZero.x) < 0.04 && Math.abs(user.V_gamma - V_gamma) > 0.05) {
          hints.push(lang === 'ar'
            ? `أنت أخدت أول نقطة ظهر فيها تيار (${firstNonZero.x} V) — لكن Vγ هي تقاطع امتداد الخط المستقيم الحاد مع I = 0.`
            : `You picked the first non-zero current voltage (${firstNonZero.x} V); Vγ is the x-intercept of the extrapolated steep line.`);
        }
        return hints;
      };

      return {
        answers: { V_gamma },
        intermediates: { region, reg },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // E10 — Dielectric Constant / Permittivity (Electricity, WITH graph)
  // =========================================================================
  {
    id: 'E10',
    code: 'Exp 10',
    lab: 'electricity',
    hasGraph: true,
    name: {
      ar: 'تعيين سماحية الفراغ (ε₀) وثابت العزل الكهربائي (ε_r)',
      en: 'Permittivity of Free Space (ε₀) & Dielectric Constant (ε_r)'
    },
    shortName: {
      ar: 'ثابت العزل والسماحية ε₀',
      en: 'Dielectric Constant'
    },
    objective: {
      ar: 'تعيين سماحية الفراغ ε₀ من العلاقة البيانية بين C و 1/d، وتعيين ثابت العزل ε_r للوح عازل.',
      en: 'Determine permittivity of free space ε₀ graphically from C vs 1/d, and find relative permittivity ε_r of a dielectric slab.'
    },
    formulas: [
      {
        label: { ar: 'الجزء الأول: السعة مع الهواء', en: 'Part I: Air-gap Capacitance' },
        latex: String.raw`C = \frac{\varepsilon_0 A}{d} \implies \text{Slope} = A \cdot \varepsilon_0 \implies \varepsilon_0 = \frac{\text{Slope}}{A}`
      },
      {
        label: { ar: 'الجزء الثاني: ثابت العزل النسبي', en: 'Part II: Relative Permittivity' },
        latex: String.raw`\varepsilon_r = \frac{C_{\text{slab}}}{C_0}`
      }
    ],
    solvingKey: {
      ar: [
        'الجزء الأول: معاك d (بالـ cm) و C (بالـ pF = 10⁻¹² F) ومساحة اللوح A (بالمتر المربع).',
        'احسب 1/d بوحدة m⁻¹ (حوّل d للمتر الأول: مثلاً 2 cm = 0.02 m → 1/d = 50 m⁻¹).',
        'ارسم C على محور Y و 1/d على محور X، هات ميل أفضل خط مستقيم (بوحدة pF·m).',
        'اقسم الميل على مساحة اللوح A واضرب في 10⁻¹² عشان تطلع ε₀ بوحدة F/m (حوالي 8.85×10⁻¹²).',
        'الجزء الثاني: اقسم سعة المكثف بالعازل C على سعته بدون عازل C₀ عشان تجيب ε_r.'
      ],
      en: [
        'Part I: Given d (cm), C (pF = 10⁻¹² F), and plate area A (m²).',
        'Convert d to meters and compute 1/d in m⁻¹ (e.g. 2 cm = 0.02 m → 1/d = 50 m⁻¹).',
        'Plot C (Y, pF) vs 1/d (X, m⁻¹) and find the best-fit slope (in pF·m).',
        'Compute ε₀ = (Slope × 10⁻¹²) / A (accepted ≈ 8.85 × 10⁻¹² F/m).',
        'Part II: Compute ε_r = C_slab / C₀.'
      ]
    },
    stepsGuide: {
      ar: [
        'حوّل كل d من cm إلى m (اقسم على 100) واحسب 1/d بوحدة m⁻¹.',
        'ارسم النقط (1/d, C) واختار "أفضل خط مستقيم" في الجراف.',
        'اقرأ الميل Slope بوحدة pF·m.',
        'احسب ε₀ = Slope / A (والوحدة بتبقى × 10⁻¹² F/m).',
        'احسب ثابت العزل للجزء التاني: ε_r = C_slab / C₀.'
      ],
      en: [
        'Convert d from cm to m and compute 1/d in m⁻¹.',
        'Plot (1/d, C) and enable the Best-Fit Line.',
        'Read the slope in pF·m.',
        'Compute ε₀ = Slope / A (in × 10⁻¹² F/m).',
        'Compute ε_r = C_slab / C₀ for Part II.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'تحويل مزدوج: C بوحدة pF (10⁻¹²) و d بوحدة cm (10⁻²). لو نسيت تحول d لمتر، الميل هيفرق 100 مرة!',
        'السعة الشاردة (stray capacitance) بتعمل تقاطع مع محور Y ≠ 0 — عادي جداً، استخدم الميل مش نقطة واحدة!'
      ],
      en: [
        'Double unit trap: C is in pF (10⁻¹²) and d is in cm (10⁻² m). Converting d to meters is essential before taking 1/d!',
        'Stray capacitance causes a non-zero Y-intercept — always use the line slope, never C·d of a single point.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان تحويل d من cm إلى m عند حساب 1/d.',
        'نسيان قسمة الميل على مساحة اللوح A.',
        'قسمة C₀ / C بدل C / C₀ (لازم ε_r > 1 دائماً!).'
      ],
      en: [
        'Computing 1/d with d in cm instead of meters.',
        'Forgetting to divide slope by plate area A.',
        'Inverting ε_r as C₀/C (dielectric constant must always be > 1!).'
      ]
    },
    inputsSchema: [
      {
        key: 'eps0',
        symbol: 'ε₀',
        label: { ar: 'سماحية الفراغ (× 10⁻¹²)', en: 'Permittivity of Free Space (× 10⁻¹²)' },
        unit: '× 10⁻¹² F/m',
        tolerance: { type: 'percent', value: 10 },
        placeholder: '8.85',
        decimals: 2,
        acceptedRef: 8.854
      },
      {
        key: 'eps_r',
        symbol: 'ε_r',
        label: { ar: 'ثابت العزل النسبي', en: 'Dielectric Constant' },
        unit: '—',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '1.91',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'E10-PDF-1',
        A: 0.08,
        d_cm: [2, 4, 6, 8, 10],
        C_pF: [57.5, 39.4, 33.1, 32.1, 29.6],
        C_slab: 88,
        C0: 46
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'E10-PRESET-2',
        A: 0.065,
        d_cm: [2, 4, 6, 8, 10],
        C_pF: [32.1, 17.5, 12.6, 10.2, 8.9],
        C_slab: 112.5,
        C0: 30.0
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'E10-PRESET-3',
        A: 0.075,
        d_cm: [2, 4, 6, 8, 10],
        C_pF: [36.2, 20.1, 14.3, 11.4, 9.7],
        C_slab: 148.0,
        C0: 32.0
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const A = roundTo(rng.range(0.055, 0.09), 3);
      const d_cm = [2, 4, 6, 8, 10];
      const stray = rng.range(1.0, 5.0);
      const eps0True = 8.854;
      const C_pF = d_cm.map((dc) => {
        const d_m = dc / 100;
        const val = (eps0True * A) / d_m + stray;
        return roundTo(val * rng.noise(0.03), 1);
      });
      const C0 = roundTo(rng.range(22, 42), 1);
      const epsRTrue = rng.range(2.1, 5.8);
      const C_slab = roundTo(C0 * epsRTrue * rng.noise(0.02), 1);
      return { seed, A, d_cm, C_pF, C_slab, C0 };
    },
    prepareDisplayData(d) {
      const invD = d.d_cm.map((dc) => roundTo(100 / dc, 2));
      const points = invD.map((x, i) => ({ x, y: d.C_pF[i] }));
      return {
        kvPairs: [
          { label: { ar: 'مساحة اللوح A', en: 'Plate Area A' }, value: `${d.A} m²` },
          { label: { ar: 'الجزء ٢ — السعة بالعازل C', en: 'Part II — C (with slab)' }, value: `${d.C_slab} pF` },
          { label: { ar: 'الجزء ٢ — السعة بدون عازل C₀', en: 'Part II — C₀ (air)' }, value: `${d.C0} pF` }
        ],
        tables: [
          {
            title: { ar: 'الجزء الأول — تغير السعة مع المسافة', en: 'Part I — Capacitance vs Distance' },
            headers: ['d (cm)', ...d.d_cm.map((v) => String(v))],
            rows: [
              ['1/d (m⁻¹)', ...invD.map((v) => String(v))],
              ['C (pF)', ...d.C_pF.map((v) => String(v))]
            ]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: '1/d',
          yLabel: 'C',
          xUnit: 'm⁻¹',
          yUnit: 'pF',
          points,
          pnMode: false
        })
      };
    },
    solve(d) {
      const points = d.d_cm.map((dc, i) => ({ x: 1 / (dc / 100), y: d.C_pF[i] }));
      const reg = linearRegression(points);
      const eps0 = reg.slope / d.A; // already in 10^-12 F/m because C is in pF
      const eps_r = d.C_slab / d.C0;
      const errVsAccepted = percentError(eps0, 8.854);

      const steps = {
        ar: [
          `نحسب 1/d بوحدة m⁻¹: [${points.map((p) => formatNumber(p.x, 2)).join(', ')}]`,
          `ميل أفضل خط مستقيم (C مقابل 1/d): Slope = ${formatNumber(reg.slope, 3)} pF·m = ${formatNumber(reg.slope, 3)} × 10⁻¹² F·m`,
          `ε₀ = Slope / A = (${formatNumber(reg.slope, 3)} × 10⁻¹²) / ${d.A} = ${formatNumber(eps0, 2)} × 10⁻¹² F/m (فرق ${formatNumber(errVsAccepted, 1)}% عن 8.85)`,
          `الجزء الثاني: ε_r = C / C₀ = ${d.C_slab} / ${d.C0} = ${formatNumber(eps_r, 2)}`
        ],
        en: [
          `Compute 1/d in m⁻¹: [${points.map((p) => formatNumber(p.x, 2)).join(', ')}]`,
          `Best-fit slope (C vs 1/d): Slope = ${formatNumber(reg.slope, 3)} pF·m = ${formatNumber(reg.slope, 3)} × 10⁻¹² F·m`,
          `ε₀ = Slope / A = (${formatNumber(reg.slope, 3)} × 10⁻¹²) / ${d.A} = ${formatNumber(eps0, 2)} × 10⁻¹² F/m (${formatNumber(errVsAccepted, 1)}% vs 8.85)`,
          `Part II: ε_r = C / C₀ = ${d.C_slab} / ${d.C0} = ${formatNumber(eps_r, 2)}`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.eps0) && percentError(user.eps0, reg.slope) < 5) {
          hints.push(lang === 'ar'
            ? 'أنت كتبت قيمة الميل (Slope) مباشرة ونسيت تقسم على مساحة اللوح A!'
            : 'You entered the slope directly and forgot to divide by plate area A!');
        }
        if (Number.isFinite(user.eps0) && percentError(user.eps0, eps0 / 100) < 10) {
          hints.push(lang === 'ar'
            ? 'ممكن تكون نسيت تحول d من cm إلى m (قسمت على 100 أو لأ).'
            : 'Check the cm → m conversion when computing 1/d.');
        }
        if (Number.isFinite(user.eps_r) && percentError(user.eps_r, 1 / eps_r) < 3) {
          hints.push(lang === 'ar'
            ? 'عكست قسمة ε_r (كتبت C₀/C بدل C/C₀) — ثابت العزل لازم يكون أكبر من 1.'
            : 'You inverted ε_r as C₀/C instead of C/C₀; ε_r must be > 1.');
        }
        return hints;
      };

      return {
        answers: { eps0, eps_r },
        intermediates: { reg, errVsAccepted },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // O2 — Refractive Index of a Glass Prism (Optics, NO graph)
  // =========================================================================
  {
    id: 'O2',
    code: 'Exp 2',
    lab: 'optics',
    hasGraph: false,
    name: {
      ar: 'تعيين معامل انكسار منشور زجاجي بالانعكاس الكلي',
      en: 'Refractive Index of a Glass Prism'
    },
    shortName: {
      ar: 'معامل انكسار المنشور',
      en: 'Glass Prism n'
    },
    objective: {
      ar: 'تعيين معامل انكسار الزجاج (n_g) باستخدام قانون سنيل وظاهرة الانعكاس الكلي داخل منشور ثلاثي.',
      en: 'Determine the refractive index n_g of a glass prism using Snell’s law and total internal reflection.'
    },
    formulas: [
      {
        label: { ar: 'نسبتي معامل الانكسار والمتوسط', en: 'Refractive Index Ratios & Average' },
        latex: String.raw`n_1 = \frac{QR}{QL}, \quad n_2 = \frac{SR}{SL'}, \qquad (n_g)_{\text{avg}} = \frac{\frac{QR}{QL} + \frac{SR}{SL'}}{2}`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: ٤ أطوال مسطرة على الرسم: QR و QL (جهة الدخول) و SR و SL′ (جهة الخروج).',
        'المطلوب: متوسط معامل انكسار الزجاج (n_g)avg.',
        'احسب النسبة الأولى n₁ = QR / QL والنسبة التانية n₂ = SR / SL′، وبعدين خد المتوسط (n₁ + n₂) / 2.'
      ],
      en: [
        'Given: four measured lengths QR, QL, SR, and SL′.',
        'Required: average refractive index (n_g)avg.',
        'Compute both ratios n₁ = QR/QL and n₂ = SR/SL′, then take their mean.'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب معامل الانكسار الأول: n₁ = QR / QL.',
        'احسب معامل الانكسار التاني: n₂ = SR / SL′.',
        'خد المتوسط الحسابي: (n_g)avg = (n₁ + n₂) / 2.',
        'تأكد إن النتيجة أكبر من 1 (الزجاج عادةً بين 1.4 و 1.7).'
      ],
      en: [
        'Compute first ratio: n₁ = QR / QL.',
        'Compute second ratio: n₂ = SR / SL′.',
        'Average them: (n_g)avg = (n₁ + n₂) / 2.',
        'Verify that n_g > 1 (typically 1.4–1.7 for glass).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'الطولين في البسط والمقام بنفس الوحدة (cm)، فمش محتاج أي تحويل — الناتج بدون وحدة.',
        'تأكد دايماً إن n_g > 1؛ لو طلع أقل من 1 يبقى عكست الكسر!'
      ],
      en: [
        'Lengths cancel out in the ratio so n_g is dimensionless (just ensure all are in the same unit).',
        'Glass refractive index is always > 1; if < 1, you inverted the fraction!'
      ]
    },
    commonMistakes: {
      ar: [
        'قلب النسبة إلى QL / QR فالناتج يطلع أقل من 1.',
        'الاكتفاء بحساب n₁ فقط ونسيان أخذ المتوسط مع n₂.'
      ],
      en: [
        'Inverting the ratio to QL / QR (giving n < 1).',
        'Computing only n₁ without averaging with n₂.'
      ]
    },
    inputsSchema: [
      {
        key: 'n_avg',
        symbol: '(n_g)avg',
        label: { ar: 'متوسط معامل انكسار الزجاج', en: 'Average Refractive Index' },
        unit: '—',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '1.46',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'O2-PDF-1',
        QR: 2.5,
        QL: 1.5,
        SR: 2.5,
        SLp: 2.0
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'O2-PRESET-2',
        QR: 6.4,
        QL: 4.15,
        SR: 5.8,
        SLp: 3.72
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'O2-PRESET-3',
        QR: 7.5,
        QL: 4.68,
        SR: 8.1,
        SLp: 5.12
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const nTrue = rng.range(1.45, 1.65);
      const QR = roundTo(rng.range(4.0, 9.0), 1);
      const SR = roundTo(rng.range(4.0, 9.0), 1);
      const QL = roundTo((QR / nTrue) * rng.noise(0.03), 2);
      const SLp = roundTo((SR / nTrue) * rng.noise(0.03), 2);
      return { seed, QR, QL, SR, SLp };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'الطول QR', en: 'Length QR' }, value: `${d.QR} cm` },
          { label: { ar: 'الطول QL', en: 'Length QL' }, value: `${d.QL} cm` },
          { label: { ar: 'الطول SR', en: 'Length SR' }, value: `${d.SR} cm` },
          { label: { ar: "الطول SL'", en: "Length SL'" }, value: `${d.SLp} cm` }
        ]
      };
    },
    solve(d) {
      const n1 = d.QR / d.QL;
      const n2 = d.SR / d.SLp;
      const n_avg = (n1 + n2) / 2;

      const steps = {
        ar: [
          `n₁ = QR / QL = ${d.QR} / ${d.QL} = ${formatNumber(n1, 3)}`,
          `n₂ = SR / SL' = ${d.SR} / ${d.SLp} = ${formatNumber(n2, 3)}`,
          `(n_g)avg = (n₁ + n₂) / 2 = (${formatNumber(n1, 3)} + ${formatNumber(n2, 3)}) / 2 = ${formatNumber(n_avg, 3)}`
        ],
        en: [
          `n₁ = QR / QL = ${d.QR} / ${d.QL} = ${formatNumber(n1, 3)}`,
          `n₂ = SR / SL' = ${d.SR} / ${d.SLp} = ${formatNumber(n2, 3)}`,
          `(n_g)avg = (${formatNumber(n1, 3)} + ${formatNumber(n2, 3)}) / 2 = ${formatNumber(n_avg, 3)}`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (!Number.isFinite(user.n_avg)) return hints;
        const inv = (d.QL / d.QR + d.SLp / d.SR) / 2;
        if (percentError(user.n_avg, inv) < 3) {
          hints.push(lang === 'ar'
            ? 'عكست النسبة (قسمت QL/QR بدل QR/QL)؛ معامل الانكسار لازم يكون > 1.'
            : 'You inverted the ratio (QL/QR instead of QR/QL); refractive index must be > 1.');
        } else if (percentError(user.n_avg, n1) < 2 && percentError(n1, n2) > 3) {
          hints.push(lang === 'ar'
            ? 'حسبت n₁ فقط ونسيت تجيب المتوسط مع n₂.'
            : 'You only reported n₁ instead of averaging n₁ and n₂.');
        }
        return hints;
      };

      return {
        answers: { n_avg },
        intermediates: { n1, n2 },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // O4 — Refractive Index of a Liquid Using Watch Glass (Optics, NO graph)
  // =========================================================================
  {
    id: 'O4',
    code: 'Exp 4',
    lab: 'optics',
    hasGraph: false,
    name: {
      ar: 'تعيين معامل انكسار سائل باستخدام زجاجة ساعة',
      en: 'Refractive Index of a Liquid Using a Watch Glass'
    },
    shortName: {
      ar: 'زجاجة الساعة (معامل انكسار سائل)',
      en: 'Watch Glass Liquid n'
    },
    objective: {
      ar: 'تعيين معامل انكسار سائل n_ℓ باستخدام زجاجة ساعة ومرآة مستوية وفكرة عدم وجود اختلاف منظر (No Parallax).',
      en: 'Determine the refractive index n_ℓ of a liquid using a watch glass, plane mirror, and no-parallax method.'
    },
    formulas: [
      {
        label: { ar: 'نصف قطر تقوس زجاجة الساعة', en: 'Radius of curvature (Spherometer)' },
        latex: String.raw`r = \frac{a^2}{6h}`
      },
      {
        label: { ar: 'معامل انكسار السائل', en: 'Liquid Refractive Index' },
        latex: String.raw`n_\ell = 1 + \frac{r}{f_\ell}`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: المسافة بين رجلي الإسفيروميتر a (cm)، الارتفاع h (cm)، والبعد البؤري للسائل f_ℓ (cm).',
        'خطوة ١: احسب نصف قطر التقوس r = a² / (6h).',
        'خطوة ٢: احسب معامل انكسار السائل n_ℓ = 1 + (r / f_ℓ).',
        'تأكد إن r و f_ℓ بنفس الوحدة (الكل بالـ cm).'
      ],
      en: [
        'Given: spherometer leg spacing a (cm), sagitta h (cm), and focal distance f_ℓ (cm).',
        'Step 1: Compute radius of curvature r = a² / (6h).',
        'Step 2: Compute refractive index n_ℓ = 1 + (r / f_ℓ).',
        'Keep a, h, r, and f_ℓ in the same length unit (cm).'
      ]
    },
    stepsGuide: {
      ar: [
        'ربع المسافة a واقسمها على 6 × h عشان تطلع r بوحدة cm.',
        'اقسم r على f_ℓ واجمع 1 على الناتج عشان تجيب n_ℓ.',
        'تحقق: معامل انكسار السائل لازم يكون أكبر من 1 (مثلاً الماء ≈ 1.33).'
      ],
      en: [
        'Compute r = a² / (6 × h) in cm.',
        'Compute n_ℓ = 1 + r / f_ℓ.',
        'Check: n_ℓ must be > 1 (e.g., water ≈ 1.33).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'كل الأطوال هنا بالـ cm (a و h و f_ℓ). لو h معطاة بالـ mm اقسمها على 10 الأول!',
        'المقام في قانون r هو 6h مش 2h.'
      ],
      en: [
        'All lengths are in cm; if h were in mm, divide by 10 first.',
        'The denominator is 6h, not 2h.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان جمع (+ 1) في قانون n_ℓ = 1 + r / f_ℓ.',
        'نسيان تربيع a في البسط أو القسمة على 2h بدل 6h.'
      ],
      en: [
        'Forgetting the "+ 1" in n_ℓ = 1 + r / f_ℓ.',
        'Forgetting to square a or dividing by 2h instead of 6h.'
      ]
    },
    inputsSchema: [
      {
        key: 'r',
        symbol: 'r',
        label: { ar: 'نصف قطر تقوس الزجاجة', en: 'Radius of Curvature' },
        unit: 'cm',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '13.04',
        decimals: 2
      },
      {
        key: 'n_l',
        symbol: 'n_ℓ',
        label: { ar: 'معامل انكسار السائل', en: 'Liquid Refractive Index' },
        unit: '—',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '1.20',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'O4-PDF-1',
        a: 3,
        h: 0.115,
        f_l: 66
      },
      {
        label: { ar: 'بيانات #2 (ماء)', en: 'Dataset #2 (Water)' },
        seed: 'O4-PRESET-2',
        a: 4,
        h: 0.16,
        f_l: 50.5
      },
      {
        label: { ar: 'بيانات #3 (جلسرين)', en: 'Dataset #3 (Glycerin)' },
        seed: 'O4-PRESET-3',
        a: 3,
        h: 0.125,
        f_l: 25.8
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const a = rng.pick([3, 4]);
      const h = roundTo(rng.range(0.1, 0.2), 3);
      const rTrue = (a * a) / (6 * h);
      const nTrue = rng.range(1.3, 1.5);
      const f_l = roundTo((rTrue / (nTrue - 1)) * rng.noise(0.02), 1);
      return { seed, a, h, f_l };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'المسافة بين رجلي الإسفيروميتر a', en: 'Leg spacing a' }, value: `${d.a} cm` },
          { label: { ar: 'الارتفاع (العمق) h', en: 'Sagitta h' }, value: `${d.h} cm` },
          { label: { ar: 'بعد السهم عند عدم اختلاف المنظر f_ℓ', en: 'Focal distance f_ℓ' }, value: `${d.f_l} cm` }
        ]
      };
    },
    solve(d) {
      const r = (d.a * d.a) / (6 * d.h);
      const n_l = 1 + r / d.f_l;

      const steps = {
        ar: [
          `نصف قطر التقوس: r = a² / (6h) = ${d.a}² / (6 × ${d.h}) = ${d.a * d.a} / ${formatNumber(6 * d.h, 3)} = ${formatNumber(r, 2)} cm`,
          `معامل الانكسار: n_ℓ = 1 + r / f_ℓ = 1 + (${formatNumber(r, 2)} / ${d.f_l}) = 1 + ${formatNumber(r / d.f_l, 3)} = ${formatNumber(n_l, 3)}`
        ],
        en: [
          `Radius of curvature: r = a² / (6h) = ${d.a * d.a} / ${formatNumber(6 * d.h, 3)} = ${formatNumber(r, 2)} cm`,
          `Refractive index: n_ℓ = 1 + r / f_ℓ = 1 + (${formatNumber(r, 2)} / ${d.f_l}) = ${formatNumber(n_l, 3)}`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.n_l) && percentError(user.n_l, r / d.f_l) < 3) {
          hints.push(lang === 'ar'
            ? 'حسبت r/f_ℓ ونسيت تجمع (+ 1) في قانون n_ℓ = 1 + r/f_ℓ!'
            : 'You forgot to add 1 in n_ℓ = 1 + r/f_ℓ!');
        }
        return hints;
      };

      return {
        answers: { r, n_l },
        intermediates: {},
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // O5 — Power of a Convex Thin Lens Graphically (Optics, WITH graph)
  // =========================================================================
  {
    id: 'O5',
    code: 'Exp 5',
    lab: 'optics',
    hasGraph: true,
    name: {
      ar: 'تعيين قوة عدسة محدبة رقيقة بيانياً',
      en: 'Power of a Convex Thin Lens Graphically'
    },
    shortName: {
      ar: 'قوة العدسة المحدبة بيانياً',
      en: 'Convex Lens Power'
    },
    objective: {
      ar: 'تعيين قوة العدسة المحدبة F (بالديوبتر Δ) وبعدها البؤري f عن طريق الرسم البياني للعلاقة بين 1/v و 1/u.',
      en: 'Graphically determine the power F (in diopters Δ) and focal length f of a thin convex lens by plotting 1/v vs 1/u.'
    },
    formulas: [
      {
        label: { ar: 'القانون العام للعدسات', en: 'Thin Lens Equation' },
        latex: String.raw`U + V = F, \quad U = \frac{1}{u(\text{m})}, \quad V = \frac{1}{v(\text{m})}`
      },
      {
        label: { ar: 'القوة والبعد البؤري من تقاطعي المحاور', en: 'Power from Axis Intercepts' },
        latex: String.raw`F = \frac{F_1 + F_2}{2}\ (\Delta), \qquad f = \frac{1}{F}\ (\text{m})`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: قيم u (بعد الجسم) و v (بعد الصورة) بالمتر.',
        'احسب المقلوبين U = 1/u و V = 1/v (ماتنساش تتأكد إن u و v بالمتر الأول!).',
        'ارسم V على محور Y و U على محور X: هيطلع خط مستقيم ميله سالب (≈ −1).',
        'مد الخط يقطع محور Y عند F₁ ويقطع محور X عند F₂، ثم احسب F = (F₁ + F₂)/2 والبعد البؤري f = 1/F.'
      ],
      en: [
        'Given: object distances u and image distances v (in meters).',
        'Compute reciprocals U = 1/u and V = 1/v (convert to meters first if needed).',
        'Plot V (y-axis) vs U (x-axis) to get a line with negative slope.',
        'Extend the line to read y-intercept F₁ and x-intercept F₂, then F = (F₁ + F₂)/2 and f = 1/F.'
      ]
    },
    stepsGuide: {
      ar: [
        'اتأكد إن u و v بالمتر (لو بالسنتيمتر اقسم على 100).',
        'احسب U = 1/u و V = 1/v لكل نقطة (بوحدة m⁻¹ = Δ).',
        'في الجراف، فعل "أفضل خط مستقيم" و"مد الخط للمحاور".',
        'اقرأ تقاطع Y (وهو F₁) وتقاطع X (وهو F₂).',
        'احسب F = (F₁ + F₂) / 2 بوحدة Δ، ثم f = 1 / F بالمتر.'
      ],
      en: [
        'Verify u and v are in meters.',
        'Compute U = 1/u and V = 1/v in Δ (m⁻¹).',
        'In Graph Lab, enable Best-Fit Line and Extend Line to Axes.',
        'Read y-intercept F₁ and x-intercept F₂.',
        'Compute F = (F₁ + F₂)/2 in Δ and focal length f = 1/F in meters.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'قوة العدسة F بالديوبتر (Δ = m⁻¹) بتتطلب إن u و v يكونوا بالمتر مش بالسنتيمتر!',
        'في كراسة الطالب الأصلية كان فيه أخطاء حسابية بسيطة في عمود 1/u و 1/v — التطبيق بيحسب المقلوب الدقيق أوتوماتيك.'
      ],
      en: [
        'Power F in diopters (Δ = m⁻¹) requires u and v in meters!',
        'The app always computes exact 1/u and 1/v values directly from u and v.'
      ]
    },
    commonMistakes: {
      ar: [
        'حساب 1/u مع ترك u بالسنتيمتر (النتيجة بتقل 100 مرة).',
        'جمع F₁ + F₂ ونسيان القسمة على 2.',
        'تبديل F (القوة) مع f (البعد البؤري).'
      ],
      en: [
        'Using u, v in cm instead of m when taking reciprocals.',
        'Adding F₁ + F₂ without dividing by 2.',
        'Swapping power F and focal length f.'
      ]
    },
    inputsSchema: [
      {
        key: 'F',
        symbol: 'F',
        label: { ar: 'قوة العدسة المحدبة', en: 'Lens Power' },
        unit: 'Δ (m⁻¹)',
        tolerance: { type: 'percent', value: 8 },
        placeholder: '5.84',
        decimals: 2
      },
      {
        key: 'f',
        symbol: 'f',
        label: { ar: 'البعد البؤري للعدسة', en: 'Focal Length' },
        unit: 'm',
        tolerance: { type: 'percent', value: 8 },
        placeholder: '0.171',
        decimals: 3
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'O5-PDF-1',
        u_m: [0.27, 0.30, 0.32, 0.35, 0.36],
        v_m: [0.47, 0.48, 0.36, 0.34, 0.32]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'O5-PRESET-2',
        u_m: [0.30, 0.35, 0.40, 0.48, 0.56],
        v_m: [0.61, 0.46, 0.40, 0.34, 0.31]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'O5-PRESET-3',
        u_m: [0.21, 0.24, 0.28, 0.33, 0.40],
        v_m: [0.58, 0.43, 0.34, 0.29, 0.25]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const F_true = rng.range(4.2, 7.8);
      const f_true = 1 / F_true;
      const count = 5;
      const u_m = [];
      const v_m = [];
      for (let i = 0; i < count; i++) {
        const frac = 1.5 + (i / (count - 1)) * 1.5; // 1.5f to 3.0f
        const u = roundTo(frac * f_true, 2);
        const vIdeal = 1 / (F_true - 1 / u);
        const v = roundTo(vIdeal * rng.noise(0.02), 2);
        u_m.push(u);
        v_m.push(v);
      }
      return { seed, u_m, v_m };
    },
    prepareDisplayData(d) {
      const U = d.u_m.map((u) => roundTo(1 / u, 2));
      const V = d.v_m.map((v) => roundTo(1 / v, 2));
      const points = U.map((x, i) => ({ x, y: V[i] }));
      return {
        tables: [
          {
            title: { ar: 'نتائج العدسة المحدبة (بعد الجسم u وبعد الصورة v)', en: 'Convex Lens Measurements' },
            headers: ['u (m)', ...d.u_m.map((v) => String(v))],
            rows: [
              ['v (m)', ...d.v_m.map((v) => String(v))],
              ['U = 1/u (Δ)', ...U.map((v) => String(v))],
              ['V = 1/v (Δ)', ...V.map((v) => String(v))]
            ]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: 'U = 1/u',
          yLabel: 'V = 1/v',
          xUnit: 'm⁻¹',
          yUnit: 'm⁻¹',
          points,
          pnMode: false
        })
      };
    },
    solve(d) {
      const U = d.u_m.map((u) => 1 / u);
      const V = d.v_m.map((v) => 1 / v);
      const points = U.map((x, i) => ({ x, y: V[i] }));
      const reg = linearRegression(points);
      const F1 = reg.yIntercept;
      const F2 = reg.xIntercept;
      const F = (F1 + F2) / 2;
      const f = 1 / F;

      const steps = {
        ar: [
          `نحسب المقلوبين بدقة: U = [${U.map((x) => formatNumber(x, 2)).join(', ')}] Δ، V = [${V.map((y) => formatNumber(y, 2)).join(', ')}] Δ`,
          `تقاطع محور Y: F₁ = ${formatNumber(F1, 2)} Δ`,
          `تقاطع محور X: F₂ = ${formatNumber(F2, 2)} Δ`,
          `القوة المتوسطة: F = (F₁ + F₂) / 2 = (${formatNumber(F1, 2)} + ${formatNumber(F2, 2)}) / 2 = ${formatNumber(F, 2)} Δ`,
          `البعد البؤري: f = 1 / F = 1 / ${formatNumber(F, 2)} = ${formatNumber(f, 3)} m`
        ],
        en: [
          `Exact reciprocals: U = [${U.map((x) => formatNumber(x, 2)).join(', ')}] Δ, V = [${V.map((y) => formatNumber(y, 2)).join(', ')}] Δ`,
          `Y-intercept: F₁ = ${formatNumber(F1, 2)} Δ`,
          `X-intercept: F₂ = ${formatNumber(F2, 2)} Δ`,
          `Average power: F = (F₁ + F₂) / 2 = ${formatNumber(F, 2)} Δ`,
          `Focal length: f = 1 / F = ${formatNumber(f, 3)} m`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.F) && percentError(user.F, F1 + F2) < 6) {
          hints.push(lang === 'ar'
            ? 'جمعت F₁ + F₂ ونسيت تقسم على 2!'
            : 'You added F₁ + F₂ and forgot to divide by 2!');
        }
        if (Number.isFinite(user.F) && percentError(user.F, f) < 6) {
          hints.push(lang === 'ar'
            ? 'بدّلت بين القوة F والبعد البؤري f = 1/F.'
            : 'You swapped power F and focal length f = 1/F.');
        }
        return hints;
      };

      return {
        answers: { F, f },
        intermediates: { U, V, reg, F1, F2 },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // O9 — Velocity of Sound (Optics lab manual, NO graph)
  // =========================================================================
  {
    id: 'O9',
    code: 'Exp 9',
    lab: 'optics',
    hasGraph: false,
    name: {
      ar: 'تعيين سرعة الصوت في الهواء بأعمدة الرنين',
      en: 'Velocity of Sound in Air (Resonance Tube)'
    },
    shortName: {
      ar: 'سرعة الصوت في الهواء',
      en: 'Velocity of Sound'
    },
    objective: {
      ar: 'قياس سرعة الصوت في الهواء v باستخدام أنبوبة مغلقة من أحد طرفيها عند الرنين الأول والثاني، ومقارنتها بالقيمة النظرية.',
      en: 'Measure the speed of sound v in air using first and second resonance lengths in a closed-end tube, and compare with theory.'
    },
    formulas: [
      {
        label: { ar: 'الطول الموجي وسرعة الصوت', en: 'Wavelength & Velocity' },
        latex: String.raw`\lambda = 2(\ell_2 - \ell_1), \qquad v = f \cdot \lambda = 2 f (\ell_2 - \ell_1)`
      },
      {
        label: { ar: 'القيمة النظرية عند درجة حرارة T', en: 'Theoretical speed at T (°C)' },
        latex: String.raw`v_{\text{theory}} = 331.4 + 0.6\,T`
      }
    ],
    solvingKey: {
      ar: [
        'المعطى: تردد الشوكة f (Hz)، طول الرنين الأول ℓ₁ (m)، طول الرنين الثاني ℓ₂ (m)، ودرجة الحرارة T (°C).',
        'اطرح ℓ₂ − ℓ₁ (ده بيلغي خطأ النهاية عند فوهة الأنبوبة!) واضرب × 2 عشان تجيب الطول الموجي λ.',
        'اضرب التردد f في λ عشان تجيب سرعة الصوت v بوحدة m/s (المفروض تطلع حوالي 340 m/s).'
      ],
      en: [
        'Given: frequency f (Hz), first resonance ℓ₁ (m), second resonance ℓ₂ (m), and air temp T (°C).',
        'Take the difference (ℓ₂ − ℓ₁) to cancel end-correction, then multiply by 2 to get wavelength λ.',
        'Compute v = f · λ in m/s (should be around 340 m/s).'
      ]
    },
    stepsGuide: {
      ar: [
        'تأكد إن ℓ₁ و ℓ₂ بالمتر (لو بالسنتيمتر اقسم على 100).',
        'احسب الطول الموجي: λ = 2 × (ℓ₂ − ℓ₁).',
        'احسب سرعة الصوت: v = f × λ (بوحدة m/s).',
        'احسب القيمة النظرية v_theory = 331.4 + 0.6·T وقارن نسبة الخطأ.'
      ],
      en: [
        'Ensure ℓ₁ and ℓ₂ are in meters.',
        'Compute wavelength: λ = 2 × (ℓ₂ − ℓ₁).',
        'Compute velocity: v = f × λ in m/s.',
        'Check against v_theory = 331.4 + 0.6·T.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'ℓ₁ و ℓ₂ لازم يكونوا بالمتر! لو بالمتر بالفعل يبقى تمام؛ لو بالسنتيمتر اقسم على 100.',
        'ماتعوضش بـ 4ℓ₁ بدل 2(ℓ₂ − ℓ₁) لأن فيه خطأ نهاية عند الفوهة.'
      ],
      en: [
        'Ensure ℓ₁ and ℓ₂ are in meters before multiplying by f.',
        'Always use the difference 2(ℓ₂ − ℓ₁) rather than 4ℓ₁ so end-correction cancels out.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان الضرب في 2 في قانون λ = 2(ℓ₂ − ℓ₁).',
        'كتابة قيمة λ في خانة v أو العكس.'
      ],
      en: [
        'Forgetting the factor of 2 in λ = 2(ℓ₂ − ℓ₁).',
        'Mixing up λ and v.'
      ]
    },
    inputsSchema: [
      {
        key: 'lambda',
        symbol: 'λ',
        label: { ar: 'الطول الموجي للصوت', en: 'Wavelength' },
        unit: 'm',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '0.66',
        decimals: 3
      },
      {
        key: 'v',
        symbol: 'v',
        label: { ar: 'سرعة الصوت في الهواء', en: 'Velocity of Sound' },
        unit: 'm/s',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '337.92',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'O9-PDF-1',
        f: 512,
        l1: 0.165,
        l2: 0.495,
        T: 20
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'O9-PRESET-2',
        f: 384,
        l1: 0.214,
        l2: 0.662,
        T: 24
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'O9-PRESET-3',
        f: 256,
        l1: 0.326,
        l2: 1.004,
        T: 28
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const f = rng.pick([256, 288, 320, 384, 426, 480, 512]);
      const T = roundTo(rng.range(20, 32), 1);
      const vTrue = 331.4 + 0.6 * T;
      const lamTrue = vTrue / f;
      const endCorr = rng.range(0.005, 0.015);
      const l1 = roundTo((lamTrue / 4 - endCorr) * rng.noise(0.012), 3);
      const l2 = roundTo((l1 + lamTrue / 2) * rng.noise(0.012), 3);
      return { seed, f, l1, l2, T };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'التردد f', en: 'Frequency f' }, value: `${d.f} Hz` },
          { label: { ar: 'طول الرنين الأول ℓ₁', en: 'First resonance ℓ₁' }, value: `${d.l1} m` },
          { label: { ar: 'طول الرنين الثاني ℓ₂', en: 'Second resonance ℓ₂' }, value: `${d.l2} m` },
          { label: { ar: 'درجة حرارة الهواء T', en: 'Air temperature T' }, value: `${d.T} °C` }
        ]
      };
    },
    solve(d) {
      const diff = d.l2 - d.l1;
      const lambda = 2 * diff;
      const v = d.f * lambda;
      const v_theory = 331.4 + 0.6 * d.T;
      const errVsTheory = percentError(v, v_theory);

      const steps = {
        ar: [
          `الفرق بين موضعي الرنين: ℓ₂ - ℓ₁ = ${d.l2} - ${d.l1} = ${formatNumber(diff, 3)} m`,
          `الطول الموجي: λ = 2(ℓ₂ - ℓ₁) = 2 × ${formatNumber(diff, 3)} = ${formatNumber(lambda, 3)} m`,
          `سرعة الصوت: v = f · λ = ${d.f} × ${formatNumber(lambda, 3)} = ${formatNumber(v, 2)} m/s`,
          `المقارنة بالنظرية (T = ${d.T}°C): v_theory = 331.4 + 0.6(${d.T}) = ${formatNumber(v_theory, 2)} m/s (فرق ${formatNumber(errVsTheory, 2)}%)`
        ],
        en: [
          `Resonance difference: ℓ₂ - ℓ₁ = ${d.l2} - ${d.l1} = ${formatNumber(diff, 3)} m`,
          `Wavelength: λ = 2(ℓ₂ - ℓ₁) = 2 × ${formatNumber(diff, 3)} = ${formatNumber(lambda, 3)} m`,
          `Velocity of sound: v = f · λ = ${d.f} × ${formatNumber(lambda, 3)} = ${formatNumber(v, 2)} m/s`,
          `Theory check (T = ${d.T}°C): v_theory = 331.4 + 0.6(${d.T}) = ${formatNumber(v_theory, 2)} m/s (${formatNumber(errVsTheory, 2)}% diff)`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.lambda) && percentError(user.lambda, diff) < 3) {
          hints.push(lang === 'ar'
            ? 'نسيت تضرب (ℓ₂ − ℓ₁) في 2 عشان تجيب الطول الموجي λ.'
            : 'You forgot to multiply (ℓ₂ − ℓ₁) by 2 to get λ.');
        }
        if (Number.isFinite(user.v) && percentError(user.v, d.f * diff) < 3) {
          hints.push(lang === 'ar'
            ? 'نسيت معامل 2 في λ = 2(ℓ₂ − ℓ₁)، فـ v طلعت النص!'
            : 'You missed the factor of 2 in λ = 2(ℓ₂ − ℓ₁), giving half the true speed!');
        }
        return hints;
      };

      return {
        answers: { lambda, v },
        intermediates: { diff, v_theory, errVsTheory },
        steps,
        likelyMistakes
      };
    }
  }
];

export function getExperimentById(id) {
  return EXPERIMENTS.find((e) => e.id === id) || null;
}

/**
 * Generates an exam strictly following the doctor's rule:
 * 1 graph experiment + 2 non-graph experiments chosen randomly from both labs combined.
 */
export function generateExamSpec(seed) {
  const rng = makeRng(seed);
  const graphPool = EXPERIMENTS.filter((e) => e.hasGraph);
  const noGraphPool = EXPERIMENTS.filter((e) => !e.hasGraph);

  const gExp = rng.pick(graphPool);
  // Pick 2 distinct non-graph experiments
  const shuffledNoGraph = [...noGraphPool].sort(() => rng.next() - 0.5);
  const ngExp1 = shuffledNoGraph[0];
  const ngExp2 = shuffledNoGraph[1];

  // Put them in an array (or shuffle order so graph isn't always #1)
  const selected = [ngExp1, gExp, ngExp2];
  return selected.map((exp, idx) => ({
    expId: exp.id,
    dataset: exp.generateDataset(`${seed}-Q${idx + 1}-${exp.id}`)
  }));
}
