import { Application, Graphics } from "pixi.js";

(async () => {
    const app = new Application();

    await app.init({
        resizeTo: window,
    });
    app.canvas.style.position = 'absolute';
    document.body.appendChild(app.canvas);

    const rectangle = new Graphics()
     .rect(400, 400, 200, 200)
     .fill({
        color: 0xffea00,
        alpha: 0.5
    })
     .stroke({
        width: 1,
        color: 0x00ff00
    });
    app.stage.addChild(rectangle);

    // const speed = 3;
    // app.ticker.add(() =>{
    //     rectangle.x += speed;

    //     if(rectangle.x > app.screen.width){
    //         rectangle.x = 0;
    //     }
    // })
    
    

    window.addEventListener("keydown", keysDown);
    window.addEventListener("keyup", keysUp)
    app.ticker.add(gameLoop);

    let keys = {};

    function keysDown(e){
        keys[e.keyCode] = true;
    }

    function keysUp(e){
        keys[e.keyCode] = false;
    }

    function gameLoop(){
        // arrow left
        if (keys["37"]){
            rectangle.x -= 5;
        }
        // arrow up
        if (keys["38"]){
            rectangle.y -= 5;
        }
        // arrow right
        if (keys["39"]){
            rectangle.x += 5;
        }
        // arrow down
        if (keys["40"]){
            rectangle.y += 5;
        }
    }

})();
