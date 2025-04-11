export class scoreClass {
    constructor(highScore1, score, hit) {

        this.score = score;
        this.hit = hit;
        this.highScore1 = highScore1;
    }

    updateScore(hit, score) {
        if (hit) {
            score++;
        }
        return score;
    }

    resetScore(score) {
        score = 0;
        return score;
    }


    leaderScore(score) {
        if (score > this.highScore1) {
            this.highScore1 = score;
            return true;
        }
        else {
            return false;
        }
    }


}