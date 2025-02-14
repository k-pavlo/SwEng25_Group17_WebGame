class Enemy{

    constructor(speed, player, canvas){
        if(!player || !canvas){
            throw new Error("Missing player or canvas parameter in Enemy constructor");
        }
        this.player = player;
        this.canvas = canvas;

        // 0: left, 1: right, 2: top, 3: bottom
        const spawnSide = Math.floor(Math.random() * 4);
        switch(spawnSide){
            case 0: // spawn from the left
                this.x = -1; // start from the leftmost side of the screen
                this.y = Math.random() * 2 - 1; // Random number between -1 and 1
                break;
            case 1: // spawn from the right
                this.x = 1; // start at the rightmost side of the screen
                this.y = (Math.random() * 2 - 1) * speed;
                break;
            case 2: // top
                this.x = Math.random() * 2 -1;
                this.y = 1; // start at the top of the screen
                break;
            case 3: // bottom
                this.x = Math.random() * 2 - 1;
                this.y = -1 // start at the bottom of the screen
                break;
        }
        this.speed = speed;
        this.isActive = true; // flag to track if enemy is active;
        const glPointSize = 40;
        const scaleFactor = 0.8;
        this.size = ((glPointSize / canvas.width) * 2) * scaleFactor; // scale down to NDC
        console.log(`Enemy size in NDC: ${this.size}`);
        // Store 'u_translation' uniform location
       // this.u_translation = [this.x, this.y];
        // add enemy size, matching WebGL point size
        this.updatedDirection();
    }

        // update direction towards player
    updatedDirection(){
        const playerPos = this.player.getPosition();
        console.log(`Raw Player Position: x=${playerPos.x}, y=${playerPos.y}`);
        const ndcPlayerX = (playerPos.x / this.canvas.width) * 2 - 1;
        const ndcPlayerY = 1 - (playerPos.y / this.canvas.height) * 2;

        // compute direction vector towards player
        let dx = ndcPlayerX - this.x;
        let dy = ndcPlayerY - this.y;
        let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

        // normalize the direction vector
        if(distanceToCenter > 0){
            this.speedX = (dx / distanceToCenter) * this.speed;
            this.speedY = (dy / distanceToCenter) * this.speed;
        }
    }  
    //kk
    update(){
        this.updatedDirection(); // update direction towards player
        // move enemy
        this.x += this.speedX;
        this.y += this.speedY;
        
        // update 'u_translation' uniform
        // this.u_translation[0] = this.x;
        // this.u_translation[1] = this.y;

        // check if enemy is off-screen
        if(this.x < -1.2 || this.x > 1.2 || this.y < -1.2 || this.y > 1.2){
            this.isActive = false; // mark enemy inactive
        }
    }
}

export default Enemy;