import { setupShaders } from "./shaderLoader.js";
import {Enemy} from "./Enemy.js";
import { projectile } from "./projectile.js";


//CONSTANTS
const projectileSpeed = 5;
const projectileCooldown = 20;

const MAX_ENEMIES = 100;
const ENEMY_SPEED = 2;

async function main() {
    let cursorPosition = { x: 0, y: 0 };
    
    

    //console.log("starting main function...");
    // Get canvas element
    const canvas = document.getElementById("canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const gl = canvas.getContext("webgl");

    

    if (!gl) {
        console.error("WebGL not supported");
        return;
    }

    let projectileCooldownTimer=0;
    let projectiles=[];

    let enemies=[];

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
    
    const EnemyShaderProgram = await setupShaders(gl, "/shaders/enemyVertexShader.glsl", "/shaders/enemyFragmentShader.glsl");
    if (!EnemyShaderProgram) return;

    //user input management
    let keys = {};
    window.addEventListener("mousemove", (e) => cursorPosition = { x: e.clientX/2, y: e.clientY/2 });
    window.addEventListener("mousedown", (e) => keys["leftClick"] = true);
    window.addEventListener("mouseup", (e) => keys["leftClick"] = false);
    window.addEventListener("keydown", (e) => keys[e.key] = true);
    window.addEventListener("keyup", (e) => keys[e.key] = false);
    
    // Create enemy renderer
    // console.log("creating enemy renderer...");
    //const enemyRenderer = new EnemyRenderer(gl, enemyShaderProgram);
    // console.log("enemy renderer created:", enemyRenderer);

    // Create Player Object
    const player = new Player(gl, playerShaderProgram, canvas.width / 4, canvas.height / 4, 5, [1.0, 1.0, 0.0, 1.0]); // gl, program, x, y, speed, color


    function update() {
        // console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        for (let i = 0; i < enemies.length; i++) {
            enemies[i].update(player.getPosition());
            enemies[i].draw(player.getOffset());
        }

        while(enemies.length < MAX_ENEMIES){
            enemies.push(new Enemy(gl, EnemyShaderProgram, ENEMY_SPEED, player.getPosition(), [1.0, 0.0, 1.0, 1.0]));
        }
        //enemyRenderer.detectCollisions(projectiles);
        // console.log("Calling draw()...");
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
            projectiles[i].draw(player.getOffset());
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