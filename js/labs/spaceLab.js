// =========================================================================
// ฐานที่ 3: ห้องทดลองอวกาศ (Push & Glide — กฎนิวตันครบทั้ง 3 ข้อ)
// =========================================================================
import { setupCanvas, fillRoundRect, drawVectorArrow } from '../utils/canvas.js';

const pgState = {
    mass: 1,
    pushForce: 20,
    pushDir: 0,
    vel: 0,
    bgOffset: 0
};

export function setSpaceMass(m) {
    pgState.mass = m;
    document.getElementById('pg-mass-val').innerHTML = m + ' <span class="unit">kg</span>';
    document.querySelectorAll('.mass-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('mass-btn-' + m).classList.add('active');
}

export function stopSpacecraft() {
    pgState.pushDir = 0;
    pgState.vel = 0;
}

export function setSpacePushDir(dir) {
    pgState.pushDir = dir;
}

export function releaseSpacePushDir(dir) {
    if (pgState.pushDir === dir) {
        pgState.pushDir = 0;
    }
}

function bindHoldButton(btnId, dir) {
    const btn = document.getElementById(btnId);
    const startPush = (e) => { e.preventDefault(); setSpacePushDir(dir); };
    const endPush = (e) => { e.preventDefault(); releaseSpacePushDir(dir); };

    btn.addEventListener('mousedown', startPush);
    btn.addEventListener('mouseup', endPush);
    btn.addEventListener('mouseleave', endPush);

    btn.addEventListener('touchstart', startPush, { passive: false });
    btn.addEventListener('touchend', endPush, { passive: false });
    btn.addEventListener('touchcancel', endPush, { passive: false });
}

export function initSpaceLab() {
    bindHoldButton('pg-push-left', -1);
    bindHoldButton('pg-push-right', 1);
}

export function stepPushGlide(dt) {
    const force = pgState.pushDir * pgState.pushForce;
    const acc = force / pgState.mass;
    pgState.vel += acc * dt;
    pgState.vel = Math.max(-40, Math.min(40, pgState.vel));

    if (pgState.pushDir === 0 && Math.abs(pgState.vel) < 0.05) {
        pgState.vel = 0;
    }
    pgState.bgOffset -= pgState.vel * 24 * dt;

    document.getElementById('pg-force-val').innerHTML = force + ' <span class="unit">N</span>';
    document.getElementById('pg-acc-val').innerHTML = acc.toFixed(1) + ' <span class="unit">m/s²</span>';
    document.getElementById('pg-vel-val').innerHTML = pgState.vel.toFixed(1) + ' <span class="unit">m/s</span>';

    const l1Card = document.getElementById('pg-law1-card');
    const l1Pill = document.getElementById('pg-law1-pill');
    const l1Text = document.getElementById('pg-law1-text');

    const l2Card = document.getElementById('pg-law2-card');
    const l2Pill = document.getElementById('pg-law2-pill');
    const l2Text = document.getElementById('pg-law2-text');

    const l3Card = document.getElementById('pg-law3-card');
    const l3Pill = document.getElementById('pg-law3-pill');
    const l3Text = document.getElementById('pg-law3-text');

    const banner = document.getElementById('pg-dynamic-text');

    if (force === 0) {
        l1Card.className = 'law-card active-green';
        l1Pill.textContent = '● ทำงานอยู่';
        l1Text.textContent = Math.abs(pgState.vel) > 0
            ? 'ปล่อยมือแล้ว (F = 0 N): ยานเคลื่อนที่ต่อไปด้วยความเร็วคงที่ ' + pgState.vel.toFixed(1) + ' m/s'
            : 'ปล่อยมือแล้ว (F = 0 N): ยานหยุดนิ่งอยู่กับที่ (v = 0 m/s) ตามกฎความเฉื่อย';

        l2Card.className = 'law-card';
        l2Pill.textContent = '○ รอการกดผลัก';
        l2Text.textContent = 'a = F / m = 0 / ' + pgState.mass + ' = 0.0 m/s² (ไม่มีความเร่งเมื่อหยุดออกแรง)';

        l3Card.className = 'law-card';
        l3Pill.textContent = '○ รอจุดไอพ่น';

        if (Math.abs(pgState.vel) > 0) {
            banner.style.color = '#6ee7b7';
            banner.textContent = '✨ กฎข้อที่ 1 ทำงาน (F = 0 N): ยานเคลื่อนที่ด้วยความเร็วคงที่ (' + pgState.vel.toFixed(1) + ' m/s) โดยไม่ต้องมีแรงผลัก!';
        } else {
            banner.style.color = '#7dd3fc';
            banner.textContent = '🛑 วัตถุหยุดนิ่ง (F = 0 N, v = 0 m/s) — กดปุ่มผลักค้างไว้เพื่อสังเกตกฎข้อที่ 2 และ 3';
        }
    } else {
        l1Card.className = 'law-card';
        l1Pill.textContent = '○ ΣF ≠ 0';

        l2Card.className = 'law-card active-orange';
        l2Pill.textContent = '● ทำงานอยู่';
        l2Text.textContent = 'a = F / m = ' + Math.abs(force) + ' / ' + pgState.mass + ' = ' + Math.abs(acc).toFixed(1) + ' m/s² (มวล ' + pgState.mass + ' kg)';

        l3Card.className = 'law-card active-sky';
        l3Pill.textContent = '● ทำงานอยู่';
        const gasDir = pgState.pushDir === 1 ? 'ซ้าย' : 'ขวา';
        const shipDir = pgState.pushDir === 1 ? 'ขวา' : 'ซ้าย';
        l3Text.textContent = 'ยานพ่นก๊าซไปทาง' + gasDir + ' 20 N (กิริยา) = ก๊าซดันยานไปทาง' + shipDir + ' 20 N (ปฏิกิริยา)';

        banner.style.color = '#fde047';
        banner.textContent = '🚀 กฎข้อ 2 & 3 ทำงาน: ไอพ่นดันยานด้วยแรง ' + Math.abs(force) + ' N เกิดความเร่ง ' + Math.abs(acc).toFixed(1) + ' m/s²!';
    }
}

export function renderSpaceCanvas() {
    const setup = setupCanvas(document.getElementById('spaceCanvas'));
    if (!setup) return;
    const { ctx, width: w, height: h } = setup;
    ctx.clearRect(0, 0, w, h);

    // ตารางอ้างอิงอวกาศและดาวระยิบระยับ
    const gridSize = 48;
    const offsetX = ((pgState.bgOffset % gridSize) + gridSize) % gridSize;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    for (let x = offsetX; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 16; i++) {
        const sx = ((i * 97 + pgState.bgOffset * 0.35) % w + w) % w;
        const sy = (i * 53) % h;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 2) + 1.2, 0, Math.PI * 2);
        ctx.fill();
    }

    const isCompact = w < 480;
    const cx = w / 2;
    const cy = h * 0.54;
    const baseScale = pgState.mass === 1 ? 0.85 : (pgState.mass === 2 ? 1.05 : 1.28);
    const scale = baseScale * (isCompact ? 0.82 : 1);
    const shipW = 84 * scale;
    const shipH = 52 * scale;
    const thrustArrowLen = Math.min(115, w * 0.28);
    const actionLabel = isCompact ? 'กิริยา: ดันก๊าซ 20 N' : 'แรงกิริยา: ยานดันก๊าซ 20 N';
    const reactionLabel = isCompact ? 'ปฏิกิริยา: ดันยาน 20 N' : 'แรงปฏิกิริยา: ก๊าซดันยาน 20 N';

    // เปลวไฟไอพ่นและลูกศรแรงกิริยา-ปฏิกิริยา
    if (pgState.pushDir === 1) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(cx - shipW / 2, cy - 11);
        ctx.lineTo(cx - shipW / 2 - (isCompact ? 30 : 42) - Math.random() * 12, cy);
        ctx.lineTo(cx - shipW / 2, cy + 11);
        ctx.closePath();
        ctx.fill();

        drawVectorArrow(ctx, cx - shipW / 2 - 8, cy - 30, cx - shipW / 2 - thrustArrowLen, cy - 30, '#f43f5e', 4, actionLabel, -14);
        drawVectorArrow(ctx, cx, cy - shipH / 2 - 28, cx + thrustArrowLen, cy - shipH / 2 - 28, '#fb923c', 5, reactionLabel, -14);
    } else if (pgState.pushDir === -1) {
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.moveTo(cx + shipW / 2, cy - 11);
        ctx.lineTo(cx + shipW / 2 + (isCompact ? 30 : 42) + Math.random() * 12, cy);
        ctx.lineTo(cx + shipW / 2, cy + 11);
        ctx.closePath();
        ctx.fill();

        drawVectorArrow(ctx, cx + shipW / 2 + 8, cy - 30, cx + shipW / 2 + thrustArrowLen, cy - 30, '#f43f5e', 4, actionLabel, -14);
        drawVectorArrow(ctx, cx, cy - shipH / 2 - 28, cx - thrustArrowLen, cy - shipH / 2 - 28, '#60a5fa', 5, reactionLabel, -14);
    }

    // ตัวยานอวกาศ
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    fillRoundRect(ctx, cx - shipW / 2, cy - shipH / 2, shipW, shipH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0284c7';
    fillRoundRect(ctx, cx - shipW * 0.25, cy - shipH * 0.28, shipW * 0.5, shipH * 0.35, 8);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.font = (isCompact ? 'bold 11.5px' : 'bold 13px') + ' "Prompt", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pgState.mass + ' kg', cx, cy + shipH * 0.34);
    ctx.restore();

    // ลูกศรเวกเตอร์ความเร็ว v
    if (Math.abs(pgState.vel) > 0.1) {
        const vDir = pgState.vel > 0 ? 1 : -1;
        const maxVelArrow = Math.min(160, w * 0.4);
        const vLen = Math.min(maxVelArrow, Math.abs(pgState.vel) * 3.2 + 22);
        drawVectorArrow(ctx, cx, cy + shipH / 2 + 22, cx + vDir * vLen, cy + shipH / 2 + 22, '#38bdf8', 4, 'ความเร็ว v = ' + Math.abs(pgState.vel).toFixed(1) + ' m/s', 18);
    }
}
