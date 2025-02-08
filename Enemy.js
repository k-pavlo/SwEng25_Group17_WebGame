class Enemy{

    constructor(speed){

        // 0: left, 1: right, 2: top, 3: bottom
        const spawnSide = Math.floor(Math.random() * 4);
        switch(spawnSide){
            case 0: // spawn from the left
                this.x = -1; // start from the leftmost side of the screen
                this.y = Math.random() * 2 - 1; // Random number between -1 and 1
                //this.speedX = speed; // move right
                //this.speedY = (Math.random() - 0.5) * speed; // random vertical movement
                break;
            case 1: // spawn from the right
                this.x = 1; // start at the rightmost side of the screen
                this.y = (Math.random() * 2 - 1) * speed;
                //this.speedX = -speed; // move left
                //this.speedY = (Math.random() - 0.5) * speed;
                break;
            case 2: // top
                this.x = Math.random() * 2 -1;
                this.y = 1; // start at the top of the screen
                //this.speedX = (Math.random() - 0.5) * speed; // random horizental movement
                //this.speedY = -speed; // move downward
                break;
            case 3: // bottom
                this.x = Math.random() * 2 - 1;
                this.y = -1 // start at the bottom of the screen
                //this.speedX = (Math.random() - 0.5) * speed;
                //this.speedY = speed; // move upward
                break;
        }
        this.speed = speed;
        this.isActive = true; // flag to track if enemy is active;

        // compute direction vector towards (0,0)
        let dx = 0 - this.x;
        let dy = 0 - this.y;
        let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

        // normalize the direction vector
        this.speedX = (dx / distanceToCenter) * this.speed;
        this.speedY = (dy / distanceToCenter) * this.speed;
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