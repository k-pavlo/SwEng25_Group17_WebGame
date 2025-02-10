const canvas = document.getElementById('GFG');

// Resize the canvas to match window size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Function to update the background position based on mouse position
document.addEventListener('mousemove', (event) => {
    const mouseX = event.clientX;
    const mouseY = event.clientY;

    // Calculate new background position based on mouse position
    const offsetX = (mouseX / window.innerWidth) * 100;
    const offsetY = (mouseY / window.innerHeight) * 100;

    // Set the background position to create a movement effect
    canvas.style.backgroundPosition = `${offsetX}% ${offsetY}%';
});