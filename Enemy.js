class Enemy{
    
    constructor(x, y, size, speedX, speedY){
        this.x = x;
        this.y = y;
        this.size = size;
        this.speedX = speedX;
        this.speedY = speedY;
    }

    update(){
        // Move enemy
        this.x += this.speedX;
        this.y += this.speedY;

        // Bounce when reaching edges
        if(this.x > 1 || this.x < -1) this.speedX *= -1;
        if(this.y > 1 || this.y < -1) this.speedY *= -1;
    }


}

export default Enemy;