/* ═══════════════════════════════════════════════════
   CrisisAI — Application Logic
   ═══════════════════════════════════════════════════ */

'use strict';

// ─── STATE ───────────────────────────────────────────
const state = {
  currentCrisisType: null,
  formData: {}
};

// ─── CRISIS DEFINITIONS ───────────────────────────────
const CRISIS_TYPES = {
  revenue: {
    label: 'Revenue Shock',
    badgeClass: 'badge-revenue',
    navLabel: '💰 Revenue Shock',
    subtitle: 'Analyze your revenue drop and generate a recovery strategy',
    fields: [
      { id: 'currentRevenue', label: 'Current Monthly Revenue', type: 'currency', placeholder: '0.00', hint: 'Your average revenue before the shock', required: true },
      { id: 'revenueDrop', label: 'Revenue Drop Percentage', type: 'percent', placeholder: '30', hint: 'How much revenue has declined (e.g., 30 for 30%)', required: true, max: 100 },
      { id: 'monthlyCosts', label: 'Total Monthly Costs', type: 'currency', placeholder: '0.00', hint: 'Fixed + variable costs combined', required: true },
      { id: 'cashReserves', label: 'Available Cash Reserves', type: 'currency', placeholder: '0.00', hint: 'Total liquid cash available right now', required: true },
      { id: 'industry', label: 'Industry Type', type: 'select', required: true, options: ['Select your industry', 'SaaS / Technology', 'Retail / E-commerce', 'Manufacturing', 'Healthcare', 'Finance / Fintech', 'Hospitality / Tourism', 'Education', 'Real Estate', 'Media / Entertainment', 'Food & Beverage', 'Other'] }
    ]
  },
  competitive: {
    label: 'Competitive Threat',
    badgeClass: 'badge-competitive',
    navLabel: '⚔️ Competitive Threat',
    subtitle: 'Understand your competitive vulnerability and build your defense',
    fields: [
      { id: 'marketShare', label: 'Current Market Share', type: 'percent', placeholder: '15', hint: 'Your estimated percentage of the total market', required: true, max: 100 },
      { id: 'priceDiff', label: 'Competitor Price Difference', type: 'percent', placeholder: '20', hint: 'How much cheaper/pricier competitors are (negative = cheaper competitor)', required: true, max: 500 },
      { id: 'priceDir', label: 'Competitor Price Direction', type: 'select', required: true, options: ['Select direction', 'Competitor is CHEAPER than us', 'Competitor is MORE EXPENSIVE than us'] },
      { id: 'customerChurn', label: 'Customer Churn Rate', type: 'percent', placeholder: '8', hint: 'Monthly percentage of customers leaving', required: true, max: 100 },
      { id: 'marketingBudget', label: 'Current Monthly Marketing Budget', type: 'currency', placeholder: '0.00', hint: 'Total spend on marketing per month', required: true },
      { id: 'industry', label: 'Industry Type', type: 'select', required: true, options: ['Select your industry', 'SaaS / Technology', 'Retail / E-commerce', 'Manufacturing', 'Healthcare', 'Finance / Fintech', 'Hospitality / Tourism', 'Education', 'Real Estate', 'Media / Entertainment', 'Food & Beverage', 'Other'] }
    ]
  },
  hr: {
    label: 'HR Disruption',
    badgeClass: 'badge-hr',
    navLabel: '👥 HR Disruption',
    subtitle: 'Quantify attrition impact and stabilize your workforce',
    fields: [
      { id: 'totalEmployees', label: 'Total Employees', type: 'number', placeholder: '50', hint: 'Current headcount across all departments', required: true },
      { id: 'attritionRate', label: 'Annual Attrition Rate', type: 'percent', placeholder: '25', hint: 'Percentage of employees leaving per year', required: true, max: 100 },
      { id: 'avgSalary', label: 'Average Annual Salary per Employee', type: 'currency', placeholder: '0.00', hint: 'Mean annual compensation (salary + benefits)', required: true },
      { id: 'revenuePerEmployee', label: 'Annual Revenue per Employee', type: 'currency', placeholder: '0.00', hint: 'Total revenue ÷ total employees', required: true },
      { id: 'department', label: 'Most Affected Department', type: 'select', required: false, options: ['Select department (optional)', 'Engineering / Tech', 'Sales', 'Customer Support', 'Marketing', 'Operations', 'Finance', 'HR / People', 'C-Suite / Leadership', 'Multiple / All Departments'] }
    ]
  },
  marketing: {
    label: 'Marketing Failure',
    badgeClass: 'badge-marketing',
    navLabel: '📢 Marketing Failure',
    subtitle: 'Diagnose campaign failure and rebuild your marketing ROI',
    fields: [
      { id: 'campaignBudget', label: 'Total Campaign Budget Spent', type: 'currency', placeholder: '0.00', hint: 'Total money spent on the failed campaign', required: true },
      { id: 'leadsGenerated', label: 'Total Leads Generated', type: 'number', placeholder: '500', hint: 'Number of leads or prospects attracted', required: true },
      { id: 'conversionRate', label: 'Lead Conversion Rate', type: 'percent', placeholder: '2', hint: 'Percentage of leads that became paying customers', required: true, max: 100 },
      { id: 'cpa', label: 'Actual Cost per Acquisition (CPA)', type: 'currency', placeholder: '0.00', hint: 'What you paid per acquired customer on average', required: true },
      { id: 'targetAudience', label: 'Target Audience Description', type: 'text', placeholder: 'e.g. B2B SaaS founders aged 30-50 in North America', hint: 'Briefly describe who you were targeting', required: true }
    ]
  },
  multidomain: {
    label: 'Multi-Domain Crisis',
    badgeClass: 'badge-multidomain',
    navLabel: '⚡ Multi-Domain Crisis',
    subtitle: 'Full organizational crisis — get a 30-60-90 day integrated war plan',
    fields: [
      { id: 'monthlyRevenue', label: 'Current Monthly Revenue', type: 'currency', placeholder: '0.00', hint: 'Revenue before the crisis', required: true },
      { id: 'monthlyCosts', label: 'Total Monthly Operating Costs', type: 'currency', placeholder: '0.00', hint: 'All costs: salaries, rent, ops, etc.', required: true },
      { id: 'revenueDrop', label: 'Revenue Drop Percentage', type: 'percent', placeholder: '35', hint: 'How much revenue has dropped', required: true, max: 100 },
      { id: 'attritionRate', label: 'Employee Attrition Rate', type: 'percent', placeholder: '20', hint: 'Annual employee turnover rate', required: true, max: 100 },
      { id: 'marketingBudget', label: 'Current Monthly Marketing Budget', type: 'currency', placeholder: '0.00', hint: 'Current total marketing spend per month', required: true },
      { id: 'cashReserves', label: 'Available Cash Reserves', type: 'currency', placeholder: '0.00', hint: 'Total liquid cash reserves available', required: true }
    ]
  }
};

// ─── ROUTER ──────────────────────────────────────────
function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.setAttribute('aria-hidden', 'true');
  });
  const el = document.getElementById('view-' + viewId);
  if (el) {
    el.style.display = 'block';
    el.classList.add('active');
    el.removeAttribute('aria-hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Trigger gauge animation AFTER results render
  if (viewId === 'results') {
    setTimeout(() => {
      const fill = document.querySelector('.severity-gauge-fill');
      if (fill) fill.style.width = fill.dataset.target;
    }, 100);
  }
}

// ─── FORM BUILDER ────────────────────────────────────
function buildForm(type) {
  const def = CRISIS_TYPES[type];
  if (!def) return;

  state.currentCrisisType = type;

  // Update nav
  document.getElementById('nav-crisis-badge').textContent = def.navLabel;
  document.getElementById('nav-home-btn').style.display = 'flex';

  // Update form header
  document.getElementById('form-type-badge').textContent = def.label;
  document.getElementById('form-type-badge').className = 'form-type-badge ' + def.badgeClass;
  document.getElementById('form-title').textContent = 'Enter ' + def.label + ' Data';
  document.getElementById('form-subtitle').textContent = def.subtitle;

  // Build fields
  const container = document.getElementById('form-fields');
  container.innerHTML = '';

  def.fields.forEach(field => {
    const group = document.createElement('div');
    group.className = 'field-group';
    group.innerHTML = buildField(field);
    container.appendChild(group);
  });

  // Show the inline form and smoothly scroll to it
  const section = document.getElementById('inline-form-section');
  section.style.display = 'block';
  // Slight delay so the DOM reflows before scroll
  setTimeout(() => {
    document.getElementById('form-anchor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 30);
}

function buildField(f) {
  const req = f.required ? '<span aria-hidden="true">*</span>' : '';
  const hintHtml = f.hint ? `<span class="field-hint">${f.hint}</span>` : '';
  const errHtml = `<span class="field-error" id="err-${f.id}">This field is required</span>`;

  if (f.type === 'select') {
    const opts = f.options.map((o, i) => `<option value="${i === 0 ? '' : o}"${i === 0 ? ' disabled selected' : ''}>${o}</option>`).join('');
    return `
      <label class="field-label" for="${f.id}">${f.label}${req}</label>
      ${hintHtml}
      <div class="field-select-wrapper">
        <select class="field-select" id="${f.id}" name="${f.id}" ${f.required ? 'required' : ''}>
          ${opts}
        </select>
      </div>
      ${errHtml}`;
  }

  if (f.type === 'currency') {
    return `
      <label class="field-label" for="${f.id}">${f.label}${req}</label>
      ${hintHtml}
      <div class="field-prefix-wrapper">
        <span class="field-prefix">₹</span>
        <input class="field-input" id="${f.id}" name="${f.id}" type="number" min="0" step="any" placeholder="${f.placeholder}" ${f.required ? 'required' : ''} inputmode="decimal" />
      </div>
      ${errHtml}`;
  }

  if (f.type === 'percent') {
    return `
      <label class="field-label" for="${f.id}">${f.label}${req}</label>
      ${hintHtml}
      <div class="field-suffix-wrapper">
        <input class="field-input" id="${f.id}" name="${f.id}" type="number" min="0" max="${f.max || 100}" step="any" placeholder="${f.placeholder}" ${f.required ? 'required' : ''} inputmode="decimal" />
        <span class="field-suffix">%</span>
      </div>
      ${errHtml}`;
  }

  if (f.type === 'number') {
    return `
      <label class="field-label" for="${f.id}">${f.label}${req}</label>
      ${hintHtml}
      <input class="field-input" id="${f.id}" name="${f.id}" type="number" min="0" step="1" placeholder="${f.placeholder}" ${f.required ? 'required' : ''} inputmode="numeric" />
      ${errHtml}`;
  }

  // text
  return `
    <label class="field-label" for="${f.id}">${f.label}${req}</label>
    ${hintHtml}
    <input class="field-input" id="${f.id}" name="${f.id}" type="text" placeholder="${f.placeholder}" ${f.required ? 'required' : ''} />
    ${errHtml}`;
}

// ─── FORM VALIDATION ─────────────────────────────────
function validateForm() {
  const def = CRISIS_TYPES[state.currentCrisisType];
  let valid = true;
  const data = {};

  def.fields.forEach(f => {
    const el = document.getElementById(f.id);
    const errEl = document.getElementById('err-' + f.id);
    if (!el) return;

    const val = el.value.trim();

    el.classList.remove('error');
    if (errEl) errEl.classList.remove('visible');

    if (f.required && !val) {
      el.classList.add('error');
      if (errEl) { errEl.textContent = 'This field is required.'; errEl.classList.add('visible'); }
      valid = false;
      return;
    }

    if ((f.type === 'currency' || f.type === 'number' || f.type === 'percent') && val !== '') {
      const num = parseFloat(val);
      if (isNaN(num) || num < 0) {
        el.classList.add('error');
        if (errEl) { errEl.textContent = 'Please enter a valid positive number.'; errEl.classList.add('visible'); }
        valid = false;
        return;
      }
    }

    data[f.id] = f.type === 'currency' || f.type === 'number' || f.type === 'percent' ? parseFloat(val) || 0 : val;
  });

  return { valid, data };
}

// ─── UTILITY HELPERS ─────────────────────────────────
function fmt(n, decimals = 0) {
  if (isNaN(n) || !isFinite(n)) return '0';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
function fmtCurrency(n) {
  if (n >= 1_00_00_000) return '₹' + fmt(n / 1_00_00_000, 1) + 'Cr';
  if (n >= 1_00_000) return '₹' + fmt(n / 1_00_000, 1) + 'L';
  if (n >= 1_000) return '₹' + fmt(n / 1_000, 1) + 'K';
  return '₹' + fmt(n, 0);
}
function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }
function scoreColor(score) {
  if (score >= 80) return { text: 'clr-red', gauge: '#EF4444', label: 'Critical' };
  if (score >= 60) return { text: 'clr-amber', gauge: '#F59E0B', label: 'High Risk' };
  if (score >= 40) return { text: 'clr-indigo', gauge: '#818CF8', label: 'Moderate' };
  return { text: 'clr-green', gauge: '#10B981', label: 'Manageable' };
}

// ─── AI ANALYSIS ENGINES ─────────────────────────────

function analyzeRevenue(d) {
  const newRevenue = d.currentRevenue * (1 - d.revenueDrop / 100);
  const monthlyLoss = d.currentRevenue - newRevenue;
  const monthlyShortfall = d.monthlyCosts - newRevenue;
  const cashRunway = monthlyShortfall > 0 ? d.cashReserves / monthlyShortfall : 99;
  const displayRunway = cashRunway > 99 ? '99+' : fmt(cashRunway, 1);
  const severity = clamp(Math.round((d.revenueDrop * 0.5) + (monthlyShortfall > 0 ? 30 : 0) + (cashRunway < 6 ? 20 : 0)), 5, 95);
  const { text: scoreText, gauge, label: riskLabel } = scoreColor(severity);

  const costCutTarget = Math.max(0, monthlyShortfall * 0.5);
  const revRecoveryTarget = monthlyLoss * 0.4;

  const industryTips = {
    'SaaS / Technology': ['Implement usage-based pricing tiers', 'Expand to new geographies with low CAC', 'Launch a freemium tier to grow pipeline'],
    'Retail / E-commerce': ['Flash sales + loyalty perks to existing customers', 'Shift ad budget to high-ROAS channels', 'Introduce subscription or bundle offers'],
    'Manufacturing': ['Renegotiate supplier contracts immediately', 'Focus production on highest-margin SKUs', 'Explore OEM partnerships'],
    'default': ['Identify top 20% customers generating 80% revenue', 'Introduce flexible payment plans', 'Cross-sell complementary services to existing base']
  };
  const tips = industryTips[d.industry] || industryTips['default'];

  return {
    severity,
    riskLabel,
    gauge,
    scoreText,
    metrics: [
      { icon: '📉', value: fmtCurrency(monthlyLoss), label: 'Monthly Revenue Loss', color: 'clr-red' },
      { icon: '⏳', value: displayRunway + ' mo', label: 'Cash Runway', color: cashRunway < 3 ? 'clr-red' : cashRunway < 6 ? 'clr-amber' : 'clr-green' },
      { icon: '💰', value: fmtCurrency(newRevenue), label: 'Current Net Revenue', color: 'clr-amber' },
      { icon: '🎯', value: fmtCurrency(d.currentRevenue), label: 'Revenue Recovery Target', color: 'clr-indigo' }
    ]
  };
}

function analyzeCompetitive(d) {
  const competitorCheaper = (d.priceDir || '').toLowerCase().includes('cheaper');
  const pricePressure = competitorCheaper ? d.priceDiff : -d.priceDiff;
  const churnImpact = d.marketShare * (d.customerChurn / 100);
  const projectedShareLoss = clamp(churnImpact * 6, 0, d.marketShare * 0.6);
  const vulnerabilityScore = clamp(
    Math.round((d.customerChurn * 1.5) + (competitorCheaper ? d.priceDiff * 0.4 : d.priceDiff * 0.15) + ((100 - d.marketShare) * 0.1)),
    5, 95
  );
  const { text: scoreText, gauge, label: riskLabel } = scoreColor(vulnerabilityScore);
  const retentionBudget = Math.round(d.marketingBudget * 0.45);
  const acquisitionBudget = Math.round(d.marketingBudget * 0.35);
  const brandBudget = d.marketingBudget - retentionBudget - acquisitionBudget;

  return {
    severity: vulnerabilityScore,
    riskLabel,
    gauge,
    scoreText,
    metrics: [
      { icon: '📊', value: fmt(d.marketShare, 1) + '%', label: 'Current Market Share', color: 'clr-cyan' },
      { icon: '🔻', value: fmt(projectedShareLoss, 1) + '%', label: 'Projected Share Loss (6mo)', color: 'clr-red' },
      { icon: '💸', value: fmt(d.customerChurn, 1) + '%', label: 'Monthly Churn Rate', color: 'clr-amber' },
      { icon: '⚔️', value: vulnerabilityScore + '/100', label: 'Vulnerability Score', color: scoreText }
    ]
  };
}

function analyzeHR(d) {
  const leavingPerYear = Math.round((d.attritionRate / 100) * d.totalEmployees);
  const replacementCostPerPerson = d.avgSalary * 0.5;
  const totalAttritionCost = leavingPerYear * replacementCostPerPerson;
  const productivityLossPct = clamp((d.attritionRate / 100) * 0.4, 0, 0.5);
  const productivityLoss = d.totalEmployees * d.revenuePerEmployee * productivityLossPct / 12;
  const hrSeverity = clamp(Math.round(d.attritionRate * 1.5 + (leavingPerYear > 10 ? 20 : 5)), 5, 95);
  const { text: scoreText, gauge, label: riskLabel } = scoreColor(hrSeverity);
  const dept = d.department && !d.department.includes('optional') ? d.department : 'the affected departments';

  return {
    severity: hrSeverity,
    riskLabel,
    gauge,
    scoreText,
    metrics: [
      { icon: '🚶', value: leavingPerYear + ' people', label: 'Estimated Annual Departures', color: 'clr-rose' },
      { icon: '💸', value: fmtCurrency(totalAttritionCost), label: 'Annual Attrition Cost', color: 'clr-red' },
      { icon: '📉', value: fmt(productivityLossPct * 100, 0) + '%', label: 'Productivity Loss', color: 'clr-amber' },
      { icon: '👷', value: fmtCurrency(productivityLoss) + '/mo', label: 'Revenue Impact / Month', color: 'clr-indigo' }
    ]
  };
}

function analyzeMarketing(d) {
  const actualConversions = Math.round(d.leadsGenerated * (d.conversionRate / 100));
  const revenueGenerated = actualConversions > 0 ? d.campaignBudget / d.cpa * d.cpa : 0;
  const costPerLead = d.leadsGenerated > 0 ? d.campaignBudget / d.leadsGenerated : d.campaignBudget;
  const idealCPA = d.cpa * 0.5;
  const budgetWaste = clamp(d.campaignBudget * (1 - (d.conversionRate / 10)), 0, d.campaignBudget * 0.9);
  const roiScore = actualConversions > 0 ? clamp(Math.round(100 - (d.cpa / (d.campaignBudget / Math.max(actualConversions, 1))) * 50), 0, 100) : 20;
  const failureSeverity = clamp(Math.round(100 - roiScore * 0.7 - (d.conversionRate * 2)), 5, 95);
  const { text: scoreText, gauge, label: riskLabel } = scoreColor(failureSeverity);

  const funnelIssue = d.leadsGenerated > 0 && d.conversionRate < 2
    ? 'Low conversion rate suggests a weak offer, poor follow-up sequence, or audience-message mismatch.'
    : d.leadsGenerated === 0
      ? 'Zero leads generated indicates a targeting or channel distribution failure before the funnel even began.'
      : d.cpa > d.campaignBudget / Math.max(actualConversions, 1) * 1.5
        ? 'High CPA relative to budget suggests poor channel efficiency or targeting precision.'
        : 'Moderate funnel performance — audience alignment and creative refresh are priority improvements.';

  return {
    severity: failureSeverity,
    riskLabel,
    gauge,
    scoreText,
    metrics: [
      { icon: '🎯', value: fmt(actualConversions), label: 'Actual Conversions', color: 'clr-amber' },
      { icon: '💸', value: fmtCurrency(costPerLead), label: 'Cost per Lead', color: 'clr-red' },
      { icon: '📉', value: fmtCurrency(budgetWaste), label: 'Estimated Budget Wasted', color: 'clr-rose' },
      { icon: '✅', value: fmtCurrency(idealCPA), label: 'Target CPA to Hit', color: 'clr-green' }
    ]
  };
}

function analyzeMultiDomain(d) {
  const newRevenue = d.monthlyRevenue * (1 - d.revenueDrop / 100);
  const monthlyShortfall = d.monthlyCosts - newRevenue;
  const cashRunway = monthlyShortfall > 0 ? d.cashReserves / monthlyShortfall : 99;
  const displayRunway = cashRunway > 99 ? '99+' : fmt(cashRunway, 1);

  const financialStress = clamp(Math.round((d.revenueDrop * 0.6) + (monthlyShortfall > 0 ? 30 : 0) + (cashRunway < 3 ? 20 : 0)), 5, 95);
  const hrRisk = clamp(Math.round(d.attritionRate * 1.8), 5, 95);
  const mktgEfficiency = clamp(Math.round(60 - (d.marketingBudget / Math.max(d.monthlyRevenue, 1) * 100)), 5, 95);
  const overallSeverity = clamp(Math.round(financialStress * 0.45 + hrRisk * 0.3 + mktgEfficiency * 0.25), 5, 95);
  const { text: scoreText, gauge, label: riskLabel } = scoreColor(overallSeverity);

  return {
    severity: overallSeverity,
    riskLabel,
    gauge,
    scoreText,
    metrics: [
      { icon: '🔥', value: financialStress + '/100', label: 'Financial Stress Score', color: financialStress > 70 ? 'clr-red' : 'clr-amber' },
      { icon: '👥', value: hrRisk + '/100', label: 'HR Instability Risk', color: hrRisk > 70 ? 'clr-red' : 'clr-amber' },
      { icon: '📢', value: mktgEfficiency + '/100', label: 'Marketing Efficiency Risk', color: mktgEfficiency > 60 ? 'clr-amber' : 'clr-green' },
      { icon: '⏳', value: displayRunway + ' mo', label: 'Cash Runway Estimate', color: parseFloat(displayRunway) < 3 ? 'clr-red' : parseFloat(displayRunway) < 6 ? 'clr-amber' : 'clr-green' }
    ]
  };
}

// ─── RESULTS RENDERER ────────────────────────────────
function renderResults(type, result) {
  const def = CRISIS_TYPES[type];
  const container = document.getElementById('results-container');

  // Animate metric cards sequentially
  const strategyCardDelay = (i) => `animation-delay: ${0.1 + i * 0.07}s`;

  container.innerHTML = `
    <!-- Header -->
    <div class="results-header">
      <div class="results-type-badge ${def.badgeClass}">${def.label}</div>
      <h1 class="results-title">AI Analysis Complete</h1>
      <p class="results-subtitle">Based on your inputs, here is your strategic response plan</p>
    </div>

    <!-- Severity Gauge -->
    <div class="severity-section">
      <div class="severity-label">Overall Crisis Severity Score</div>
      <div class="severity-gauge-track">
        <div class="severity-gauge-fill" data-target="${result.severity}%" style="background: ${result.gauge}; width: 0%;"></div>
      </div>
      <div class="severity-score ${result.scoreText}">${result.severity}<span style="font-size:1.2rem;font-weight:600;">/100</span></div>
      <div class="severity-descriptor">${result.riskLabel} — ${getSeverityDesc(result.severity)}</div>
    </div>

    <!-- Key Metrics -->
    <div class="metrics-grid">
      ${result.metrics.map((m, i) => `
        <div class="metric-card" style="animation-delay: ${0.08 + i * 0.06}s">
          <div class="metric-icon">${m.icon}</div>
          <div class="metric-value ${m.color}">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Strategies -->
    <div class="strategies-section">
      <div class="strategies-title">🧠 Strategic Recommendations</div>
      <div class="strategies-grid">
        ${result.strategies.map((s, i) => `
          <div class="strategy-card" style="${strategyCardDelay(i)}">
            <div class="strategy-card-head">
              <span class="strategy-card-icon">${s.icon}</span>
              <span class="strategy-card-title">${s.title}</span>
              <span class="ai-badge" style="margin-left:auto; font-size:0.55rem; padding: 0.15rem 0.4rem;">AI-Generated</span>
            </div>
            <div class="strategy-card-body">
              <ul>
                ${s.items.map(item => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Action Plan -->
    <div class="plan-section">
      <div class="strategies-title">🗓️ ${getPlanLabel(type)}</div>
      <div class="plan-days">
        <div class="plan-day-card plan-day-1">
          <div class="plan-day-label">Days 1–30 <span class="ai-badge" style="font-size:0.5rem; opacity:0.7;">AI-Generated</span></div>
          <div class="plan-day-title">${result.plan.day30.title}</div>
          <ul class="plan-day-items">
            ${result.plan.day30.items.map(i => `<li>${i}</li>`).join('')}
          </ul>
        </div>
        <div class="plan-day-card plan-day-2">
          <div class="plan-day-label">Days 31–60 <span class="ai-badge" style="font-size:0.5rem; opacity:0.7;">AI-Generated</span></div>
          <div class="plan-day-title">${result.plan.day60.title}</div>
          <ul class="plan-day-items">
            ${result.plan.day60.items.map(i => `<li>${i}</li>`).join('')}
          </ul>
        </div>
        <div class="plan-day-card plan-day-3">
          <div class="plan-day-label">Days 61–90 <span class="ai-badge" style="font-size:0.5rem; opacity:0.7;">AI-Generated</span></div>
          <div class="plan-day-title">${result.plan.day90.title}</div>
          <ul class="plan-day-items">
            ${result.plan.day90.items.map(i => `<li>${i}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  `;

  showView('results');
}

function getSeverityDesc(score) {
  if (score >= 80) return 'Immediate executive-level intervention required. All resources must be mobilized.';
  if (score >= 60) return 'Significant action needed within 2 weeks. Prioritize top strategies now.';
  if (score >= 40) return 'Manageable with structured response. Implement the action plan systematically.';
  return 'Early-stage challenge. Proactive response will prevent escalation.';
}

function getPlanLabel(type) {
  if (type === 'hr') return '60-Day HR Stabilization Roadmap';
  if (type === 'multidomain') return '30-60-90 Day Integrated War Plan';
  return '90-Day Action Plan';
}

/**
 * Real AI Analysis using Gemini 1.5 Flash (Hybrid Approach)
 */
async function generateAIAnalysis(type, data, mathResults) {
  const prompt = getAnalysisPrompt(type, data, mathResults);

  try {

    // 🔐 Call backend proxy (OpenAI) instead of Gemini directly
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Backend Gemini Error:", errText);
      throw new Error(`Backend request failed: ${response.status}`);
    }

    const aiResults = await response.json();

    if (!aiResults || typeof aiResults !== "object") {
      console.error("Invalid AI response format:", aiResults);
      throw new Error("Invalid AI response");
    }

    return {
      ...mathResults,
      strategies: Array.isArray(aiResults.strategies) ? aiResults.strategies : [],
      plan: aiResults.plan || getEmptyPlan()
    };

  } catch (e) {
    console.error("AI Analysis Exception:", e);

    if (typeof showToast === "function") {
      showToast("AI Model API Error. Falling back to local Math Engine.", "error");
    }

    return {
      ...mathResults,
      strategies: [],
      plan: getEmptyPlan()
    };
  }
}
function getAnalysisPrompt(type, data, mathResults) {
  const crisis = CRISIS_TYPES[type];
  const metricsStr = (mathResults.metrics || [])
    .map(m => `${m.label}: ${m.value}`)
    .join("\n");

  const inputsStr = Object.entries(data || {})
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  return `
You are an expert turnaround strategist and FP&A analyst.

The user is facing a business crisis of type: "${crisis?.label || type}".

Structured inputs:
${inputsStr}

Pre-computed quantitative metrics from a local math engine:
${metricsStr}

Using ONLY the information above, return a concise JSON object with this exact shape:
{
  "strategies": [
    {
      "icon": "emoji",
      "title": "Short, action-oriented title",
      "items": ["bullet point 1", "bullet point 2", "bullet point 3"]
    }
  ],
  "plan": {
    "day30": { "title": "Phase name", "items": ["step 1", "step 2", "step 3"] },
    "day60": { "title": "Phase name", "items": ["step 1", "step 2", "step 3"] },
    "day90": { "title": "Phase name", "items": ["step 1", "step 2", "step 3"] }
  }
}

Do NOT include any markdown, commentary, or explanation — respond with pure JSON only.
`.trim();
}

function getEmptyPlan() {
  return {
    day30: { title: 'First 30 Days', items: [] },
    day60: { title: 'Days 31–60', items: [] },
    day90: { title: 'Days 61–90', items: [] }
  };
}

// ─── DAILY LIMIT CHECK ───────────────────────────────
async function ensureWithinDailyLimit() {
  const user = auth && auth.currentUser;
  if (!user) {
    showToast('You must be signed in to run an analysis.', 'error');
    return false;
  }

  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(start);
    end.setDate(start.getDate() + 1);

    const startTs = firebase.firestore.Timestamp.fromDate(start);
    const endTs = firebase.firestore.Timestamp.fromDate(end);

    const snap = await db.collection('users').doc(user.uid)
      .collection('analyses')
      .where('createdAt', '>=', startTs)
      .where('createdAt', '<', endTs)
      .get();

    if (snap.size >= 15) {
      const tomorrow = end;
      const dateStr = tomorrow.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      showToast(`Your daily limit of 15 analyses has been reached. Please try again after 12:00 AM on ${dateStr}.`, 'error');
      return false;
    }

    return true;
  } catch (e) {
    console.warn('Daily limit check failed:', e.message);
    // On failure, be safe and block to avoid abuse
    showToast('Unable to verify daily limit. Please try again later.', 'error');
    return false;
  }
}

// ─── FORM SUBMIT HANDLER ─────────────────────────────
async function handleFormSubmit(e) {
  e.preventDefault();
  const { valid, data } = validateForm();
  if (!valid) {
    showToast('Please fix the highlighted fields and try again.', 'error');
    return;
  }

  // Enforce per-account daily limit
  const withinLimit = await ensureWithinDailyLimit();
  if (!withinLimit) {
    if (btn) btn.classList.remove('loading');
    if (btn) btn.disabled = false;
    if (btnText) btnText.textContent = 'Generate AI Analysis';
    return;
  }

  state.formData = data;
  const btn = document.getElementById('analyze-btn');
  const btnText = btn ? btn.querySelector('.btn-text') : null;

  if (btn) btn.classList.add('loading');
  if (btn) btn.disabled = true;
  if (btnText) btnText.textContent = 'AI is analyzing...';

  try {
    // 1. RUN LOCAL MATH ENGINE FIRST (Deterministic)
    let mathResults;
    switch (state.currentCrisisType) {
      case 'revenue': mathResults = analyzeRevenue(data); break;
      case 'competitive': mathResults = analyzeCompetitive(data); break;
      case 'hr': mathResults = analyzeHR(data); break;
      case 'marketing': mathResults = analyzeMarketing(data); break;
      case 'multidomain': mathResults = analyzeMultiDomain(data); break;
      default: throw new Error('Unknown crisis type');
    }

    // 2. CALL AI FOR STRATEGY (Hybrid)
    const finalResult = await generateAIAnalysis(state.currentCrisisType, data, mathResults);

    if (finalResult) {
      renderResults(state.currentCrisisType, finalResult);
      // Save to Firestore in background
      saveAnalysisToFirestore(state.currentCrisisType, data, finalResult);
    } else {
      showToast('Something went wrong. Please try again.', 'error');
    }
  } catch (e) {
    console.error('Submit Error:', e);
    showToast('Analysis failed. Please try again.', 'error');
  } finally {
    if (btn) btn.classList.remove('loading');
    if (btn) btn.disabled = false;
    if (btnText) btnText.textContent = 'Generate AI Analysis';
  }
}

// ─── TOAST ───────────────────────────────────────────
let toastTimeout;
function showToast(msg, type) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'toast' + (type === 'error' ? ' error' : '');
  clearTimeout(toastTimeout);
  setTimeout(() => toast.classList.add('show'), 10);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3800);
}

// ─── INIT ────────────────────────────────────────────
function init() {
  // Crisis card clicks
  document.querySelectorAll('.crisis-card').forEach(card => {
    card.addEventListener('click', () => buildForm(card.dataset.type));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buildForm(card.dataset.type); }
    });
  });

  // Form submit
  document.getElementById('crisis-form').addEventListener('submit', handleFormSubmit);

  // Nav home
  document.getElementById('nav-home-btn').addEventListener('click', goHome);
  document.getElementById('nav-logo-link').addEventListener('click', (e) => {
    const home = document.getElementById('view-home');
    if (!home.classList.contains('active')) { e.preventDefault(); goHome(); }
  });

  // Start over
  document.getElementById('start-over-btn').addEventListener('click', goHome);

  // Print / download
  document.getElementById('print-btn').addEventListener('click', () => {
    showToast('Preparing report for download…');
    setTimeout(() => window.print(), 400);
  });

  // Clear errors on input
  document.addEventListener('input', (e) => {
    if (e.target.matches('.field-input, .field-select')) {
      e.target.classList.remove('error');
      const errEl = document.getElementById('err-' + e.target.id);
      if (errEl) errEl.classList.remove('visible');
    }
  });
}

function goHome() {
  state.currentCrisisType = null;
  state.formData = {};
  document.getElementById('nav-crisis-badge').textContent = '';
  document.getElementById('nav-home-btn').style.display = 'none';
  document.getElementById('crisis-form').reset();
  document.getElementById('results-container').innerHTML = '';
  // Hide the inline form section
  const section = document.getElementById('inline-form-section');
  if (section) section.style.display = 'none';
  showView('home');
}

document.addEventListener('DOMContentLoaded', () => {
  init();
  initAuthSwitchButtons();
});

// ─── AUTH SWITCH BUTTONS (inside modal) ──────────────
function initAuthSwitchButtons() {
  const s2s = document.getElementById('switch-to-signup');
  const s2l = document.getElementById('switch-to-login');
  if (s2s) s2s.addEventListener('click', () => {
    document.getElementById('auth-tab-signup').click();
  });
  if (s2l) s2l.addEventListener('click', () => {
    document.getElementById('auth-tab-login').click();
  });
}

// ─── FIRESTORE: SAVE ANALYSIS ────────────────────────
async function saveAnalysisToFirestore(type, inputs, result) {
  try {
    const user = auth.currentUser;
    if (!user) return;
    await db.collection('users').doc(user.uid).collection('analyses').add({
      type,
      inputs,
      severity: result.severity,
      riskLabel: result.riskLabel,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {
    console.warn('Firestore save failed:', e.message);
  }
}

// ─── FIRESTORE: LOAD HISTORY ─────────────────────────
async function loadHistory() {
  try {
    const user = auth.currentUser;
    if (!user) return;
    const snap = await db.collection('users').doc(user.uid)
      .collection('analyses')
      .orderBy('createdAt', 'desc')
      .limit(8)
      .get();

    if (snap.empty) return;

    const section = document.getElementById('history-section');
    const list = document.getElementById('history-list');
    if (!section || !list) return;

    list.innerHTML = '';
    snap.forEach(doc => {
      const d = doc.data();
      const def = CRISIS_TYPES[d.type];
      if (!def) return;
      const date = d.createdAt ? d.createdAt.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';
      const { text: scoreText } = scoreColor(d.severity || 0);
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-item-badge ${def.badgeClass}">${def.label}</div>
        <div class="history-item-score ${scoreText}">${d.severity || '–'}<span style="font-size:0.65rem">/100</span></div>
        <div class="history-item-risk">${d.riskLabel || ''}</div>
        <div class="history-item-date">${date}</div>
      `;
      // Clicking a history item re-runs the same analysis
      item.addEventListener('click', () => {
        if (d.inputs && d.type) {
          buildForm(d.type);
          setTimeout(() => {
            // Pre-fill inputs
            Object.entries(d.inputs).forEach(([key, val]) => {
              const el = document.getElementById(key);
              if (el) el.value = val;
            });
          }, 80);
        }
      });
      list.appendChild(item);
    });

    section.style.display = 'block';

    // Clear history button
    const clearBtn = document.getElementById('history-clear-btn');
    if (clearBtn) {
      clearBtn.onclick = async () => {
        const batch = db.batch();
        snap.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
        section.style.display = 'none';
        showToast('History cleared.');
      };
    }
  } catch (e) {
    console.warn('History load failed:', e.message);
  }
}

// ─── AUTH HOOKS (called by auth.js) ──────────────────
function onUserLogin(user) {
  loadHistory();
}
function onUserLogout() {
  const section = document.getElementById('history-section');
  if (section) section.style.display = 'none';
  goHome();
}
