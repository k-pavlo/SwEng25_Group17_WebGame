import { setupShaders } from "./shaderLoader.js";
import EnemyRenderer from "./enemyRenderer.js";

async function main() {
    console.log("starting main function...");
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
    console.log("creating enemy renderer...");
    const enemyRenderer = new EnemyRenderer(gl, shaderProgram);
    console.log("enemy renderer created:", enemyRenderer);

    function render() {
        console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        enemyRenderer.update(); // Update enemy position
        console.log("Calling draw()...");
        enemyRenderer.draw(); // Render enemy

        const error = gl.getError();
        if(error !== gl.NO_ERROR){
            console.error(`WebGL Error: ${error}`);
        }

        requestAnimationFrame(render); // Loop
    }

    render();
}

main().catch(error => console.error("error in main():", error));

