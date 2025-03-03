import { setupShaders } from "./shaderLoader.js";
import {Enemy} from "./Enemy.js";
import { projectile } from "./projectile.js";
import { imageScreen } from "./imageScreen.js";
import { Obstacle } from "./obstacles.js";
import { obstacleFrames } from "./obstacleFrames.js";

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
let enemy_increase_timer = 0;
let isGameOver = false;

let MAX_ENEMIES = 10;
let ENEMY_SPEED = 0.1;

let enemies_killed = 0;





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

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let projectileCooldownTimer=0;
    let projectiles=[];

    let enemies=[];

    // Ensure the canvas resolution matches the CSS size
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    // Adjust viewport to match canvas size
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1); // Set background to black

    // Load shaders
    const playerShaderProgram = await setupShaders(gl, "/shaders/player.vs", "/shaders/player.fs");
    if (!playerShaderProgram) return;
    const enemyShaderProgram = await setupShaders(gl, "/shaders/enemy.vs", "/shaders/enemy.fs");
    if (!enemyShaderProgram) return;
    const projectileShaderProgram = await setupShaders(gl, "/shaders/projectile.vs", "/shaders/projectile.fs");
    if (!projectileShaderProgram) return;
    const gameOverScrShaderProgram = await setupShaders(gl, "/shaders/gameOverScr.vs", "/shaders/gameOverScr.fs");
    if (!gameOverScrShaderProgram) return;
    const spriteShaderProgram = await setupShaders(gl, "/shaders/obstacle.vs", "/shaders/obstacle.fs");
    if (!spriteShaderProgram) return;
 

    //user input management
    let keys = {};
    window.addEventListener("mousemove", (e) => cursorPosition = { x: e.clientX/2, y: e.clientY/2 });
    window.addEventListener("mousedown", (e) => keys["leftClick"] = true);
    window.addEventListener("mouseup", (e) => keys["leftClick"] = false);
    window.addEventListener("keydown", (e) => keys[e.key] = true);
    window.addEventListener("keyup", (e) => keys[e.key] = false);
    
    // Restart buttons logic
    document.getElementById("restartButton").addEventListener("click", function () {
        restartGame();
        document.getElementById("restartButton").style.display = "none";
    });

      // Create an obstacle at a specific position
   // const obstacle = new Obstacle(gl, spriteShaderProgram, obstacleFrames, { x: 300, y: 200 }, 50, 50);

   
   // Create multiple obstacles at random positions
   const obstacles = [];
   const numberOfObstacles = 5;
   const safeZone = 150; // make sure the obstacles won't spawn too close to the player
   const margin = 50; // to ensure obstacles are fully on-screen

   function isInSafeZond(x, y){
        return Math.hypot(x, y) < safeZone; //
   }
   for(let i = 0; i < numberOfObstacles; i++){
        let randomX, randomY;
        do{
            randomX = margin + Math.random() * (canvas.width - 2 * margin);
            randomY = margin + Math.random() * (canvas.height - 2 * margin);
        }while(isInSafeZond(randomX, randomY));

        obstacles.push(new Obstacle(gl, spriteShaderProgram, obstacleFrames, { x: randomX, y: randomY}, 50, 50));
   }


    // Create Background Object
    const pinkBg = new imageScreen(gl, gameOverScrShaderProgram, "/assets/pinkBg.png");

    // Create Game Over Screen Object
    const gameOverScr = new imageScreen(gl, gameOverScrShaderProgram, "/assets/GameOverScreen.png");

    // Create Player Object
    const player = new Player(gl, playerShaderProgram, 5, [1.0, 1.0, 0.0, 1.0], PLAYER_WIDTH, PLAYER_HEIGHT); // gl, program, speed, color, width, height


    function renderGame() {
        if(enemy_increase_timer>0){
            enemy_increase_timer--;
        }
        else{
            MAX_ENEMIES+=ENEMY_COUNT_INCREASE_PER_TIMER_COUNT;
            ENEMY_SPEED+=ENEMY_SPEED_INCREASE_PER_TIMER_COUNT;
            for (let i = 0; i < enemies.length; i++) {
                enemies[i].setSpeed(ENEMY_SPEED);
            }
            enemy_increase_timer=ENEMY_INCREASE_TIME;
        }
        // console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen
        pinkBg.draw();

        // Update and draw the obstacle
        obstacles.forEach(obstacle => {
            obstacle.update();
            obstacle.draw(player.getOffset());
        });


        for (let i = 0; i < enemies.length; i++) {
            enemies[i].update(player.getPosition());
            enemies[i].draw(player.getOffset());
            enemies[i].detectCollision(projectiles);
        }

        enemies = enemies.filter((enemy) => enemy.isActive);

        while(enemies.length < MAX_ENEMIES){
            const enemyWidth=ENEMY_MIN_WIDTH+(Math.random() * (ENEMY_MAX_WIDTH-ENEMY_MIN_WIDTH));
            const enemyHeight=ENEMY_MIN_HEIGHT+(Math.random() * (ENEMY_MAX_HEIGHT-ENEMY_MIN_HEIGHT));
            enemies.push(new Enemy(gl, enemyShaderProgram, ENEMY_SPEED, player.getPosition(), [1.0, 0.0, 1.0, 1.0], enemyWidth, enemyWidth));
        }
        //enemyRenderer.detectCollisions(projectiles);
        // console.log("Calling draw()...");
        player.update(keys);
        player.draw();
        if(player.detectCollision(enemies)){
            console.log("GAME OVER");
            isGameOver = true;
            return;
        }

        if(projectileCooldownTimer>0){
            projectileCooldownTimer--;
        }   
        else{
            if(keys[" "] || keys["leftClick"]) {
                projectiles.push(new projectile(gl, projectileShaderProgram, cursorPosition, player.getPosition(), [0.0, 1.0, 1.0, 1.0], PROJECTILE_WIDTH,PROJECTILE_HEIGHT));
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
    }

    function renderGameOverScreen() {
        gameOverScr.draw();
        document.getElementById("restartButton").style.display = "block";
    }

    function restartGame() {
        player.mapPosition = { x: 0, y: 0 };
        enemies = [];
        projectiles = [];
        enemy_increase_timer = 0;
        MAX_ENEMIES = 10;
        ENEMY_SPEED = 0.1;
        enemies_killed = 0;
        isGameOver = false;
    }

    function update() {
        if (!isGameOver) {
            renderGame();
        }
        else {
            renderGameOverScreen();
        }

        requestAnimationFrame(update); // Loop
    }

    update();
}

main().catch(error => console.error("error in main():", error));