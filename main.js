import { setupShaders } from "./shaderLoader.js";
import EnemyRenderer from "./enemyShow.js";

async function main() {
    // Get canvas element
    const canvas = document.getElementById("canvas");
    const gl = canvas.getContext("webgl");

    if (!gl) {
        console.error("WebGL not supported");
        return;
    }

    // Ensure the canvas resolution matches the CSS size
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    // Adjust viewport to match canvas size
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1); // Set background to black

    // Load shaders
    const shaderProgram = await setupShaders(gl);
    if (!shaderProgram) return;

    // Create enemy renderer
    const enemyRenderer = new EnemyRenderer(gl, shaderProgram);

    function render() {
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        enemyRenderer.update(); // Update enemy position
        enemyRenderer.draw(); // Render enemy

        requestAnimationFrame(render); // Loop
    }

    render();
}

main();

