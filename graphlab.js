import { getExperimentById } from '../experiments.js';
import { t } from '../i18n.js';
import { mountGraphLab } from '../graph.js';

export function renderGraphLabView(container, ctx) {
  const { lang, isDark, onToast } = ctx;

  // Default sample (E10 PDF #1) so the user immediately sees a real physics millimeter graph
  const e10Cfg = getExperimentById('E10').prepareDisplayData(getExperimentById('E10').presets[0]).graphConfig;
  const o5Cfg = getExperimentById('O5').prepareDisplayData(getExperimentById('O5').presets[0]).graphConfig;
  const e6Cfg = getExperimentById('E6').prepareDisplayData(getExperimentById('E6').presets[0]).graphConfig;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📐 ${t(lang, 'graphLabTitle')}</h1>
        <p class="page-subtitle">${t(lang, 'graphLabSubtitle')}</p>
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <div style="font-weight:700;font-size:0.86rem;color:var(--text-muted);margin-bottom:8px;">
        ${lang === 'ar' ? 'تحميل سريع لبيانات تجارب الجراف (من الكراسة):' : 'Quick-load PDF lab datasets:'}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="E10">E10: C vs 1/d</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="O5">O5: 1/v vs 1/u</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="E6">E6: P-N Junction</button>
      </div>
    </div>

    <div id="standalone-gl-host"></div>
  `;

  const host = container.querySelector('#standalone-gl-host');
  const controller = mountGraphLab(host, e10Cfg, {
    lang,
    isDark,
    standalone: true,
    onToast
  });

  container.querySelectorAll('[data-preset-gl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.presetGl;
      if (id === 'E10') controller.setConfig(structuredClone(e10Cfg));
      if (id === 'O5') controller.setConfig(structuredClone(o5Cfg));
      if (id === 'E6') controller.setConfig(structuredClone(e6Cfg));
    });
  });
}
