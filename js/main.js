// =========================================================================
// จุดศูนย์กลางควบคุมแอปพลิเคชัน MotionLab Basic (Main Entry Point)
// =========================================================================
import { openLawModal, closeLawModal, closeModalOnBackdrop } from './ui/modal.js';
import { checkQuiz } from './ui/quiz.js';
import {
    updateForce,
    setNetForceMass,
    toggleNetForceDots,
    toggleNetForceSlowMo,
    updateNetForceUI,
    toggleNetForceRun,
    resetNetForce,
    stepNetForce,
    renderNetForceCanvas
} from './labs/netForce.js';
import {
    moveExplorer,
    undoExplorerStep,
    resetExplorer,
    selectMission,
    setExplorerSpeed,
    toggleMapTriangle,
    stepExplorerMap,
    updateMapUI,
    renderMapCanvas,
    initExplorerMap
} from './labs/explorerMap.js';
import {
    setSpaceMass,
    setSpaceForce,
    toggleSpaceDots,
    toggleSpaceGraph,
    stopSpacecraft,
    setSpacePushDir,
    releaseSpacePushDir,
    initSpaceLab,
    stepPushGlide,
    renderSpaceCanvas
} from './labs/spaceLab.js';

// สถานะแท็บปัจจุบัน (1 = แรงลัพธ์, 2 = แผนที่นักสำรวจ, 3 = ห้องทดลองอวกาศ)
let activeTab = 1;

function switchTab(tabIndex) {
    activeTab = tabIndex;
    for (let i = 1; i <= 3; i++) {
        const panel = document.getElementById('tab-panel-' + i);
        const btn = document.getElementById('tab-btn-' + i);
        if (i === tabIndex) {
            panel.classList.add('active');
            btn.classList.add('active');
        } else {
            panel.classList.remove('active');
            btn.classList.remove('active');
        }
    }

    // สั่งคำนวณขนาด Canvas และวาดใหม่ทันทีหลังจากแท็บแสดงผลแล้ว
    requestAnimationFrame(() => {
        if (tabIndex === 1) renderNetForceCanvas();
        if (tabIndex === 2) renderMapCanvas();
        if (tabIndex === 3) renderSpaceCanvas();
    });
}

// เปิดให้ปุ่ม onclick / onchange ใน index.html เรียกใช้ฟังก์ชันจากโมดูลได้
Object.assign(window, {
    switchTab,
    openLawModal,
    closeLawModal,
    closeModalOnBackdrop,
    checkQuiz,
    updateForce,
    setNetForceMass,
    toggleNetForceDots,
    toggleNetForceSlowMo,
    toggleNetForceRun,
    resetNetForce,
    selectMission,
    setExplorerSpeed,
    toggleMapTriangle,
    moveExplorer,
    undoExplorerStep,
    resetExplorer,
    stopSpacecraft,
    setSpaceMass,
    setSpaceForce,
    toggleSpaceDots,
    toggleSpaceGraph
});

// ควบคุมด้วยคีย์บอร์ด
window.addEventListener('keydown', (e) => {
    if (activeTab === 2) {
        if (e.key === 'ArrowUp') { e.preventDefault(); moveExplorer(0, -1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveExplorer(0, 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveExplorer(-1, 0); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moveExplorer(1, 0); }
    } else if (activeTab === 3) {
        if (e.key === 'ArrowLeft') setSpacePushDir(-1);
        else if (e.key === 'ArrowRight') setSpacePushDir(1);
    }
});

window.addEventListener('keyup', (e) => {
    if (activeTab === 3) {
        if (e.key === 'ArrowLeft') releaseSpacePushDir(-1);
        if (e.key === 'ArrowRight') releaseSpacePushDir(1);
    }
});

// วาด Canvas ใหม่เมื่อปรับขนาดหน้าจอ
window.addEventListener('resize', () => {
    if (activeTab === 1) renderNetForceCanvas();
    if (activeTab === 2) renderMapCanvas();
    if (activeTab === 3) renderSpaceCanvas();
});

// Animation Loop หลัก
let lastTime = 0;
function mainLoop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;

    if (activeTab === 1) {
        stepNetForce(dt);
        renderNetForceCanvas();
    } else if (activeTab === 2) {
        stepExplorerMap(dt);
    } else if (activeTab === 3) {
        stepPushGlide(dt);
        renderSpaceCanvas();
    }

    requestAnimationFrame(mainLoop);
}

// เริ่มต้นระบบทั้งหมด
function startApp() {
    initExplorerMap();
    initSpaceLab();
    updateNetForceUI();
    updateMapUI();
    renderNetForceCanvas();
    requestAnimationFrame(mainLoop);
}

if (document.readyState === 'complete') {
    startApp();
} else {
    window.addEventListener('load', startApp);
}
