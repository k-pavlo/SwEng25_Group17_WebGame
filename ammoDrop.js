export class AmmoDrop {
    constructor(gl, shaderProgram, position, ammoAmount = 10) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.position = { x: position.x, y: position.y };
        this.width = 10; 
        this.height = 10;
        this.color = [1.0, 1.0, 0.0, 1.0]; // Yellow color
        this.ammoAmount = ammoAmount;
        this.pickedUp = false;
    }

    draw(offset) {
        if (this.pickedUp) return; // Do not draw if already picked up

        const gl = this.gl;
        gl.useProgram(this.shaderProgram);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

        let vertices = new Float32Array([
            this.position.x - this.width + offset.x, this.position.y - this.height + offset.y,
            this.position.x + this.width + offset.x, this.position.y - this.height + offset.y,
            this.position.x - this.width + offset.x, this.position.y + this.height + offset.y,

            this.position.x - this.width + offset.x, this.position.y + this.height + offset.y,
            this.position.x + this.width + offset.x, this.position.y - this.height + offset.y,
            this.position.x + this.width + offset.x, this.position.y + this.height + offset.y
        ]);

        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const positionAttribute = gl.getAttribLocation(this.shaderProgram, "a_position");
        gl.enableVertexAttribArray(positionAttribute);
        gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);

        const colorUniform = gl.getUniformLocation(this.shaderProgram, "u_color");
        gl.uniform4f(colorUniform, ...this.color);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    checkCollision(player) {
        if (this.pickedUp) return false;

        const playerRange = player.getRange();
        const dropRange = {
            minX: this.position.x - this.width / 2,
            maxX: this.position.x + this.width / 2,
            minY: this.position.y - this.height / 2,
            maxY: this.position.y + this.height / 2
        };

        if (
            dropRange.minX < playerRange.maxX &&
            dropRange.maxX > playerRange.minX &&
            dropRange.minY < playerRange.maxY &&
            dropRange.maxY > playerRange.minY
        ) {
            this.pickedUp = true;
            return true;
        }
        return false;
    }
}