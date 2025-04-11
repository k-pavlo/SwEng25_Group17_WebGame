import { setupShaders } from "./shaderLoader.js";
import { Enemy } from "./Enemy.js";
// import { projectile } from "./projectile.js";
import { Player } from "./Player.js";
import { imageScreen } from "./imageScreen.js";
import { scoreClass } from "./score.js";
import { Crosshair } from "./crosshair.js";
import { Background } from "./background.js";
import { Meteor } from "./meteor.js";
import { sound } from "./sound.js";


//CONSTANTS
const meteorImages = [
    "/assets/meteors/meteorBrown_big1.png",
    "/assets/meteors/meteorBrown_big2.png",
    "/assets/meteors/meteorBrown_big3.png",
    "/assets/meteors/meteorBrown_big4.png",
    "/assets/meteors/meteorBrown_med1.png",
    "/assets/meteors/meteorBrown_med3.png",
    "/assets/meteors/meteorBrown_small1.png",
    "/assets/meteors/meteorBrown_small2.png",
    "/assets/meteors/meteorBrown_tiny1.png",
    "/assets/meteors/meteorBrown_tiny2.png",
    "/assets/meteors/meteorGrey_big1.png",
    "/assets/meteors/meteorGrey_big2.png",
    "/assets/meteors/meteorGrey_big3.png",
    "/assets/meteors/meteorGrey_big4.png",
    "/assets/meteors/meteorGrey_med1.png",
    "/assets/meteors/meteorGrey_med2.png",
    "/assets/meteors/meteorGrey_small1.png",
    "/assets/meteors/meteorGrey_small2.png",
    "/assets/meteors/meteorGrey_tiny1.png",
    "/assets/meteors/meteorGrey_tiny2.png"
];


const HIGH_SCORE_KEY = "highScore";
const LEADERBOARD_KEY = "leaderboard";

// Initialize the leaderboard with an empty array if it doesn't exist
let leaderboard = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
let highScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY)) || 0;

// const projectileSpeed = 5;
// const projectileCooldown = 20;

const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 50;

const ENEMY_MIN_WIDTH = 20;
const ENEMY_MAX_WIDTH = 50;

const ENEMY_MIN_HEIGHT = 10;
const ENEMY_MAX_HEIGHT = 100;

// const PROJECTILE_WIDTH = 50;
// const PROJECTILE_HEIGHT = 50;

const ENEMY_COUNT_INCREASE_PER_TIMER_COUNT = 0.05;
const ENEMY_SPEED_INCREASE_PER_TIMER_COUNT = 0.05;
const ENEMY_INCREASE_TIME = 400;


let TARGET_FPS = 144;


// const FRAME_LENGTH = 1000 / TARGET_FPS;
let currentVisualFrame = 0;

const UPDATE_PER_SECOND = 144;


const UPDATE_COOLDOWN = 1000 / UPDATE_PER_SECOND;
let currentPhysicsUpdate = 0;
let enemy_health = 0;
let enemy_increase_timer = 0;
let isGameOver = false;
let gameStarted = true;
let gamePaused = false;
let inSettings = false;
let inAbout = false;
let lastMenu = null;
let ecoMode = false;

let MAX_ENEMIES = 10;
let ENEMY_SPEED = 0.1;
let enemy_speed = 0;
let enemyTexture = "";

let current_score = 0;
let newHighScore = 0;
//let displayScore = current_score;
const scoreBox = document.getElementById('scoreBox');
const leaderBoard = document.getElementById('leaderBoard');
const weaponDisplay = document.getElementById('weaponDisplay');
const ammoDisplay = document.getElementById('ammoDisplay');

let player;
let crosshair;
let soundManager;

// let enemies_killed = 0;
// const MAX_BOSSES = 1;
let boss_enemy = false;
let hit = false;
// let frameCount = 0;
let dashActive = false;
let dashEndTime = 0;
const DASH_DURATION = 3000;  // Dash lasts for 3 seconds
const NORMAL_SPEED = 1.75;      // Normal speed of player
const DASH_SPEED = 3;       // Dash speed is quicker

async function main() {

    // Load background music
    soundManager = new sound();
    soundManager.load("background music", "music/space-ambience.mp3",
        { volume: 0.5, loop: true }
    );
    soundManager.load("hit sound", "music/player_collision.mp3", { volume: 0.1 });
    soundManager.load("hit enemy", "music/hitmarker.ogg", { volume: 0.1 });
    soundManager.load("reload", "music/reload.wav", { volume: 0.02 });

    let cursorPosition = { x: 0, y: 0 };

    //console.log("starting main function...");
    // Get canvas element
    const canvas = document.getElementById("canvas");

    const gl = canvas.getContext("webgl", { alpha: true });

    if (!gl) {
        console.error("WebGL not supported");
        return;
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // let projectileCooldownTimer=0;
    // let projectiles=[];

    let enemies = [];
    document.getElementById("leaderBoard").style.display = "none";
    document.getElementById("ammoDisplay").style.display = "none";
    document.getElementById("weaponDisplay").style.display = "none";
    document.getElementById("Lasergun_Unlock").style.display = "none";
    document.getElementById("Cannon_Unlock").style.display = "none";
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
    const imageScreenShaderProgram = await setupShaders(gl, "/shaders/imageScreen.vs", "/shaders/imageScreen.fs");
    if (!imageScreenShaderProgram) return;
    const meteorShaderProgram = await setupShaders(gl, "/shaders/meteor.vs", "/shaders/meteor.fs");
    if (!meteorShaderProgram) return;
    const crosshairShaderProgram = await setupShaders(gl, "/shaders/crosshair.vs", "/shaders/crosshair.fs");
    if (!crosshairShaderProgram) return;

    const background = new Background(gl, imageScreenShaderProgram, "/assets/purpleBackground.png");
    const numberOfMeteors = 3;
    let meteors = [];

    for (let i = 0; i < numberOfMeteors; i++) {
        let x = Math.random() * 2 - 1;                  // Random x between -1 and 1
        let y = Math.random() * 2 + 1;                // Y starts above the screen
        let speed = { x: 0, y: 0.0001 + Math.random() * 0.00001 }; // Gentle downward speed
        let rotationSpeed = 0.001 + Math.random() * 0.00001;        // Random rotation speed
        let scale = 0.05 + Math.random() * 0.05;                    // Varying scale for size
        // only two parallax levels: foreground or background 
        let parallaxLevel = Math.random() < 0.5 ? "foreground" : "background";
        let parallaxFactor = parallaxLevel === "foreground"
            ? 0.001 + Math.random() * 0.005        // foreground meteors move faster
            : 0.001 + Math.random() * 0.001;      // background meteors move slower
        // Pick a random texture from the meteorImages array
        const texturePath = meteorImages[Math.floor(Math.random() * meteorImages.length)];

        meteors.push(new Meteor(gl, meteorShaderProgram, texturePath, { x, y }, speed, rotationSpeed, scale, parallaxFactor, parallaxLevel));
    }

    //user input management
    let keys = {};
    window.addEventListener("mousemove", (e) => cursorPosition = { x: e.clientX / 2, y: e.clientY / 2 });
    window.addEventListener("mousedown", () => keys["leftClick"] = true);
    window.addEventListener("mouseup", () => keys["leftClick"] = false);
    window.addEventListener("keydown", (e) => keys[e.key] = true);
    window.addEventListener("keyup", (e) => keys[e.key] = false);
    // Bind the `v` key to trigger the dash
    window.addEventListener("keydown", (e) => {
        if (e.key === "v") {
            dashSpeed(); // Call dashSpeed() when 'v' is pressed
        }
    });

    // Play buttons logic
    document.getElementById("playButton").addEventListener("click", function () {
        gameStarted = false;
        document.getElementById("playButton").style.display = "none";
        document.getElementById("settingsButton_S").style.display = "none";
        document.getElementById("aboutButton_S").style.display = "none";
    });

    // Resume logic
    document.getElementById("resumeButton").addEventListener("click", function () { resumeGame(); });
    function resumeGame() {
        gamePaused = false;
        document.getElementById("resumeButton").style.display = "none";
        document.getElementById("restartButton_P").style.display = "none";
        document.getElementById("settingsButton_P").style.display = "none";
    }

    // Restart buttons logic
    document.getElementById("restartButton_GO").addEventListener("click", function () {
        restartGame();
        document.getElementById("restartButton_GO").style.display = "none";
        document.getElementById("settingsButton_GO").style.display = "none";
        document.getElementById("aboutButton_GO").style.display = "none";
    });
    document.getElementById("restartButton_P").addEventListener("click", function () {
        restartGame();
        gamePaused = false;
        document.getElementById("resumeButton").style.display = "none";
        document.getElementById("restartButton_P").style.display = "none";
        document.getElementById("settingsButton_P").style.display = "none";
    });

    //Settings Logic
    document.getElementById("settingsButton_S").addEventListener("click", function () {
        inSettings = true;
        gameStarted = false;
        lastMenu = "start";

        document.getElementById("playButton").style.display = "none";
        document.getElementById("settingsButton_S").style.display = "none";
        document.getElementById("aboutButton_S").style.display = "none";
    });

    document.getElementById("settingsButton_P").addEventListener("click", () => {
        inSettings = true;
        gamePaused = false;
        lastMenu = "pause";

        document.getElementById("resumeButton").style.display = "none";
        document.getElementById("restartButton_P").style.display = "none";
        document.getElementById("settingsButton_P").style.display = "none";
    });

    document.getElementById("settingsButton_GO").addEventListener("click", () => {
        inSettings = true;
        isGameOver = false;
        lastMenu = "gameover";

        document.getElementById("leaderBoard").style.display = "none";
        document.getElementById("restartButton_GO").style.display = "none";
        document.getElementById("settingsButton_GO").style.display = "none";
        document.getElementById("aboutButton_GO").style.display = "none";
    });

    document.getElementById("backFromSettingsButton").addEventListener("click", () => {
        inSettings = false;
        document.getElementById("ecoModeButton").style.display = "none";
        document.getElementById("backFromSettingsButton").style.display = "none";

        switch (lastMenu) {
            case "start":
                gameStarted = true;
                renderStartScreen();
                break;
            case "pause":
                gamePaused = true;
                renderPauseScreen();
                break;
            case "gameover":
                isGameOver = true;
                renderGameOverScreen();
                break;
        }

        lastMenu = null;
    });

    document.getElementById("ecoModeButton").addEventListener("click", () => {
        if (ecoMode) {
            ecoMode = false;
            TARGET_FPS = 144;
            currentVisualFrame = 0;
            currentPhysicsUpdate = 0;
        }
        else {
            ecoMode = true;
            TARGET_FPS = 10;
            currentVisualFrame = 0;
            currentPhysicsUpdate = 0;
        }
        const button = document.getElementById("ecoModeButton");
        button.textContent = ecoMode ? "Disable Eco Mode" : "Enable Eco Mode";
        console.log(`Eco Mode: ${ecoMode ? "ON" : "OFF"}`);
    });

    //About buttons Logic
    document.getElementById("aboutButton_S").addEventListener("click", function () {
        inAbout = true;
        gameStarted = false;
        lastMenu = "start";

        document.getElementById("playButton").style.display = "none";
        document.getElementById("settingsButton_S").style.display = "none";
        document.getElementById("aboutButton_S").style.display = "none";
    });

    document.getElementById("aboutButton_GO").addEventListener("click", () => {
        inAbout = true;
        isGameOver = false;
        lastMenu = "gameover";

        document.getElementById("leaderBoard").style.display = "none";
        document.getElementById("restartButton_GO").style.display = "none";
        document.getElementById("settingsButton_GO").style.display = "none";
        document.getElementById("aboutButton_GO").style.display = "none";
    });

    document.getElementById("backFromAboutButton").addEventListener("click", () => {
        inAbout = false;
        document.getElementById("backFromAboutButton").style.display = "none";
        document.getElementById("aboutText").style.display = "none";
        document.getElementById("teamText").style.display = "none";

        switch (lastMenu) {
            case "start":
                gameStarted = true;
                renderStartScreen();
                break;
            case "gameover":
                isGameOver = true;
                renderGameOverScreen();
                break;
        }

        lastMenu = null;
    });


    // Debounce key logic
    function debounce(func, delay) {
        let timeout;  // Stores the timer ID
        return function (...args) { // Returns a new function that wraps the original function
            clearTimeout(timeout); // Clears any previously set timeout
            timeout = setTimeout(() => func.apply(this, args), delay); // Sets a new timeout
        };
    }
    const debouncedPause = debounce(() => (gamePaused = true), 25);
    const debouncedUnpause = debounce(resumeGame, 100);

    // Create Objects of Screens
    const startScr = new imageScreen(gl, imageScreenShaderProgram, "/assets/StartScreen.png");
    const pauseScr = new imageScreen(gl, imageScreenShaderProgram, "/assets/PauseScreen.png");
    const gameOverScr = new imageScreen(gl, imageScreenShaderProgram, "/assets/GameOverScreen.png");
    const settingsScr = new imageScreen(gl, imageScreenShaderProgram, "assets/SettingsScreen.png");
    const AboutScr = new imageScreen(gl, imageScreenShaderProgram, "assets/AboutScreen.png");

    crosshair = new Crosshair(gl, crosshairShaderProgram, "/assets/crosshair.png", 10);
    // Create Player Object
    player = new Player(gl, playerShaderProgram, projectileShaderProgram, "/assets/player.png", NORMAL_SPEED, PLAYER_WIDTH, PLAYER_HEIGHT); // gl, programs, texScr, speed, width, height
    let score = new scoreClass(newHighScore, current_score, hit);


    // enemy-player collision detection 
    // function checkCollision(player, enemies, canvas) {
    //     const playerPos = player.getPosition();
    //     const playerSize = 200;

    //      // Convert player position to NDC
    //     const playerHalfSizeX = (playerSize / canvas.width) * 2 / 2;
    //     const playerHalfSizeY = (playerSize / canvas.height) * 2 / 2;

    //     // Convert player position and size to Normalized Device Coordinates (NDC)
    //     // const playerLeft = (playerPos.x / canvas.width) * 2 - 1;
    //     // const playerRight = ((playerPos.x + playerSize) / canvas.width) * 2 - 1;
    //     // const playerTop = 1 - (playerPos.y / canvas.height) * 2; 
    //     // const playerBottom = 1 - ((playerPos.y + playerSize) / canvas.height) * 2;

    //     const playerLeft = (playerPos.x / canvas.width) * 2 - 1;
    //     const playerRight = playerLeft + playerHalfSizeX * 2;
    //     const playerBottom = 1 - (playerPos.y / canvas.height) * 2;
    //     const playerTop = playerBottom + playerHalfSizeY * 2;

    //     console.log(`Player Bounds: Left=${playerLeft}, Right=${playerRight}, Bottom=${playerBottom}, Top=${playerTop}`);

    //     for(let enemy of enemies){
    //         console.log(`Checking enemy at x=${enemy.x}, y=${enemy.y}, size=${enemy.size}`);

    //                // Scale enemy size properly in NDC
    //         const enemyHalfSizeX = (enemy.size * canvas.width) / 2;  
    //         const enemyHalfSizeY = (enemy.size * canvas.height) / 2;

    //         const enemyLeft = (enemy.x * canvas.width - enemyHalfSizeX) / canvas.width * 2;
    //         const enemyRight = (enemy.x * canvas.width + enemyHalfSizeX) / canvas.width * 2;
    //         const enemyBottom = (enemy.y * canvas.height - enemyHalfSizeY) / canvas.height * 2;
    //         const enemyTop = (enemy.y * canvas.height + enemyHalfSizeY) / canvas.height * 2;

    //     // Reduce enemy size for more precise collision detection
    //     // const halfSizeX = (enemy.size / canvas.width) * 4.0; // Scale down
    //     // const halfSizeY = (enemy.size / canvas.height) * 4.0; // Scale down

    //         // const halfSize = enemy.size / 2;

    //         // // Compute actual bounding box of the enemy
    //         // const enemyLeft = enemy.x - halfSize;
    //         // const enemyRight = enemy.x + halfSize;
    //         // const enemyBottom = enemy.y - halfSize;
    //         // const enemyTop = enemy.y + halfSize;

    //          console.log(`Comparing Enemy and Player Bounds:
    //             Enemy: Left=${enemyLeft}, Right=${enemyRight}, Top=${enemyTop}, Bottom=${enemyBottom}
    //             Player: Left=${playerLeft}, Right=${playerRight}, Top=${playerTop}, Bottom=${playerBottom}`);         

    //         if (
    //             enemyRight > playerLeft &&
    //             enemyLeft < playerRight &&
    //             enemyTop > playerBottom &&
    //             enemyBottom < playerTop
    //         ) {
    //             console.log("Collision detected!");
    //             return true;
    //         }

    //     }
    //     return false;
    // }

    let previousPlayerPos = { x: 0, y: 0 };
    function updateGame() {
        if (soundManager.playingSound("background music") === false && soundManager.state("background music") === "loaded") {
            soundManager.play("background music");
        }

        // console.log("Render function is running");
        background.update();
        const currentPlayerPos = player.getPosition();
        const playerVelocity = {
            x: currentPlayerPos.x - previousPlayerPos.x,
            y: currentPlayerPos.y - previousPlayerPos.y
        };
        previousPlayerPos = { ...currentPlayerPos };
        meteors.forEach(meteor => {
            meteor.update(16, playerVelocity);
        });
        if (enemy_increase_timer > 0) {
            enemy_increase_timer--;
        }
        else {
            MAX_ENEMIES += ENEMY_COUNT_INCREASE_PER_TIMER_COUNT;
            ENEMY_SPEED += ENEMY_SPEED_INCREASE_PER_TIMER_COUNT;
            for (let i = 0; i < enemies.length; i++) {
                enemies[i].setSpeed(ENEMY_SPEED);
            }
            enemy_increase_timer = ENEMY_INCREASE_TIME;
        }
        for (let i = 0; i < enemies.length; i++) {
            enemies[i].update(player.getPosition());
            const hasCollided = enemies[i].detectCollision(player.getProjectiles());
            //boss_enemy = enemies[i].boss(true);
            if (hasCollided) {
                hit = true;
                current_score = score.updateScore(hit, current_score);
                updateScore(current_score);
                if (score.highScore1 < current_score) {
                    scoreBox.style.backgroundColor = "#dad612c8";
                }
                else {
                    scoreBox.style.backgroundColor = "#c81fbaac";
                }
            }

        }
        enemies = enemies.filter((enemy) => enemy.isActive); for (let i = 0; enemies.length < MAX_ENEMIES; i++) {
            let enemy_type = (parseInt)(Math.floor(Math.random() * 4)); // gives 3 different enemy types
            let enemyWidth = ENEMY_MIN_WIDTH + (0.5 * (ENEMY_MAX_WIDTH - ENEMY_MIN_WIDTH));
            let enemyHeight = ENEMY_MIN_HEIGHT + (0.5 * (ENEMY_MAX_HEIGHT - ENEMY_MIN_HEIGHT));
            switch (enemy_type) {
                case 0:     // smaller enemy -> faster, less health
                    //enemy_color = [1.0, 0.0, 0.0, 1.0];   // Red Basic 
                    enemy_health = 5;
                    enemy_speed = ENEMY_SPEED * 2;
                    enemyWidth = enemyWidth / 2;
                    enemyHeight = enemyHeight / 2;
                    enemyTexture = "/assets/smallEnemy.png";
                    enemies.push(new Enemy(gl, enemyShaderProgram, enemyTexture, enemy_speed, player.getPosition(), enemyWidth, enemyWidth, enemy_health, enemy_type, boss_enemy));
                    break;
                case 1:     // middle enemy -> middle on all 
                    //enemy_color = [0.0, 1.0, 0.0, 1.0];   // Green Medium 
                    enemy_health = 9;
                    enemy_speed = ENEMY_SPEED * 2;
                    // enemyWidth = enemyWidth;
                    // enemyHeight = enemyHeight;
                    enemyTexture = "/assets/mediumEnemy.png";
                    enemies.push(new Enemy(gl, enemyShaderProgram, enemyTexture, enemy_speed, player.getPosition(), enemyWidth, enemyWidth, enemy_health, enemy_type, boss_enemy));
                    break;
                case 2:     // bigger enemy -> slower, more health
                    //enemy_color = [0.0, 0.0, 1.0, 1.0];    // Blue Difficult
                    enemy_health = 12;
                    enemy_speed = ENEMY_SPEED / 1.5;
                    enemyWidth = enemyWidth * 2;
                    enemyHeight = enemyHeight * 2;
                    enemyTexture = "/assets/bigEnemy.png";
                    enemies.push(new Enemy(gl, enemyShaderProgram, enemyTexture, enemy_speed, player.getPosition(), enemyWidth, enemyWidth, enemy_health, enemy_type, boss_enemy));
                    break;
                case 3: // Boss enemy
                    if (current_score >= 50) {
                        //enemy_color = [0.0, 1.0, 1.0, 1.0]; // cyan boss 
                        boss_enemy = true;
                        enemy_health = 20;
                        enemy_speed = ENEMY_SPEED / 1.2;
                        enemyWidth = enemyWidth * 3.5;
                        enemyHeight = enemyHeight * 3.5;
                        enemyTexture = "/assets/boss.png";
                        enemies.push(new Enemy(gl, enemyShaderProgram, enemyTexture, enemy_speed, player.getPosition(), enemyWidth, enemyWidth, enemy_health, enemy_type, boss_enemy));
                    }
                    else {
                        break;
                    }
                    break;
                default:
                    console.error(`Unknown enemy type: ${enemy_type}`);
            }
            //enemies.push(new Enemy(gl, enemyShaderProgram, enemyTexture, enemy_speed, player.getPosition(), enemyWidth, enemyWidth, enemy_health, enemy_type));
        }

        //enemyRenderer.detectCollisions(projectiles);
        // console.log("Calling draw()...");

        // if(enemies.detectCollision(player.getProjectiles())){
        //     soundManager.playingSound("hit sound") ;

        // }


        player.update(keys, cursorPosition);
        crosshair.update(cursorPosition.x, cursorPosition.y);
        //player.weapon.update(keys, cursorPosition, player.getPosition());
        //player.weapon.draw(player.getOffset());
        //player.draw();
        player.updateInvincibility();

        if (!isGameOver && player.detectCollision(enemies)) {
            player.loseLife(soundManager);
            //console.log(`Player hit! Lives left: ${player.getLives()}`);
            if (player.getLives() <= 0) {
                console.log("GAME OVER");
                isGameOver = true;
                let highScoreCompare = score.leaderScore(current_score);
                //displayScore = current_score;
                if (highScoreCompare) {
                    score = new scoreClass(current_score, 0, hit);
                }
                //current_score = score.resetScore(current_score); 
                handleGameOver();
                return;

            }

        }

        player.weapon.update(keys, cursorPosition, player.getPosition());
    }
    function drawGame() {
        const hearts = "❤️".repeat(player.getLives());
        scoreBox.innerHTML = `Score: ${current_score} | Lives : ${hearts}`;
        weaponDisplay.style.display = "block";
        ammoDisplay.style.display = "block";
        // console.log("Render function is running");
        gl.clear(gl.COLOR_BUFFER_BIT); // Clear screen
        background.draw();

        document.getElementById("weapon1").style.display = "block";
        const weapons = document.querySelectorAll(".weapon-icon");

        function selectWeapon(index) {
            weapons.forEach((weapon, i) => {
                if (i === index) {
                    weapon.classList.add("selected");
                } else {
                    weapon.classList.remove("selected");
                }
            });
        }

        // Listen for number keys (1, 2, 3) to switch weapons
        document.addEventListener("keydown", (event) => {
            if (event.key === "1") selectWeapon(0);
            if (event.key === "2") selectWeapon(1);
            if (event.key === "3") selectWeapon(2);
        });

        // Draw background meteors first
        meteors.filter(m => m.parallaxLevel === "background").forEach(m => m.draw());

        // Draw player
        player.draw();
        crosshair.draw();

        // Draw foreground meteors last
        meteors.filter(m => m.parallaxLevel === "foreground").forEach(m => m.draw());




        // pull code --> detect collision, check no boss enemy -> set to false if not spawned 
        for (let i = 0; i < enemies.length; i++) {
            enemies[i].draw(player.getOffset());
        }

        player.draw();


        player.weapon.draw(player.getOffset());

        if (keys["Escape"]) debouncedPause();

        const error = gl.getError();
        if (error !== gl.NO_ERROR) {
            console.error(`WebGL Error: ${error}`);
        }

    }

    function dashSpeed() { // console log,
        if (!dashActive) {
            dashActive = true;
            player.setSpeed(DASH_SPEED);

            dashEndTime = Date.now() + DASH_DURATION; // come back here 
            setTimeout(() => {
                player.setSpeed(NORMAL_SPEED);
                dashActive = false;
            }, DASH_DURATION);
        }
    }


    function updateScore(newScore) {
        current_score = newScore;
        const hearts = "❤️".repeat(player.getLives());
        scoreBox.innerHTML = `Score: ${current_score} | Lives : ${hearts}`;
    }

    function renderStartScreen() {
        startScr.draw();
        crosshair.update(cursorPosition.x, cursorPosition.y);
        crosshair.draw();
        document.getElementById("playButton").style.display = "block";
        document.getElementById("settingsButton_S").style.display = "block";
        document.getElementById("aboutButton_S").style.display = "block";
        document.querySelectorAll(".weapon-icon").forEach(icon => {
            icon.style.display = "none";
        });
    }

    function renderPauseScreen() {
        soundManager.pause("background music");
        pauseScr.draw();
        crosshair.update(cursorPosition.x, cursorPosition.y);
        crosshair.draw();
        document.getElementById("resumeButton").style.display = "block";
        document.getElementById("restartButton_P").style.display = "block";
        document.getElementById("settingsButton_P").style.display = "block";
        weaponDisplay.style.display = "none";
        ammoDisplay.style.display = "none";
        document.querySelectorAll(".weapon-icon").forEach(icon => {
            icon.style.display = "none";
        });
        if (keys["Escape"]) debouncedUnpause();
    }

    function renderGameOverScreen() {
        soundManager.pause("background music");
        gameOverScr.draw();
        crosshair.update(cursorPosition.x, cursorPosition.y);
        crosshair.draw();
        document.getElementById("leaderBoard").style.display = "block";  // Show the leaderboard
        document.getElementById("restartButton_GO").style.display = "block";
        document.getElementById("settingsButton_GO").style.display = "block";
        document.getElementById("aboutButton_GO").style.display = "block";
        weaponDisplay.style.display = "none";
        ammoDisplay.style.display = "none";
        document.querySelectorAll(".weapon-icon").forEach(icon => {
            icon.style.display = "none";
        });
        keys = {}
    }

    function renderSettingsScreen() {
        soundManager.pause("background music");
        settingsScr.draw();
        crosshair.update(cursorPosition.x, cursorPosition.y);
        crosshair.draw();

        document.getElementById("ecoModeButton").style.display = "block";
        document.getElementById("backFromSettingsButton").style.display = "block";
        weaponDisplay.style.display = "none";
        ammoDisplay.style.display = "none";
        document.querySelectorAll(".weapon-icon").forEach(icon => {
            icon.style.display = "none";
        });
    }

    function renderAboutScreen() {
        soundManager.pause("background music");
        AboutScr.draw();
        crosshair.update(cursorPosition.x, cursorPosition.y);
        crosshair.draw();

        document.getElementById("backFromAboutButton").style.display = "block";
        document.getElementById("aboutText").style.display = "block";
        document.getElementById("teamText").style.display = "block";
        weaponDisplay.style.display = "none";
        ammoDisplay.style.display = "none";
        document.querySelectorAll(".weapon-icon").forEach(icon => {
            icon.style.display = "none";
        });
    }

    function restartGame() {
        player.lives = 3;
        player.mapPosition = { x: 0, y: 0 };
        enemies = [];
        enemy_increase_timer = 0;
        MAX_ENEMIES = 10;
        ENEMY_SPEED = 0.1;
        // enemies_killed = 0;
        // let frameCount = 0;
        isGameOver = false;
        player.setSpeed(NORMAL_SPEED);

        if (player.weapons) {
            for (let key in player.weapons) {
                if (key === "blaster") {
                    player.weapons[key].reset(); // Reset blaster(starter gun) ammo 
                } else {
                    player.weapons[key].reset();
                    player.weapons[key].unlocked = false; // Remove other weapons
                }
            }
        }
        player.kills = 0;
        // Reset to default weapon (blaster)
        player.weapon = player.weapons.blaster;
        current_score = 0;

    }

    function updateLeaderBoard() {
        leaderBoard.innerHTML = "\n      <h2>LeaderBoard</h2>\n      " + leaderboard.map((entry, index) => {
            if (index < 5) {
                return `<li>${index + 1}. ${entry.name}: ${entry.score}</li>`;
            }

        }).join('');
        console.log(" update ran ");
    }

    // Call this function to save a new high score and update leaderboard
    function saveHighScoreAndLeaderboard(playerName, score) {
        // Update the high score if it's higher than the current stored one
        console.log("saved highscore and leader");
        if (score > highScore) {
            highScore = score;
            localStorage.setItem(HIGH_SCORE_KEY, highScore);
        }

        // Add the new score to the leaderboard
        leaderboard.push({ name: playerName, score: score });

        // Sort leaderboard based on the score (highest first)
        leaderboard.sort((a, b) => b.score - a.score);

        // Limit leaderboard to the top 10 scores
        leaderboard = leaderboard.slice(0, 5);

        // Save updated leaderboard to localStorage
        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
        console.log("storage ran");

        // Update leaderboard display
        updateLeaderBoard();
    }

    // When the game ends, save the current score to localStorage
    function handleGameOver() {
        soundManager.stop("background music");
        console.log("promt");
        const playerName = prompt("Game Over! Enter your name for the leaderboard:");

        if (playerName && current_score > 0) {
            saveHighScoreAndLeaderboard(playerName, current_score);
        }

        //displayScore = current_score;
        // // Reset the score for the next round
        //score.resetScore(current_score);  // Reset score display

        // Optionally, display the leaderboard
        document.getElementById("leaderBoard").style.display = "block";
        updateLeaderBoard();
    }


    // Initialize leaderboard display when the game loads
    window.onload = function () {
        updateLeaderBoard();
    }

    function update() {

        const currentTime = performance.now();

        // If the dash is active and time has passed, reset the speed
        if (dashActive && currentTime >= dashEndTime) {
            player.setSpeed(NORMAL_SPEED);
            dashActive = false;
        }

        if (gameStarted || gamePaused || isGameOver || inSettings || inAbout) {
            while (currentPhysicsUpdate < (currentTime / UPDATE_COOLDOWN)) {
                currentPhysicsUpdate++;
            }
        }

        if (gameStarted) {
            renderStartScreen();
        }
        else if (gamePaused) {
            renderPauseScreen();
        }
        else if (isGameOver) {
            renderGameOverScreen();

            // leaderBoard.innerHTML = `
            // <h2>LeaderBoard</h2>
            // <ul>
            //     <li>High Score: ${score.highScore1} pts</li>
            //     <li>You: ${displayScore} pts</li>
            // </ul>
            // `;
            // scoreBox.innerHTML = `Score: ${displayScore}` | Lives: ${player.getLives()}`;;
            // scoreBox.style.backgroundColor = "#c81fbaac";
            // leaderBoard.style.display="none";
        }
        else if (!gameStarted && !gamePaused && !isGameOver && !inSettings && !inAbout) {
            leaderBoard.style.display = "none";
            while (currentPhysicsUpdate < (currentTime / UPDATE_COOLDOWN)) {
                updateGame();
                currentPhysicsUpdate++;
            }
            if (currentVisualFrame < Math.floor(currentTime / (1000 / TARGET_FPS))) {
                drawGame();
                currentVisualFrame = Math.floor(currentTime / (1000 / TARGET_FPS));
            }
        }

        if (inSettings) renderSettingsScreen();

        if (inAbout) renderAboutScreen();

        requestAnimationFrame(update); // Loop
    }

    update();
}
export { player };
export { soundManager };
main().catch(error => console.error("error in main():", error));