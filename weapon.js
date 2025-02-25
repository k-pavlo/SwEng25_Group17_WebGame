import { projectile } from "./projectile.js";

export class Weapon {
    constructor(gl, shaderProgram, cooldown = 20, speed = 5, color = [0.0, 1.0, 1.0, 1.0]) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.cooldown = cooldown;
        this.cooldownTimer = 0;
        this.speed = speed;
        this.color = color;
        this.projectiles = [];
    }

    update(keys, cursorPosition, playerPosition) {
        if (this.cooldownTimer > 0) {
            this.cooldownTimer--;
        } else if (keys[" "] || keys["leftClick"]) {
            this.shoot(cursorPosition, playerPosition);
            this.cooldownTimer = this.cooldown;
        }

        // Update and remove expired projectiles
        this.projectiles = this.projectiles.filter(p => !p.checkDeletable());
        for (let i = 0; i < this.projectiles.length; i++) {
            let proj = this.projectiles[i];
            proj.update(this.speed);
        }
    }

    shoot(cursorPosition, playerPosition) {
        this.projectiles.push(new projectile(this.gl, this.shaderProgram, cursorPosition, playerPosition, this.color, 10, 10));
    }

    draw(offset) {
        for (let i = 0; i < this.projectiles.length; i++) {
            let proj = this.projectiles[i];
            proj.draw(offset);
        }
    }

    getProjectiles(){
        return this.projectiles;
    }
}