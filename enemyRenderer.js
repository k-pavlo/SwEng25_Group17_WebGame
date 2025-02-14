import Enemy from "./Enemy.js";
let printStagger=10;
const MAX_ENEMIES = 1;
const ENEMY_SPEED = 10;
class EnemyRenderer {
    constructor(gl, program,cameraOffset) {
        this.gl = gl; // store WebGL rendering context
        this.program = program;
        this.enemies = []; // enemies array
        this.vertexBuffer = this.createBuffer(); // Create a reusable buffer


    }

    spawnNewEnemy(cameraOffset){
        const enemy = new Enemy(ENEMY_SPEED,cameraOffset);
            this.enemies.push(enemy);
    }
    
    // in WebGL, a buffer is a memory space on the GPU used to store data such as vertices, colors,
    // texture coordinates, or normals. The GPU uses buffers to render graphics efficiently.
    createBuffer() {
        // console.log("creating buffer for new enemy");

        const gl = this.gl;
        
        // define a single point at (0,0) in normalized device coordinates (NDC)
        const vertices = new Float32Array([0.0, 0.0]);
        
        // create a buffer object to store the vertex data
        // think of it as an empty container where you will later store vertex positions
        const buffer = gl.createBuffer();

        // binds the buffer object so WebGL knows which buffer to use
        // al.ARRAY_BUFFER tells WebGL that this buffer will hold vertex attributes(e.g., positions, colors, etc.)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

        // copies the vertices array(your point's position data) into the currently bound buffer
        // gl.STATIC_DRAW -> data doesn't change often(faster performance)
        // gl.DYNAMIC_DRAW -> data changes frequently(good for animations)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        return buffer;
    }

    update(cameraOffset) {
        // console.log("update function is running");
        // console.log(`Total enemies at start of update: ${this.enemies.length}`);

        if(this.enemies.length === 0){
            // console.log("Enemy list is empty during update!");
        }

        this.enemies.forEach(enemy => {
            enemy.update(cameraOffset);
            // console.log(`Enemy position before removal check: x=${enemy.visualX}, y=${enemy.visualY}`);
        });

        const beforeRemoval = this.enemies.length;
        // Remove enemies that moved out of bounds and spawn new ones
        this.enemies = this.enemies.filter(enemy => enemy.isActive);
        const afterRemoval = this.enemies.length;

        // console.log(`Enemies before removal: ${beforeRemoval}, after removal: ${afterRemoval}`);

        while(this.enemies.length < MAX_ENEMIES){
            this.spawnNewEnemy(cameraOffset);
            // console.log(`Enemy spawned, total: ${this.enemies.length}`);
        }


        // if(!this.enemy) return; // prevent updates when enemy is missing
        // this.enemy.update(); // Move enemy
        // // check if enemy moved out of bounds
        // if(this.enemy.visualX < -1.2 || this.enemy.visualX > 1.2 || this.enemy.visualY < -1.2 || this.enemy.visualY > 1.2){
        //     // console.log("enemy moved out, replace with new enemy");
        //     this.spawnNewEnemy();
        // }
    }

    detectCollisions(projectiles){
        projectiles.forEach(projectile => {
            this.enemies.forEach(enemy => {
                enemy.detectCollision(projectile.getRange());
            });
        });
    }

    draw(playerOffset) {
        const playerOffsetAsADecimalOfTheWholeScreen = {
            x:playerOffset.x/canvas.width, 
            y:playerOffset.y/canvas.height};
        // console.log("Executing draw function...");
        // console.log("Enemies array before draw check:", this.enemies);
        // console.log(`Total enemies before draw: ${this.enemies.length}`);

        if(!this.enemies.length === 0){
            // console.log("No enemies to draw!");
            return;
        }
        const gl = this.gl;
        
        // Get shader attribute adn unform locations from the shader program
        const positionAttrib = gl.getAttribLocation(this.program, "a_position");
        const translationUniform = gl.getUniformLocation(this.program, "u_translation");

        // console.log("Drawing enemies...");

        // enable the vertex attribute array for position
        gl.enableVertexAttribArray(positionAttrib);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.vertexAttribPointer(positionAttrib, 2, gl.FLOAT, false, 0, 0);
        
        // activate the shader program
        gl.useProgram(this.program);

        // Update enemy position
        this.enemies.forEach(enemy => {
            gl.uniform2f(translationUniform, 2*(enemy.visualPosition.x-0.5), -2*(enemy.visualPosition.y-0.5));
            gl.drawArrays(gl.POINTS, 0, 1);
            if(printStagger > 0){
                printStagger--;
            }
            else{
                printStagger=5;
                console.log("Enemy at map position", enemy.mapPosition);
                console.log("Enemy at visual position", enemy.visualPosition,"\n");
            }
        });
        // console.log(`Rendering ${this.enemies.length} enemies...`);
    }
}

export default EnemyRenderer;
