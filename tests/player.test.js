// Import the Player class
import { Player } from "../player.js";

// Mock the global canvas object
global.canvas = {
    width: 800,
    height: 600
};

// Mock WebGL context
const mockGL = {
    createBuffer: jest.fn(),
    bindBuffer: jest.fn(),
    bufferData: jest.fn(),
    useProgram: jest.fn(),
    getAttribLocation: jest.fn().mockReturnValue(0),
    enableVertexAttribArray: jest.fn(),
    vertexAttribPointer: jest.fn(),
    getUniformLocation: jest.fn().mockReturnValue({}),
    uniform4f: jest.fn(),
    uniform2f: jest.fn(),
    drawArrays: jest.fn(),
};

// Mock Shader Program
const mockProgram = {};

describe("Player Class Tests", () => {
    test("Sanity check: Player class instantiates correctly", () => {
        const player = new Player(mockGL, mockProgram, 5, [1, 0, 0, 1], 10, 10);

        expect(player).toBeDefined();
        expect(player.weapon).toBe(player.weapons.pistol); // Default weapon should be a pistol
    });

    test("Player movement updates position correctly", () => {
        const player = new Player(mockGL, mockProgram, 5, [1, 0, 0, 1], 10, 10);
        
        const keys = { "ArrowRight": true };
        const initialX = player.getPosition().x;
        
        player.update(keys, { x: 0, y: 0 });

        expect(player.getPosition().x).toBe(initialX + player.speed); // Should move right by speed
    });
});
