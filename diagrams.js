/**
 * Custom responsive SVG apparatus & ray-tracing diagrams for all 8 experiments,
 * matching the lab manual PDFs and supporting both Light and Dark themes.
 */

function wrapDiagramSvg(viewBox, inner, label) {
  return `
    <svg class="exp-diagram-svg" dir="ltr" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
      <defs>
        <marker id="diagArrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
          <path d="M0,0 L0,6 L6.5,3 z" fill="var(--diag-ray)" />
        </marker>
        <marker id="diagDim" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L0,6 L5.5,3 z" fill="var(--diag-muted)" />
        </marker>
      </defs>
      ${inner}
    </svg>
  `;
}

const DIAGRAMS = {
  E1: (lang) =>
    wrapDiagramSvg(
      '0 0 460 225',
      `
      <!-- Meter Bridge top arms: R and R' -->
      <line x1="55" y1="60" x2="115" y2="60" stroke="var(--diag-ink)" stroke-width="2" />
      <polyline points="115,60 123,50 133,70 143,50 153,70 163,50 173,60" fill="none" stroke="var(--diag-primary)" stroke-width="2.2" />
      <text x="144" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="var(--diag-primary)">R</text>
      <line x1="173" y1="60" x2="290" y2="60" stroke="var(--diag-ink)" stroke-width="2" />
      <polyline points="290,60 298,50 308,70 318,50 328,70 338,50 348,60" fill="none" stroke="var(--diag-accent)" stroke-width="2.2" />
      <text x="319" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="var(--diag-accent)">R' (or R_wire)</text>
      <line x1="348" y1="60" x2="405" y2="60" stroke="var(--diag-ink)" stroke-width="2" />

      <!-- Vertical legs down to A and C -->
      <line x1="55" y1="60" x2="55" y2="145" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="405" y1="60" x2="405" y2="145" stroke="var(--diag-ink)" stroke-width="2" />
      <circle cx="55" cy="145" r="4" fill="var(--diag-ink)" />
      <circle cx="405" cy="145" r="4" fill="var(--diag-ink)" />
      <text x="43" y="149" font-size="12" font-weight="700" fill="var(--diag-ink)">A</text>
      <text x="415" y="149" font-size="12" font-weight="700" fill="var(--diag-ink)">C</text>

      <!-- 100 cm Meter Wire AC + Jockey B -->
      <line x1="55" y1="145" x2="405" y2="145" stroke="var(--diag-primary)" stroke-width="4" />
      <circle cx="265" cy="145" r="5" fill="var(--diag-accent)" />
      <text x="265" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-accent)">B</text>

      <!-- Galvanometer G from D to B -->
      <circle cx="230" cy="60" r="3.5" fill="var(--diag-ink)" />
      <text x="230" y="47" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-ink)">D</text>
      <line x1="230" y1="60" x2="230" y2="85" stroke="var(--diag-ink)" stroke-width="1.8" />
      <circle cx="230" cy="100" r="15" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="230" y="105" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-ink)">G</text>
      <polyline points="230,115 230,127 265,127 265,140" fill="none" stroke="var(--diag-ink)" stroke-width="1.8" />

      <!-- Length labels L and L' -->
      <line x1="58" y1="175" x2="262" y2="175" stroke="var(--diag-muted)" stroke-width="1.4" stroke-dasharray="4 3" />
      <text x="160" y="191" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-primary)">L (cm)</text>
      <line x1="268" y1="175" x2="402" y2="175" stroke="var(--diag-muted)" stroke-width="1.4" stroke-dasharray="4 3" />
      <text x="335" y="191" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-accent)">L' = 100 − L</text>

      <!-- Power supply E at bottom -->
      <polyline points="55,145 55,210 205,210" fill="none" stroke="var(--diag-ink)" stroke-width="1.5" />
      <line x1="205" y1="200" x2="205" y2="220" stroke="var(--diag-ink)" stroke-width="2.5" />
      <line x1="214" y1="205" x2="214" y2="215" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="210" y="196" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">E</text>
      <polyline points="214,210 405,210 405,145" fill="none" stroke="var(--diag-ink)" stroke-width="1.5" />

      <!-- Part 2 Wire inset -->
      <rect x="335" y="75" width="115" height="44" rx="8" fill="var(--diag-fill)" stroke="var(--diag-muted)" stroke-dasharray="3 2" />
      <text x="392" y="92" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-ink)">${lang === 'ar' ? 'السلك: r , ℓ' : 'Wire: r , ℓ'}</text>
      <text x="392" y="109" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-primary)">A = πr²</text>
      `,
      'Meter Bridge Circuit Diagram'
    ),

  E5: (lang) =>
    wrapDiagramSvg(
      '0 0 460 225',
      `
      <!-- Top circuit: Battery + Variable Resistor + Ammeter -->
      <polyline points="60,120 60,40 135,40" fill="none" stroke="var(--diag-ink)" stroke-width="2" />
      <!-- Battery -->
      <line x1="135" y1="28" x2="135" y2="52" stroke="var(--diag-ink)" stroke-width="2.8" />
      <line x1="145" y1="33" x2="145" y2="47" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="145" y1="40" x2="195" y2="40" stroke="var(--diag-ink)" stroke-width="2" />
      <!-- Variable resistor V.R. -->
      <polyline points="195,40 202,31 211,49 220,31 229,49 238,40" fill="none" stroke="var(--diag-primary)" stroke-width="2" />
      <line x1="205" y1="53" x2="228" y2="27" stroke="var(--diag-accent)" stroke-width="1.8" marker-end="url(#diagArrow)" />
      <text x="216" y="21" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">V.R.</text>
      <line x1="238" y1="40" x2="295" y2="40" stroke="var(--diag-ink)" stroke-width="2" />
      <!-- Ammeter A -->
      <circle cx="312" cy="40" r="15" fill="var(--diag-fill)" stroke="var(--diag-primary)" stroke-width="2" />
      <text x="312" y="45" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-primary)">A</text>
      <polyline points="327,40 390,40 390,120" fill="none" stroke="var(--diag-ink)" stroke-width="2" />

      <!-- Voltmeter V in parallel -->
      <polyline points="130,120 130,78 210,78" fill="none" stroke="var(--diag-muted)" stroke-width="1.6" />
      <circle cx="225" cy="78" r="14" fill="var(--diag-fill)" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="225" y="83" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-accent)">V</text>
      <polyline points="240,78 320,78 320,120" fill="none" stroke="var(--diag-muted)" stroke-width="1.6" />

      <!-- Double-walled Calorimeter -->
      <rect x="140" y="110" width="170" height="100" rx="8" fill="none" stroke="var(--diag-ink)" stroke-width="2" />
      <rect x="155" y="120" width="140" height="80" rx="6" fill="var(--diag-fill)" stroke="var(--diag-primary)" stroke-width="2" />
      <!-- Water fill -->
      <rect x="157" y="145" width="136" height="53" rx="4" fill="var(--diag-water)" />
      <!-- Heating Coil submerged -->
      <polyline points="130,120 185,120 185,172 197,164 207,180 217,164 227,180 237,164 247,172 247,120 320,120" fill="none" stroke="var(--diag-accent)" stroke-width="2.2" />
      <polyline points="60,120 130,120" fill="none" stroke="var(--diag-ink)" stroke-width="2" />
      <polyline points="320,120 390,120" fill="none" stroke="var(--diag-ink)" stroke-width="2" />

      <!-- Thermometer -->
      <rect x="268" y="96" width="8" height="76" rx="4" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.5" />
      <circle cx="272" cy="174" r="6" fill="#dc2626" />
      <line x1="272" y1="168" x2="272" y2="128" stroke="#dc2626" stroke-width="3" />
      <text x="284" y="108" font-size="10.5" font-weight="700" fill="var(--diag-ink)">T₁ → T₂</text>

      <!-- Labels -->
      <text x="72" y="165" font-size="11" font-weight="700" fill="var(--diag-primary)">m, s = 0.1</text>
      <text x="72" y="182" font-size="11" font-weight="700" fill="var(--diag-ink)">w (water)</text>
      <text x="348" y="165" font-size="11" font-weight="700" fill="var(--diag-accent)">V, I, t</text>
      `,
      'Calorimeter & Electrical Heating Circuit'
    ),

  E6: (lang) =>
    wrapDiagramSvg(
      '0 0 460 210',
      `
      <!-- Power Supply + Rheostat on right -->
      <line x1="70" y1="50" x2="365" y2="50" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="70" y1="165" x2="365" y2="165" stroke="var(--diag-ink)" stroke-width="2" />
      <!-- Battery on far right -->
      <line x1="365" y1="50" x2="365" y2="95" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="352" y1="95" x2="378" y2="95" stroke="var(--diag-ink)" stroke-width="3" />
      <line x1="358" y1="106" x2="372" y2="106" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="365" y1="106" x2="365" y2="165" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="385" y="96" font-size="12" font-weight="700" fill="var(--diag-primary)">+</text>
      <text x="385" y="114" font-size="12" font-weight="700" fill="var(--diag-ink)">−</text>

      <!-- Ammeter A -->
      <circle cx="220" cy="50" r="16" fill="var(--diag-fill)" stroke="var(--diag-primary)" stroke-width="2.2" />
      <text x="220" y="55" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-primary)">A</text>
      <text x="195" y="42" font-size="11" font-weight="700" fill="var(--diag-muted)">(mA)</text>

      <!-- Diode (P-N Junction) on left leg -->
      <line x1="70" y1="50" x2="70" y2="92" stroke="var(--diag-ink)" stroke-width="2" />
      <polygon points="56,92 84,92 70,118" fill="var(--diag-primary)" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="54" y1="118" x2="86" y2="118" stroke="var(--diag-ink)" stroke-width="3.2" />
      <line x1="70" y1="118" x2="70" y2="165" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="38" y="99" font-size="12" font-weight="800" fill="var(--diag-primary)">P</text>
      <text x="38" y="122" font-size="12" font-weight="800" fill="var(--diag-accent)">N</text>

      <!-- Voltmeter V in parallel across diode -->
      <polyline points="70,66 135,66 135,92" fill="none" stroke="var(--diag-muted)" stroke-width="1.8" />
      <circle cx="135" cy="107" r="15" fill="var(--diag-fill)" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="135" y="112" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-accent)">V</text>
      <polyline points="135,122 135,148 70,148" fill="none" stroke="var(--diag-muted)" stroke-width="1.8" />

      <!-- Forward vs Reverse note -->
      <rect x="195" y="96" width="135" height="52" rx="8" fill="var(--diag-fill)" stroke="var(--diag-muted)" stroke-dasharray="3 2" />
      <text x="262" y="116" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-primary)">${lang === 'ar' ? 'أمامي: + مع P' : 'Forward: + to P'}</text>
      <text x="262" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-accent)">${lang === 'ar' ? 'عكسي: − مع P' : 'Reverse: − to P'}</text>
      `,
      'P-N Junction Test Circuit'
    ),

  E10: (lang) =>
    wrapDiagramSvg(
      '0 0 460 215',
      `
      <!-- Part I: Air capacitor -->
      <text x="115" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">${lang === 'ar' ? 'الجزء ١: عازل هواء' : 'Part I: Air Gap'}</text>
      <rect x="55" y="65" width="120" height="10" rx="2" fill="var(--diag-primary)" />
      <rect x="55" y="135" width="120" height="10" rx="2" fill="var(--diag-primary)" />
      <line x1="115" y1="65" x2="115" y2="42" stroke="var(--diag-ink)" stroke-width="1.8" />
      <line x1="115" y1="145" x2="115" y2="170" stroke="var(--diag-ink)" stroke-width="1.8" />
      <circle cx="115" cy="186" r="15" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="115" y="191" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-ink)">C₀</text>
      <!-- Distance d arrow -->
      <line x1="190" y1="75" x2="190" y2="135" stroke="var(--diag-accent)" stroke-width="1.8" />
      <text x="200" y="109" font-size="12" font-weight="700" fill="var(--diag-accent)">d</text>
      <text x="115" y="109" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-muted)">Area A</text>

      <!-- Divider -->
      <line x1="238" y1="25" x2="238" y2="195" stroke="var(--diag-muted)" stroke-dasharray="4 4" />

      <!-- Part II: Dielectric Slab -->
      <text x="350" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">${lang === 'ar' ? 'الجزء ٢: لوح عازل' : 'Part II: Dielectric Slab'}</text>
      <rect x="290" y="65" width="120" height="10" rx="2" fill="var(--diag-primary)" />
      <rect x="290" y="75" width="120" height="60" fill="var(--diag-water)" stroke="var(--diag-accent)" stroke-width="1.6" />
      <rect x="290" y="135" width="120" height="10" rx="2" fill="var(--diag-primary)" />
      <text x="350" y="109" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--diag-accent)">ε_r</text>
      <line x1="350" y1="145" x2="350" y2="170" stroke="var(--diag-ink)" stroke-width="1.8" />
      <circle cx="350" cy="186" r="15" fill="var(--diag-fill)" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="350" y="191" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">C</text>
      `,
      'Parallel Plate Capacitor & Dielectric Slab'
    ),

  O2: () =>
    wrapDiagramSvg(
      '0 0 460 250',
      `
      <!-- Glass Prism ABC -->
      <polygon points="230,30 110,190 350,190" fill="var(--diag-glass)" stroke="var(--diag-ink)" stroke-width="2.4" />
      <text x="230" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="var(--diag-ink)">A</text>
      <text x="95" y="196" text-anchor="middle" font-size="14" font-weight="800" fill="var(--diag-ink)">C</text>
      <text x="365" y="196" text-anchor="middle" font-size="14" font-weight="800" fill="var(--diag-ink)">B</text>

      <!-- Key points: Q on AC, R on BC, S on AB -->
      <!-- AC from (230,30) to (110,190): midpoint Q = (170, 110) -->
      <!-- R on BC = (230, 190) -->
      <!-- AB from (230,30) to (350,190): midpoint S = (290, 110) -->

      <!-- Normal QO and extension OQ' (QO = OQ') -->
      <line x1="170" y1="110" x2="170" y2="238" stroke="var(--diag-muted)" stroke-width="1.4" stroke-dasharray="4 3" />
      <text x="160" y="202" font-size="12" font-weight="700" fill="var(--diag-muted)">O</text>
      <text x="158" y="244" font-size="12" font-weight="700" fill="var(--diag-muted)">Q'</text>
      <!-- Construction line Q'RS -->
      <line x1="170" y1="238" x2="230" y2="190" stroke="var(--diag-muted)" stroke-width="1.2" stroke-dasharray="3 3" />

      <!-- Incident ray P -> Q -->
      <line x1="92" y1="75" x2="170" y2="110" stroke="var(--diag-ray)" stroke-width="2.4" marker-end="url(#diagArrow)" />
      <text x="83" y="75" font-size="13" font-weight="800" fill="var(--diag-ray)">P</text>
      <!-- Extension of PQ to L -->
      <line x1="170" y1="110" x2="215" y2="130" stroke="var(--diag-ray)" stroke-width="1.5" stroke-dasharray="3 3" />

      <!-- Refracted ray Q -> R (highlighted!) -->
      <line x1="170" y1="110" x2="230" y2="190" stroke="var(--diag-primary)" stroke-width="2.8" marker-end="url(#diagArrow)" />
      <!-- Totally reflected ray R -> S (highlighted!) -->
      <line x1="230" y1="190" x2="290" y2="110" stroke="var(--diag-primary)" stroke-width="2.8" marker-end="url(#diagArrow)" />
      <!-- Exit ray S -> T -->
      <line x1="290" y1="110" x2="368" y2="75" stroke="var(--diag-ray)" stroke-width="2.4" marker-end="url(#diagArrow)" />
      <text x="377" y="75" font-size="13" font-weight="800" fill="var(--diag-ray)">T</text>
      <!-- Extension of TS back to L' -->
      <line x1="290" y1="110" x2="245" y2="130" stroke="var(--diag-ray)" stroke-width="1.5" stroke-dasharray="3 3" />

      <!-- Normals from R to AC (MR) and AB (M'R) -->
      <line x1="230" y1="190" x2="196" y2="145" stroke="var(--diag-muted)" stroke-width="1.3" stroke-dasharray="3 2" />
      <line x1="230" y1="190" x2="264" y2="145" stroke="var(--diag-muted)" stroke-width="1.3" stroke-dasharray="3 2" />
      <!-- Highlighted QL and SL' segments -->
      <line x1="170" y1="110" x2="207" y2="127" stroke="var(--diag-accent)" stroke-width="2.6" />
      <line x1="290" y1="110" x2="253" y2="127" stroke="var(--diag-accent)" stroke-width="2.6" />

      <circle cx="170" cy="110" r="3.5" fill="var(--diag-ink)" />
      <text x="155" y="114" font-size="13" font-weight="800" fill="var(--diag-ink)">Q</text>
      <circle cx="207" cy="127" r="3.2" fill="var(--diag-accent)" />
      <text x="208" y="143" font-size="12" font-weight="800" fill="var(--diag-accent)">L</text>

      <circle cx="230" cy="190" r="3.8" fill="var(--diag-ink)" />
      <text x="230" y="207" text-anchor="middle" font-size="13" font-weight="800" fill="var(--diag-ink)">R</text>

      <circle cx="290" cy="110" r="3.5" fill="var(--diag-ink)" />
      <text x="303" y="114" font-size="13" font-weight="800" fill="var(--diag-ink)">S</text>
      <circle cx="253" cy="127" r="3.2" fill="var(--diag-accent)" />
      <text x="252" y="143" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">L'</text>

      <!-- Legend strip on right -->
      <text x="452" y="138" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--diag-primary)">n₁ = QR / QL</text>
      <text x="452" y="158" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--diag-accent)">n₂ = SR / SL'</text>
      `,
      'Glass Prism Total Internal Reflection Diagram'
    ),

  O4: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Arrow object at top -->
      <line x1="105" y1="36" x2="185" y2="36" stroke="var(--diag-accent)" stroke-width="2.5" marker-end="url(#diagArrow)" />
      <text x="145" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-accent)">${lang === 'ar' ? 'السهم (بدون اختلاف منظر)' : 'Arrow (No Parallax)'}</text>

      <!-- Rays from arrow tip to watch glass & mirror -->
      <line x1="145" y1="36" x2="95" y2="155" stroke="var(--diag-ray)" stroke-width="1.8" />
      <line x1="145" y1="36" x2="195" y2="155" stroke="var(--diag-ray)" stroke-width="1.8" />

      <!-- Focal distance f_l vertical dimension -->
      <line x1="145" y1="38" x2="145" y2="178" stroke="var(--diag-primary)" stroke-width="1.6" stroke-dasharray="4 3" />
      <text x="155" y="110" font-size="13" font-weight="800" fill="var(--diag-primary)">f_ℓ</text>

      <!-- Watch glass holding liquid -->
      <path d="M 85 150 Q 145 198 205 150 Z" fill="var(--diag-water)" stroke="var(--diag-primary)" stroke-width="2.4" />
      <text x="145" y="164" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-primary)">n_ℓ</text>

      <!-- Plane mirror underneath -->
      <line x1="70" y1="184" x2="220" y2="184" stroke="var(--diag-ink)" stroke-width="2.6" />
      <line x1="80" y1="184" x2="72" y2="194" stroke="var(--diag-muted)" stroke-width="1.4" />
      <line x1="110" y1="184" x2="102" y2="194" stroke="var(--diag-muted)" stroke-width="1.4" />
      <line x1="140" y1="184" x2="132" y2="194" stroke="var(--diag-muted)" stroke-width="1.4" />
      <line x1="170" y1="184" x2="162" y2="194" stroke="var(--diag-muted)" stroke-width="1.4" />
      <line x1="200" y1="184" x2="192" y2="194" stroke="var(--diag-muted)" stroke-width="1.4" />

      <!-- Spherometer inset on right -->
      <rect x="265" y="34" width="175" height="156" rx="10" fill="var(--diag-fill)" stroke="var(--diag-muted)" stroke-dasharray="4 3" />
      <text x="352" y="54" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-ink)">${lang === 'ar' ? 'الإسفيروميتر (r = a² / 6h)' : 'Spherometer (r = a² / 6h)'}</text>
      <!-- Curved arc + chord a + sagitta h -->
      <path d="M 290 138 Q 352 104 414 138" fill="none" stroke="var(--diag-primary)" stroke-width="2.5" />
      <line x1="290" y1="138" x2="414" y2="138" stroke="var(--diag-muted)" stroke-width="1.5" stroke-dasharray="3 2" />
      <line x1="352" y1="121" x2="352" y2="138" stroke="var(--diag-accent)" stroke-width="2.2" />
      <text x="360" y="133" font-size="11.5" font-weight="800" fill="var(--diag-accent)">h</text>
      <text x="352" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-primary)">a</text>
      <text x="352" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">r (radius)</text>
      `,
      'Watch Glass & Spherometer Diagram'
    ),

  O5: (lang) =>
    wrapDiagramSvg(
      '0 0 460 205',
      `
      <!-- Principal Axis -->
      <line x1="30" y1="102" x2="430" y2="102" stroke="var(--diag-muted)" stroke-width="1.5" stroke-dasharray="5 3" />

      <!-- Convex Thin Lens at x=220 -->
      <path d="M 220 34 Q 240 102 220 170 Q 200 102 220 34 Z" fill="var(--diag-glass)" stroke="var(--diag-primary)" stroke-width="2.4" />
      <text x="220" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-primary)">${lang === 'ar' ? 'عدسة محدبة' : 'Convex Lens'}</text>

      <!-- Object Arrow at x=95 -->
      <line x1="95" y1="102" x2="95" y2="56" stroke="var(--diag-accent)" stroke-width="3" />
      <polygon points="95,48 90,59 100,59" fill="var(--diag-accent)" />
      <text x="95" y="40" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-accent)">${lang === 'ar' ? 'الجسم' : 'Object'}</text>

      <!-- Image / Screen at x=365 -->
      <line x1="365" y1="102" x2="365" y2="152" stroke="var(--diag-primary)" stroke-width="3" />
      <polygon points="365,160 360,149 370,149" fill="var(--diag-primary)" />
      <text x="365" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-primary)">${lang === 'ar' ? 'الصورة (الحائل)' : 'Image (Screen)'}</text>

      <!-- Ray 1: parallel to axis then through focus to image tip -->
      <polyline points="95,52 220,52 365,156" fill="none" stroke="var(--diag-ray)" stroke-width="1.8" />
      <!-- Ray 2: straight through optical center -->
      <line x1="95" y1="52" x2="365" y2="156" stroke="var(--diag-ray)" stroke-width="1.8" />

      <!-- Distances u and v -->
      <line x1="95" y1="185" x2="217" y2="185" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="156" y="198" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--diag-accent)">u (m)</text>
      <line x1="223" y1="185" x2="365" y2="185" stroke="var(--diag-primary)" stroke-width="2" />
      <text x="294" y="198" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--diag-primary)">v (m)</text>
      `,
      'Convex Thin Lens Ray Diagram'
    ),

  O9: (lang) =>
    wrapDiagramSvg(
      '0 0 460 225',
      `
      <!-- Left tube: First Resonance l1 = lambda/4 -->
      <text x="120" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">${lang === 'ar' ? 'الرنين الأول (ℓ₁ = λ/4)' : '1st Resonance (ℓ₁ = λ/4)'}</text>
      <!-- Tuning fork -->
      <path d="M 110 30 L 110 46 Q 120 52 130 46 L 130 30" fill="none" stroke="var(--diag-accent)" stroke-width="2.4" />
      <line x1="120" y1="49" x2="120" y2="60" stroke="var(--diag-accent)" stroke-width="2.4" />
      <!-- Tube -->
      <rect x="98" y="68" width="44" height="140" fill="none" stroke="var(--diag-ink)" stroke-width="2.2" />
      <!-- Water closed end at y=126 -->
      <rect x="99" y="126" width="42" height="81" fill="var(--diag-water)" />
      <line x1="98" y1="126" x2="142" y2="126" stroke="var(--diag-primary)" stroke-width="2.2" />
      <!-- Standing wave 1/4 -->
      <path d="M 103 68 Q 108 105 120 126" fill="none" stroke="var(--diag-ray)" stroke-width="1.8" />
      <path d="M 137 68 Q 132 105 120 126" fill="none" stroke="var(--diag-ray)" stroke-width="1.8" />
      <!-- Dimension l1 -->
      <line x1="158" y1="68" x2="158" y2="126" stroke="var(--diag-primary)" stroke-width="2" />
      <text x="172" y="102" font-size="12.5" font-weight="800" fill="var(--diag-primary)">ℓ₁</text>

      <!-- Right tube: Second Resonance l2 = 3*lambda/4 -->
      <text x="330" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">${lang === 'ar' ? 'الرنين الثاني (ℓ₂ = 3λ/4)' : '2nd Resonance (ℓ₂ = 3λ/4)'}</text>
      <path d="M 320 30 L 320 46 Q 330 52 340 46 L 340 30" fill="none" stroke="var(--diag-accent)" stroke-width="2.4" />
      <line x1="330" y1="49" x2="330" y2="60" stroke="var(--diag-accent)" stroke-width="2.4" />
      <!-- Tube -->
      <rect x="308" y="68" width="44" height="140" fill="none" stroke="var(--diag-ink)" stroke-width="2.2" />
      <!-- Water closed end at y=184 -->
      <rect x="309" y="184" width="42" height="23" fill="var(--diag-water)" />
      <line x1="308" y1="184" x2="352" y2="184" stroke="var(--diag-accent)" stroke-width="2.2" />
      <!-- Standing wave 3/4 -->
      <path d="M 313 68 Q 318 100 330 126 Q 345 155 330 184" fill="none" stroke="var(--diag-ray)" stroke-width="1.8" />
      <path d="M 347 68 Q 342 100 330 126 Q 315 155 330 184" fill="none" stroke="var(--diag-ray)" stroke-width="1.8" />
      <!-- Dimension l2 -->
      <line x1="368" y1="68" x2="368" y2="184" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="380" y="130" font-size="12.5" font-weight="800" fill="var(--diag-accent)">ℓ₂</text>
      <!-- Lambda = 2(l2 - l1) -->
      <text x="240" y="172" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-ink)">λ = 2(ℓ₂ − ℓ₁)</text>
      `,
      'Resonance Tube Sound Velocity Diagram'
    )
};

export function renderExperimentDiagram(expId, lang) {
  const fn = DIAGRAMS[expId];
  if (!fn) return '';
  return fn(lang);
}
