// Player Class
import { blaster } from "./blaster.js";
import { cannon } from "./cannon.js";
import { lasergun} from "./lasergun.js";
import { loadTexture } from "./textureLoader.js";
import { Matrix3 } from "./matrix3.js";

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
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.matrixUniform = gl.getUniformLocation(this.program, "u_matrix");
        this.uTexture = gl.getUniformLocation(this.program, "u_texture");
        this.uFlash = gl.getUniformLocation(this.program, "u_flash");

        this.weapons = {
            blaster: new blaster(gl, projectileProgram),
            cannon: new cannon(gl, projectileProgram),
            lasergun: new lasergun(gl, projectileProgram) 
        };
        this.lives = 3; // player's health
        this.invincible = false; 
        this.invincibleUntil = 0; // add a cooldown period where player can't be hit again
        // Set weapon unlock status
        this.weapons.blaster.unlocked = true; // Default weapon is always unlocked
        this.weapons.lasergun.unlocked = false; // Locked until 5 kills
        this.weapons.cannon.unlocked = false; // Locked until 10 kills
        this.kills = 0;
        this.weapon = this.weapons.blaster; // Default to blaster

        this.vertices = new Float32Array([
            this.mapPosition.x - this.width, this.mapPosition.y - this.height, // top left
            this.mapPosition.x + this.width, this.mapPosition.y - this.height, // top right
            this.mapPosition.x - this.width, this.mapPosition.y + this.height, // bottom left
            this.mapPosition.x + this.width, this.mapPosition.y + this.height, // bottom right
        ]);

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

        this.visualPosition={x:this.mapPosition.x+canvas.width/4, y:this.mapPosition.y+canvas.height/4};
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
        
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.textureCoords, gl.STATIC_DRAW);
    }

    update(keys, cursorPosition) {
        
        this.rotationAngle = Math.atan2(this.visualPosition.x / 2 - cursorPosition.x, this.visualPosition.y / 2 - cursorPosition.y);
        
        // movement key system
        if (keys["ArrowLeft"] || keys["a"]) this.mapPosition.x -= this.speed;
        if (keys["ArrowRight"] || keys["d"]) this.mapPosition.x += this.speed;
        if (keys["ArrowUp"] || keys["w"]) this.mapPosition.y += this.speed;
        if (keys["ArrowDown"] || keys["s"]) this.mapPosition.y -= this.speed;
        
        // **Weapon switching using number keys**
        if (keys["1"]) this.weapon = this.weapons.blaster;
        if (keys["2"] && this.weapons.lasergun.unlocked) this.weapon = this.weapons.lasergun;
        if (keys["3"] && this.weapons.cannon.unlocked) this.weapon = this.weapons.cannon;
        if (keys["r"]) this.weapon.reload();

        // for (let i = 0; i < ammoDrops.length; i++) {
        //     if (ammoDrops[i].checkCollision(this)) {
        //         this.weapon.maxAmmo += ammoDrops[i].ammoAmount; // Add ammo to player's max ammo
        //     }
        // }

        this.weapon.update(keys, cursorPosition, this.getPosition());
        document.getElementById("ammoDisplay").innerText = `Ammo: ${this.weapon.currentAmmo} / ${this.weapon.maxAmmo}`;
        document.getElementById("weaponDisplay").innerText = `Weapon: ${this.weapon.constructor.name}`;

    }

    draw() {
        this.visualPosition.x = canvas.width / 2;
        this.visualPosition.y = canvas.height / 2;
        const gl = this.gl;
        gl.useProgram(this.program);
        
        // Set up position buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.enableVertexAttribArray(this.positionAttribute);
        gl.vertexAttribPointer(this.positionAttribute, 2, gl.FLOAT, false, 0, 0);

        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        
        // Compute the matrices
        this.translationMatrix = Matrix3.translation(this.visualPosition.x, this.visualPosition.y);
        this.rotationMatrix = Matrix3.rotation(this.rotationAngle);
        this.scaleMatrix = Matrix3.scaling(1, 1);

        // Multiply the matrices.
        this.matrix = Matrix3.multiply(this.translationMatrix, this.rotationMatrix);
        this.matrix = Matrix3.multiply(this.matrix, this.scaleMatrix);

        // Set the matrix.
        gl.uniformMatrix3fv(this.matrixUniform, false, this.matrix);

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

        // Update flash effect
        if (this.invincible) {
            gl.uniform1f(this.uFlash, 0.7);
        } else {
            gl.uniform1f(this.uFlash, 0.0);
        }

        // Draw the player
        gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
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

    getSpeed(){
        return this.speed;
    }

    setSpeed(speed){
        this.speed = speed;
    }

    getLives(){
        return this.lives;
    }

    loseLife(soundManager){
        if(this.invincible) return;
        soundManager.play("hit sound");
        this.lives--;
        this.invincible = true;
        this.invincibleUntil = performance.now() + 1000; // 1 second of invincibility
    }

    updateInvincibility(){
        if(this.invincible && performance.now() >= this.invincibleUntil){
            this.invincible = false;
        }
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

    addKill() {
        this.kills++;
        console.log(`Kills: ${this.kills}`);
        this.checkWeaponUnlock();
    }

    checkWeaponUnlock() {
        if (this.kills >= 5 && !this.weapons.lasergun.unlocked) {
            this.weapons.lasergun.unlocked = true;
            console.log("Unlocked lasergun (Press 2)");
            document.getElementById("Lasergun_Unlock").style.display = "block";
            document.getElementById("weapon2").style.display = "block";
            setTimeout(() => {
                document.getElementById("Lasergun_Unlock").style.display = "none";
            }, 2000);
        }
        if (this.kills >= 10 && !this.weapons.cannon.unlocked) {
            this.weapons.cannon.unlocked = true;
            console.log("Unlocked cannon (Press 3)");
            document.getElementById("Cannon_Unlock").style.display = "block";
            document.getElementById("weapon3").style.display = "block";
            setTimeout(() => {
                document.getElementById("Cannon_Unlock").style.display = "none";
            }, 2000);
        }
    }
} 