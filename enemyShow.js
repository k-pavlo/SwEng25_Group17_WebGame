import Enemy from "./Enemy.js";

class EnemyRenderer {
    constructor(gl, shaderProgram) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;

        // Create a sample enemy
        this.enemy = new Enemy(0.0, 0.0, 0.1, 0.01, 0.01);
        
        // Create buffer for rendering
        this.vertexBuffer = this.createBuffer();
    }

    createBuffer() {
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
        this.enemy.x = Math.round(this.enemy.x * 1000) / 1000; // Reduce precision issues
        this.enemy.y = Math.round(this.enemy.y * 1000) / 1000;
        this.enemy.update(); // Move enemy
    }

    draw() {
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
