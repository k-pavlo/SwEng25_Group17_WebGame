import { player } from "./main.js";
// import { AmmoDrop } from "./ammoDrop.js";
import { loadTexture } from "./textureLoader.js";
const REROUTETIMER = 60;
export class Enemy{

    constructor(gl, program, textureSrc, speed, playerPosition, width, height, health, type, bosstype){
        this.width= width;
        this.height=  height;
        this.gl=gl;
        this.program = program;
        this.rerouteCounter=0;
        this.mapPosition = { x: 0, y: 0 };
        this.health =  health; // Start all enemies with health status of 3
        this.bosstype = bosstype;
        this.hitFade = 0.0;
        //this.ammoDrops = [];
        this.vertexBuffer = gl.createBuffer();
        this.indexBuffer = gl.createBuffer();
        this.textureBuffer = gl.createBuffer();
        this.texture = loadTexture(gl, textureSrc);
        this.flashTimer = 0; // Time left for flash in frames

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

        //this.type = Math.floor(Math.random() * 3); // gives 3 different enemy types

        this.type = type;

        // Set color based on the randomly assigned type
        //this.color = this.enemyColours[this.type] || [1.0, 1.0, 1.0, 1.0]; // Default to white if type is undefined
        //this.color = color;

        // Define a farther spawn distance
        const minSpawnDistance = canvas.width / 4; 
        const maxSpawnDistance = canvas.width / 2;      // Up to full canvas width
        const randomDistance = minSpawnDistance + Math.random() * (maxSpawnDistance - minSpawnDistance);

        // 0: left, 1: right, 2: top, 3: bottom
        let spawnSide = Math.floor(Math.random() * 4);
        switch(spawnSide){
            case 0: // spawn from the left
                this.mapPosition.x = playerPosition.x - randomDistance; // start from the leftmost side of the screen
                this.mapPosition.y = playerPosition.y +(Math.random() * 2 - 1)*canvas.height/4; // Random number between -1 and 1
                break;
            case 1: // spawn from the right
                this.mapPosition.x = playerPosition.x + randomDistance; // start at the rightmost side of the screen
                this.mapPosition.y = playerPosition.y +(Math.random() * 2 - 1)*canvas.height/4;
                break;
            case 2: // top
                this.mapPosition.x = playerPosition.x + (Math.random() * 2 - 1)*canvas.width/4;
                this.mapPosition.y = playerPosition.y + randomDistance; // start at the top of the screen
                break;
            case 3: // bottom
                this.mapPosition.x = playerPosition.x + (Math.random() * 2 - 1)*canvas.width/4;
                this.mapPosition.y = playerPosition.y -randomDistance; // start at the bottom of the screen
                break;
        }
        this.visualPosition = {
            x:-playerPosition.x+(this.mapPosition.x)+(canvas.width/4), 
            y:+playerPosition.y-(this.mapPosition.y)+(canvas.height/4)
        };

        this.speed =  speed;
        this.isActive = true; // flag to track if enemy is active;
        // compute direction vector towards (0,0)
        let dx = playerPosition.x-this.mapPosition.x;
        let dy = playerPosition.y-this.mapPosition.y;
        let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

        // normalize the direction vector
        this.speedX = (dx / distanceToCenter) * this.speed;
        this.speedY = (dy / distanceToCenter) * this.speed;

        this.mapPositionAttribute = gl.getAttribLocation(this.program, "a_position");
        this.textureAttribute = gl.getAttribLocation(this.program, "a_texCoord");
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        this.uTexture = gl.getUniformLocation(this.program, "u_texture");
        this.uFlash = gl.getUniformLocation(this.program, "u_flash");

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.textureBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.textureCoords, gl.STATIC_DRAW);
    }

    recalculateDirection(playerPosition){
        this.rerouteCounter=REROUTETIMER;
        // compute direction vector towards (0,0)
        let dx = playerPosition.x-this.mapPosition.x;
        let dy = playerPosition.y-this.mapPosition.y;
        let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

        // normalize the direction vector
        this.speedX = (dx / distanceToCenter) * this.speed*(0.875+Math.random()/4);
        this.speedY = (dy / distanceToCenter) * this.speed*(0.875+Math.random()/4);
    }

    update(playerPosition){

        if (this.bosstype){
           // this.specialBossBehavior(playerPosition);
           this.boss(this.bosstype);
        }

        if(this.rerouteCounter>0){
            this.rerouteCounter--;
        }
        else{
            this.recalculateDirection(playerPosition);
        }
        this.mapPosition.x += this.speedX;
        this.mapPosition.y += this.speedY;

        // check if enemy is off-screen
        if(this.visualPosition.x < -canvas.width/1.5 || this.visualPosition.x > canvas.width/1.5 || this.visualPosition.y < -canvas.height/1.5 || this.visualPosition.y > canvas.height/1.5){
            this.isActive = false; // mark enemy inactive
        }

        //this.ammoDrops.forEach(ammoDrop => ammoDrop.update());
    }

    specialBossBehavior(playerPosition) {
        // Example: Boss shoots projectiles at intervals or changes direction
        // Add boss-specific behavior like attacks or unique movement patterns
        return playerPosition;
    }

    detectCollision(projectiles/*, ammoDrops*/){
        const thisRange=this.getRange();
        for (let i = 0; i < projectiles.length; i++) {
            const projectileRange=projectiles[i].getRange();
            const projectileDamage=projectiles[i].damage;
            if (
                projectileRange.minX < thisRange.maxX && 
                projectileRange.maxX > thisRange.minX &&
                projectileRange.minY < thisRange.maxY && 
                projectileRange.maxY > thisRange.minY) {
                    
                    this.flashTimer = 7; // frames to flash (adjust to taste)
                    this.health = this.health - projectileDamage;
                    this.hitFade = 1.0;
                if (this.health <= 0) {
                        this.spawnExplosion(this.visualPosition.x*2, this.visualPosition.y*2);
                        this.isActive = false;
                        console.log("Enemy Killed");
                        player.addKill();
                        const dropChance = Math.random();
                        if (dropChance < 0.3) {
                            console.log("drop");
                            player.weapon.addAmmo();
                        }
                        //const dropChance = Math.random();
                        // if (dropChance < 0.3) {
                        //     console.log("drop");
                        //     let ammoDrop = new AmmoDrop(this.gl, this.program, { x: this.visualPosition.x, y: this.visualPosition.y });
                        //     ammoDrops.push(ammoDrop);
                        // }
                    }
                    else{
                        console.log(`Enemy hit: ${this.health}`);
                        //let origin_color = this.color;
                        //this.color = [1.0, 0.0, 0.0, 1.0]; // bright red
                        this.width = this.width * .9;
                        this.height = this.height * .9;
                        // setTimeout(() => {
                        //     this.color = origin_color; // return to green, or store original
                        // }, 100); // flash for 100ms
                    }

                    //this.isActive = false; // mark enemy inactive
                    // Remove the projectile after collision
                    projectiles.splice(i, 1);
                    return true; // collision detected
            }
        }
    }

    draw(playerOffset){
        const gl = this.gl;
        this.visualPosition = {
            x:-playerOffset.x+this.mapPosition.x+canvas.width/4, 
            y:+playerOffset.y-this.mapPosition.y+canvas.height/4};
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

        if (this.hitFade > 0){
            this.hitFade -= 0.05;
        }

        /*
        const fadeFactor = Math.max(this.hitFade, 0);
        const blendedColor = [
            this.color[0] * (1 - fadeFactor) + 1.0 * fadeFactor,
            this.color[1] * (1 - fadeFactor),
            this.color[2] * (1 - fadeFactor),
            this.color[3]
        ];
        */

        // Set the color of the player
        // gl.uniform4f(this.colorUniform, ...this.color);
        //gl.uniform4f(this.colorUniform, ...blendedColor);
        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);
        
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
        if (this.flashTimer > 0) {
            gl.uniform1f(this.uFlash, 0.8);
            this.flashTimer--;
        } else {
            gl.uniform1f(this.uFlash, 0.0);
        }

        // Draw an enemy
        gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    getRange() {
        return({
            "minX":this.mapPosition.x-(this.width/2),
            "maxX":this.mapPosition.x+(this.width/2),
            "minY":this.mapPosition.y-(this.height/2),
            "maxY":this.mapPosition.y+(this.height/2)
        })
    }

    setSpeed(speed) {
        this.speed = speed;
    }

    boss(bosstype){
        this.bosstype = bosstype;

        if(bosstype){
            if (this.health == 0){
                return false;
            }
            else { 
                this.speed * this.health;
                return false;
             }
        }
        else {
            return false;
        }

        

    }

    spawnExplosion(x, y) {
        this.explosion = document.createElement('div');
        this.explosion.className = 'explosion';

        this.explosion.style.left = `${x}px`;
        this.explosion.style.top = `${y}px`;

        document.body.appendChild(this.explosion);

        this.explosion.addEventListener('animationend', () => {
            this.explosion.remove();
        });
    }

    // health(health, projectile){
    //     // if hit with projectile
    //     const thisRange=this.getRange();
    //     for (let i = 0; i < projectile.length; i++) {
    //         const projectileRange=projectile[i].getRange();
    //         if (
    //             projectileRange.minX < thisRange.maxX && 
    //             projectileRange.maxX > thisRange.minX &&
    //             projectileRange.minY < thisRange.maxY && 
    //             projectileRange.maxY > thisRange.minY) {
    //                 return true; // collision detected
    //         }
    //     }
        
    //         this.health = health --; // Health decrease
    //         if(health > 0){
    //             this.isActive = false;
    //         }

    
    // }
}