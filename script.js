class AngryBirdsGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.currentLevel = 1;
        this.score = 0;
        this.birdsLeft = 7; // Level 1 starts with 7 birds
        this.gameState = 'playing'; // playing, won, lost
        
        // Physics constants
        this.gravity = 0.3;
        this.friction = 0.98;
        
        // Game objects
        this.bird = null;
        this.slingshot = { x: 150, y: 450, radius: 80 };
        this.obstacles = [];
        this.pigs = [];
        this.trajectory = [];
        
        // Input handling
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };
        this.mousePos = { x: 0, y: 0 };
        
        this.initializeLevel();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    initializeLevel() {
        this.obstacles = [];
        this.pigs = [];
        this.trajectory = [];
        this.bird = null;
        this.gameState = 'playing';
        
        // Set birds based on level
        if (this.currentLevel === 1) {
            this.birdsLeft = 7; // Level 1 has 7 birds
            this.setupLevel1();
        } else if (this.currentLevel === 2) {
            this.birdsLeft = 3; // Level 2 has 3 birds
            this.setupLevel2();
        }
        
        this.updateUI();
    }
    
    setupLevel1() {
        // Simple structure with blocks and pigs
        this.obstacles = [
            // Base blocks
            { x: 600, y: 500, width: 80, height: 20, type: 'wood', health: 2 },
            { x: 700, y: 500, width: 80, height: 20, type: 'wood', health: 2 },
            { x: 800, y: 500, width: 80, height: 20, type: 'wood', health: 2 },
            
            // Vertical supports
            { x: 620, y: 480, width: 20, height: 40, type: 'wood', health: 2 },
            { x: 760, y: 480, width: 20, height: 40, type: 'wood', health: 2 },
            
            // Top block
            { x: 640, y: 460, width: 120, height: 20, type: 'wood', health: 2 }
        ];
        
        this.pigs = [
            { x: 650, y: 440, radius: 15, health: 1, destroyed: false },
            { x: 720, y: 440, radius: 15, health: 1, destroyed: false }
        ];
    }
    
    setupLevel2() {
        // More complex structure
        this.obstacles = [
            // Base layer
            { x: 500, y: 500, width: 60, height: 20, type: 'wood', health: 2 },
            { x: 580, y: 500, width: 60, height: 20, type: 'wood', health: 2 },
            { x: 660, y: 500, width: 60, height: 20, type: 'stone', health: 3 },
            { x: 740, y: 500, width: 60, height: 20, type: 'wood', health: 2 },
            { x: 820, y: 500, width: 60, height: 20, type: 'wood', health: 2 },
            
            // Second layer
            { x: 540, y: 480, width: 20, height: 40, type: 'wood', health: 2 },
            { x: 620, y: 480, width: 20, height: 40, type: 'wood', health: 2 },
            { x: 700, y: 480, width: 20, height: 40, type: 'stone', health: 3 },
            { x: 780, y: 480, width: 20, height: 40, type: 'wood', health: 2 },
            
            // Top layer
            { x: 580, y: 460, width: 80, height: 20, type: 'wood', health: 2 },
            { x: 720, y: 460, width: 80, height: 20, type: 'wood', health: 2 },
            
            // Tower
            { x: 900, y: 480, width: 20, height: 40, type: 'stone', health: 3 },
            { x: 900, y: 440, width: 20, height: 40, type: 'stone', health: 3 },
            { x: 890, y: 420, width: 40, height: 20, type: 'wood', health: 2 }
        ];
        
        this.pigs = [
            { x: 600, y: 440, radius: 15, health: 1, destroyed: false },
            { x: 750, y: 440, radius: 15, health: 1, destroyed: false },
            { x: 900, y: 400, radius: 15, health: 2, destroyed: false }
        ];
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.initializeLevel();
        });
        
        document.getElementById('next-level-btn').addEventListener('click', () => {
            if (this.currentLevel < 2) {
                this.currentLevel++;
                this.initializeLevel();
                document.getElementById('next-level-btn').style.display = 'none';
            }
        });
    }
    
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (!this.bird && this.gameState === 'playing' && this.birdsLeft > 0) {
            const dist = Math.sqrt((x - this.slingshot.x) ** 2 + (y - this.slingshot.y) ** 2);
            if (dist < this.slingshot.radius) {
                this.isDragging = true;
                this.dragStart = { x, y };
                this.bird = {
                    x: this.slingshot.x,
                    y: this.slingshot.y,
                    vx: 0,
                    vy: 0,
                    radius: 12,
                    launched: false
                };
            }
        }
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mousePos.x = e.clientX - rect.left;
        this.mousePos.y = e.clientY - rect.top;
        
        if (this.isDragging && this.bird) {
            const maxDistance = 100;
            let dx = this.mousePos.x - this.slingshot.x;
            let dy = this.mousePos.y - this.slingshot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > maxDistance) {
                dx = (dx / distance) * maxDistance;
                dy = (dy / distance) * maxDistance;
            }
            
            this.bird.x = this.slingshot.x + dx;
            this.bird.y = this.slingshot.y + dy;
            
            // Calculate trajectory preview
            this.calculateTrajectory(-dx * 0.15, -dy * 0.15);
        }
    }
    
    handleMouseUp(e) {
        if (this.isDragging && this.bird) {
            const dx = this.slingshot.x - this.bird.x;
            const dy = this.slingshot.y - this.bird.y;
            
            this.bird.vx = dx * 0.15;
            this.bird.vy = dy * 0.15;
            this.bird.launched = true;
            this.birdsLeft--;
            
            this.isDragging = false;
            this.trajectory = [];
            this.updateUI();
        }
    }
    
    calculateTrajectory(vx, vy) {
        this.trajectory = [];
        let x = this.slingshot.x;
        let y = this.slingshot.y;
        let velX = vx;
        let velY = vy;
        
        for (let i = 0; i < 100; i++) {
            this.trajectory.push({ x, y });
            x += velX;
            y += velY;
            velY += this.gravity;
            velX *= this.friction;
            
            if (y > this.canvas.height || x > this.canvas.width) break;
        }
    }
    
    update() {
        if (this.bird && this.bird.launched) {
            // Update bird physics
            this.bird.x += this.bird.vx;
            this.bird.y += this.bird.vy;
            this.bird.vy += this.gravity;
            this.bird.vx *= this.friction;
            
            // Check collisions with obstacles
            this.checkObstacleCollisions();
            
            // Check collisions with pigs
            this.checkPigCollisions();
            
            // Check if bird is out of bounds or stopped
            if (this.bird.y > this.canvas.height || 
                (Math.abs(this.bird.vx) < 0.1 && Math.abs(this.bird.vy) < 0.1 && this.bird.y > 400)) {
                this.bird = null;
                this.checkGameState();
            }
        }
        
        // Update obstacle physics (simple falling)
        this.obstacles.forEach(obstacle => {
            if (obstacle.health <= 0) {
                obstacle.vy = obstacle.vy || 0;
                obstacle.vy += this.gravity;
                obstacle.y += obstacle.vy;
            }
        });
    }
    
    checkObstacleCollisions() {
        this.obstacles.forEach(obstacle => {
            if (obstacle.health > 0 && this.isColliding(this.bird, obstacle)) {
                // Calculate collision response
                const speed = Math.sqrt(this.bird.vx ** 2 + this.bird.vy ** 2);
                
                if (speed > 3) {
                    obstacle.health--;
                    this.score += 10;
                    
                    // Bounce bird
                    this.bird.vx *= -0.3;
                    this.bird.vy *= -0.3;
                }
            }
        });
        
        // Remove destroyed obstacles
        this.obstacles = this.obstacles.filter(obstacle => obstacle.health > 0 || obstacle.y < this.canvas.height + 50);
    }
    
    checkPigCollisions() {
        this.pigs.forEach(pig => {
            if (!pig.destroyed && this.isCollidingCircles(this.bird, pig)) {
                const speed = Math.sqrt(this.bird.vx ** 2 + this.bird.vy ** 2);
                
                if (speed > 2) {
                    pig.health--;
                    if (pig.health <= 0) {
                        pig.destroyed = true;
                        this.score += 100;
                    }
                    
                    // Bounce bird
                    this.bird.vx *= -0.5;
                    this.bird.vy *= -0.5;
                }
            }
        });
    }
    
    isColliding(circle, rect) {
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
        
        const distance = Math.sqrt((circle.x - closestX) ** 2 + (circle.y - closestY) ** 2);
        return distance < circle.radius;
    }
    
    isCollidingCircles(circle1, circle2) {
        const distance = Math.sqrt((circle1.x - circle2.x) ** 2 + (circle1.y - circle2.y) ** 2);
        return distance < circle1.radius + circle2.radius;
    }
    
    checkGameState() {
        const allPigsDestroyed = this.pigs.every(pig => pig.destroyed);
        
        if (allPigsDestroyed) {
            this.gameState = 'won';
            this.showGameStatus('Level Complete!', '#4CAF50');
            if (this.currentLevel < 2) {
                document.getElementById('next-level-btn').style.display = 'inline-block';
            }
        } else if (this.birdsLeft <= 0 && !this.bird) {
            this.gameState = 'lost';
            this.showGameStatus('Game Over!', '#F44336');
        }
    }
    
    showGameStatus(message, color) {
        const statusElement = document.getElementById('game-status');
        statusElement.textContent = message;
        statusElement.style.backgroundColor = color;
        statusElement.style.display = 'block';
        
        setTimeout(() => {
            statusElement.style.display = 'none';
        }, 3000);
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw ground
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, 520, this.canvas.width, 80);
        
        // Draw slingshot
        this.drawSlingshot();
        
        // Draw remaining birds visually
        this.drawRemainingBirds();
        
        // Draw trajectory
        if (this.trajectory.length > 0) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.trajectory.forEach((point, index) => {
                if (index === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            });
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        // Draw obstacles
        this.obstacles.forEach(obstacle => this.drawObstacle(obstacle));
        
        // Draw pigs
        this.pigs.forEach(pig => {
            if (!pig.destroyed) {
                this.drawPig(pig);
            }
        });
        
        // Draw bird
        if (this.bird) {
            this.drawBird(this.bird);
        }
        
        // Draw slingshot band if dragging
        if (this.isDragging && this.bird) {
            this.ctx.strokeStyle = '#8B4513';
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            this.ctx.moveTo(this.slingshot.x - 15, this.slingshot.y - 10);
            this.ctx.lineTo(this.bird.x, this.bird.y);
            this.ctx.moveTo(this.slingshot.x + 15, this.slingshot.y - 10);
            this.ctx.lineTo(this.bird.x, this.bird.y);
            this.ctx.stroke();
        }
    }
    
    drawRemainingBirds() {
        // Draw remaining birds in a line at the bottom left
        const startX = 30;
        const startY = 550;
        const spacing = 25;
        
        for (let i = 0; i < this.birdsLeft; i++) {
            const x = startX + (i * spacing);
            const y = startY;
            
            // Draw mini bird
            this.ctx.fillStyle = '#DC143C';
            this.ctx.beginPath();
            this.ctx.arc(x, y, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Mini eye
            this.ctx.fillStyle = 'white';
            this.ctx.beginPath();
            this.ctx.arc(x + 2, y - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'black';
            this.ctx.beginPath();
            this.ctx.arc(x + 2, y - 2, 0.5, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Add label
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('Birds:', startX, startY - 20);
    }
    
    drawSlingshot() {
        // Base
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(this.slingshot.x - 10, this.slingshot.y, 20, 70);
        
        // Arms
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 6;
        this.ctx.beginPath();
        this.ctx.moveTo(this.slingshot.x - 15, this.slingshot.y - 10);
        this.ctx.lineTo(this.slingshot.x - 10, this.slingshot.y + 10);
        this.ctx.moveTo(this.slingshot.x + 15, this.slingshot.y - 10);
        this.ctx.lineTo(this.slingshot.x + 10, this.slingshot.y + 10);
        this.ctx.stroke();
    }
    
    drawBird(bird) {
        this.ctx.fillStyle = '#DC143C';
        this.ctx.beginPath();
        this.ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Eye
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(bird.x + 3, bird.y - 3, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = 'black';
        this.ctx.beginPath();
        this.ctx.arc(bird.x + 4, bird.y - 3, 1, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawObstacle(obstacle) {
        if (obstacle.type === 'wood') {
            this.ctx.fillStyle = obstacle.health > 1 ? '#8B4513' : '#A0522D';
        } else if (obstacle.type === 'stone') {
            this.ctx.fillStyle = obstacle.health > 2 ? '#696969' : obstacle.health > 1 ? '#808080' : '#A9A9A9';
        }
        
        this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Add texture lines
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        if (obstacle.width > obstacle.height) {
            // Horizontal lines for wide blocks
            for (let i = 1; i < 3; i++) {
                const y = obstacle.y + (obstacle.height / 3) * i;
                this.ctx.moveTo(obstacle.x, y);
                this.ctx.lineTo(obstacle.x + obstacle.width, y);
            }
        } else {
            // Vertical lines for tall blocks
            for (let i = 1; i < 3; i++) {
                const x = obstacle.x + (obstacle.width / 3) * i;
                this.ctx.moveTo(x, obstacle.y);
                this.ctx.lineTo(x, obstacle.y + obstacle.height);
            }
        }
        this.ctx.stroke();
    }
    
    drawPig(pig) {
        // Body
        this.ctx.fillStyle = pig.health > 1 ? '#90EE90' : '#98FB98';
        this.ctx.beginPath();
        this.ctx.arc(pig.x, pig.y, pig.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Eyes
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(pig.x - 5, pig.y - 3, 3, 0, Math.PI * 2);
        this.ctx.arc(pig.x + 5, pig.y - 3, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = 'black';
        this.ctx.beginPath();
        this.ctx.arc(pig.x - 5, pig.y - 3, 1, 0, Math.PI * 2);
        this.ctx.arc(pig.x + 5, pig.y - 3, 1, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Snout
        this.ctx.fillStyle = '#FFB6C1';
        this.ctx.beginPath();
        this.ctx.arc(pig.x, pig.y + 3, 4, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Nostrils
        this.ctx.fillStyle = 'black';
        this.ctx.beginPath();
        this.ctx.arc(pig.x - 1, pig.y + 3, 0.5, 0, Math.PI * 2);
        this.ctx.arc(pig.x + 1, pig.y + 3, 0.5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.currentLevel;
        document.getElementById('birds-left').textContent = this.birdsLeft;
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new AngryBirdsGame();
});
