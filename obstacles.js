import { loadTexture } from "./textureLoader.js";

export class Obstacle {
  constructor(gl, program, frameUrls, position, width, height) {
    this.gl = gl;
    this.program = program;
    this.position = position; // e.g., { x: 200, y: 300 }
    this.width = width;
    this.height = height;
    
    // Load each frame as a texture
    this.textures = frameUrls.map(url => loadTexture(gl, url));
    this.currentFrame = 0;
    this.frameCount = this.textures.length;
    this.frameTimer = 0;
    this.frameInterval = 10; // change frame every 10 render cycles

    // Define a quad covering the obstacle area
    this.buffer = gl.createBuffer();
    this.vertices = new Float32Array([
      // positions (you can adjust these to suit your coordinate system)
      this.position.x - this.width, this.position.y - this.height, 0, 0, // bottom-left
      this.position.x + this.width, this.position.y - this.height, 1, 0, // bottom-right
      this.position.x - this.width, this.position.y + this.height, 0, 1, // top-left
      this.position.x + this.width, this.position.y + this.height, 1, 1  // top-right
    ]);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
  }

  update() {
    // Update the animation frame timer
    this.frameTimer++;
    if (this.frameTimer >= this.frameInterval) {
      this.currentFrame = (this.currentFrame + 1) % this.frameCount;
      this.frameTimer = 0;
    }
  }

  draw(offset = { x: 0, y: 0 }) {
    const gl = this.gl;
    gl.useProgram(this.program);

    const screenX = canvas.width / 2 + (this.position.x - offset.x) - this.width;
    const screenY = canvas.height / 2 - (this.position.y - offset.y) - this.height;
    
    // Calculate translation vector based on obstacle position.
    const translation = [screenX, screenY];
    // Bind the buffer and update attribute pointers.
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    const a_position = gl.getAttribLocation(this.program, "a_position");
    const a_texCoord = gl.getAttribLocation(this.program, "a_texCoord");
    gl.enableVertexAttribArray(a_position);
    gl.vertexAttribPointer(a_position, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(a_texCoord);
    gl.vertexAttribPointer(a_texCoord, 2, gl.FLOAT, false, 16, 8);
  
    // Set the translation uniform.
    const translationUniform = gl.getUniformLocation(this.program, "u_translation");
    gl.uniform2fv(translationUniform, translation);
  
    // Set the resolution uniform.
    const resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
    gl.uniform2f(resolutionUniform, gl.canvas.width, gl.canvas.height);
  
    // Bind the texture for the current frame.
    gl.bindTexture(gl.TEXTURE_2D, this.textures[this.currentFrame]);
  
    // Draw the quad.
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  
  
}
