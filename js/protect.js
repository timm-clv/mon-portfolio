/* =====================================================================
   protect.js  -  Blocage du clic droit et des raccourcis d'inspection
   Partagé par index.html et all-projects.html (code auparavant dupliqué
   à l'identique dans main.js et projects.js).
   ===================================================================== */
(function () {
    const MESSAGES = [
        '>> ACCESS_DENIED', '>> ERROR', '>> PLEASE STOP', '>> STOP !',
        '>> WHY DO YOU RIGHT CLICK ?', '>> STOP RIGHT CLICKING !', '>> WHY :( ?'
    ];
    let messageIndex = 0;

    /* Clic droit : message qui apparaît puis disparaît à l'endroit du clic */
    document.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        const text = MESSAGES[messageIndex % MESSAGES.length];
        messageIndex++;
        const box = document.createElement('div');
        box.innerText = text;
        Object.assign(box.style, {
            'position': 'fixed', 'top': e.clientY + 'px', 'left': e.clientX + 'px',
            'background': 'rgba(10, 15, 20, 0.95)', 'border': '1px solid #E13C4C', 'color': '#E13C4C',
            'padding': '6px 12px', 'fontFamily': 'monospace', 'fontSize': '0.85rem', 'fontWeight': 'bold',
            'zIndex': '9999', 'pointerEvents': 'none', 'borderRadius': '2px',
            'boxShadow': '0 0 15px rgba(225, 60, 76, 0.4)', 'whiteSpace': 'nowrap',
            'animation': 'glitchText 0.2s linear'
        });
        document.body.appendChild(box);
        setTimeout(function () {
            box.style.opacity = '0';
            box.style.transition = 'opacity 0.3s ease';
            setTimeout(function () { box.remove(); }, 300);
        }, 1200);
    });

    /* Raccourcis bloqués : F12, Ctrl+Maj+I/J/C, Ctrl+U/S/P */
    document.addEventListener('keydown', function (e) {
        const k = e.key.toLowerCase();
        if (e.key === 'F12'
            || (e.ctrlKey && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))
            || (e.ctrlKey && (k === 'u' || k === 's' || k === 'p'))) {
            e.preventDefault();
            e.stopPropagation();
            console.warn('>> ACCESS_DENIED: SHORTCUT_DISABLED');
            const box = document.createElement('div');
            box.innerText = '>> COMMAND_BLOCKED: ' + e.key.toUpperCase();
            Object.assign(box.style, {
                'position': 'fixed', 'top': '50%', 'left': '50%', 'transform': 'translate(-50%, -50%)',
                'background': 'rgba(10, 15, 20, 0.95)', 'border': '1px solid #E13C4C', 'color': '#E13C4C',
                'padding': '10px 20px', 'fontFamily': 'monospace', 'fontWeight': 'bold',
                'zIndex': '10000', 'boxShadow': '0 0 20px rgba(225, 60, 76, 0.6)'
            });
            document.body.appendChild(box);
            setTimeout(function () { box.remove(); }, 800);
        }
    });
})();
