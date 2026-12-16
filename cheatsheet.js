import { EXPERIMENTS } from '../experiments.js';
import { t } from '../i18n.js';
import { renderKatexHtml } from '../math.js';

export function renderCheatSheetView(container, ctx) {
  const { lang, navigate } = ctx;

  const traps = lang === 'ar'
    ? [
        'القنطرة المترية (E1): حوّل نصف القطر r من mm إلى m (× 10⁻³) قبل التربيع في A = πr²، وطول السلك ℓ بالمتر.',
        'المكافئ الحراري (E5): الزمن t لازم بالثانية (دقيقة × 60)، واطرح m من (m+w) عشان تجيب كتلة الماء w، وماتنساش m·s.',
        'وصلة P-N (E6): جهد الحاجز Vγ مش أول نقطة تيار غير صفري — مد الجزء المستقيم الحاد لحد I = 0.',
        'ثابت العزل (E10): حوّل d من cm إلى m (÷ 100) قبل حساب 1/d، واقسم الميل على مساحة اللوح A.',
        'العدسة المحدبة (O5): حوّل u و v للمتر قبل حساب 1/u و 1/v، وخد متوسط التقاطعين (F₁ + F₂)/2.',
        'سرعة الصوت (O9): استخدم الفرق 2(ℓ₂ − ℓ₁) بالمتر عشان تلغي خطأ النهاية.'
      ]
    : [
        'Meter Bridge (E1): Convert radius r from mm to m (× 10⁻³) before squaring in A = πr².',
        'Equivalent of Heat (E5): Time t must be in seconds; subtract m to get water mass w; include m·s.',
        'P-N Junction (E6): Vγ is the x-intercept of the extrapolated steep line, not the first non-zero point.',
        'Dielectric Constant (E10): Convert d to meters before 1/d, and divide slope by plate area A.',
        'Convex Lens (O5): Ensure u and v are in meters before 1/u, 1/v; average both intercepts (F₁ + F₂)/2.',
        'Velocity of Sound (O9): Use difference 2(ℓ₂ − ℓ₁) in meters to cancel end-correction.'
      ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🗒️ ${t(lang, 'cheatTitle')}</h1>
        <p class="page-subtitle">${t(lang, 'cheatSubtitle')}</p>
      </div>
    </div>

    <div class="trap-box" style="margin-bottom:16px;">
      <h3>⚠️ ${t(lang, 'cheatTrapsTitle')}</h3>
      <ul class="clean-list">
        ${traps.map((x) => `<li>${x}</li>`).join('')}
      </ul>
    </div>

    <div class="grid-2">
      ${EXPERIMENTS.map(
        (exp) => `
        <div class="card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
            <span class="badge ${exp.lab === 'electricity' ? 'badge-elec' : 'badge-optics'}">${exp.id} • ${exp.shortName[lang]}</span>
            <span class="badge ${exp.hasGraph ? 'badge-graph' : 'badge-nograph'}">${exp.hasGraph ? t(lang, 'badgeGraph') : t(lang, 'badgeNoGraph')}</span>
          </div>
          ${exp.formulas.map((f) => renderKatexHtml(f.latex, true)).join('')}
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-cheat-go="${exp.id}">${t(lang, 'practiceThisBtn')}</button>
          </div>
        </div>
      `
      ).join('')}
    </div>
  `;

  container.querySelectorAll('[data-cheat-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = EXPERIMENTS.find((e) => e.id === btn.dataset.cheatGo);
      navigate('practice', { mode: exp?.hasGraph ? 'graph' : 'nograph', expId: exp?.id });
    });
  });
}
