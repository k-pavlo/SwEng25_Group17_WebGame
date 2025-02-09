class HUD{

    constructor(gl){

        this.gl = gl;
        this.initShaders();
        this.initBuffers();
    }

    initShaders(){
        const vsSource = `
            attribute vec2 aPosition;
            attribute vec4 aColor;
            varying vec4 vColor;
            void main(void) {
                // Normalize the position to range -1 to 1 and translate to top-left corner
                vec2 scaleFactor = vec2(0.8, 0.8); // Scaling the square down (adjust these values for size)
                vec2 translation = vec2(-1.1, 0.3); // Move the square to top-left corner
    
                vec2 normalizedPosition = (aPosition / 500.0) * scaleFactor + translation;
                gl_Position = vec4(normalizedPosition, 0.0, 1.0);
                vColor = aColor; // Pass the color to the fragment shader
            }
        `;
        const fsSource = `
            precision mediump float;
            varying vec4 vColor;
            void main(void) {
                gl_FragColor = vColor; // Use the color passed from vertex shader
            }
        `;

    // Create and compile shaders
    const vertexShader = this.createShader(this.gl.VERTEX_SHADER, vsSource);
    const fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fsSource);


    //create the program
    this.shaderProgram = this.gl.createProgram();
    this.gl.attachShader(this.shaderProgram, vertexShader);
    this.gl.attachShader(this.shaderProgram, fragmentShader);
    this.gl.linkProgram(this.shaderProgram);
    this.gl.useProgram(this.shaderProgram);

    // Bind the position attribute
    this.positionAttribute = this.gl.getAttribLocation(this.shaderProgram, 'aPosition');
    this.gl.enableVertexAttribArray(this.positionAttribute);

    this.colorAttribute = this.gl.getAttribLocation(this.shaderProgram, 'aColor');
    this.gl.enableVertexAttribArray(this.colorAttribute);
    
    }
    createShader(type, source) {
        const shader = this.gl.createShader(type);
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);
        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            console.error('Shader compilation failed:', this.gl.getShaderInfoLog(shader));
            this.gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    initBuffers(){
        const rectangleVertices = new Float32Array([
            // Triangle  1
            80, 100,  // bottom left
            450, 100,  // bottom right
            80, 400,  // top left


            // Triangle  2
            80, 400,  // top left
            450, 100,  // bottom right
            450, 400   // top right
        ]);

        const whiteBoxColors = new Float32Array([
            // White color for the large box
            1.0, 1.0, 1.0, 1.0,
            1.0, 1.0, 1.0, 1.0,
            1.0, 1.0, 1.0, 1.0,
            1.0, 1.0, 1.0, 1.0,
            1.0, 1.0, 1.0, 1.0,
            1.0, 1.0, 1.0, 1.0
        ]);

        // Small boxes (5 small squares inside the large box)
        const smallBoxesVertices = new Float32Array([
            // First small box (two triangles)
            100, 150,  
            150, 150,  
            100, 200,
            100, 200,  
            150, 150,  
            150, 200,

            // Second small box
            170, 150,  
            220, 150,  
            170, 200,
            170, 200,  
            220, 150,  
            220, 200,

            // Third small box
            240, 150,  
            290, 150,  
            240, 200,
            240, 200,  
            290, 150,  
            290, 200,

            // Fourth small box
            310, 150,  
            360, 150,  
            310, 200,
            310, 200,  
            360, 150,  
            360, 200,

            // Fifth small box
            380, 150,  
            430, 150,  
            380, 200,
            380, 200,  
            430, 150,  
            430, 200
        ]);

        const smallBoxesColors = new Float32Array([
            // Color for the first small box (green)
            0.0, 1.0, 0.0, 1.0,  
            0.0, 1.0, 0.0, 1.0,  
            0.0, 1.0, 0.0, 1.0,
            0.0, 1.0, 0.0, 1.0,  
            0.0, 1.0, 0.0, 1.0,  
            0.0, 1.0, 0.0, 1.0,

            // Second small box (red)
            1.0, 0.0, 0.0, 1.0,  // R, G, B, Alpha
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,

           // Color for the first small box (red)
           1.0, 0.0, 0.0, 1.0,  // R, G, B, Alpha
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,

            // Color for the first small box (red)
            1.0, 0.0, 0.0, 1.0,  // R, G, B, Alpha
            1.0, 0.0, 0.0, 1.0,  
            1.0, 0.0, 0.0, 1.0,
            1.0, 0.0, 0.0, 1.0,  
            1.0, 0.0, 0.0, 1.0,  
            1.0, 0.0, 0.0, 1.0,

           // Color for the first small box (red)
           1.0, 0.0, 0.0, 1.0,  // R, G, B, Alpha
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,  
           1.0, 0.0, 0.0, 1.0,
        ]);

        // const buffer = this.gl.createBuffer();
        // this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);

        const VertexCombined = new Float32Array([...rectangleVertices, ...smallBoxesVertices]);
        const allColors = new Float32Array([...whiteBoxColors, ...smallBoxesColors]);
        
        const vertexBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, vertexBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, VertexCombined, this.gl.STATIC_DRAW);
        this.gl.vertexAttribPointer(this.positionAttribute, 2, this.gl.FLOAT, false, 0, 0);

        const colorBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, colorBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, allColors, this.gl.STATIC_DRAW);
        this.gl.vertexAttribPointer(this.colorAttribute, 4, this.gl.FLOAT, false, 0, 0);
    }


    draw(){
        const gl = this.gl;

        // Draw the square
        gl.clearColor(0.0, 0.0, 0.0, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.drawArrays(gl.TRIANGLES, 6, 30);

    };
}


// Main code
const canvas = document.getElementById("canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const gl = canvas.getContext("webgl");

// If WebGL is not supported
if (!gl) {
    alert("Your browser does not support WebGL");
}
const HUDConstruct = new HUD(gl);
HUDConstruct.draw();