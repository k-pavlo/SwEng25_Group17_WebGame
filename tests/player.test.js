// Import the Player class
import { Player } from "../Player.js";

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
    let player;

    beforeEach(() => {
        document.body.innerHTML = `
            <div id="ammoDisplay"></div>
            <div id="weaponDisplay"></div>
        `;
        
        player = new Player(mockGL, mockProgram, 5, [1, 0, 0, 1], 10, 10);
        player.weapons.lasergun.unlocked = true;
        player.weapons.cannon.unlocked = true;
    });

    test("Sanity check: Player class instantiates correctly", () => {
        expect(player).toBeDefined();
        expect(player.weapon).toBe(player.weapons.blaster); // Default weapon should be a blaster
    });

    test("Player movement updates position correctly", () => {
        const keys = { "ArrowRight": true };
        const initialX = player.getPosition().x;
        
        player.update(keys, { x: 0, y: 0 });

        expect(player.getPosition().x).toBe(initialX + player.speed); // Should move right by speed
    });

    test("Player switches weapons correctly", () => {
        const keys = { "2": true }; // Switch to lasergun
        player.update(keys, { x: 0, y: 0 });

        expect(player.weapon).toBe(player.weapons.lasergun);

        keys["3"] = true; // Switch to cannon
        keys["2"] = false;
        player.update(keys, { x: 0, y: 0 });

        expect(player.weapon).toBe(player.weapons.cannon);

        keys["1"] = true; // Switch back to blaster
        keys["3"] = false;
        player.update(keys, { x: 0, y: 0 });

        expect(player.weapon).toBe(player.weapons.blaster);
    });

    test("Player detects collision with enemies", () => {
        const mockEnemy = {
            getRange: jest.fn().mockReturnValue({
                minX: 5,
                maxX: 15,
                minY: 5,
                maxY: 15
            })
        };

        player.mapPosition = { x: 10, y: 10 }; // Player position overlaps with enemy
        expect(player.detectCollision([mockEnemy])).toBe(true);

        player.mapPosition = { x: 20, y: 20 }; // Player position does not overlap with enemy
        expect(player.detectCollision([mockEnemy])).toBe(false);
    });

    test("Player's visual position is centered on the canvas", () => {
        player.draw();
        expect(player.visualPosition).toEqual({ x: canvas.width / 2, y: canvas.height / 2 });
    });

    test("Player's getRange returns correct bounds", () => {
        player.mapPosition = { x: 10, y: 10 };
        const range = player.getRange();

        expect(range.minX).toBe(5); // 10 - (10 / 2)
        expect(range.maxX).toBe(15); // 10 + (10 / 2)
        expect(range.minY).toBe(5); // 10 - (10 / 2)
        expect(range.maxY).toBe(15); // 10 + (10 / 2)
    });

    test("Player's getProjectiles returns weapon projectiles", () => {
        const mockProjectiles = [{ x: 0, y: 0 }];
        player.weapon.getProjectiles = jest.fn().mockReturnValue(mockProjectiles);

        expect(player.getProjectiles()).toBe(mockProjectiles);
    });

    test("Player's update method updates weapon state", () => {
        const cursorPosition = { x: 100, y: 100 };
        const keys = { "ArrowLeft": true };
        player.weapon.update = jest.fn();

        player.update(keys, cursorPosition);

        expect(player.weapon.update).toHaveBeenCalledWith(keys, cursorPosition, player.getPosition());
    });

    test("Player's draw method binds buffer and sets uniforms correctly", () => {
        player.draw();

        expect(mockGL.bindBuffer).toHaveBeenCalledWith(mockGL.ARRAY_BUFFER, player.buffer);
        expect(mockGL.bufferData).toHaveBeenCalledWith(mockGL.ARRAY_BUFFER, player.vertices, mockGL.STATIC_DRAW);
        expect(mockGL.uniform4f).toHaveBeenCalledWith(mockGL.getUniformLocation(mockProgram, "u_color"), ...player.color);
        expect(mockGL.uniform2f).toHaveBeenCalledWith(mockGL.getUniformLocation(mockProgram, "u_resolution"), canvas.width, canvas.height);
        expect(mockGL.uniform2f).toHaveBeenCalledWith(mockGL.getUniformLocation(mockProgram, "u_translation"), player.visualPosition.x, player.visualPosition.y);
        expect(mockGL.drawArrays).toHaveBeenCalledWith(mockGL.TRIANGLES, 0, 6);
    });
});