import { projectile } from "./projectile.js";

export class Weapon {
    constructor(gl, shaderProgram, color = [0.0, 1.0, 1.0, 1.0]) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.cooldown = 20;
        this.cooldownTimer = 0;
        this.speed = 5;
        this.color = color;
        this.projectiles = [];
        this.range = 100;
        this.damage = 2;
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
        this.projectiles.push(new projectile(this.gl, this.shaderProgram, "/assets/projectile.png", cursorPosition, playerPosition, 50, 100, this.range, this.damage));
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