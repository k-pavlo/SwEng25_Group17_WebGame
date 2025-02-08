import Enemy from "./Enemy.js";

class EnemyRenderer {
    constructor(gl, shaderProgram) {
        this.gl = gl; // store WebGL rendering context
        this.shaderProgram = shaderProgram;

        this.enemy = null; // initialize with no enemy
        this.vertexBuffer = null; // ensure buffer is reset when enemy respawns

        // Create an enemy
        this.spawnNewEnemy();
           
    }

    spawnNewEnemy(){
        console.log("spawning new enemy")
        this.enemy = new Enemy(0.005);// adjust enemy speed
        if(this.vertexBuffer){
            this.gl.deleteBuffer(this.vertexBuffer);// delete old buffer to prevent memory leaks
        }
        this.vertexBuffer = this.createBuffer();// always recreate new buffer
    }
    
    // in WebGL, a buffer is a memory space on the GPU used to store data such as vertices, colors,
    // texture coordinates, or normals. The GPU uses buffers to render graphics efficiently.
    createBuffer() {
        console.log("creating buffer for new enemy");

        const gl = this.gl;
        
        // define a single point at (0,0) in normalized device coordinates (NDC)
        const vertices = new Float32Array([0.0, 0.0]);
        
        // create a buffer object to store the vertex data
        // think of it as an empty container where you will later store vertex positions
        const buffer = gl.createBuffer();

        // binds the buffer object so WebGL knows which buffer to use
        // al.ARRAY_BUFFER tells WebGL that this buffer will hold vertex attributes(e.g., positions, colors, etc.)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

        // copies the vertices array(your point's position data) into the currently bound buffer
        // gl.STATIC_DRAW -> data doesn't change often(faster performance)
        // gl.DYNAMIC_DRAW -> data changes frequently(good for animations)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        return buffer;
    }

    update() {
        console.log("update function is running");
        console.log(`enemy position: x=${this.enemy.x}, y=${this.enemy.y}`);

        if(!this.enemy) return; // prevent updates when enemy is missing
        this.enemy.update(); // Move enemy
        // check if enemy moved out of bounds
        if(this.enemy.x < -1.2 || this.enemy.x > 1.2 || this.enemy.y < -1.2 || this.enemy.y > 1.2){
            console.log("enemy moved out, replace with new enemy");
            this.spawnNewEnemy();
        }
    }

    draw() {
        if(!this.enemy) return; // prevent rendering if no enemy exists
        const gl = this.gl;
        
        // Get shader attribute adn unform locations from the shader program
        const positionAttrib = gl.getAttribLocation(this.shaderProgram, "a_position");
        const translationUniform = gl.getUniformLocation(this.shaderProgram, "u_translation");

        // enable the vertex attribute array for position
        gl.enableVertexAttribArray(positionAttrib);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.vertexAttribPointer(positionAttrib, 2, gl.FLOAT, false, 0, 0);
        
        // activate the shader program
        gl.useProgram(this.shaderProgram);

        // Update enemy position
        gl.uniform2f(translationUniform, this.enemy.x, this.enemy.y);

        console.log(`drawing enemy at x=${this.enemy.x}, y=${this.enemy.y}`);
        console.log("executing draw call with gl.POINTS...");
        gl.drawArrays(gl.POINTS, 0, 1);
    }
}

export default EnemyRenderer;
