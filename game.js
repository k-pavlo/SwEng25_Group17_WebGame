//implementation without libraries (no pixi.js)
const canvas = document.getElementById("canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const gl = canvas.getContext("webgl");

//if webGL doesnt run
if (!gl) {
    alert("Your browser does not support WebGL");
}

//shaders (vertex and fragment)
const vertexShaderSource = `
    attribute vec2 a_position;
    uniform vec2 u_resolution;
    uniform vec2 u_translation;
    void main() {
        vec2 zeroToOne = (a_position + u_translation) / u_resolution;
        vec2 zeroToTwo = zeroToOne * 2.0;
        vec2 clipSpace = zeroToTwo - 1.0;
        gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    }
`;

const fragmentShaderSource = `
    precision mediump float;
    uniform vec4 u_color;
    void main() {
        gl_FragColor = u_color;
    }
`;

//compiling shaders
function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader Compile Error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);

//create the program
const program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program);
gl.useProgram(program);

const resolutionUniform = gl.getUniformLocation(program, "u_resolution");
const translationUniform = gl.getUniformLocation(program, "u_translation");
const colorUniform = gl.getUniformLocation(program, "u_color");

// resolution and color
gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
gl.uniform4f(colorUniform, 1.0, 1.0, 0.0, 1.0); // yellow square

//user input management
let keys = {};
window.addEventListener("keydown", (e) => keys[e.key] = true);
window.addEventListener("keyup", (e) => keys[e.key] = false);

// Create Player Object
const player = new Player(gl, program, 250, 150, 5, [1.0, 1.0, 0.0, 1.0]); // gl, program, x, y, speed, color

//game loop
function update() {
    player.update(keys);
    draw();
    requestAnimationFrame(update);
}

//draw function
function draw() {
    gl.clearColor(0, 0.6, 0, 1);  // green background
    gl.clear(gl.COLOR_BUFFER_BIT);
    player.draw();
}

//start game loop
update();
