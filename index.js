import oriImage from "/canvaspoc-pixeleffects/img/ori.js";
import billyImage from "/canvaspoc-pixeleffects/img/billy.js";

let showImage = true;
let backgroundImage = new Image();
let animationId;
let particlesArray = [];
let maxParticles = 5000;
let mappedImage = [];
let trailAlpha = 0.05;
let rainColor = '#94BBCA';

//region setup
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');

init(billyImage.src);

//endregion

function init(newImageSRC) {
    //Animatie
    canvas.style.transition = "none";
    canvas.style.opacity = "0";
    setTimeout(() => {
        canvas.style.transition = "1s all ease";
        canvas.style.opacity = "1";
    }, 100);

    //Reset
    trailAlpha = 0.05;
    particlesArray = [];

    //Zet nieuwe achtergrond en map deze
    backgroundImage.src = newImageSRC;
    backgroundImage.onload = function () {
        canvas.height = backgroundImage.height;
        canvas.width = backgroundImage.width;
        mapImage(backgroundImage);
    }
}

//region image mapping
function mapImage(newImage) {
    mappedImage = [];
    //Teken de image en map alle pixels
    context.drawImage(newImage, 0, 0, canvas.width, canvas.height);
    //Het pixels array bevat voor elke pixel vier waardes van 0 tot 255. Deze waardes vormen samen een rgba waarde. 17:50 in de video. Maak hier een screenshot van voor in de doc
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    //console.log(pixels);
    context.clearRect(0, 0, canvas.width, canvas.height);

    //We hebben nu een array van rgba waardes maar deze moeten we eerst formateren op een manier dat leesbaar is:

    //Loop door alle verticale rows
    for (let y = 0; y < canvas.height; y++) {
        let row = [];

        //Loop door alle horizontale colums IN ELKE ROW (dus loop door elke pixel)
        for (let x = 0; x < canvas.width; x++) {
            //https://youtu.be/RCVxXgJ8xSk?t=1284 voor de logica achter het formateren
            //In essentie ga je door alle pixels in stappen van 4 (omdat er 4 waardes zijn die rgba opmaken). De posities van variabelen na 'red' worden steeds met 1 opgeteld.
            const red = pixels.data[(y * 4 * pixels.width) + (x * 4)];
            const green = pixels.data[(y * 4 * pixels.width) + (x * 4 + 1)];
            const blue = pixels.data[(y * 4 * pixels.width) + (x * 4 + 2)];
            const brightness = calculateRelativeBrightness(red, green, blue);

            //Informatie opslaan in cell en in de array van het huidige row stoppen
            const cell = {
                cellRed: red,
                cellGreen: green,
                cellBlue: blue,
                cellBrightness: brightness,
            };
            row.push(cell);
        }
        //Stop het huidige row in de mappedImage array. Deze heeft nu evenveel rows als de hoogte van de afbeelding in pixels. Elke row bevat evenveel cell objecten als dat de afbeelding breed is in pixels. In elke cell zitten de kleurwaardes
        mappedImage.push(row);
    }
}

//endregion


//Deze functie volgt een formule om de helderheid te calculeren bij verschillende kleur waardes.
function calculateRelativeBrightness(red, green, blue) {
    return Math.sqrt(
        //Niet elke kleur heeft dezelfde helderheid voor het menselijk oog dus we moeten berekenen wat het gemiddelde is bij het samenvoegen van verschillende kleuren (blauw telt bijvoorbeeld minder hard dan rood)
        //Dit is OPTIONEEL. Je kunt ook alle kleuren bij elkaar optellen en dan delen door 3 (gemiddelde) maar dat ziet voor mensen niet helemaal juist uit.
        (red * red) * 0.299 +
        (green * green) * 0.587 +
        (blue * blue) * 0.114
    ) / 100;
}


//region particles
class RainParticle {
    constructor(color) {
        this.x = Math.random() * canvas.width;
        this.y = 0;
        this.size = Math.random() * 1.5 + 1;
        this.color = color;
        this.brightness = 0;
        //Velocity is voor random snelheden. Ik bepaal dit vooraf in de properties zodat ik deze niet elke keer hoef te veranderen in de update functie
        this.velocity = Math.random() * 2;
        //Movement bepaald hoeveel pixels de particle per animatie frame beweegt
        this.movement = 0;
    }

    update() {
        //Afgeronde positie waardes zijn nodig om te vergelijken met de mappedImage waardes
        //Zoek door de mappedImage array naar de row, vervolgens naar de column en ten slotte naar de waarde (3rde waarde is brightness)
        this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;
        //Ik wil dat particles langzamer gaan bij hoge brightness. Dit staat nu verkeerd om dus ik draai het met 2.5 (max brightness) - brightness. Velocity voor randomized snelheden.
        this.movement = (2.5 - this.brightness) + this.velocity;
        this.y += this.movement;

        //Breng particles terug
        if (this.y >= canvas.height) {
            this.y = 0;
            this.x = Math.random() * canvas.width;
        }
    }

    draw() {
        context.beginPath();
        context.fillStyle = this.color;
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
    }
}

class ScannerParticle {
    constructor(x, size, movement) {
        this.x = x;
        this.y = 0;
        this.size = size;
        this.color = "white";
        this.brightness = 0;
        this.movement = movement;
    }

    update() {
        this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;
        let red = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellRed;
        let green = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellGreen;
        let blue = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBlue;
        //this.color = "rgba(" + red + "," + green + "," + blue + "," + this.brightness + ")";
        if (red > green && red > blue) {
            this.color = "red";
        }
        else if (green > red && green > blue) {
            this.color = "green";
        }
        else if (blue > red && blue > green) {
            this.color = "blue";
        }
        this.y += this.movement;

        if (this.y >= canvas.height) {
            this.y = 0;
        }
    }

    draw() {
        context.beginPath();
        context.fillStyle = this.color;
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
    }
}

class PixelateParticle {
    constructor(x, y, size) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = "white";
        this.brightness = 0;
    }

    update() {
        this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;
        let red = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellRed;
        let green = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellGreen;
        let blue = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBlue;
        this.color = "rgba(" + red + "," + green + "," + blue + "," + this.brightness + ")";
    }

    draw() {
        context.beginPath();
        context.fillStyle = this.color;
        context.rect(this.x, this.y, this.size * 2, this.size * 2);
        context.fill();
    }
}

class BlizzardParticle {
    constructor(color) {
        this.x = Math.random() * canvas.width;
        this.y = 0;
        this.size = Math.random() * 1.5 + 1;
        this.color = "white";
        this.brightness = 0;
        this.xVelocity = Math.random();
        this.yVelocity = Math.random();
        this.xMovement = 0;
        this.yMovement = 0;
    }

    update() {
        //Afgeronde positie waardes zijn nodig om te vergelijken met de mappedImage waardes
        //Zoek door de mappedImage array naar de row, vervolgens naar de column en ten slotte naar de waarde (3rde waarde is brightness)
        this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;
        //Ik wil dat particles langzamer gaan bij hoge brightness. Dit staat nu verkeerd om dus ik draai het met 2.5 (max brightness) - brightness. Velocity voor randomized snelheden.
        this.xMovement = (2.5 - this.brightness);
        this.yMovement = (2.5 - this.brightness);
        this.y += this.yMovement;
        this.x += this.xMovement;

        if (this.y >= canvas.height) {
            this.y = 0;
            this.x = Math.random() * canvas.width;
        }
        if (this.x >= canvas.width) {
            this.x = 0;
            this.y = Math.random() * canvas.height;
        }
        if (this.xMovement <= 0 || this.yMovement <= 0) {
            this.y = 0;
            this.x = Math.random() * canvas.width;
        }
    }

    draw() {
        context.beginPath();
        context.fillStyle = this.color;
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
    }
}

class CircleParticle {
    constructor() {
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;

        this.size = Math.random() * 1.5 + 1;
        this.color = "black";
        this.brightness = 2.5;
        this.outOfBounds = true;
        this.reset = true;

        //this.velocity = Math.random() > 0.5 ? 0.01 : 0.015;
        this.velocity = Math.random() > 0.5 ? 0.03 : 0.035;
        //PI * 2 staat gelijk aan 360 graden. Deze waarde zorgt er dus voor dat de particle spawned op een random plek tussen 0 en 360 graden op de cirkel
        this.radians = Math.random() * Math.PI * 2;
        //Bepaald de afstand van de particle vanaf het middelpunt van de cirkel. Deze wil ik random hebben
        canvas.width > canvas.height? this.distanceFromCenter = randomIntFromRange(1, canvas.width) : this.distanceFromCenter = randomIntFromRange(1, canvas.height);

        this.x = this.centerX + Math.cos(this.radians) * this.distanceFromCenter;
        this.y = this.centerY + Math.sin(this.radians) * this.distanceFromCenter;
        this.lastPoint = {x: this.x, y: this.y};
    }


    update() {
        this.lastPoint = {x: this.x, y: this.y};
        //Update de radians zodat het in een cirkel gaat. Anders wordt het een lijn
        this.radians += this.velocity;
        //Update de distanceFromCenter om een vortex effect te maken
        this.distanceFromCenter-= this.velocity * 100;
        if(this.distanceFromCenter <= 0) {
            canvas.width > canvas.height? this.distanceFromCenter = canvas.width : this.distanceFromCenter = canvas.height;
            //Reset lastpoint naar de huidige positie zodat de lijn niet van het centrum naar de rand van het canvas gaat
            this.lastPoint = {
                x: this.centerX + Math.cos(this.radians) * this.distanceFromCenter,
                y: this.centerY + Math.sin(this.radians) * this.distanceFromCenter
            };
            this.reset = true;
        }

        this.x = this.centerX + Math.cos(this.radians) * this.distanceFromCenter;
        this.y = this.centerY + Math.sin(this.radians) * this.distanceFromCenter;

        if (this.y >= canvas.height || this.x >= canvas.width || this.y <= 0 || this.x <= 0) {
            this.outOfBounds = true;
        }
        else {
            this.outOfBounds = false;
            //Een 25% kans dat kleuren overgenomen worden. Hierdoor worden kleuren meegetrokken in de vortex als een zwart gat distortie effect
            if (Math.random() > 0.8 || this.reset === true) {
                let red = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellRed //+ 75;
                let green = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellGreen;
                let blue = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBlue //+ 75;
                this.color = "rgba(" + red + "," + green + "," + blue + "," + this.brightness + ")";
                this.reset = false;
            }

        }
    }

    draw() {
        if (!this.outOfBounds) {
            context.beginPath();
            context.strokeStyle = this.color;
            context.lineWidth = this.size * 2;
            context.moveTo(this.lastPoint.x, this.lastPoint.y);
            context.lineTo(this.x, this.y);
            context.stroke();
            context.closePath();
        }
    }
}
//endregion

//region animate
function randomIntFromRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function animate() {
    animationId = requestAnimationFrame(animate);
    //Deze globalaplha bepaald de trail effects van de particles
    context.globalAlpha = trailAlpha;
    context.fillStyle = 'black';
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (showImage) {
        context.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    }
    //Deze globalalpha bepaalde de doorzichtigheid van particles
    //context.globalAlpha = 0.08;

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        //Deze globalalpha bepaald de doorzichtigheid van particles GEBASEERD OP DE BRIGHTNESS. Donkere gebieden zullen minder doorzichtig zijn. Ik pak 10 percent omdat dit effect best heftig is
        context.globalAlpha = particlesArray[i].brightness * 0.1;
        particlesArray[i].draw();
    }
}

animate();

//endregion

//region events
//Effect knoppen
document.getElementById("rainColor").addEventListener("change", (e) => {
    rainColor = e.target.value;
})

document.getElementById("rainButton").addEventListener("click", () => {
    trailAlpha = 0.05;
    particlesArray = [];
    for (let i = 0; i < maxParticles; i++) {
        particlesArray.push(new RainParticle(rainColor));
    }
});

document.getElementById("vortexButton").addEventListener("click", () => {
    trailAlpha = 0.01;
    particlesArray = [];
    for (let i = 0; i < maxParticles; i++) {
        //particlesArray.push(new BlizzardParticle(rainColor));
        particlesArray.push(new CircleParticle());
    }
});

document.getElementById("scannerButton").addEventListener("click", () => {
    trailAlpha = 0.01;
    particlesArray = [];
    for (let x = 1; x < canvas.width; x += 1) {
        particlesArray.push(new ScannerParticle(x, 3, 2));
    }
});

let intervalPerPixel = 8;
document.getElementById("pixelateButton").addEventListener("click", () => {
    trailAlpha = 0.05;
    particlesArray = [];
    for (let y = 1; y < canvas.height; y += intervalPerPixel) {
        for (let x = 1; x < canvas.width; x += intervalPerPixel) {
            particlesArray.push(new PixelateParticle(x, y, intervalPerPixel));
        }
    }
});

document.getElementById("bitsInput").addEventListener("change", () => {
    intervalPerPixel = document.getElementById("bitsInput").value;
    intervalPerPixel = parseInt(intervalPerPixel);
    console.log(intervalPerPixel);
});

let backgroundEle = document.getElementById("background");
document.getElementById("backgroundButton").addEventListener("click", () => {
    showImage = !showImage;
    if (showImage) {
        backgroundEle.style.opacity = "0.7";
    } else {
        backgroundEle.style.opacity = "0.2";
    }
});

//Andere afbeelding knoppen
document.getElementById("oriButton").addEventListener("click", () => {
    init(oriImage.src);
});

document.getElementById("billyButton").addEventListener("click", () => {
    init(billyImage.src);
});

//Afbeelding upload knop
const inputEle = document.getElementById("image");
inputEle.addEventListener('change', () => {
    if (inputEle.files.length > 0) {
        const FR = new FileReader();
        FR.addEventListener("load", (evt) => {
            init(evt.target.result);
        });
        FR.readAsDataURL(inputEle.files[0]);
    }
});

let settingContainerEle =  document.getElementById("setting-container");
document.addEventListener("mousemove", (e) => {
    if (e.target.id === "canvas" || e.target.id === "background") {
        settingContainerEle.style.opacity = "0";
        settingContainerEle.style.pointerEvents = "none";
    }
})

document.getElementById("settingsButton").addEventListener("click", () => {
    settingContainerEle.style.opacity = "1";
    settingContainerEle.style.pointerEvents = "auto";
})
//endregion



