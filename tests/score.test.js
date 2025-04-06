import { scoreClass } from "../score.js";

describe("Score Tests", () => {
    let scoreInstance;

    beforeEach(() => {
        scoreInstance = new scoreClass(100, 0, true);
    });

    test("updateScore doesnt increment score on no hit", () => {
        const updatedScore = scoreInstance.updateScore(false, scoreInstance.score);
        expect(updatedScore).toBe(0); // Score should stay same
    });

    test("updateScore increments score on hit", () => {
        const updatedScore = scoreInstance.updateScore(true, scoreInstance.score);
        expect(updatedScore).toBe(1); // Score should increase by 1
    });

    test("resetScore resets score to 0", () => {
        scoreInstance.score = 50;
        const resetScore = scoreInstance.resetScore(scoreInstance.score);
        expect(resetScore).toBe(0); // Score should be reset to 0
    });

    test("leaderScore updates when score exceeds it", () => {
        const result = scoreInstance.leaderScore(150);
        expect(result).toBe(true);
        expect(scoreInstance.highScore1).toBe(150);
    });

    test("leaderScore doesnt update when score is less than", () => {
        const result = scoreInstance.leaderScore(90);
        expect(result).toBe(false);
        expect(scoreInstance.highScore1).toBe(100);
    });
});
