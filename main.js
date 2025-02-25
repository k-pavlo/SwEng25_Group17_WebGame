import { setupShaders } from "./shaderLoader.js";
import {Enemy} from "./Enemy.js";
import { projectile } from "./projectile.js";


//CONSTANTS
const projectileSpeed = 5;
const projectileCooldown = 20;

const PLAYER_WIDTH = 100;
const PLAYER_HEIGHT = 100;

const ENEMY_MIN_WIDTH = 10;
const ENEMY_MAX_WIDTH = 100;

const ENEMY_MIN_HEIGHT = 10;
const ENEMY_MAX_HEIGHT = 100;

const PROJECTILE_WIDTH = 50;
const PROJECTILE_HEIGHT = 50;

const ENEMY_COUNT_INCREASE_PER_TIMER_COUNT = 0.2;
const ENEMY_SPEED_INCREASE_PER_TIMER_COUNT = 0.1;
const ENEMY_INCREASE_TIME = 400;
let enemy_increase_timer=0;


let MAX_ENEMIES = 10;
let ENEMY_SPEED = 0.1;

let enemies_killed=0;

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
    const shaderProgram = await setupShaders(gl, "/shaders/vertexShader.glsl", "/shaders/fragmentShader.glsl");
    if (!shaderProgram) return;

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
    const player = new Player(gl, shaderProgram, 5, [1.0, 1.0, 0.0, 1.0], PLAYER_WIDTH, PLAYER_HEIGHT); // gl, program, x, y, speed, color


    function update() {
        if(enemy_increase_timer>0){
            enemy_increase_timer--;
        }
        else{
            MAX_ENEMIES+=ENEMY_COUNT_INCREASE_PER_TIMER_COUNT;
            ENEMY_SPEED+=ENEMY_SPEED_INCREASE_PER_TIMER_COUNT;
            for (let i = 0; i < enemies.length; i++) {
                //enemies[i].setType(Math.floor(Math.random() * 3)); // gives 3 different enemy types)
                enemies[i].setSpeed(ENEMY_SPEED, Math.floor(Math.random() * 3), player.getPosition);
            }
            enemy_increase_timer=ENEMY_INCREASE_TIME;
        }
        // console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen

        for (let i = 0; i < enemies.length; i++) {
            enemies[i].update(player.getPosition(),ENEMY_SPEED);
            enemies[i].draw(player.getOffset());
            enemies[i].detectCollision(projectiles);
        }

        enemies = enemies.filter((enemy) => enemy.isActive);

        while(enemies.length < MAX_ENEMIES){
            const enemyWidth=ENEMY_MIN_WIDTH+(Math.random() * (ENEMY_MAX_WIDTH-ENEMY_MIN_WIDTH));
            const enemyHeight=ENEMY_MIN_HEIGHT+(Math.random() * (ENEMY_MAX_HEIGHT-ENEMY_MIN_HEIGHT));
            enemies.push(new Enemy(gl, shaderProgram, ENEMY_SPEED, player.getPosition(), [1.0, 0.0, 1.0, 1.0],enemyWidth,enemyWidth, Math.floor(Math.random() * 3)));
        }
        //enemyRenderer.detectCollisions(projectiles);
        // console.log("Calling draw()...");
        player.update(keys);
        player.draw();
        if(player.detectCollision(enemies)){
            console.log("GAME OVER");
            return;
        }

        if(projectileCooldownTimer>0){
            projectileCooldownTimer--;
        }   
        else{
            if(keys[" "] || keys["leftClick"]) {
                projectiles.push(new projectile(gl, shaderProgram,cursorPosition,player.getPosition(),[0.0, 1.0, 1.0, 1.0],PROJECTILE_WIDTH,PROJECTILE_HEIGHT));
                projectileCooldownTimer=projectileCooldown;
            }
            for (let i = 0; i < projectiles.length; i++) {
                if (projectiles[i].checkDeletable()){
                    projectiles.splice(i, 1);
                    console.log("enemies killed:" + enemies_killed++)
                } 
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