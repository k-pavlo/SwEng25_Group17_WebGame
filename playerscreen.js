const bgcanvas = document.getElementById('GFG');

// Resize the canvas to match window size
bgcanvas.width = window.innerWidth;
bgcanvas.height = window.innerHeight;


// Function to update the background position based on mouse position --> to be changed to player, need player class
document.addEventListener('mousemove', (event) => {
    const mouseX = event.clientX;
    const mouseY = event.clientY;

    // Calculate new background position based on mouse position
    const offsetX = (mouseX / window.innerWidth) * 100;
    const offsetY = (mouseY / window.innerHeight) * 100;

    // Set the background position to create a movement effect
    bgcanvas.style.backgroundPosition = `${offsetX}% ${offsetY}%`;
});