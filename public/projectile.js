export class projectile{
    constructor(gl, program, cursorPosition, playerMapPosition,color,width, height, maxRange, damage){
        this.gl = gl;
        this.width=width;
        this.height=height;
        this.program = program;
        this.maxRange = maxRange;
        this.damage = damage;
        this.mapPosition={x:playerMapPosition.x, y:playerMapPosition.y};
        this.startPosition = { x: playerMapPosition.x, y: playerMapPosition.y }; // Store where it started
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


    update(projectileSpeed){
        this.mapPosition.x -= Math.cos(this.angle) * projectileSpeed;
        this.mapPosition.y += Math.sin(this.angle) * projectileSpeed;
    }

    draw(playerOffset){
        const gl = this.gl;
        this.visualPosition = {
            x:-playerOffset.x+this.mapPosition.x+canvas.width/4, 
            y:+playerOffset.y-this.mapPosition.y+canvas.height/4};
        // Update the buffer with the new position
        const newVertices = new Float32Array([
            this.visualPosition.x - this.width, this.visualPosition.y - this.height, // bottom left
            this.visualPosition.x + this.width, this.visualPosition.y - this.height, // bottom right
            this.visualPosition.x - this.width, this.visualPosition.y + this.height, // top left

            this.visualPosition.x - this.width, this.visualPosition.y + this.height, // top left
            this.visualPosition.x + this.width, this.visualPosition.y - this.height, // bottom right
            this.visualPosition.x + this.width, this.visualPosition.y + this.height // top right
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
        
    }

    checkDeletable(){
        // if(this.visualPosition.x<0 || this.visualPosition.x>canvas.width/2 || this.visualPosition.y<0 || this.visualPosition.y>canvas.height/2) {
        //     return true;
        // }
        // else{ 
        //     return false;
        // }
        const dx = this.mapPosition.x - this.startPosition.x;
        const dy = this.mapPosition.y - this.startPosition.y;
        const distanceTraveled = Math.sqrt(dx * dx + dy * dy);

        return distanceTraveled > this.maxRange; // True if projectile exceeded range
    }

    getRange(){
        return({
            "minX":this.mapPosition.x-(this.width/2),
            "maxX":this.mapPosition.x+(this.width/2),
            "minY":this.mapPosition.y-(this.height/2),
            "maxY":this.mapPosition.y+(this.height/2)
        })
    }
}