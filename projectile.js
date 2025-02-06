export class projectile{
    constructor(cursorX, cursorY){
        this.x=canvas.width/4;
        this.y=0;
        this.angle = Math.atan2(this.y-cursorY+canvas.height/2, this.x - cursorX+canvas.width/4);
    }

    update(projectileSpeed){
        this.x -= Math.cos(this.angle) * projectileSpeed;
        this.y -= Math.sin(this.angle) * projectileSpeed;
    }


    draw(gl, translationUniform){
        gl.uniform2f(translationUniform, this.x, this.y);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    checkDeletable(){
        if(this.x<-canvas.width || this.x>canvas.width || this.y<-canvas.height || this.y>canvas.height) return true;
        else return false;
    }
}