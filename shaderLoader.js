async function loadShaderFile(url) {
    const response = await fetch(url);
    return await response.text();
}

function compileShader(gl, source, type) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

async function setupShaders(gl, vertexShaderPath, fragmentShaderPath) {
    // Load shader sources from files
    const vertexShaderSource = await loadShaderFile(vertexShaderPath);
    const fragmentShaderSource = await loadShaderFile(fragmentShaderPath);

    // Compile shaders
    const vertexShader = compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);

    // Link shaders into a program
    const shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);

    // check if the linking was successful
    if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
        console.error("Shader program linking error:", gl.getProgramInfoLog(shaderProgram));
        return null;
    }

    return shaderProgram;
}

export { setupShaders };
