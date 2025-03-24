// Player Class
import { pistol } from "./pistol.js";
import { shotgun } from "./shotgun.js";
import { assaultRifle } from "./assaultRifle.js";

export class Player {
    constructor(gl, program, speed, color, width, height) {
        this.width = width;
        this.height = height;
        this.gl = gl;
        this.program = program;
        this.mapPosition = { x: 0, y: 0 };
        this.speed = speed;
        this.color = color;
        this.buffer = gl.createBuffer();
        this.weapons = {
            pistol: new pistol(gl, program),
            shotgun: new shotgun(gl, program),
            assaultRifle: new assaultRifle(gl, program) 
        };
        // Set weapon unlock status
        this.weapons.pistol.unlocked = true; // Default weapon is always unlocked
        this.weapons.assaultRifle.unlocked = false; // Locked until 5 kills
        this.weapons.shotgun.unlocked = false; // Locked until 10 kills
        this.kills = 0;
        this.weapon = this.weapons.pistol; // Default to pistol

        this.vertices = new Float32Array([
            this.mapPosition.x - this.width, this.mapPosition.y - this.height, // bottom left
            this.mapPosition.x + this.width, this.mapPosition.y - this.height, // bottom right
            this.mapPosition.x - this.width, this.mapPosition.y + this.height, // top left

            this.mapPosition.x - this.width, this.mapPosition.y + this.height, // top left
            this.mapPosition.x + this.width, this.mapPosition.y - this.height, // bottom right
            this.mapPosition.x + this.width, this.mapPosition.y + this.height // top right
        ]);

        this.visualPosition={x:this.mapPosition.x+canvas.width/4, y:this.mapPosition.y+canvas.height/4};
        
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);
    }

    update(keys, cursorPosition) {
        //arrow key system
        if (keys["ArrowLeft"]) this.mapPosition.x -= this.speed;
        if (keys["ArrowRight"]) this.mapPosition.x += this.speed;
        if (keys["ArrowUp"]) this.mapPosition.y += this.speed;
        if (keys["ArrowDown"]) this.mapPosition.y -= this.speed;

        //WASD system
        if (keys["a"]) this.mapPosition.x -= this.speed;
        if (keys["d"]) this.mapPosition.x += this.speed;
        if (keys["w"]) this.mapPosition.y += this.speed;
        if (keys["s"]) this.mapPosition.y -= this.speed;

        // **Weapon switching using number keys**
        if (keys["1"]) this.weapon = this.weapons.pistol;
        if (keys["2"] && this.weapons.assaultRifle.unlocked) this.weapon = this.weapons.assaultRifle;
        if (keys["3"] && this.weapons.shotgun.unlocked) this.weapon = this.weapons.shotgun;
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
        this.visualPosition={
            x:canvas.width/2, 
            y:canvas.height/2};
        const gl = this.gl;
        gl.useProgram(this.program);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        
        // Retrieve and enable the position attribute
        this.positionAttribute = gl.getAttribLocation(this.program, "a_position");
        gl.enableVertexAttribArray(this.positionAttribute);
        gl.vertexAttribPointer(this.positionAttribute, 2, gl.FLOAT, false, 0, 0);
        // Update uniforms
        this.resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        this.colorUniform = gl.getUniformLocation(this.program, "u_color");
        
        

        // Update the buffer data        
        gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STATIC_DRAW);

        // Set the color of the player
        gl.uniform4f(this.colorUniform, ...this.color);
        // Set the resolution of the player
        gl.uniform2f(this.resolutionUniform, canvas.width, canvas.height);
        // Set the translation (position) of the player
        gl.uniform2f(this.translationUniform, this.visualPosition.x, this.visualPosition.y);
        
        // Draw the player
        gl.drawArrays(gl.TRIANGLES, 0, 6);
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

    addKill() {
        this.kills++;
        console.log(`Kills: ${this.kills}`);
        this.checkWeaponUnlock();
    }

    checkWeaponUnlock() {
        if (this.kills >= 5 && !this.weapons.assaultRifle.unlocked) {
            this.weapons.assaultRifle.unlocked = true;
            console.log("Unlocked Assault Rifle (Press 2)");
        }
        if (this.kills >= 10 && !this.weapons.shotgun.unlocked) {
            this.weapons.shotgun.unlocked = true;
            console.log("Unlocked Shotgun (Press 3)");
        }
    }
} 