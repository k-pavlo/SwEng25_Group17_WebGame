import { loadTexture } from "./textureLoader.js";

export class gameOverScreen{
    constructor(gl, program) {
        this.gl = gl;
        this.program = program;
        this.buffer = gl.createBuffer();
        this.texture = loadTexture(gl, "/assets/GameOverScreen.png");
        this.vertices = new Float32Array([
           -1, -1,  0, 0, // Bottom-left
            1, -1,  1, 0, // Bottom-right
           -1,  1,  0, 1, // Top-left
            1,  1,  1, 1  // Top-right
        ]);

    
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }

    draw() {
        const gl = this.gl;
        gl.useProgram(this.program);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        
        // Get attribute locations from shader program
        this.a_position = gl.getAttribLocation(this.program, "a_position");
        this.a_texCoord = gl.getAttribLocation(this.program, "a_texCoord");

        // Enable attributes for GameOverScreen
        gl.enableVertexAttribArray(this.a_position);
        gl.vertexAttribPointer(this.a_position, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(this.a_texCoord);
        gl.vertexAttribPointer(this.a_texCoord, 2, gl.FLOAT, false, 16, 8);
        
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

}