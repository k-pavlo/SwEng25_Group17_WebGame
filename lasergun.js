import { Weapon } from "./weapon.js";
import { projectile } from "./projectile.js";

export class lasergun extends Weapon {
    constructor(gl, program) {
        super(gl, program);
        this.gl = gl;
        this.shaderProgram = program; 
        this.cooldown = 10;  
        this.cooldownTimer = 0;
        this.speed = 7;
        this.range = 350;
        this.damage = 1;
        this.magAmmo = 30;
        this.currentAmmo = 30;
        this.maxAmmo = this.magAmmo * 10;
    }

    update(keys, cursorPosition, playerPosition) {
        super.update(keys, cursorPosition, playerPosition); // Call parent update

        if ((keys[" "] || keys["leftClick"]) && this.cooldownTimer === 0) {
            this.shoot(cursorPosition, playerPosition);
            this.cooldownTimer = this.cooldown;
        }
    }

    shoot(cursorPosition, playerPosition) {
        if (this.currentAmmo > 0) {
            this.projectiles.push(new projectile(this.gl, this.shaderProgram,  "/assets/laserBullet.png", cursorPosition, playerPosition, 10, 10, this.range, this.damage));
            this.currentAmmo--;
        }
    }
}