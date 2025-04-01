import { Weapon } from "./weapon.js";
import { projectile } from "./projectile.js";

export class shotgun extends Weapon {
    constructor(gl, program) {
        super(gl, program);
        this.gl = gl;
        this.shaderProgram = program; 
        this.cooldown = 30;  
        this.cooldownTimer = 0;
        this.speed = 5;
        this.range = 150;
        this.damage = 3;
    }

    update(keys, cursorPosition, playerPosition) {
        super.update(keys, cursorPosition, playerPosition); // Call parent update

        if ((keys[" "] || keys["leftClick"]) && this.cooldownTimer === 0) {
            this.shoot(cursorPosition, playerPosition);
            this.cooldownTimer = this.cooldown;
        }
    }

    shoot(cursorPosition, playerPosition) {
        this.projectiles.push(new projectile(this.gl, this.shaderProgram, "/assets/projectile.png", cursorPosition, playerPosition, 50, 100, this.range, this.damage));
    }
}