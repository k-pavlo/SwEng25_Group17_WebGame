export class projectile{
    constructor(gl, program, cursorPosition, playerMapPosition,color){
        this.gl = gl;
        this.program = program;
        this.mapPosition={x:playerMapPosition.x, y:playerMapPosition.y};
        this.visualPosition={x:canvas.width/4, y:canvas.height/4};
        this.angle = Math.atan2(this.visualPosition.y-cursorPosition.y, this.visualPosition.x - cursorPosition.x);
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
        this.mapPosition.x -= Math.cos(this.angle) * projectileSpeed;
        this.mapPosition.y -= Math.sin(this.angle) * projectileSpeed;
    }


    drawOLD(gl, translationUniform){
        gl.uniform2f(translationUniform, this.x, this.y);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    draw(playerOffset){
        const gl = this.gl;
        this.visualPosition = {x:-playerOffset.x+this.mapPosition.x, y:-playerOffset.y+this.mapPosition.y};
        // Update the buffer with the new position
        const newVertices = new Float32Array([
            this.visualPosition.x - 50, this.visualPosition.y - 50, // bottom left
            this.visualPosition.x + 50, this.visualPosition.y - 50, // bottom right
            this.visualPosition.x - 50, this.visualPosition.y + 50, // top left

            this.visualPosition.x - 50, this.visualPosition.y + 50, // top left
            this.visualPosition.x + 50, this.visualPosition.y - 50, // bottom right
            this.visualPosition.x + 50, this.visualPosition.y + 50 // top right
        ]);

        this.mapPositionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        this.colorUniform = gl.getUniformLocation(this.program, "u_color");
        
        gl.enableVertexAttribArray(this.mapPositionAttribute);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.vertexAttribPointer(this.mapPositionAttribute, 2, gl.FLOAT, false, 0, 0);

        gl.useProgram(this.program);

        // Update the buffer data
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, newVertices, gl.STATIC_DRAW);

        // Set the color of the player
        gl.uniform4f(this.colorUniform, ...this.color);
        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);
        
        // Draw the player
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        console.log("Projectile drawn at" + this.visualPosition.x + "," + this.visualPosition.y);
    }

    checkDeletable(){
        if(this.visualPosition.x<-canvas.width || this.visualPosition.x>canvas.width || this.visualPosition.y<-canvas.height || this.visualPosition.y>canvas.height) return true;
        else return false;
    }
}