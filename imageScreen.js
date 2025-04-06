import { loadTexture } from "./textureLoader.js";

export class imageScreen{
    constructor(gl, program, url) {
        this.gl = gl;
        this.program = program;
        this.buffer = gl.createBuffer();
        this.texture = loadTexture(gl, url);
        this.vertices = new Float32Array([
           -1, -1,  0, 0, // Bottom-left
            1, -1,  1, 0, // Bottom-right
           -1,  1,  0, 1, // Top-left
            1,  1,  1, 1  // Top-right
        ]);

    
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }

    draw(offset = {y: 0}) {
        const gl = this.gl;
        gl.useProgram(this.program);
        if(!this.texture.loaded) return;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        // Set the sampler uniform to the texture unit
        const u_texture = gl.getUniformLocation(this.program, "u_texture");
        gl.uniform1i(u_texture, 0);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        
        // Get attribute locations from shader program
        this.a_position = gl.getAttribLocation(this.program, "a_position");
        this.a_texCoord = gl.getAttribLocation(this.program, "a_texCoord");
        

        // Enable attributes for the screen
        gl.enableVertexAttribArray(this.a_position);
        gl.vertexAttribPointer(this.a_position, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(this.a_texCoord);
        gl.vertexAttribPointer(this.a_texCoord, 2, gl.FLOAT, false, 16, 8);

        // New : set Y offset uniform
        const u_offsetY = gl.getUniformLocation(this.program, "u_offsetY");
        if (u_offsetY != null) {
            gl.uniform1f(u_offsetY, offset.y);
        }
        
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

}