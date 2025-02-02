import Enemy from "./Enemy.js";

class EnemyRenderer {
    constructor(gl, shaderProgram) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;

        this.enemy = null; // initialize with no enemy
        this.vertexBuffer = null; // ensure buffer is reset when enemy respawns

        // Create an enemy
        this.spawnNewEnemy();
           
        // Create buffer for rendering
       //this.vertexBuffer = this.createBuffer();
    }

    spawnNewEnemy(){
        console.log("spawning new enemy")
        this.enemy = new Enemy(0.1, 0.01);// adjust enemy size and speed
        if(this.vertexBuffer){
            this.gl.deleteBuffer(this.vertexBuffer);// delete old buffer to prevent memory leaks
        }
        this.vertexBuffer = this.createBuffer();// always recreate new buffer
    }

    createBuffer() {
        console.log("creating buffer for new enemy");

        const gl = this.gl;
        const size = this.enemy.size;

        const vertices = [
            -size, -size, 
             size, -size, 
             size,  size,
            -size,  size
        ];

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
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
        
        // Get shader attributes
        const positionAttrib = gl.getAttribLocation(this.shaderProgram, "a_position");
        const translationUniform = gl.getUniformLocation(this.shaderProgram, "u_translation");

        gl.enableVertexAttribArray(positionAttrib);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.vertexAttribPointer(positionAttrib, 2, gl.FLOAT, false, 0, 0);
        
        gl.useProgram(this.shaderProgram);
        // Update enemy position
        gl.uniform2f(translationUniform, this.enemy.x, this.enemy.y);

        gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
    }
}

export default EnemyRenderer;
