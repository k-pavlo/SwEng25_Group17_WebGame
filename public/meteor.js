import { loadTexture } from "./textureLoader.js";

//
// parallaxFactor controls how much the meteor moves relative to the player's movement
// smaller values make the meteor move less, larger values make it move more
// parallaxLevel controls how the meteor is rendered (foreground or background)
// scale controls the size of the meteor
//
export class Meteor {
    constructor(gl, program, texturePath, initialPosition, speed, rotationSpeed, scale = 0.2, parallaxFactor = 0.001, parallaxLevel = "foreground") {
        this.gl = gl;
        this.program = program;
        this.texture = loadTexture(gl, texturePath);
        this.position = Object.assign({}, initialPosition);
        this.speed = Object.assign({}, speed);
        this.rotation = Math.random() * Math.PI * 2; // Random initial rotation
        this.rotationSpeed = rotationSpeed;
        this.scale = scale;
        this.parallaxFactor = parallaxFactor;
        this.parallaxLevel = parallaxLevel;

        // Adjust scale & alpha based on depth (parallax level), 2 levels: foreground & background
        if(this.parallaxLevel === "foreground") { 
            this.scale = 0.1; // appears large & in front
            this.alpha = 1.0; // fully visible
        }else{ // background
            this.scale = 0.03; // appears smaller and farther away
            this.alpha = 0.4;  // blurry and semi-transparent
        }
        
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
    
    update(deltaTime, playerVelocity = { x: 0, y: 0 }) {
        // Natural movement
        this.position.y -= this.speed.y * deltaTime;
        this.position.x += this.speed.x * deltaTime;
    
        // Parallax movement — use negative player movement as background scroll effect
        this.position.y -= playerVelocity.y * this.parallaxFactor;
        this.position.x -= playerVelocity.x * this.parallaxFactor;
        this.rotation += this.rotationSpeed * deltaTime;
    
        // Wrap around vertically
        if (this.position.y < -1.1) {
            this.position.y = 1.1;
            this.position.x = Math.random() * 2 - 1;
        }
        if (this.position.x > 1.1) this.position.x = -1.1;
        if (this.position.x < -1.1) this.position.x = 1.1;
    }
    
    
    draw() {
        const gl = this.gl;
        gl.useProgram(this.program);
        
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

        // Set uniform for alpha
        const u_alpha = gl.getUniformLocation(this.program, "u_alpha");
        if(u_alpha) gl.uniform1f(u_alpha, this.alpha);
        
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
