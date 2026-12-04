import type { BloodPressureReading, HeadacheEpisode, MedicationDose } from '../db/repository.ts';
import { BP_CATEGORY_INFO, BP_DISCLAIMER, bpCategory } from './bloodPressure.ts';

/**
 * Doctor report (Report tab). Pure functions: summary numbers and the PDF's HTML.
 * Kept free of React Native imports so it can be unit-tested with Node.
 */

export type ReportInclude = { headaches: boolean; bloodPressure: boolean; medications: boolean };

export type ReportInput = {
  from: Date;
  to: Date; // exclusive
  episodes: HeadacheEpisode[];
  readings: BloodPressureReading[];
  medications: Map<number, MedicationDose[]>;
  include: ReportInclude;
};

const localDay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

export function summarize(input: Pick<ReportInput, 'episodes' | 'readings' | 'medications'>) {
  const { episodes, readings, medications } = input;
  const headacheDays = new Set(episodes.map((e) => localDay(e.startedAt))).size;
  const avgIntensity = episodes.length ? episodes.reduce((s, e) => s + e.intensity, 0) / episodes.length : null;
  const severeEpisodes = episodes.filter((e) => e.intensity >= 7).length;

  const medicationDays = new Set(
    episodes.filter((e) => (medications.get(e.id) ?? []).length > 0).map((e) => localDay(e.startedAt)),
  ).size;

  const triggerCounts = new Map<string, number>();
  for (const e of episodes) for (const t of e.triggers) triggerCounts.set(t, (triggerCounts.get(t) ?? 0) + 1);
  const topTriggers = [...triggerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const avgBp = readings.length
    ? {
        systolic: Math.round(readings.reduce((s, r) => s + r.systolic, 0) / readings.length),
        diastolic: Math.round(readings.reduce((s, r) => s + r.diastolic, 0) / readings.length),
      }
    : null;

  return {
    headacheDays,
    episodes: episodes.length,
    avgIntensity,
    severeEpisodes,
    medicationDays,
    topTriggers,
    readings: readings.length,
    avgBp,
  };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const humanize = (v: string) => v.replace(/_/g, ' ');

export function buildReportHtml(input: ReportInput): string {
  const { from, to, episodes, readings, medications, include } = input;
  const s = summarize(input);
  const lastDay = new Date(to.getTime() - 1);

  const headacheSection = include.headaches
    ? `
    <h2>Headaches</h2>
    <table class="kpis"><tr>
      <td><b>${s.headacheDays}</b><br/>headache days</td>
      <td><b>${s.episodes}</b><br/>episodes</td>
      <td><b>${s.avgIntensity === null ? '–' : s.avgIntensity.toFixed(1)}</b><br/>average intensity (0–10)</td>
      <td><b>${s.severeEpisodes}</b><br/>severe (7–10)</td>
      ${include.medications ? `<td><b>${s.medicationDays}</b><br/>days with medication</td>` : ''}
    </tr></table>
    ${
      s.topTriggers.length
        ? `<p><b>Most frequent triggers:</b> ${s.topTriggers.map(([t, n]) => `${esc(humanize(t))} (${n})`).join(', ')}</p>`
        : ''
    }
    ${
      episodes.length
        ? `<table class="list">
      <tr><th>Date</th><th>Intensity</th><th>Location</th><th>Symptoms</th><th>Triggers</th>${include.medications ? '<th>Medication</th>' : ''}</tr>
      ${episodes
        .map((e) => {
          const meds = medications.get(e.id) ?? [];
          return `<tr>
          <td>${fmtDateTime(e.startedAt)}</td>
          <td>${e.intensity}/10</td>
          <td>${esc(e.locations.map(humanize).join(', '))}</td>
          <td>${esc(e.symptoms.map(humanize).join(', '))}</td>
          <td>${esc(e.triggers.map(humanize).join(', '))}</td>
          ${include.medications ? `<td>${esc(meds.map((m) => [m.name, m.dose].filter(Boolean).join(' ')).join(', '))}</td>` : ''}
        </tr>`;
        })
        .join('')}
    </table>`
        : '<p>No headaches logged in this period.</p>'
    }`
    : '';

  const bpSection = include.bloodPressure
    ? `
    <h2>Blood pressure</h2>
    <p>${s.readings} readings${s.avgBp ? ` · average ${s.avgBp.systolic}/${s.avgBp.diastolic} mmHg` : ''}</p>
    ${
      readings.length
        ? `<table class="list">
      <tr><th>Date</th><th>SYS/DIA (mmHg)</th><th>Pulse</th><th>Category*</th><th>Arm / position</th><th>Note</th></tr>
      ${readings
        .map(
          (r) => `<tr>
          <td>${fmtDateTime(r.measuredAt)}</td>
          <td>${r.systolic}/${r.diastolic}</td>
          <td>${r.pulse ?? ''}</td>
          <td>${BP_CATEGORY_INFO[bpCategory(r.systolic, r.diastolic)].label}</td>
          <td>${esc([r.arm, r.position].filter(Boolean).join(', '))}</td>
          <td>${esc(r.note ?? '')}</td>
        </tr>`,
        )
        .join('')}
    </table>
    <p class="small">* ESC 2024 office blood pressure categories. ${BP_DISCLAIMER}</p>`
        : '<p>No blood pressure readings in this period.</p>'
    }`
    : '';

  return `<!doctype html>
<html><head><meta charset="utf-8"/>
<style>
  body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #19202E; margin: 32px; font-size: 12px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 24px 0 8px; color: #2D503D; }
  .muted, .small { color: #565C66; }
  .small { font-size: 10px; }
  table { border-collapse: collapse; width: 100%; }
  .kpis td { border: 1px solid #E8DFCF; padding: 8px; text-align: center; }
  .kpis b { font-size: 18px; }
  .list th, .list td { border-bottom: 1px solid #E8DFCF; padding: 5px 6px; text-align: left; vertical-align: top; }
  .list th { background: #F7F1DF; }
</style></head>
<body>
  <h1>Headache &amp; blood pressure report</h1>
  <div class="muted">${fmtDate(from)} – ${fmtDate(lastDay)} · created ${fmtDate(new Date())} with Head &amp; Heart App</div>
  ${headacheSection}
  ${bpSection}
  <p class="small" style="margin-top:32px">Data entered by the patient. Head &amp; Heart App is not a medical device and does not provide a diagnosis.</p>
</body></html>`;
}
