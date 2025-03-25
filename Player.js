// Player Class
import { Weapon } from "./weapon.js";
import { pistol } from "./pistol.js";
import { shotgun } from "./shotgun.js";
import { assaultRifle } from "./assaultRifle.js";
import { loadTexture } from "./textureLoader.js";

export class Player {
    constructor(gl, program, projectileProgram, textureSrc, speed, width, height) {
        this.width = width;
        this.height = height;
        this.gl = gl;
        this.program = program;
        this.mapPosition = { x: 0, y: 0 };
        this.speed = speed;
        this.vertexBuffer = gl.createBuffer();
        this.indexBuffer = gl.createBuffer();
        this.textureBuffer = gl.createBuffer();
        this.texture = loadTexture(gl, textureSrc);
        // Retrieve and enable the attributes
        this.positionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.textureAttribute = gl.getAttribLocation(this.program, "a_texCoord");
        this.rotationUniform = gl.getUniformLocation(this.program, "u_rotation");

        this.weapons = {
            pistol: new pistol(gl, projectileProgram),
            shotgun: new shotgun(gl, projectileProgram),
            assaultRifle: new assaultRifle(gl, projectileProgram) 
        };
        this.weapon = this.weapons.pistol; // Default to pistol

        this.vertices = new Float32Array([
            // this.mapPosition.x - this.width, this.mapPosition.y - this.height, // top left
            // this.mapPosition.x + this.width, this.mapPosition.y - this.height, // top right
            this.mapPosition.x, this.mapPosition.y - this.height, // top center
            this.mapPosition.x - this.width, this.mapPosition.y + this.height, // bottom left
            this.mapPosition.x + this.width, this.mapPosition.y + this.height, // bottom right
        ]);

        this.indices = new Uint16Array([
            // 0, 1, 2,  // First triangle
            // 2, 1, 3   // Second triangle
            0, 1, 2
        ]);

        this.textureCoords = new Float32Array([
            0.5, 1.0,  // top center
            // 0.0, 1.0, // top left
            // 1.0, 1.0, // top right
            0.0, 0.0, // bottom left
            1.0, 0.0 // bottom right
        ]);

        this.visualPosition={x:this.mapPosition.x+canvas.width/4, y:this.mapPosition.y+canvas.height/4};
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
        
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.textureCoords, gl.STATIC_DRAW);
    }

    update(keys, cursorPosition) {
        // Compute direction vector from player to cursor
        let dx = cursorPosition.x - this.mapPosition.x;
        let dy = cursorPosition.y - this.mapPosition.y;

        // Calculate the angle (in radians)
        this.rotationAngle = Math.atan2(dy, dx);
        
        // movement key system
        if (keys["ArrowLeft"] || keys["a"]) this.mapPosition.x -= this.speed;
        if (keys["ArrowRight"] || keys["d"]) this.mapPosition.x += this.speed;
        if (keys["ArrowUp"] || keys["w"]) this.mapPosition.y += this.speed;
        if (keys["ArrowDown"] || keys["s"]) this.mapPosition.y -= this.speed;

        // **Weapon switching using number keys**
         if (keys["1"]) this.weapon = this.weapons.pistol;
         if (keys["2"] && this.weapons.assaultRifle) this.weapon = this.weapons.assaultRifle;
         if (keys["3"] && this.weapons.shotgun) this.weapon = this.weapons.shotgun;
    

        this.weapon.update(keys, cursorPosition, this.getPosition());
    }

    draw() {
        this.visualPosition={
            x:canvas.width/2, 
            y:canvas.height/2};
        const gl = this.gl;
        gl.useProgram(this.program);

        gl.uniform1f(this.rotationUniform, this.rotationAngle);
        
        // Set up position buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.enableVertexAttribArray(this.positionAttribute);
        gl.vertexAttribPointer(this.positionAttribute, 2, gl.FLOAT, false, 0, 0);
        
        // Update uniform
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");

        // Set up texture buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.enableVertexAttribArray(this.textureAttribute);
        gl.vertexAttribPointer(this.textureAttribute, 2, gl.FLOAT, false, 0, 0);
        
        // Set the resolution and translation (position) of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);

        // Wait for texture to load before rendering
        if (!this.texture.loaded) return;

        // Bind texture
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        const uTexture = gl.getUniformLocation(this.program, "u_texture");
        gl.uniform1i(uTexture, 0);
        
        // Draw the player
        gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    getPosition() {
        return this.mapPosition;
    }

    getOffset(){
        return({x:this.mapPosition.x, y:this.mapPosition.y});
    }

    detectCollision(enemies) {
        const playerCenter = this.getOffset();
        const playerRadius = Math.max(this.width, this.height) / 2;

        return enemies.some(enemy => {
            // Get enemy bounding box
            const enemyRange = enemy.getRange();

            // Find the closest point on the enemy's AABB to the player's center
            const closestX = Math.max(enemyRange.minX, Math.min(playerCenter.x, enemyRange.maxX));
            const closestY = Math.max(enemyRange.minY, Math.min(playerCenter.y, enemyRange.maxY));

            // Compute the distance between the player's center and the closest point
            const dx = playerCenter.x - closestX;
            const dy = playerCenter.y - closestY;
            const distanceSquared = dx * dx + dy * dy;

            // If the distance is less than the player's radius, there's a collision
            return distanceSquared < (playerRadius * playerRadius);
        });
    }

    getProjectiles(){
        return this.weapon.getProjectiles();
    }
} 