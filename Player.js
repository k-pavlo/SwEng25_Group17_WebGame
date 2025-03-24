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
        this.textureBuffer = gl.createBuffer();
        this.texture = loadTexture(gl, textureSrc);
        // Retrieve and enable the attributes
        this.positionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.textureAttribute = gl.getAttribLocation(this.program, "a_texCoord");

        this.weapons = {
            pistol: new pistol(gl, projectileProgram),
            shotgun: new shotgun(gl, projectileProgram),
            assaultRifle: new assaultRifle(gl, projectileProgram) 
        };
        this.weapon = this.weapons.pistol; // Default to pistol

        this.vertices = new Float32Array([
            this.mapPosition.x - this.width, this.mapPosition.y - this.height, // bottom left
            this.mapPosition.x + this.width, this.mapPosition.y - this.height, // bottom right
            this.mapPosition.x - this.width, this.mapPosition.y + this.height, // top left
            this.mapPosition.x + this.width, this.mapPosition.y + this.height, // top right
        ]);

        this.textureCoords = new Float32Array([
            0.0, 1.0, // bottom left
            1.0, 1.0, // bottom right
            0.0, 0.0, // top left
            1.0, 0.0 // top right
        ]);

        this.visualPosition={x:this.mapPosition.x+canvas.width/4, y:this.mapPosition.y+canvas.height/4};
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.textureCoords, gl.STATIC_DRAW);
    }

    update(keys, cursorPosition) {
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
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    getPosition() {
        return this.mapPosition;
    }

    getOffset(){
        return({x:this.mapPosition.x, y:this.mapPosition.y});
    }
    getRange(){
        return({
            "minX":this.mapPosition.x-(this.width/2),
            "maxX":this.mapPosition.x+(this.width/2),
            "minY":this.mapPosition.y-(this.height/2),
            "maxY":this.mapPosition.y+(this.height/2)
        })
    }

    detectCollision(enemies){
        const thisRange=this.getRange();
        for (let i = 0; i < enemies.length; i++) {
            const enemyRange=enemies[i].getRange();
            if (
                enemyRange.minX < thisRange.maxX && 
                enemyRange.maxX > thisRange.minX &&
                enemyRange.minY < thisRange.maxY && 
                enemyRange.maxY > thisRange.minY) {
                    return true; // collision detected
            }
        }
        return false;
    }

    getProjectiles(){
        return this.weapon.getProjectiles();
    }
} 