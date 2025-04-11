import { loadTexture } from "./textureLoader.js";

export class projectile {
    constructor(gl, program, textureSrc, cursorPosition, playerMapPosition, width, height, maxRange, damage) {
        this.gl = gl;
        this.width = width;
        this.height = height;
        this.program = program;
        this.maxRange = maxRange;
        this.damage = damage;
        this.mapPosition = { x: playerMapPosition.x, y: playerMapPosition.y };
        this.startPosition = { x: playerMapPosition.x, y: playerMapPosition.y }; // Store where it started
        this.visualPosition = { x: canvas.width / 4, y: canvas.height / 4 };
        this.angle = Math.atan2(this.visualPosition.y - cursorPosition.y, this.visualPosition.x - cursorPosition.x);
        this.vertexBuffer = gl.createBuffer();
        this.indexBuffer = gl.createBuffer();
        this.textureBuffer = gl.createBuffer();
        this.texture = loadTexture(gl, textureSrc);
        this.indices = new Uint16Array([
            0, 1, 2,  // First triangle
            2, 1, 3   // Second triangle
        ]);

        this.textureCoords = new Float32Array([
            0.0, 1.0, // top left
            1.0, 1.0, // top right
            0.0, 0.0, // bottom left
            1.0, 0.0 // bottom right
        ]);

        this.mapPositionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.textureAttribute = gl.getAttribLocation(this.program, "a_texCoord");
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        this.rotationUniform = gl.getUniformLocation(this.program, "u_rotation");
        this.uTexture = gl.getUniformLocation(this.program, "u_texture");

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.textureCoords, gl.STATIC_DRAW);
    }


    update(projectileSpeed) {
        this.mapPosition.x -= Math.cos(this.angle) * projectileSpeed;
        this.mapPosition.y += Math.sin(this.angle) * projectileSpeed;
    }

    draw(playerOffset) {
        const gl = this.gl;
        this.visualPosition = {
            x: -playerOffset.x + this.mapPosition.x + canvas.width / 4,
            y: +playerOffset.y - this.mapPosition.y + canvas.height / 4
        };
        // Update the buffer with the new position
        const vertices = new Float32Array([
            this.visualPosition.x - this.width, this.visualPosition.y - this.height, // bottom left
            this.visualPosition.x + this.width, this.visualPosition.y - this.height, // bottom right
            this.visualPosition.x - this.width, this.visualPosition.y + this.height, // top left
            this.visualPosition.x + this.width, this.visualPosition.y + this.height // top right
        ]);
        gl.useProgram(this.program);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.enableVertexAttribArray(this.mapPositionAttribute);
        gl.vertexAttribPointer(this.mapPositionAttribute, 2, gl.FLOAT, false, 0, 0);

        // Update the buffer data
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        // Set the resolution of the projectile
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the projectile
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);
        // Set the rotation
        gl.uniform2fv(this.rotationUniform, [Math.cos(this.angle), Math.sin(this.angle)]);

        // Set up texture buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.enableVertexAttribArray(this.textureAttribute);
        gl.vertexAttribPointer(this.textureAttribute, 2, gl.FLOAT, false, 0, 0);

        // Wait for texture to load before rendering
        if (!this.texture.loaded) return;

        // Bind texture
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.uniform1i(this.uTexture, 0);

        // Draw a projectile
        gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    checkDeletable() {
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

    getRange() {
        return ({
            "minX": this.mapPosition.x - (this.width / 2),
            "maxX": this.mapPosition.x + (this.width / 2),
            "minY": this.mapPosition.y - (this.height / 2),
            "maxY": this.mapPosition.y + (this.height / 2)
        })
    }
}