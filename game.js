const canvas = document.getElementById("canvas");
const renderer = new Renderer(canvas);

//user input management
let keys = {};
window.addEventListener("keydown", (e) => keys[e.key] = true);
window.addEventListener("keyup", (e) => keys[e.key] = false);

//movement variables
let position = { x: 0, y: 0 };
const speed = 5;

//game loop
function gameLoop() {

    //arrow key system
    if (keys["ArrowLeft"]) position.x -= speed;
    if (keys["ArrowRight"]) position.x += speed;
    if (keys["ArrowUp"]) position.y -= speed;
    if (keys["ArrowDown"]) position.y += speed;

    //WASD system
    if (keys["a"]) position.x -= speed;
    if (keys["d"]) position.x += speed;
    if (keys["w"]) position.y -= speed;
    if (keys["s"]) position.y += speed;

    renderer.draw();
    requestAnimationFrame(gameLoop);
}

//start game loop
gameLoop();