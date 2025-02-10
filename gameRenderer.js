class Renderer {
    constructor(canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        this.gl = canvas.getContext("webgl");
        if (!this.gl) {
            console.error("WebGL not supported!");
            return;
        }
        this.translation = { x: 0, y: 0 }; // Position tracking
        this.init();
    }

    init() {
        this.createShaders();
        this.createBuffers();
        this.defineSquare();
    }

    createShaders() {
        //shaders (vertex and fragment)
        const vertexShaderSource = `
            attribute vec2 a_position;
            uniform vec2 u_resolution;
            uniform vec2 u_translation;
            void main() {
                vec2 zeroToOne = (a_position + u_translation) / u_resolution;
                vec2 zeroToTwo = zeroToOne * 2.0;
                vec2 clipSpace = zeroToTwo - 1.0;
                gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
            }
        `;

        const fragmentShaderSource = `
            precision mediump float;
            uniform vec4 u_color;
            void main() {
                gl_FragColor = u_color;
            }
        `;

        const gl = this.gl;
        this.program = this.createProgram(vertexShaderSource, fragmentShaderSource);
        gl.useProgram(this.program);
    }

    createProgram(vertexSource, fragmentSource) {
        const gl = this.gl;
        const vertexShader = this.compileShader(gl.VERTEX_SHADER, vertexSource);
        const fragmentShader = this.compileShader(gl.FRAGMENT_SHADER, fragmentSource);

        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error("Error linking program:", gl.getProgramInfoLog(program));
            return null;
        }
        return program;
    }

    compileShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error("Error compiling shader:", gl.getShaderInfoLog(shader));
            return null;
        }
        return shader;
    }

    createBuffers() {
        const gl = this.gl;
        this.vertexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    }

    defineSquare() {
        const gl = this.gl;
        // Define square vertices
        const rectangleVertices = new Float32Array([
            400, 400,  // bottom left
            600, 400,  // bottom right
            400, 600,  // top left

            400, 600,  // top left
            600, 400,  // bottom right
            600, 600   // top right
        ]);

        gl.bufferData(gl.ARRAY_BUFFER, rectangleVertices, gl.STATIC_DRAW);

        // Attribute locations
        const positionAttribute = gl.getAttribLocation(this.program, "a_position");
        gl.enableVertexAttribArray(positionAttribute);
        gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);

        // Uniform locations
        const resolutionUniform = gl.getUniformLocation(this.program, "u_resolution");
        this.translationUniform = gl.getUniformLocation(this.program, "u_translation");
        const colorUniform = gl.getUniformLocation(this.program, "u_color");

        // Set resolution and color
        gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
        gl.uniform4f(colorUniform, 1.0, 1.0, 0.0, 1.0); // Yellow square
    }

    draw() {
        const gl = this.gl;
        gl.clearColor(0, 0.6, 0, 1);  // green background
        
        // Update translation based on global position object
        gl.uniform2f(this.translationUniform, position.x, position.y);

        // Clear screen and draw the square
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
}
