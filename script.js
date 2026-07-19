const grid = document.getElementById('pixel-grid');
const gridSizeSelect = document.getElementById('grid-size-select');
const colorPicker = document.getElementById('color-picker');
const toolSelect = document.getElementById('tool-select');
const btnClear = document.getElementById('btn-clear');
const btnGenerate = document.getElementById('btn-generate');
const btnCopy = document.getElementById('btn-copy');
const cssOutput = document.getElementById('css-output');
const cssTarget = document.getElementById('css-target');
const imageLoader = document.getElementById('image-loader');

let isDrawing = false;
let size = parseInt(gridSizeSelect.value);

function initGrid() {
    grid.innerHTML = '';
    document.documentElement.style.setProperty('--grid-size', size);
    document.documentElement.style.setProperty('--pixel-scale', size === 16 ? '24px' : '14px');

    for (let i = 0; i < size * size; i++) {
        const pixel = document.createElement('div');
        pixel.classList.add('pixel');
        
        pixel.addEventListener('mousedown', (e) => {
            isDrawing = true;
            paintPixel(pixel);
        });
        pixel.addEventListener('mouseenter', () => {
            if (isDrawing) paintPixel(pixel);
        });

        grid.appendChild(pixel);
    }
}

window.addEventListener('mouseup', () => isDrawing = false);

function paintPixel(pixel) {
    if (toolSelect.value === 'draw') {
        pixel.style.backgroundColor = colorPicker.value;
    } else {
        pixel.style.backgroundColor = '';
    }
}

btnClear.addEventListener('click', () => {
    document.querySelectorAll('.pixel').forEach(p => p.style.backgroundColor = '');
    cssOutput.value = '';
    cssTarget.style.boxShadow = 'none';
});

gridSizeSelect.addEventListener('change', (e) => {
    size = parseInt(e.target.value);
    initGrid();
});

btnGenerate.addEventListener('click', () => {
    const pixels = document.querySelectorAll('.pixel');
    let shadows = [];

    pixels.forEach((pixel, index) => {
        const color = pixel.style.backgroundColor;
        if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
            const x = index % size;
            const y = Math.floor(index / size);
            
            shadows.push(`${x}px ${y}px 0 0 ${color}`);
        }
    });

    if (shadows.length === 0) {
        cssOutput.value = "/* Grille vide ! Dessine quelque chose d'abord. */";
        cssTarget.style.boxShadow = 'none';
        return;
    }

    const shadowString = shadows.join(',\n    ');
    const finalCSS = `.pixel-art {\n  width: 1px;\n  height: 1px;\n  background: transparent;\n  box-shadow:\n    ${shadowString};\n}`;

    cssOutput.value = finalCSS;
    
    cssTarget.style.boxShadow = shadows.join(', ');
});

btnCopy.addEventListener('click', () => {
    if (cssOutput.value) {
        navigator.clipboard.writeText(cssOutput.value);
        const originalText = btnCopy.innerText;
                btnCopy.innerText = "Copied! ✅";
        btnCopy.style.background = "#10b981";
        setTimeout(() => {
            btnCopy.innerText = originalText;
            btnCopy.style.background = "";
        }, 1500);
    }
});

imageLoader.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = size;
            canvas.height = size;

            ctx.imageSmoothingEnabled = false;
            ctx.mozImageSmoothingEnabled = false;
            ctx.webkitImageSmoothingEnabled = false;

            ctx.drawImage(img, 0, 0, size, size);

            const imgData = ctx.getImageData(0, 0, size, size).data;
            const pixelDivs = document.querySelectorAll('.pixel');

            for (let i = 0; i < pixelDivs.length; i++) {
                const r = imgData[i * 4];
                const g = imgData[i * 4 + 1];
                const b = imgData[i * 4 + 2];
                const a = imgData[i * 4 + 3];

                if (a > 50) {
                    pixelDivs[i].style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
                } else {
                    pixelDivs[i].style.backgroundColor = '';
                }
            }
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

    // Initial render
initGrid();