// Import the Projectile class
import { projectile } from "../projectile.js";

// Mock the global canvas object
global.canvas = {
    width: 800,
    height: 600
};

const textureSrc = "mock.png";

// Mock WebGL context
const mockGL = {
    createBuffer: jest.fn(() => ({})),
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
    createTexture: jest.fn().mockReturnValue({
        loaded: true,
    }),
    uniform2fv: jest.fn(),
};

// Mock Shader Program
const mockProgram = {};

describe("Projectile Class Tests", () => {
    let proj;
    let cursorPosition;
    let playerMapPosition;

    beforeEach(() => {
        cursorPosition = { x: 400, y: 300 };
        playerMapPosition = { x: 100, y: 100 };
        proj = new projectile(mockGL, mockProgram, textureSrc, cursorPosition, playerMapPosition, 10, 10, 100, 10);
        mockGL.createTexture.mockReturnValue({ loaded: true });
    });

    test("Projectile initializes correctly", () => {
        expect(proj).toBeDefined();
        expect(proj.mapPosition).toEqual(playerMapPosition);
        expect(proj.startPosition).toEqual(playerMapPosition);
        expect(proj.maxRange).toBe(100);
        expect(proj.damage).toBe(10);
        expect(proj.vertexBuffer).toBeDefined();
        expect(proj.indexBuffer).toBeDefined();
        expect(proj.textureBuffer).toBeDefined();
        expect(mockGL.createBuffer).toHaveBeenCalled();
        expect(mockGL.bindBuffer).toHaveBeenCalled();
        expect(mockGL.bufferData).toHaveBeenCalled();
    });

    test("Projectile updates position correctly", () => {
        const initialPosition = { ...proj.mapPosition };
        proj.update(5);
        expect(proj.mapPosition.x).not.toBe(initialPosition.x);
        expect(proj.mapPosition.y).not.toBe(initialPosition.y);
    });

    test("Projectile draw updates visual position and sets uniforms", () => {
        const playerOffset = { x: 50, y: 50 };
        proj.draw(playerOffset);

        expect(mockGL.bindBuffer).toHaveBeenCalledWith(mockGL.ARRAY_BUFFER, proj.vertexBuffer);
        expect(mockGL.bufferData).toHaveBeenCalled();
        expect(mockGL.uniform2f).toHaveBeenCalledWith(expect.anything(), canvas.width, canvas.height);
        expect(mockGL.uniform2f).toHaveBeenCalledWith(expect.anything(), proj.visualPosition.x, proj.visualPosition.y);
    });

    test("Projectile checkDeletable returns correct result", () => {
        expect(proj.checkDeletable()).toBe(false); // Initially, it should not be deletable

        // Simulate projectile moving past max range
        proj.mapPosition.x += 200;
        proj.mapPosition.y += 200;
        expect(proj.checkDeletable()).toBe(true);
    });

    test("Projectile getRange returns correct bounds", () => {
        const range = proj.getRange();
        expect(range.minX).toBe(proj.mapPosition.x - proj.width / 2);
        expect(range.maxX).toBe(proj.mapPosition.x + proj.width / 2);
        expect(range.minY).toBe(proj.mapPosition.y - proj.height / 2);
        expect(range.maxY).toBe(proj.mapPosition.y + proj.height / 2);
    });
});