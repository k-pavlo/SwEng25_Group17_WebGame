// Player Class
class Player {
    constructor(gl, program, x, y, speed, color) {
        this.gl = gl;
        this.program = program;
        this.mapPosition = { x: 0, y: 0 };
        this.speed = speed;
        this.color = color;
        this.buffer = gl.createBuffer();
        this.vertices = new Float32Array([
            this.mapPosition.x - 100, this.mapPosition.y - 100, // bottom left
            this.mapPosition.x + 100, this.mapPosition.y - 100, // bottom right
            this.mapPosition.x - 100, this.mapPosition.y + 100, // top left

            this.mapPosition.x - 100, this.mapPosition.y + 100, // top left
            this.mapPosition.x + 100, this.mapPosition.y - 100, // bottom right
            this.mapPosition.x + 100, this.mapPosition.y + 100 // top right
        ]);

        this.visualPosition={x:this.mapPosition.x+canvas.width/4, y:this.mapPosition.y+canvas.height/4};

        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }

    update(keys) {
        //arrow key system
        if (keys["ArrowLeft"]) this.mapPosition.x -= this.speed;
        if (keys["ArrowRight"]) this.mapPosition.x += this.speed;
        if (keys["ArrowUp"]) this.mapPosition.y += this.speed;
        if (keys["ArrowDown"]) this.mapPosition.y -= this.speed;

        //WASD system
        if (keys["a"]) this.mapPosition.x -= this.speed;
        if (keys["d"]) this.mapPosition.x += this.speed;
        if (keys["w"]) this.mapPosition.y += this.speed;
        if (keys["s"]) this.mapPosition.y -= this.speed;
    }

    draw() {
        this.visualPosition={
            x:canvas.width/2, 
            y:canvas.height/2};
        const gl = this.gl;


        this.positionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        this.colorUniform = gl.getUniformLocation(this.program, "u_color");
        
        gl.enableVertexAttribArray(this.positionAttribute);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.vertexAttribPointer(this.positionAttribute, 2, gl.FLOAT, false, 0, 0);

        gl.useProgram(this.program);

        // Update the buffer data
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);

        // Set the color of the player
        gl.uniform4f(this.colorUniform, ...this.color);
        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);
        
        // Draw the player
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    getPosition() {
        return this.mapPosition;
    }

    getOffset(){
        return({x:this.mapPosition.x, y:this.mapPosition.y});
    }

    detectCollision(enemies){
        for (let i = 0; i < enemies.length; i++) {
            const projectileRange=enemies[i].getRange();
            if (
                projectileRange.minX < this.mapPosition.x && 
                projectileRange.maxX > this.mapPosition.x &&
                projectileRange.minY < this.mapPosition.y && 
                projectileRange.maxY > this.mapPosition.y) {
                    return true; // collision detected
            }
        }
    }
}