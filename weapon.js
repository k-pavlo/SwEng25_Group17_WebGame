import { projectile } from "./projectile.js";
import { soundManager } from "./main.js";

export class Weapon {
    constructor(gl, shaderProgram, color = [0.0, 1.0, 1.0, 1.0]) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.cooldown = 20;
        this.cooldownTimer = 0;
        this.speed = 3;
        this.color = color;
        this.projectiles = [];
        this.range = 250;
        this.damage = 2;
        this.magAmmo = 15;
        this.currentAmmo = 15;
        this.maxAmmo = this.magAmmo * 10;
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
        if (this.currentAmmo > 0) {
            this.projectiles.push(new projectile(this.gl, this.shaderProgram, "/assets/projectile.png", cursorPosition, playerPosition, 10, 10, this.range, this.damage));
            this.currentAmmo--;
        }
    }

    reload() {
        if (this.maxAmmo > 0) {
            soundManager.play("reload");
            this.maxAmmo = this.maxAmmo - (this.magAmmo - this.currentAmmo);
            this.currentAmmo = this.magAmmo;
        }
    }

    draw(offset) {
        for (let i = 0; i < this.projectiles.length; i++) {
            let proj = this.projectiles[i];
            proj.draw(offset);
        }
    }

    getProjectiles() {
        return this.projectiles;
    }

    addAmmo() {
        this.maxAmmo += this.magAmmo;
    }

    reset() {
        this.currentAmmo = this.magAmmo;
        this.maxAmmo = this.magAmmo * 10;
        this.projectiles = [];
    }
}