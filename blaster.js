import { Weapon } from "./weapon.js";
import { projectile } from "./projectile.js";

export class blaster extends Weapon {
    constructor(gl, program) {
        super(gl, program);
        this.gl = gl;
        this.shaderProgram = program; 
        this.cooldown = 15; 
        this.cooldownTimer = 0;
        this.speed = 3;
        this.range = 250;
        this.damage = 2;
        this.magAmmo = 15;
        this.currentAmmo = 15;
        this.maxAmmo = this.magAmmo * 10;
    }

    update(keys, cursorPosition, playerPosition) {
        super.update(keys, cursorPosition, playerPosition); // Call parent update
    }

    shoot(cursorPosition, playerPosition) {
        if (this.currentAmmo > 0 ) {
            this.projectiles.push(new projectile(this.gl, this.shaderProgram, "/assets/blasterBullet.png", cursorPosition, playerPosition, 10, 10, this.range, this.damage));
            this.currentAmmo--;
        }
    }
}