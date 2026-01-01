const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resize();
window.addEventListener("resize",resize);

let power=60;

function draw(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Background
    ctx.fillStyle="#20154a";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    // Stars
    ctx.fillStyle="white";
    for(let i=0;i<100;i++){
        ctx.fillRect(Math.random()*canvas.width,
                     Math.random()*canvas.height,
                     2,2);
    }

    // Ground
    ctx.fillStyle="#1d6629";
    ctx.fillRect(0,canvas.height-70,canvas.width,70);

    // Power Meter
    ctx.fillStyle="#444";
    ctx.fillRect(40,120,15,250);

    ctx.fillStyle="lime";
    ctx.fillRect(40,370-power*2.5,15,power*2.5);

    // Bow
    ctx.beginPath();
    ctx.strokeStyle="#9b5cff";
    ctx.lineWidth=8;
    ctx.arc(120,canvas.height-150,50,-1.2,1.2);
    ctx.stroke();

    // String
    ctx.beginPath();
    ctx.moveTo(140,canvas.height-195);
    ctx.lineTo(90,canvas.height-150);
    ctx.lineTo(140,canvas.height-105);
    ctx.strokeStyle="white";
    ctx.lineWidth=2;
    ctx.stroke();

    // Arrow
    ctx.beginPath();
    ctx.moveTo(90,canvas.height-150);
    ctx.lineTo(170,canvas.height-150);
    ctx.strokeStyle="#FFD54F";
    ctx.lineWidth=4;
    ctx.stroke();

    // Arrow Head
    ctx.beginPath();
    ctx.moveTo(170,canvas.height-150);
    ctx.lineTo(160,canvas.height-155);
    ctx.lineTo(160,canvas.height-145);
    ctx.fillStyle="white";
    ctx.fill();

    // Target Stand
    let tx=canvas.width-180;
    let ty=canvas.height-250;

    ctx.strokeStyle="#8B5A2B";
    ctx.lineWidth=5;

    ctx.beginPath();
    ctx.moveTo(tx,ty);
    ctx.lineTo(tx-20,canvas.height-70);
    ctx.moveTo(tx,ty);
    ctx.lineTo(tx+20,canvas.height-70);
    ctx.stroke();

    // Target
    ctx.beginPath();
    ctx.arc(tx,ty,40,0,Math.PI*2);
    ctx.fillStyle="red";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tx,ty,28,0,Math.PI*2);
    ctx.fillStyle="white";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tx,ty,18,0,Math.PI*2);
    ctx.fillStyle="red";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tx,ty,8,0,Math.PI*2);
    ctx.fillStyle="white";
    ctx.fill();

    // Title
    ctx.fillStyle="white";
    ctx.font="bold 38px Arial";
    ctx.fillText("Archery Challenge",40,60);

    ctx.fillStyle="#aaaaaa";
    ctx.font="20px Arial";
    ctx.fillText("Aim at the target and release to shoot",40,95);

    requestAnimationFrame(draw);
}

draw();