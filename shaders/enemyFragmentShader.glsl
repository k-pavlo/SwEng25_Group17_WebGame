precision highp float; // specifies high precision for floating-point calculations
void main() {

    // convert fragment position to a normalized range (-1, 1)
    // gl_PointCoord is a built-in variable that provides the fragment's position
    // within the point primitive in normalized coordinates (0.0 to 1.0).    
    // Convert the fragment position to a normalized range (-0.5, 0.5),
    // so that the center of the point is at (0,0).

    vec2 coord = gl_PointCoord - vec2(0.5);


    // compute the Euclidean distance from the center of the point
    // length() computes sqrt(xˆ2 + yˆ2)

    float dist = length(coord);


    // if the distance from the center is greater than 0.5, discard the fragment.
    // this ensures only fragments inside the circular region are drawn

    if(dist > 0.5){
        discard; // discard removes the fragment, making it transparent
    }
    

    // set the fragment color to solid red with full opacity (RGBA: 1.0, 0.0, 0.0, 1.0)

    gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); // red color
}
