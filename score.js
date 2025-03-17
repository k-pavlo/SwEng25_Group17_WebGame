export class scoreClass {
    constructor(highScore1, score, hit){

        this.score = score;
        this.hit = hit;
        this.highScore1 = highScore1;
    }
 
    updateScore(hit, score){
        if(hit){
            score ++;
        }
        return score ;
    }

}