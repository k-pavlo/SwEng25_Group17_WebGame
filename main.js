import { setupShaders } from "./shaderLoader.js";
import EnemyRenderer from "./enemyRenderer.js";
import { projectile } from "./projectile.js";
import { setupProjectileShaders } from "./projectileRenderer.js";


//CONSTANTS
const projectileSpeed = 5;
const projectileCooldown = 20;

async function main() {
    let cursorPosition = { x: 0, y: 0 };
    
    

    //console.log("starting main function...");
    // Get canvas element
    const canvas = document.getElementById("canvas");
    const gl = canvas.getContext("webgl");

    

    if (!gl) {
        console.error("WebGL not supported");
        return;
    }

    let projectileCooldownTimer=0;
    let projectiles=[];
    const projectileRendering = setupProjectileShaders(gl);

    // Ensure the canvas resolution matches the CSS size
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    // Adjust viewport to match canvas size
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1); // Set background to black

    // Load Enemy shaders
    const enemyShaderProgram = await setupShaders(gl, "/shaders/enemyVertexShader.glsl", "/shaders/enemyFragmentShader.glsl");
    if (!enemyShaderProgram) return;

    // Load Player shaders
    const playerShaderProgram = await setupShaders(gl, "/shaders/playerVertexShader.glsl", "/shaders/playerFragmentShader.glsl");
    if (!playerShaderProgram) return;

    const projectileShaderProgram = await setupShaders(gl, "/shaders/projectileVertexShader.glsl", "/shaders/projectileFragmentShader.glsl");
    if (!projectileShaderProgram) return;

    //user input management
    let keys = {};
    window.addEventListener("mousemove", (e) => cursorPosition = { x: e.clientX, y: e.clientY });
    window.addEventListener("mousedown", (e) => keys["leftClick"] = true);
    window.addEventListener("mouseup", (e) => keys["leftClick"] = false);
    window.addEventListener("keydown", (e) => keys[e.key] = true);
    window.addEventListener("keyup", (e) => keys[e.key] = false);
    
    // Create enemy renderer
    // console.log("creating enemy renderer...");
    const enemyRenderer = new EnemyRenderer(gl, enemyShaderProgram);
    // console.log("enemy renderer created:", enemyRenderer);

    // Create Player Object
    const player = new Player(gl, playerShaderProgram, 250, 150, 5, [1.0, 1.0, 0.0, 1.0]); // gl, program, x, y, speed, color

    // enemy-player collision detection 
    function checkCollision(player, enemies, canvas) {
        const playerPos = player.getPosition();
        const playerWidth = 200;
        const playerHeight = 200;

        // Convert player position and size to Normalized Device Coordinates (NDC)
        const playerLeft = (playerPos.x / canvas.width) * 2 - 1;
        const playerRight = ((playerPos.x + playerWidth) / canvas.width) * 2 - 1;
        const playerTop = 1 - (playerPos.y / canvas.height) * 2; 
        const playerBottom = 1 - ((playerPos.y + playerHeight) / canvas.height) * 2;

        console.log(`Player Bounds: Left=${playerLeft}, Right=${playerRight}, Bottom=${playerBottom}, Top=${playerTop}`);

        for(let enemy of enemies){
            console.log(`Checking enemy at x=${enemy.x}, y=${enemy.y}`);
            if(enemy.x >= playerLeft &&
                enemy.x <= playerRight &&
                enemy.y <= playerTop &&
                enemy.y >= playerBottom
            ){
                console.log("Collision detected!");
                return true;
            }
        }
        return false;
    }



    function update() {
        // console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        enemyRenderer.update(); // Update enemy position
        // console.log("Calling draw()...");
        enemyRenderer.draw(); // Render enemy
        player.update(keys);
        player.draw();
        if(projectileCooldownTimer>0){
            projectileCooldownTimer--;
        }   
        else{
            if(keys[" "] || keys["leftClick"]) {
                projectiles.push(new projectile(gl, projectileShaderProgram,cursorPosition,player.getPosition(),[0.0, 1.0, 1.0, 1.0]));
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
    
        // check collision between player and enemy
        if(checkCollision(player, enemyRenderer.enemies, canvas)){
            console.log("Game Over!");
            return;
        }

        

        const error = gl.getError();
        if(error !== gl.NO_ERROR){
            console.error(`WebGL Error: ${error}`);
        }

        requestAnimationFrame(update); // Loop
    }

    update();
}

main().catch(error => console.error("error in main():", error));