const REROUTETIMER=20;
class Enemy{

    constructor(gl, program, speed, playerPosition, color){
        this.gl=gl;
        this.program = program;
        this.color=color;
        this.rerouteCounter=0;
        this.mapPosition = { x: 0, y: 0 };
        // 0: left, 1: right, 2: top, 3: bottom
        let spawnSide = Math.floor(Math.random() * 4);
        spawnSide=0;
        switch(spawnSide){
            case 0: // spawn from the left
                this.mapPosition.x = -canvas.width/2; // start from the leftmost side of the screen
                this.mapPosition.y = (Math.random() * 2 - 1)*canvas.width/4; // Random number between -1 and 1
                this.mapPosition.y=0;
                break;
            case 1: // spawn from the right
                this.mapPosition.x = canvas.width/2; // start at the rightmost side of the screen
                this.mapPosition.y = (Math.random() * 2 - 1)*canvas.width/4;
                break;
            case 2: // top
                this.mapPosition.x = (Math.random() * 2 - 1)*canvas.height/4;
                this.mapPosition.y = canvas.height/2; // start at the top of the screen
                break;
            case 3: // bottom
                this.mapPosition.x = (Math.random() * 2 - 1)*canvas.height/4;
                this.mapPosition.y = -canvas.height/2 // start at the bottom of the screen
                break;
        }
        this.visualPosition= {
            x:(this.mapPosition.x+1 - cameraOffset.x)/(canvas.width)+1,
            y: (this.mapPosition.y+ canvas.height/4 - cameraOffset.y)/(canvas.height/2)
        }
        


        this.speed = speed;
        this.isActive = true; // flag to track if enemy is active;
        // compute direction vector towards (0,0)
        let dx = (0.5-this.visualPosition.x)*2;
        let dy = (0.5-this.visualPosition.y)*2;
        let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

        // normalize the direction vector
        this.speedX = (dx / distanceToCenter) * this.speed;
        this.speedY = (dy / distanceToCenter) * this.speed;
    }

    recalculateDirection(cameraOffset){
        let dx
    }

    update(cameraOffset){
        /* ADJUST AIM EVERY 20 FRAMES
        if(this.rerouteCounter>0){
            this.rerouteCounter--;
        }
        else{
            this.rerouteCounter=REROUTETIMER;
            this.mapPosition.x = this.visualPosition.x*canvas.width/2;
            this.mapPosition.y = this.visualPosition.y*canvas.height/2;

            // compute direction vector towards (0,0)
            let dx = 0 - this.visualPosition.x;
            let dy = 0 - this.visualPosition.y;
            let distanceToCenter = Math.sqrt(dx*dx + dy*dy);

            // normalize the direction vector
            this.speedX = (dx / distanceToCenter) * this.speed;
            this.speedY = (dy / distanceToCenter) * this.speed;
        }
        */
        // move enemy
        this.mapPosition.x += this.speedX;
        this.mapPosition.y += this.speedY;

        this.visualPosition= {
            x:(this.mapPosition.x+1 - cameraOffset.x)/(canvas.width)+1,
            y: (((this.mapPosition.y - cameraOffset.y)/(canvas.height))*-1)
        }

        // check if enemy is off-screen
        if(this.visualPosition.x < -1.2 || this.visualPosition.x > 1.2 || this.visualPosition.y < -1.2 || this.visualPosition.y > 1.2){
            this.isActive = false; // mark enemy inactive
        }
    }

    detectCollision(collisionRange){
        if(this.mapPosition.x<collisionRange.maxX && this.mapPosition.x>collisionRange.minX && this.mapPosition.y<collisionRange.maxY && this.mapPosition.y>collisionRange.minY){
            this.isActive = false;
        }
    }
}

export default Enemy;