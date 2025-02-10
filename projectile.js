export class projectile{
    constructor(cursorX, cursorY, gl, shaderProgram){
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.x=canvas.width/4;
        this.y=0;
        this.angle = Math.atan2(this.y-cursorY+canvas.height/2, this.x - cursorX+canvas.width/4);
        this.vertexBuffer = gl.createBuffer(); // Create a buffer for the projectile
        this.createVertices(); // Define and store the vertices
    }

    createVertices(){
        const gl = this.gl;
        const vertices = new Float32Array([
            -0.05, -0.05, // bottom left
            0.05, -0.05, // bottom right
            0.0, 0.05, // top
        ]);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    }

    update(projectileSpeed){
        this.x -= Math.cos(this.angle) * projectileSpeed;
        this.y -= Math.sin(this.angle) * projectileSpeed;
    }


    drawOLD(gl, translationUniform){
        gl.uniform2f(translationUniform, this.x, this.y);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    draw(){
        const gl = this.gl;
        
        // Get shader attribute adn unform locations from the shader program
        const positionAttrib = gl.getAttribLocation(this.shaderProgram, "a_position");
        const translationUniform = gl.getUniformLocation(this.shaderProgram, "u_translation");

        //console.log("Drawing projectile");

        // enable the vertex attribute array for position
        gl.enableVertexAttribArray(positionAttrib);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.vertexAttribPointer(positionAttrib, 2, gl.FLOAT, false, 0, 0);
        
        // activate the shader program
        gl.useProgram(this.shaderProgram);

        // Update enemy position
        gl.uniform2f(translationUniform, this.x, this.y);
        gl.drawArrays(gl.POINTS, 0, 1);
    }

    checkDeletable(){
        if(this.x<-canvas.width || this.x>canvas.width || this.y<-canvas.height || this.y>canvas.height) return true;
        else return false;
    }
}