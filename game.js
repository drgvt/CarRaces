// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 540;
canvas.height = 600;

// Game state
let gameState = 'waiting'; // waiting, playing, paused, gameOver
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let gameSpeed = 2;
let roadOffset = 0;

// Update high score display
document.getElementById('highScore').textContent = highScore;

// Player car
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 100,
    width: 50,
    height: 80,
    speed: 5,
    color: '#e74c3c'
};

// Enemy cars array
let enemies = [];

// Road markings
const roadMarkings = [];

// Initialize road markings
for (let i = 0; i < 10; i++) {
    roadMarkings.push({
        y: i * 80,
        width: 4,
        height: 40
    });
}

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Button handlers
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', restartGame);

function startGame() {
    if (gameState === 'waiting' || gameState === 'gameOver') {
        gameState = 'playing';
        score = 0;
        enemies = [];
        gameSpeed = 2;
        player.x = canvas.width / 2 - 25;
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('gameOver').classList.add('hidden');
        gameLoop();
    }
}

function togglePause() {
    if (gameState === 'playing') {
        gameState = 'paused';
        document.getElementById('pauseBtn').textContent = 'Resume';
    } else if (gameState === 'paused') {
        gameState = 'playing';
        document.getElementById('pauseBtn').textContent = 'Pause';
        gameLoop();
    }
}

function restartGame() {
    gameState = 'waiting';
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('pauseBtn').textContent = 'Pause';
    enemies = [];
    score = 0;
    gameSpeed = 2;
    player.x = canvas.width / 2 - 25;
    document.getElementById('score').textContent = 0;
}

function gameOver() {
    gameState = 'gameOver';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('pauseBtn').textContent = 'Pause';
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }
}

// Draw functions
function drawRoad() {
    // Road background
    ctx.fillStyle = '#34495e';
    ctx.fillRect(canvas.width / 2 - 200, 0, 400, canvas.height);
    
    // Road markings
    ctx.fillStyle = '#f1c40f';
    roadMarkings.forEach(marking => {
        ctx.fillRect(
            canvas.width / 2 - 2,
            (marking.y + roadOffset) % canvas.height,
            marking.width,
            marking.height
        );
    });
    
    // Road edges
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 200, 0);
    ctx.lineTo(canvas.width / 2 - 200, canvas.height);
    ctx.moveTo(canvas.width / 2 + 200, 0);
    ctx.lineTo(canvas.width / 2 + 200, canvas.height);
    ctx.stroke();
}

function drawPlayer() {
    // Car body
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Car windows
    ctx.fillStyle = '#3498db';
    ctx.fillRect(player.x + 10, player.y + 15, 30, 20);
    ctx.fillRect(player.x + 10, player.y + 45, 30, 20);
    
    // Car wheels
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(player.x - 5, player.y + 10, 10, 20);
    ctx.fillRect(player.x + player.width - 5, player.y + 10, 10, 20);
    ctx.fillRect(player.x - 5, player.y + 50, 10, 20);
    ctx.fillRect(player.x + player.width - 5, player.y + 50, 10, 20);
}

function drawEnemies() {
    enemies.forEach(enemy => {
        // Car body
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // Car windows
        ctx.fillStyle = '#3498db';
        ctx.fillRect(enemy.x + 10, enemy.y + 15, 30, 20);
        ctx.fillRect(enemy.x + 10, enemy.y + 45, 30, 20);
        
        // Car wheels
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(enemy.x - 5, enemy.y + 10, 10, 20);
        ctx.fillRect(enemy.x + enemy.width - 5, enemy.y + 10, 10, 20);
        ctx.fillRect(enemy.x - 5, enemy.y + 50, 10, 20);
        ctx.fillRect(enemy.x + enemy.width - 5, enemy.y + 50, 10, 20);
    });
}

function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
}

// Update functions
function updatePlayer() {
    if (gameState !== 'playing') return;
    
    // Move left
    if ((keys['ArrowLeft'] || keys['a'] || keys['A']) && player.x > canvas.width / 2 - 200) {
        player.x -= player.speed;
    }
    
    // Move right
    if ((keys['ArrowRight'] || keys['d'] || keys['D']) && player.x < canvas.width / 2 + 200 - player.width) {
        player.x += player.speed;
    }
}

function updateEnemies() {
    if (gameState !== 'playing') return;
    
    // Move enemies down
    enemies.forEach((enemy, index) => {
        enemy.y += gameSpeed;
        
        // Remove enemies that are off screen
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
            score += 10;
            document.getElementById('score').textContent = score;
        }
    });
    
    // Spawn new enemies
    if (Math.random() < 0.02) {
        const laneWidth = 400;
        const laneStart = canvas.width / 2 - 200;
        const lanes = 3;
        const laneIndex = Math.floor(Math.random() * lanes);
        const laneX = laneStart + (laneWidth / lanes) * laneIndex + (laneWidth / lanes - 50) / 2;
        
        const colors = ['#3498db', '#9b59b6', '#1abc9c', '#f39c12', '#e67e22'];
        enemies.push({
            x: laneX,
            y: -80,
            width: 50,
            height: 80,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
    
    // Increase game speed gradually
    gameSpeed = 2 + Math.floor(score / 100) * 0.5;
}

function updateRoad() {
    if (gameState !== 'playing') return;
    
    roadOffset += gameSpeed;
    if (roadOffset > 80) {
        roadOffset = 0;
    }
}

function checkCollisions() {
    if (gameState !== 'playing') return;
    
    enemies.forEach(enemy => {
        if (
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            gameOver();
        }
    });
}

// Main game loop
function gameLoop() {
    if (gameState === 'gameOver' || gameState === 'waiting') return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw game elements
    drawRoad();
    drawEnemies();
    drawPlayer();
    
    if (gameState === 'paused') {
        drawPauseScreen();
    } else if (gameState === 'playing') {
        // Update game elements
        updateRoad();
        updatePlayer();
        updateEnemies();
        checkCollisions();
    }
    
    requestAnimationFrame(gameLoop);
}

// Initial draw
drawRoad();
drawPlayer();

