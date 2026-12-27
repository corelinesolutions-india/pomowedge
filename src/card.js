// Pomowedge 1200x630 PNG Daily Focus Summary Card generator (100% browser-side Canvas)

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderFocusSummaryCanvas(summary) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");

  const roundsDone = Math.max(0, Number(summary.roundsDone) || 0);
  const focusMinutes = Math.max(0, Number(summary.focusMinutes) || 0);
  const tasksDone = Math.max(0, Number(summary.tasksDone) || 0);
  const totalTasks = Math.max(0, Number(summary.totalTasks) || 0);
  const targetRounds = Math.max(1, Number(summary.targetRounds) || 4);
  const dateLabel = summary.dateLabel || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const presetLabel = summary.presetLabel || "25/5 Classic";

  // Cool architectural concrete-mist desk background
  ctx.fillStyle = "#DCE2E0";
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle architectural grid hairlines
  ctx.strokeStyle = "rgba(24, 32, 30, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 60; x < 1200; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 630); ctx.stroke();
  }
  for (let y = 60; y < 630; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke();
  }

  // Main alabaster card
  ctx.fillStyle = "#FBF9F4";
  ctx.strokeStyle = "#B8C3BF";
  ctx.lineWidth = 2;
  roundRect(ctx, 48, 44, 1104, 542, 24);
  ctx.fill();
  ctx.stroke();

  // Left side: Brand mark + heading + 3 stats + footer URL
  // Brand bezel mini icon
  ctx.fillStyle = "#1F2426";
  roundRect(ctx, 92, 86, 48, 48, 12);
  ctx.fill();
  ctx.fillStyle = "#FBF9F4";
  ctx.beginPath(); ctx.arc(116, 110, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#D9381E";
  ctx.beginPath();
  ctx.moveTo(116, 110);
  ctx.arc(116, 110, 15, -Math.PI / 2, Math.PI / 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1F2426";
  ctx.beginPath(); ctx.arc(116, 110, 3.5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#18201E";
  ctx.font = "700 32px 'Rubik', sans-serif";
  ctx.fillText("Pomowedge", 156, 121);

  ctx.fillStyle = "#43504C";
  ctx.font = "600 20px 'Manrope', sans-serif";
  ctx.fillText(`Daily Focus Summary  •  ${dateLabel}`, 92, 178);

  // Stat blocks
  const stats = [
    { label: "Focus Minutes", value: `${focusMinutes}m` },
    { label: "Rounds Completed", value: `${roundsDone}` },
    { label: "Tasks Checked", value: totalTasks > 0 ? `${tasksDone}/${totalTasks}` : `${tasksDone}` }
  ];

  stats.forEach((st, idx) => {
    const sx = 92 + idx * 204;
    const sy = 224;
    ctx.fillStyle = "#EFF3F1";
    ctx.strokeStyle = "#C7D1CE";
    ctx.lineWidth = 1.5;
    roundRect(ctx, sx, sy, 188, 146, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#18201E";
    ctx.font = "700 52px 'Rubik', sans-serif";
    ctx.fillText(st.value, sx + 22, sy + 82);

    ctx.fillStyle = "#43504C";
    ctx.font = "600 18px 'Manrope', sans-serif";
    ctx.fillText(st.label, sx + 22, sy + 122);
  });

  // Cadence note
  ctx.fillStyle = "#0F5C4D";
  roundRect(ctx, 92, 408, 250, 44, 10);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 18px 'Manrope', sans-serif";
  ctx.fillText(`Cadence: ${presetLabel}`, 112, 437);

  ctx.fillStyle = "#43504C";
  ctx.font = "500 18px 'Manrope', sans-serif";
  ctx.fillText("pomowedge.vercel.app  —  Visual browser focus timer", 92, 534);

  // Right side: Obsidian Braun/Time-Timer Bezel + Vermilion Progress Wedge
  const bx = 746;
  const by = 92;
  const bSize = 360;
  ctx.fillStyle = "#1F2426";
  roundRect(ctx, bx, by, bSize, bSize, 42);
  ctx.fill();

  const cx = bx + bSize / 2;
  const cy = by + bSize / 2;
  const dialR = 142;

  ctx.fillStyle = "#FBF9F4";
  ctx.beginPath(); ctx.arc(cx, cy, dialR, 0, Math.PI * 2); ctx.fill();

  // Progress wedge (minimum visible slice if 0 rounds so preview looks crisp)
  const frac = roundsDone > 0 ? Math.min(1, roundsDone / targetRounds) : 0.42;
  ctx.fillStyle = "#D9381E";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, dialR - 14, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.closePath();
  ctx.fill();

  // 12 calibrated ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? dialR - 14 : dialR - 9;
    ctx.strokeStyle = "#18201E";
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (dialR - 2), cy + Math.sin(a) * (dialR - 2));
    ctx.stroke();
  }

  // Center readout pill
  ctx.fillStyle = "#FBF9F4";
  ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#B8C3BF";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#18201E";
  ctx.font = "700 34px 'Rubik', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${focusMinutes}m`, cx, cy + 6);
  ctx.fillStyle = "#43504C";
  ctx.font = "600 16px 'Manrope', sans-serif";
  ctx.fillText("TODAY", cx, cy + 32);
  ctx.textAlign = "left";

  // Bezel bottom label
  ctx.fillStyle = "#C7D1CE";
  ctx.font = "600 16px 'Manrope', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("POMOWEDGE", cx, by + bSize + 36);
  ctx.textAlign = "left";

  return canvas;
}

export function downloadFocusSummaryPng(summary) {
  const canvas = renderFocusSummaryCanvas(summary);
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = "pomowedge-focus-summary.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return canvas;
}
