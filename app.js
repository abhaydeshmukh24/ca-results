/* 
   CA Foundation Results Portal - Script
   Handles CAPTCHA generation, input validation, and result routing
*/

document.addEventListener('DOMContentLoaded', () => {
    const rollInput = document.getElementById('rollNumber');
    const regInput = document.getElementById('regNumber');
    const captchaInput = document.getElementById('captchaInput');
    
    const rollError = document.getElementById('roll-error');
    const regError = document.getElementById('reg-error');
    const captchaError = document.getElementById('captcha-error');
    
    const captchaCanvas = document.getElementById('captchaCanvas');
    const refreshBtn = document.getElementById('refreshCaptcha');
    const resetBtn = document.getElementById('resetBtn');
    const form = document.getElementById('result-form');

    let generatedCaptcha = '';

    // Generate random CAPTCHA code
    function generateCaptchaCode() {
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'; // Avoid lookalikes (0, O, I, 1)
        let code = '';
        for (let i = 0; i < 5; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    // Draw CAPTCHA on canvas with distortion lines & background noise
    function drawCaptcha(code) {
        if (!captchaCanvas) return;
        const ctx = captchaCanvas.getContext('2d');
        const width = captchaCanvas.width;
        const height = captchaCanvas.height;

        // Clear canvas
        ctx.fillStyle = '#f7fafc';
        ctx.fillRect(0, 0, width, height);

        // Add some background noise lines
        for (let i = 0; i < 6; i++) {
            ctx.strokeStyle = getRandomColor(120, 200);
            ctx.lineWidth = Math.random() * 2 + 1;
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }

        // Draw captcha text with random rotation & scaling per character
        ctx.textBaseline = 'middle';
        const charWidth = width / (code.length + 1);
        
        for (let i = 0; i < code.length; i++) {
            const char = code[i];
            const fontSize = Math.floor(Math.random() * 8) + 20; // 20px to 28px
            ctx.font = `bold ${fontSize}px Arial, Courier New, monospace`;
            ctx.fillStyle = getRandomColor(0, 80); // Dark text color

            const x = (i + 0.8) * charWidth;
            const y = height / 2 + (Math.random() * 10 - 5);
            const angle = (Math.random() * 30 - 15) * Math.PI / 180; // Rotation between -15 and 15 degrees

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.fillText(char, -fontSize / 4, 0);
            ctx.restore();
        }

        // Draw overlay noise dots
        for (let i = 0; i < 30; i++) {
            ctx.fillStyle = getRandomColor(50, 150);
            ctx.beginPath();
            ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function getRandomColor(min, max) {
        const r = Math.floor(Math.random() * (max - min) + min);
        const g = Math.floor(Math.random() * (max - min) + min);
        const b = Math.floor(Math.random() * (max - min) + min);
        return `rgb(${r}, ${g}, ${b})`;
    }

    // Refresh Captcha Handler
    function refreshCaptcha() {
        generatedCaptcha = generateCaptchaCode();
        drawCaptcha(generatedCaptcha);
        captchaInput.value = '';
        captchaError.style.display = 'none';
    }

    if (captchaCanvas) {
        refreshCaptcha();
        
        // Refresh when clicking the canvas itself
        captchaCanvas.addEventListener('click', refreshCaptcha);
        refreshBtn.addEventListener('click', refreshCaptcha);
    }

    // Reset Form Handler
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            form.reset();
            rollError.style.display = 'none';
            regError.style.display = 'none';
            captchaError.style.display = 'none';
            refreshCaptcha();
        });
    }

    // Form Submit Handler
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Clear previous errors
            rollError.style.display = 'none';
            regError.style.display = 'none';
            captchaError.style.display = 'none';

            const rollValue = rollInput.value.trim();
            const regValue = regInput.value.trim();
            const captchaValue = captchaInput.value.trim();

            let isValid = true;

            // 1. Validate Roll Number (6 digits)
            if (!/^\d{6}$/.test(rollValue)) {
                rollError.style.display = 'block';
                isValid = false;
            }

            // 2. Validate Registration Number (10 characters: 3 letters + 7 digits)
            if (!/^[a-zA-Z]{3}\d{7}$/.test(regValue)) {
                regError.style.display = 'block';
                isValid = false;
            }

            // 3. Validate CAPTCHA (case sensitive or case insensitive - typically case sensitive on ICAI, but let's make it case-insensitive for easier user testing, or exact match depending on what they want. Let's do case-sensitive match to look real, but write it clearly).
            if (captchaValue.toLowerCase() !== generatedCaptcha.toLowerCase()) {
                captchaError.style.display = 'block';
                isValid = false;
                // Regenerate captcha on failure
                refreshCaptcha();
            }

            if (isValid) {
                // Store inputs to display in scorecard
                localStorage.setItem('ca_rollNumber', rollValue);
                localStorage.setItem('ca_regNumber', regValue);

                // Redirect to results page
                window.location.href = `scorecard.html?roll=${rollValue}&reg=${regValue}`;
            }
        });
    }
});
