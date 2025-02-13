export class projectile{
    constructor(gl, program, cursorPosition, playerPosition,color){
        this.gl = gl;
        this.program = program;
        this.position={x:playerPosition.x, y:playerPosition.y};
        this.angle = Math.atan2(this.position.y-cursorPosition.y+playerPosition.y, this.position.x - cursorPosition.x+playerPosition.x);
        this.color=color;
        this.buffer = gl.createBuffer();
        this.vertices = new Float32Array([
            - 50, - 50, // bottom left
            + 50, - 50, // bottom right
            - 50, + 50, // top left

            - 50, + 50, // top left
            + 50, - 50, // bottom right
            + 50, + 50 // top right
        ]);

        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }

    drawOLD2(){
        this.gl.uniform2f(this.translationUniform, this.x, this.y);
        this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);

    }

    update(projectileSpeed){
        this.position.x -= Math.cos(this.angle) * projectileSpeed;
        this.position.y -= Math.sin(this.angle) * projectileSpeed;
    }


    drawOLD(gl, translationUniform){
        gl.uniform2f(translationUniform, this.x, this.y);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    draw(){
        const gl = this.gl;

        // Update the buffer with the new position
        const newVertices = new Float32Array([
            this.position.x - 50, this.position.y - 50, // bottom left
            this.position.x + 50, this.position.y - 50, // bottom right
            this.position.x - 50, this.position.y + 50, // top left

            this.position.x - 50, this.position.y + 50, // top left
            this.position.x + 50, this.position.y - 50, // bottom right
            this.position.x + 50, this.position.y + 50 // top right
        ]);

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
        gl.bufferData(gl.ARRAY_BUFFER, newVertices, gl.STATIC_DRAW);

        // Set the color of the player
        gl.uniform4f(this.colorUniform, ...this.color);
        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.position.x, this.position.y);
        
        // Draw the player
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        console.log("Projectile drawn at" + this.position.x + "," + this.position.y);
    }

    checkDeletable(){
        if(this.position.x<-canvas.width || this.position.x>canvas.width || this.position.y<-canvas.height || this.position.y>canvas.height) return true;
        else return false;
    }
}