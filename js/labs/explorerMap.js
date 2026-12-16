// =========================================================================
// ฐานที่ 2: แผนที่นักสำรวจ (Distance vs Displacement — สเกลาร์ vs เวกเตอร์)
// =========================================================================
import { setupCanvas, drawVectorArrow } from '../utils/canvas.js';

const mapState = {
    cols: 8,
    rows: 6,
    start: { x: 1, y: 4 },
    goal: { x: 6, y: 1 },
    obstacles: [
        { x: 3, y: 3, icon: '🌲' },
        { x: 4, y: 2, icon: '🌊' }
    ],
    path: [{ x: 1, y: 4 }],
    mission: 1,
    elapsedTime: 0,
    isTimerRunning: false
};

function isObstacle(x, y) {
    return mapState.obstacles.some(o => o.x === x && o.y === y);
}

export function moveExplorer(dx, dy) {
    const curr = mapState.path[mapState.path.length - 1];
    const nx = curr.x + dx;
    const ny = curr.y + dy;

    if (nx < 0 || nx >= mapState.cols || ny < 0 || ny >= mapState.rows) return;
    if (isObstacle(nx, ny)) return;

    if (!mapState.isTimerRunning) {
        mapState.isTimerRunning = true;
    }

    mapState.path.push({ x: nx, y: ny });
    updateMapUI();
    renderMapCanvas();
}

export function undoExplorerStep() {
    if (mapState.path.length > 1) {
        mapState.path.pop();
        updateMapUI();
        renderMapCanvas();
    }
}

export function resetExplorer() {
    mapState.path = [{ x: mapState.start.x, y: mapState.start.y }];
    mapState.elapsedTime = 0;
    mapState.isTimerRunning = false;
    updateMapUI();
    renderMapCanvas();
}

export function selectMission() {
    mapState.mission = parseInt(document.getElementById('map-mission-select').value, 10);
    resetExplorer();
}

export function stepExplorerTimer(dt) {
    if (!mapState.isTimerRunning) return;
    mapState.elapsedTime += dt;
    updateMapUI();
}

export function updateMapUI() {
    const steps = mapState.path.length - 1;
    const distance = steps * 10;
    const t = mapState.elapsedTime;

    const curr = mapState.path[mapState.path.length - 1];
    const dx = (curr.x - mapState.start.x) * 10;
    const dy = (curr.y - mapState.start.y) * 10;
    const dispMag = Math.hypot(dx, dy);

    let dirText = 'อยู่ที่จุดเริ่มต้น';
    if (dispMag > 0) {
        let deg = Math.round(Math.atan2(-dy, dx) * (180 / Math.PI));
        if (deg < 0) deg += 360;
        if (dx > 0 && dy === 0) dirText = 'ทิศตะวันออก (0°)';
        else if (dx < 0 && dy === 0) dirText = 'ทิศตะวันตก (180°)';
        else if (dx === 0 && dy < 0) dirText = 'ทิศเหนือ (90°)';
        else if (dx === 0 && dy > 0) dirText = 'ทิศใต้ (270°)';
        else if (dx > 0 && dy < 0) dirText = 'ตะวันออกเฉียงเหนือ (' + deg + '°)';
        else if (dx < 0 && dy < 0) dirText = 'ตะวันตกเฉียงเหนือ (' + deg + '°)';
        else if (dx < 0 && dy > 0) dirText = 'ตะวันตกเฉียงใต้ (' + deg + '°)';
        else dirText = 'ตะวันออกเฉียงใต้ (' + deg + '°)';
    }

    const avgSpeed = t > 0.05 ? (distance / t) : 0;
    const avgVel = t > 0.05 ? (dispMag / t) : 0;

    document.getElementById('map-dist-val').innerHTML = distance + ' <span style="font-size: 0.85rem; font-weight: 500;">m</span>';
    document.getElementById('map-disp-val').innerHTML = dispMag.toFixed(1) + ' <span style="font-size: 0.85rem; font-weight: 500;">m</span>';
    document.getElementById('map-disp-dir').textContent = 'ทิศ: ' + dirText;
    document.getElementById('map-time-val').innerHTML = t.toFixed(1) + ' <span style="font-size: 0.85rem; font-weight: 500; color: #64748b;">s</span>';
    document.getElementById('map-speed-val').innerHTML = avgSpeed.toFixed(2) + ' <span style="font-size: 0.75rem; font-weight: 500; color: #64748b;">m/s</span>';
    document.getElementById('map-vel-val').innerHTML = avgVel.toFixed(2) + ' <span style="font-size: 0.75rem; font-weight: 500; color: #64748b;">m/s</span>';
    document.getElementById('map-curr-coord').textContent = '(' + curr.x + ', ' + curr.y + ')';

    document.getElementById('map-speed-formula').textContent = 'v = s / t = ' + distance + ' / ' + t.toFixed(1);
    document.getElementById('map-vel-formula').innerHTML = '<span class="vec">v</span> = <span class="vec">s</span> / t = ' + dispMag.toFixed(1) + ' / ' + t.toFixed(1);

    const badge = document.getElementById('map-mission-badge');
    let passed = false;
    if (mapState.mission === 1 && curr.x === mapState.goal.x && curr.y === mapState.goal.y) {
        passed = true;
    } else if (mapState.mission === 2 && distance >= 80 && dispMag === 0) {
        passed = true;
    } else if (mapState.mission === 3 && Math.abs(dispMag - 50) < 0.05 && distance === 70) {
        passed = true;
    }

    if (passed) {
        mapState.isTimerRunning = false;
        badge.style.background = '#dcfce7';
        badge.style.color = '#14532d';
        badge.style.border = '1px solid #16a34a';
        badge.textContent = '🎉 ภารกิจสำเร็จ! ยอดเยี่ยมมาก';
    } else {
        badge.style.background = '#f1f5f9';
        badge.style.color = '#475569';
        badge.style.border = 'none';
        badge.textContent = '⏳ กำลังปฏิบัติภารกิจ...';
    }
}

export function renderMapCanvas() {
    const setup = setupCanvas(document.getElementById('mapCanvas'));
    if (!setup) return;
    const { ctx, width: w, height: h } = setup;
    ctx.clearRect(0, 0, w, h);

    const cellW = w / mapState.cols;
    const cellH = h / mapState.rows;

    // เส้นตารางกริด
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    for (let c = 0; c <= mapState.cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cellW, 0);
        ctx.lineTo(c * cellW, h);
        ctx.stroke();
    }
    for (let r = 0; r <= mapState.rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * cellH);
        ctx.lineTo(w, r * cellH);
        ctx.stroke();
    }

    // ไฮไลต์ช่องที่เดินได้รอบตัวละคร
    const curr = mapState.path[mapState.path.length - 1];
    const dirs = [
        { x: curr.x + 1, y: curr.y },
        { x: curr.x - 1, y: curr.y },
        { x: curr.x, y: curr.y + 1 },
        { x: curr.x, y: curr.y - 1 }
    ];
    ctx.fillStyle = 'rgba(79, 70, 229, 0.12)';
    dirs.forEach(n => {
        if (n.x >= 0 && n.x < mapState.cols && n.y >= 0 && n.y < mapState.rows && !isObstacle(n.x, n.y)) {
            ctx.fillRect(n.x * cellW + 2, n.y * cellH + 2, cellW - 4, cellH - 4);
        }
    });

    const centerOf = (pt) => ({
        px: (pt.x + 0.5) * cellW,
        py: (pt.y + 0.5) * cellH
    });

    // สิ่งกีดขวาง
    ctx.font = Math.min(cellW, cellH) * 0.52 + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    mapState.obstacles.forEach(o => {
        const c = centerOf(o);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.fillRect(o.x * cellW + 1, o.y * cellH + 1, cellW - 2, cellH - 2);
        ctx.fillText(o.icon, c.px, c.py);
    });

    // บ้านและโรงเรียน
    const startPx = centerOf(mapState.start);
    const goalPx = centerOf(mapState.goal);
    ctx.fillText('🏠', startPx.px, startPx.py);
    ctx.fillText('🏫', goalPx.px, goalPx.py);

    // เส้นประสีน้ำเงิน (ระยะทาง s)
    if (mapState.path.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 5]);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        mapState.path.forEach((pt, i) => {
            const c = centerOf(pt);
            if (i === 0) ctx.moveTo(c.px, c.py);
            else ctx.lineTo(c.px, c.py);
        });
        ctx.stroke();
        ctx.restore();
    }

    // ลูกศรทึบสีแดง (การกระจัด s⃗)
    const currPx = centerOf(curr);
    if (curr.x !== mapState.start.x || curr.y !== mapState.start.y) {
        drawVectorArrow(ctx, startPx.px, startPx.py, currPx.px, currPx.py, '#dc2626', 4, 'การกระจัด s', -14);
    }

    // ตัวละครนักสำรวจ
    ctx.font = Math.min(cellW, cellH) * 0.56 + 'px sans-serif';
    ctx.fillText('🚶', currPx.px, currPx.py - 2);
}

export function initExplorerMap() {
    document.getElementById('mapCanvas').addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const col = Math.floor(((e.clientX - rect.left) / rect.width) * mapState.cols);
        const row = Math.floor(((e.clientY - rect.top) / rect.height) * mapState.rows);
        const curr = mapState.path[mapState.path.length - 1];
        const dx = col - curr.x;
        const dy = row - curr.y;
        if (Math.abs(dx) + Math.abs(dy) === 1) {
            moveExplorer(dx, dy);
        }
    });
}
