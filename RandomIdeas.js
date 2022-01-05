

////////////////////
//Deze particles spawnen als een cirkel en krimpen vervolgens naar het middelpunt voordat het weer uitzet naar een cirkel. Een soort pulse effect
//Dit komt doordat ik de start x en y positie niet opsla en gebruik in de update functie. In plaats daarvan gebruik ik de huidige positie in de formule
////////////////////


class CircleParticle {
    constructor(x, y, color, radius) {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        //this.size = Math.random() * 1.5 + 1;
        this.size = 10;
        this.color = "white";
        this.brightness = 0;

        this.movement = 0;
        this.outOfBounds = false;

        this.velocity = 0.05;
        this.radius = 5;

        //PI * 2 staat gelijk aan 360 graden. Deze waarde zorgt er dus voor dat de particle spawned op een random plek tussen 0 en 360 graden op de cirkel
        this.radians = Math.random() * (Math.PI * 2);
    }

    update() {
        this.brightness = 1;

        //Update de radians zodat het in een cirkel gaat. Anders wordt het een lijn
        this.radians += this.velocity;
        this.x = this.x + Math.cos(this.radians) * 10;
        this.y = this.y + Math.sin(this.radians) * 10;

        if (this.y >= canvas.height || this.x >= canvas.width) {
            this.outOfBounds = true;

        }
        else {
            this.outOfBounds = false;
        }
    }

    draw() {
        if (!this.outOfBounds) {
            context.beginPath();
            context.fillStyle = this.color;
            context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            context.fill();
        }
    }
}


////////////////////
//Deze particles bewegen in een 3d planeten effect rond een middelpunt. Dit komt doordat de x en y waardes van distanceFromCenter apart bepaald worden.
////////////////////


class CircleParticle {
    constructor() {
        this.startX = canvas.width / 2;
        this.startY = canvas.height / 2;
        this.x = this.startX;
        this.y = this.startY;

        this.size = Math.random() * 1.5 + 10;
        this.color = "white";
        this.brightness = 5;

        this.movement = 0;
        this.outOfBounds = false;

        this.velocity = 0.05;
        this.radius = 5;

        //PI * 2 staat gelijk aan 360 graden. Deze waarde zorgt er dus voor dat de particle spawned op een random plek tussen 0 en 360 graden op de cirkel
        this.radians = Math.random() * Math.PI * 2;
        //Bepaald de afstand van de particle vanaf het middelpunt van de cirkel. Deze wil ik random hebben
        this.distanceFromCenter = {x: randomIntFromRange(25, 100), y: randomIntFromRange(25, 100)};

    }

    update() {
        //Update de radians zodat het in een cirkel gaat. Anders wordt het een lijn
        this.radians += this.velocity;
        this.x = this.startX + Math.cos(this.radians) * this.distanceFromCenter.x;
        this.y = this.startY + Math.sin(this.radians) * this.distanceFromCenter.y;

        if (this.y >= canvas.height || this.x >= canvas.width) {
            this.outOfBounds = true;

        }
        else {
            this.outOfBounds = false;

        }
    }

    draw() {
        if (!this.outOfBounds) {
            context.beginPath();
            context.fillStyle = this.color;
            context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            context.fill();
        }
    }
}


////////////////////
//Extreme versie van de hypnose pulse. Deze particles vormen meerdere cirkels die dit doen
////////////////////


class CircleParticle {
    constructor() {
        this.startX = canvas.width / 2;
        this.startY = canvas.height / 2;
        this.x = this.startX;
        this.y = this.startY;

        this.size = Math.random() * 1.5 + 2;
        this.color = "white";
        this.brightness = 5;

        this.movement = 0;
        this.outOfBounds = false;

        this.velocity = 0.05;
        this.radius = 5;

        //PI * 2 staat gelijk aan 360 graden. Deze waarde zorgt er dus voor dat de particle spawned op een random plek tussen 0 en 360 graden op de cirkel
        this.radians = Math.random() * Math.PI * 2;
        //Bepaald de afstand van de particle vanaf het middelpunt van de cirkel. Deze wil ik random hebben
        if (canvas.width > canvas.height) {
            this.distanceFromCenter = randomIntFromRange(1, canvas.width / 80);
        } else {
            this.distanceFromCenter = randomIntFromRange(1, canvas.height);
        }

    }

    update() {
        //Update de radians zodat het in een cirkel gaat. Anders wordt het een lijn
        this.radians += this.velocity;
        this.x = this.x + Math.cos(this.radians) * this.distanceFromCenter;
        this.y = this.y + Math.sin(this.radians) * this.distanceFromCenter;


        if (this.y >= canvas.height || this.x >= canvas.width || this.y <= 0 || this.x <= 0) {
            this.outOfBounds = true;
        } else {
            this.outOfBounds = false;
            this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;
            let red = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellRed;
            let green = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellGreen;
            let blue = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBlue;
            this.color = "rgba(" + red + "," + green + "," + blue + "," + this.brightness + ")";
            //this.color = "white";
        }
    }

    draw() {
        if (!this.outOfBounds) {
            context.beginPath();
            context.fillStyle = this.color;
            context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            context.fill();
        }
    }
}