export class score {
    constructor(highScore1, score, hit, gl){

        this.score = score;
        this.hit = hit;
        this.highScore1 = highScore1;
        this.gl = gl;

    }

    updateScore(hit, score){
        if(hit){
            score ++;
        }
    }

    draw(score){
        const gl = this.gl;
        gl.useProgram(this.program);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    }

}