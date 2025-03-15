import { loadTexture } from "./textureLoader.js";

export class Meteor {
    constructor(gl, program, texturePath, initialPosition, speed, rotationSpeed, scale = 0.2) {
        this.gl = gl;
        this.program = program;
        this.texture = loadTexture(gl, texturePath);
        this.position = Object.assign({}, initialPosition);
        this.speed = Object.assign({}, speed);
        this.rotation = Math.random() * Math.PI * 2; // Random initial rotation
        this.rotationSpeed = rotationSpeed;
        this.scale = scale;
        
        // Create geometry: a square centered at the origin
        this.buffer = gl.createBuffer();
        let s = this.scale;
        this.vertices = new Float32Array([
            -s, -s,  0.0, 0.0,
             s, -s,  1.0, 0.0,
            -s,  s,  0.0, 1.0,
             s,  s,  1.0, 1.0,
        ]);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }
    
    update(deltaTime) {
        // Move downward slowly
        this.position.y -= this.speed.y * deltaTime;
        // Optionally, add a slight horizontal drift
        this.position.x += this.speed.x * deltaTime;
        // Update rotation for the rolling effect
        this.rotation += this.rotationSpeed * deltaTime;
        // Wrap around vertically when going off-screen
        if (this.position.y < -1.1) {
            this.position.y = 1.1;
            this.position.x = Math.random() * 2 - 1; // random x in NDC [-1, 1]
        }
        // Optionally, wrap horizontally if desired
        if (this.position.x > 1.1) this.position.x = -1.1;
        if (this.position.x < -1.1) this.position.x = 1.1;
    }
    
    draw() {
        const gl = this.gl;
        gl.useProgram(this.program);
        if (!this.texture.loaded) return;
        
        // Bind texture
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        const u_texture = gl.getUniformLocation(this.program, "u_texture");
        gl.uniform1i(u_texture, 0);
        
        // Set uniforms for rotation and translation
        const u_rotation = gl.getUniformLocation(this.program, "u_rotation");
        gl.uniform1f(u_rotation, this.rotation);
        const u_translation = gl.getUniformLocation(this.program, "u_translation");
        gl.uniform2f(u_translation, this.position.x, this.position.y);
        
        // Bind buffer and set up attributes
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        const a_position = gl.getAttribLocation(this.program, "a_position");
        const a_texCoord = gl.getAttribLocation(this.program, "a_texCoord");
        gl.enableVertexAttribArray(a_position);
        gl.vertexAttribPointer(a_position, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(a_texCoord);
        gl.vertexAttribPointer(a_texCoord, 2, gl.FLOAT, false, 16, 8);
        
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
}
