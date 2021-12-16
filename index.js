import oriImage from "/canvaspoc-pixeleffects/image.js";
//import oriImage from "./image";
let showImage = true;
let backgroundImage = new Image();
let animationId;
let particlesArray = [];
let maxParticles = 5000;
let mappedImage = [];

//region setup
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');

init(oriImage.src);

//endregion

function init(newImageSRC) {
    cancelAnimationFrame(animationId);
    particlesArray = [];

    backgroundImage.src = newImageSRC;
    backgroundImage.onload = function () {
        canvas.height = backgroundImage.height;
        canvas.width = backgroundImage.width;
        mapImage(backgroundImage);
    }

    animate();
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
    console.log(mappedImage);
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
class Particle {
    constructor(isScanner = false, isRain = false, color = 'white') {
        this.isScanner = isScanner;
        this.isRain = isRain;
        this.color = color;

        this.x = Math.random() * canvas.width;
        this.y = 0;

        this.brightness = 0;
        //Velocity is voor random snelheden. Ik bepaal dit vooraf in de properties zodat ik deze niet elke keer hoef te veranderen in de update functie
        this.velocity = Math.random() * 2;
        //Movement bepaald hoeveel pixels de particle per animatie frame beweegt
        this.movement = 0;
        this.size = Math.random() * 1.5 + 1;
    }

    update() {
        //Afgeronde positie waardes zijn nodig om te vergelijken met de mappedImage waardes
        //Zoek door de mappedImage array naar de row, vervolgens naar de column en ten slotte naar de waarde (3rde waarde is brightness)
        this.brightness = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBrightness;

        if (this.isRain) {
            //Ik wil dat particles langzamer gaan bij hoge brightness. Dit staat nu verkeerd om dus ik draai het met 2.5 (max brightness) - brightness. Velocity voor randomized snelheden.
            this.movement = (2.5 - this.brightness) + this.velocity;
        } else if (this.isScanner) {
            let red = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellRed;
            let green = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellGreen;
            let blue = mappedImage[Math.floor(this.y)][Math.floor(this.x)].cellBlue;
            this.color = "rgba(" + red + "," + green + "," + blue + "," + this.brightness + ")";

            /*
            if (red > green && red > blue) {
                this.color = "red";
            }
            else if (green > red && green > blue) {
                this.color = "green";
            }
            else if (blue > red && blue > green) {
                this.color = "blue";
            }
             */

            this.movement = 3;
        }


        this.y += this.movement;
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

//endregion

//region animate
function animate() {
    animationId = requestAnimationFrame(animate);
    //Deze globalaplha bepaald de trail effects van de particles
    context.globalAlpha = 0.05;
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
document.getElementById("backgroundButton").addEventListener("click", () => {
    showImage = !showImage;
});

document.getElementById("rainButton").addEventListener("click", () => {
    startRain('lightblue');
});
document.getElementById("bloodButton").addEventListener("click", () => {
    startRain('darkred');
});

function startRain(color) {
    particlesArray = [];
    for (let i = 0; i < maxParticles; i++) {
        particlesArray.push(new Particle(false, true, color));
    }
}

document.getElementById("scannerButton").addEventListener("click", startColor);

function startColor() {
    particlesArray = [];
    for (let i = 0; i < maxParticles; i++) {
        particlesArray.push(new Particle(true));
    }
}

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

//endregion



