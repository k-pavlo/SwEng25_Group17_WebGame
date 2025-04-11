import { imageScreen } from "./imageScreen.js";

export class Background {
    constructor(gl, program, url, scrollSpeed = 0.0005) {
        this.scrollSpeed = scrollSpeed;
        this.offsetY = 0;
        this.imageScreen = new imageScreen(gl, program, url);
    }

    update() {
        this.offsetY += this.scrollSpeed;
        if (this.offsetY > 1.0) this.offsetY = 0;
    }

    draw() {
        this.imageScreen.draw({ y: this.offsetY });
    }
}
