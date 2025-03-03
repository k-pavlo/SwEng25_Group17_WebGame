import { Weapon } from "./weapon.js";
import { projectile } from "./projectile.js";

export class assaultRifle extends Weapon {
    constructor(gl, program) {
        super(gl, program);
        this.gl = gl;
        this.shaderProgram = program; 
        this.cooldown = 5;  // Fire every 15 frames
        this.cooldownTimer = 0;
        this.speed = 5;
    }

    update(keys, cursorPosition, playerPosition) {
        super.update(keys, cursorPosition, playerPosition); // Call parent update

        if ((keys[" "] || keys["leftClick"]) && this.cooldownTimer === 0) {
            this.shoot(playerPosition, cursorPosition);
            this.cooldownTimer = this.cooldown;
        }
    }

    shoot(cursorPosition, playerPosition) {
        console.log("Gun: Firing a single bullet!");
        this.projectiles.push(new projectile(this.gl, this.shaderProgram, cursorPosition, playerPosition, this.color, 10, 10));
    }
}