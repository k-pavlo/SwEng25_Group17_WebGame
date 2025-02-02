class Enemy{

    constructor(size, speed){
        this.size = size;

        // 0: left, 1: right, 2: top, 3: bottom
        const spawnSide = Math.floor(Math.random() * 4);
        switch(spawnSide){
            case 0: // left
                this.x = -1;
                this.y = Math.random() * 2 - 1; // Random number between -1 and 1
                this.speedX = speed;
                this.speedY = (Math.random() - 0.5) * speed;
                break;
            case 1: // right
                this.x = 1;
                this.y = (Math.random() - 0.5) * speed;
                this.speedX = -speed;
                this.speedY = (Math.random() - 0.5) * speed;
                break;
            case 2: // top
                this.x = Math.random() * 2 -1;
                this.y = 1;
                this.speedX = (Math.random() - 0.5) * speed;
                this.speedY = -speed;
                break;
            case 3: // bottom
                this.x = Math.random() * 2 - 1;
                this.y = -1
                this.speedX = (Math.random() - 0.5) * speed;
                this.speedY = speed;
                break;
        }
        this.isActive = true; // flag to track if enemy is active;
    }

    update(){
        // move enemy
        this.x += this.speedX;
        this.y += this.speedY;
        // check if enemy is off-screen
        if(this.x < -1.2 || this.x > 1.2 || this.y < -1.2 || this.y > 1.2){
            this.isActive = false; // mark enemy inactive
        }
    }
}

export default Enemy;