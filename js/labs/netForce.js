// =========================================================================
// ฐานที่ 1: สนามประลองแรงลัพธ์ (Net Force Arena — กฎนิวตันข้อที่ 1 & 2)
// =========================================================================
import { setupCanvas, fillRoundRect, drawVectorArrow } from '../utils/canvas.js';

const nfState = {
    left: { 10: 0, 20: 0, 50: 0 },
    right: { 10: 0, 20: 0, 50: 0 },
    mass: 10,
    pos: 0,
    vel: 0,
    isRunning: false,
    maxPos: 10
};

function getLeftForce() {
    return nfState.left[10] * 10 + nfState.left[20] * 20 + nfState.left[50] * 50;
}

function getRightForce() {
    return nfState.right[10] * 10 + nfState.right[20] * 20 + nfState.right[50] * 50;
}

export function updateForce(side, mag, delta) {
    const next = Math.max(0, Math.min(4, nfState[side][mag] + delta));
    nfState[side][mag] = next;
    document.getElementById('cnt-' + side + '-' + mag).textContent = next;
    updateNetForceUI();
    renderNetForceCanvas();
}

export function updateNetForceUI() {
    const fLeft = getLeftForce();
    const fRight = getRightForce();
    const netF = fRight - fLeft;
    const acc = netF / nfState.mass;

    document.getElementById('nf-left-total').textContent = fLeft + ' N';
    document.getElementById('nf-right-total').textContent = fRight + ' N';
    document.getElementById('nf-acc-val').innerHTML = Math.abs(acc).toFixed(1) + ' <span class="unit">m/s²</span>';

    const statusCard = document.getElementById('nf-status-card');
    const statusTitle = document.getElementById('nf-status-title');
    const statusDesc = document.getElementById('nf-status-desc');
    const netVal = document.getElementById('nf-net-val');

    const law1Card = document.getElementById('nf-law1-card');
    const law1Pill = document.getElementById('nf-law1-pill');
    const law1Desc = document.getElementById('nf-law1-desc');

    const law2Card = document.getElementById('nf-law2-card');
    const law2Pill = document.getElementById('nf-law2-pill');
    const law2Formula = document.getElementById('nf-law2-formula');
    const law2Desc = document.getElementById('nf-law2-desc');

    if (netF === 0) {
        statusCard.className = 'card status-banner balanced';
        statusTitle.style.color = '#047857';
        statusTitle.textContent = '⚖️ แรงสมดุล (ΣF = 0 N)';
        statusDesc.textContent = Math.abs(nfState.vel) < 0.05
            ? 'แรงฝั่งซ้ายเท่ากับแรงฝั่งขวา วัตถุจึงหยุดนิ่งอยู่กับที่'
            : 'แรงสมดุลแล้ว! วัตถุจะเคลื่อนที่ต่อไปด้วยความเร็วคงที่';
        netVal.style.color = '#047857';
        netVal.textContent = '0 N';

        law1Card.className = 'law-card active-green';
        law1Pill.textContent = '● กำลังทำงาน (ΣF = 0)';
        law1Desc.textContent = Math.abs(nfState.vel) < 0.05
            ? 'แรงสมดุล: วัตถุหยุดนิ่ง (v = 0 m/s) และไม่มีความเร่ง (a = 0 m/s²)'
            : 'แรงสมดุล: วัตถุเคลื่อนที่ด้วยความเร็วคงที่ ' + Math.abs(nfState.vel).toFixed(1) + ' m/s';

        law2Card.className = 'law-card';
        law2Pill.textContent = '○ รอแรงลัพธ์ ≠ 0';
        law2Formula.textContent = 'ΣF = m × a  →  a = 0 / 10 kg = 0.0 m/s²';
    } else {
        const absNet = Math.abs(netF);
        const absAcc = Math.abs(acc);
        const dirText = netF > 0 ? 'ขวา ▶' : '◀ ซ้าย';

        if (netF > 0) {
            statusCard.className = 'card status-banner unbalanced-right';
            statusTitle.style.color = '#c2410c';
            statusTitle.textContent = '▶ มีแรงลัพธ์กระทำไปทางขวา';
            statusDesc.textContent = 'ฝั่งขวาชนะฝั่งซ้ายอยู่ ' + absNet + ' N เกิดความเร่งไปทางขวา';
            netVal.style.color = '#ea580c';
            netVal.textContent = absNet + ' N ▶';
        } else {
            statusCard.className = 'card status-banner unbalanced-left';
            statusTitle.style.color = '#1d4ed8';
            statusTitle.textContent = '◀ มีแรงลัพธ์กระทำไปทางซ้าย';
            statusDesc.textContent = 'ฝั่งซ้ายชนะฝั่งขวาอยู่ ' + absNet + ' N เกิดความเร่งไปทางซ้าย';
            netVal.style.color = '#2563eb';
            netVal.textContent = '◀ ' + absNet + ' N';
        }

        law1Card.className = 'law-card';
        law1Pill.textContent = '○ ไม่สมดุล (ΣF ≠ 0)';

        law2Card.className = 'law-card active-orange';
        law2Pill.textContent = '● กำลังทำงาน (ΣF = ' + absNet + ' N)';
        law2Formula.textContent = 'a = ΣF / m = ' + absNet + ' / 10 kg = ' + absAcc.toFixed(1) + ' m/s²';
        law2Desc.textContent = 'แรงลัพธ์ ' + absNet + ' N กระทำต่อกล่องมวล 10 kg ทำให้เกิดความเร่ง ' + absAcc.toFixed(1) + ' m/s² ไปทาง' + dirText;
    }
}

export function toggleNetForceRun() {
    nfState.isRunning = !nfState.isRunning;
    const btn = document.getElementById('nf-go-btn');
    const icon = document.getElementById('nf-go-icon');
    const label = document.getElementById('nf-go-label');
    if (nfState.isRunning) {
        btn.className = 'btn btn-amber';
        icon.textContent = '⏸';
        label.textContent = 'หยุดชั่วคราว (Pause)';
    } else {
        btn.className = 'btn btn-green';
        icon.textContent = '▶';
        label.textContent = 'เริ่มเคลื่อนที่ (Go!)';
    }
}

export function resetNetForce() {
    nfState.isRunning = false;
    nfState.pos = 0;
    nfState.vel = 0;
    const btn = document.getElementById('nf-go-btn');
    btn.className = 'btn btn-green';
    document.getElementById('nf-go-icon').textContent = '▶';
    document.getElementById('nf-go-label').textContent = 'เริ่มเคลื่อนที่ (Go!)';
    document.getElementById('nf-vel-val').innerHTML = '0.0 <span class="unit">m/s</span>';
    document.getElementById('nf-pos-val').innerHTML = '0.0 <span class="unit">m</span>';
    updateNetForceUI();
    renderNetForceCanvas();
}

export function stepNetForce(dt) {
    if (!nfState.isRunning) return;
    const netF = getRightForce() - getLeftForce();
    const acc = netF / nfState.mass;
    const simDt = dt * 0.45;
    nfState.vel += acc * simDt;
    nfState.pos += nfState.vel * simDt;

    if (nfState.pos >= nfState.maxPos) {
        nfState.pos = nfState.maxPos;
        nfState.vel = 0;
        toggleNetForceRun();
    } else if (nfState.pos <= -nfState.maxPos) {
        nfState.pos = -nfState.maxPos;
        nfState.vel = 0;
        toggleNetForceRun();
    }

    document.getElementById('nf-vel-val').innerHTML = Math.abs(nfState.vel).toFixed(1) + ' <span class="unit">m/s</span>';
    document.getElementById('nf-pos-val').innerHTML = nfState.pos.toFixed(1) + ' <span class="unit">m</span>';
    updateNetForceUI();
}

export function renderNetForceCanvas() {
    const setup = setupCanvas(document.getElementById('netForceCanvas'));
    if (!setup) return;
    const { ctx, width: w, height: h } = setup;
    ctx.clearRect(0, 0, w, h);

    const isCompact = w < 480;
    const trackY = h * 0.76;
    const centerX = w / 2;
    const trackHalfW = w * (isCompact ? 0.34 : 0.36);
    const boxX = centerX + (nfState.pos / nfState.maxPos) * trackHalfW;

    // พื้นรางและสเกลระยะทาง
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, trackY, w, h - trackY);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, trackY);
    ctx.lineTo(w, trackY);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = (isCompact ? '10px' : '11px') + ' "Prompt", sans-serif';
    ctx.textAlign = 'center';
    const tickStep = isCompact ? 5 : 2;
    for (let m = -10; m <= 10; m += tickStep) {
        const tx = centerX + (m / nfState.maxPos) * trackHalfW;
        ctx.beginPath();
        ctx.moveTo(tx, trackY);
        ctx.lineTo(tx, trackY + 7);
        ctx.stroke();
        ctx.fillText(m + 'm', tx, trackY + 20);
    }

    // เสาสุดรางซ้าย-ขวา
    const postOffset = isCompact ? 34 : 44;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(centerX - trackHalfW - postOffset, trackY - 34, 8, 34);
    ctx.fillRect(centerX + trackHalfW + postOffset - 8, trackY - 34, 8, 34);

    // เชือกดึง
    const ropeY = trackY - (isCompact ? 28 : 34);
    const ropeReach = isCompact ? Math.min(105, w * 0.34) : 135;
    const leftEnd = Math.max(12, boxX - ropeReach);
    const rightEnd = Math.min(w - 12, boxX + ropeReach);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = isCompact ? 3 : 4;
    ctx.beginPath();
    ctx.moveTo(leftEnd, ropeY);
    ctx.lineTo(rightEnd, ropeY);
    ctx.stroke();

    // ตัวช่วยดึงฝั่งซ้าย
    const pullerStart = isCompact ? 38 : 52;
    const pullerGap = isCompact ? 13 : 20;
    const pullerScale = isCompact ? 0.78 : 1;
    const leftPullers = [];
    [50, 20, 10].forEach(mag => {
        for (let i = 0; i < nfState.left[mag]; i++) leftPullers.push(mag);
    });
    leftPullers.forEach((mag, idx) => {
        const px = boxX - pullerStart - idx * pullerGap;
        const r = (mag === 50 ? 12 : (mag === 20 ? 9.5 : 7.5)) * pullerScale;
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(px, ropeY - r - 3, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - r * 0.65, ropeY - 3, r * 1.3, 20 * pullerScale);
    });

    // ตัวช่วยดึงฝั่งขวา
    const rightPullers = [];
    [50, 20, 10].forEach(mag => {
        for (let i = 0; i < nfState.right[mag]; i++) rightPullers.push(mag);
    });
    rightPullers.forEach((mag, idx) => {
        const px = boxX + pullerStart + idx * pullerGap;
        const r = (mag === 50 ? 12 : (mag === 20 ? 9.5 : 7.5)) * pullerScale;
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(px, ropeY - r - 3, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - r * 0.65, ropeY - 3, r * 1.3, 20 * pullerScale);
    });

    // กล่องมวล 10 kg
    const boxW = isCompact ? 56 : 70;
    const boxH = isCompact ? 48 : 60;
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    fillRoundRect(ctx, boxX - boxW / 2, trackY - boxH - 5, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(boxX - boxW * 0.25, trackY - 3, 4, 0, Math.PI * 2);
    ctx.arc(boxX + boxW * 0.25, trackY - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = (isCompact ? 'bold 12px' : 'bold 14px') + ' "Prompt", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10 kg', boxX, trackY - boxH / 2);

    // ลูกศรเวกเตอร์แรงซ้าย แรงขวา และแรงลัพธ์
    const fLeft = getLeftForce();
    const fRight = getRightForce();
    const netF = fRight - fLeft;
    const scale = isCompact ? 0.3 : 0.42;
    const maxSideArrow = Math.min(165, w * 0.36);
    const maxNetArrow = Math.min(190, w * 0.42);
    const arrowY = trackY - boxH - (isCompact ? 26 : 32);

    if (fLeft > 0) {
        drawVectorArrow(ctx, boxX, arrowY, boxX - Math.min(maxSideArrow, fLeft * scale + 22), arrowY, '#2563eb', 4, 'Fซ้าย = ' + fLeft + ' N', -14);
    }
    if (fRight > 0) {
        drawVectorArrow(ctx, boxX, arrowY, boxX + Math.min(maxSideArrow, fRight * scale + 22), arrowY, '#ea580c', 4, 'Fขวา = ' + fRight + ' N', -14);
    }

    const netArrowY = arrowY - (isCompact ? 34 : 40);
    if (netF !== 0) {
        const dir = netF > 0 ? 1 : -1;
        const len = Math.min(maxNetArrow, Math.abs(netF) * scale + 26);
        drawVectorArrow(ctx, boxX, netArrowY, boxX + dir * len, netArrowY, '#16a34a', 5, 'แรงลัพธ์ ΣF = ' + Math.abs(netF) + ' N', -14);
    } else if (fLeft > 0 || fRight > 0) {
        ctx.fillStyle = '#15803d';
        ctx.font = (isCompact ? 'bold 12px' : 'bold 13px') + ' "Prompt", sans-serif';
        ctx.fillText('ΣF = 0 N (แรงสมดุล)', boxX, netArrowY);
    }
}
