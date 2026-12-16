// =========================================================================
// ระบบหน้าต่างสรุปกฎฟิสิกส์ (Law Reference Modal)
// =========================================================================

export function openLawModal() {
    document.getElementById('law-modal').classList.add('open');
}

export function closeLawModal() {
    document.getElementById('law-modal').classList.remove('open');
}

export function closeModalOnBackdrop(e) {
    if (e.target.id === 'law-modal') {
        closeLawModal();
    }
}
