import { setupShaders } from "./shaderLoader.js";
import EnemyRenderer from "./enemyRenderer.js";
import { projectile } from "./projectile.js";


//CONSTANTS
const projectileSpeed = 5;
const projectileCooldown = 20;

async function main() {
    let cursorPosition = { x: 0, y: 0 };
    let keys = {};
    window.addEventListener("mousemove", (e) => cursorPosition = { x: e.clientX, y: e.clientY });
    window.addEventListener("mousedown", (e) => keys["leftClick"] = true);
    window.addEventListener("mouseup", (e) => keys["leftClick"] = false);
    let projectileCooldownTimer=0;
    let projectiles=[];

    //console.log("starting main function...");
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
    //console.log("creating enemy renderer...");
    const enemyRenderer = new EnemyRenderer(gl, shaderProgram);
    //console.log("enemy renderer created:", enemyRenderer);

    function render() {
        //console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        
        if(projectileCooldownTimer>0) projectileCooldownTimer--;
        else{
            if(keys[" "] || keys["leftClick"]) {
                projectiles.push(new projectile(cursorPosition.x, cursorPosition.y, gl, shaderProgram));
                projectileCooldownTimer=projectileCooldown;
            }
            for (let i = 0; i < projectiles.length; i++) {
                if (projectiles[i].checkDeletable()) projectiles.splice(i, 1);
            }
        }
        for (let i = 0; i < projectiles.length; i++) {
            projectiles[i].update(projectileSpeed);
            projectiles[i].draw();
        }

        

        enemyRenderer.update(); // Update enemy position
        //console.log("Calling draw()...");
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

