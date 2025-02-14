// Player Class
class Player {
    constructor(gl, program, x, y, speed, color) {
        this.gl = gl;
        this.program = program;
        this.position = { x, y };
        this.speed = speed;
        this.color = color;

        this.vertices = new Float32Array([
            400, 400,  // bottom left
            600, 400,  // bottom right
            400, 600,  // top left

            400, 600,  // top left
            600, 400,  // bottom right
            600, 600   // top right
        ]);

        this.buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);

        //attribute locations
        this.positionAttribute = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(this.positionAttribute);
        gl.vertexAttribPointer(this.positionAttribute, 2, gl.FLOAT, false, 0, 0);

        this.resolutionUniform = gl.getUniformLocation(program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(program, "u_translation");
        this.colorUniform = gl.getUniformLocation(program, "u_color");
    }

    update(keys) {
        //arrow key system
        if (keys["ArrowLeft"]) this.position.x -= this.speed;
        if (keys["ArrowRight"]) this.position.x += this.speed;
        if (keys["ArrowUp"]) this.position.y -= this.speed;
        if (keys["ArrowDown"]) this.position.y += this.speed;

        //WASD system
        if (keys["a"]) this.position.x -= this.speed;
        if (keys["d"]) this.position.x += this.speed;
        if (keys["w"]) this.position.y -= this.speed;
        if (keys["s"]) this.position.y += this.speed;
    }

    draw() {
        const gl = this.gl;

        // Update the buffer with the new position
        const newVertices = new Float32Array([
            this.position.x, this.position.y, // bottom left
            this.position.x + 200, this.position.y, // bottom right
            this.position.x, this.position.y + 200, // top left

            this.position.x, this.position.y + 200, // top left
            this.position.x + 200, this.position.y, // bottom right
            this.position.x + 200, this.position.y + 200 // top right
        ]);

        // Update the buffer data
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, newVertices, gl.STATIC_DRAW);

        // Set the color of the player
        gl.uniform4f(this.colorUniform, ...this.color);

        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.position.x, this.position.y);

        // Draw the player
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
}
