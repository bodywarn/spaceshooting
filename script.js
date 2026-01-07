        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');

        canvas.width = 800;
        canvas.height = 600;

        let gameRunning = false;
        let score = 0;
        let health = 3;
        let level = 1;
        let keys = {};
        let lastShot = 0;
        let touchX = null;

        class Player {
            constructor() {
                this.width = 40;
                this.height = 40;
                this.x = canvas.width / 2 - this.width / 2;
                this.y = canvas.height - 80;
                this.speed = 5;
            }

            draw() {
                ctx.fillStyle = '#4a9eff';
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#4a9eff';
                ctx.beginPath();
                ctx.moveTo(this.x + this.width / 2, this.y);
                ctx.lineTo(this.x, this.y + this.height);
                ctx.lineTo(this.x + this.width / 2, this.y + this.height - 10);
                ctx.lineTo(this.x + this.width, this.y + this.height);
                ctx.closePath();
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            move() {
                if ((keys['ArrowLeft'] || keys['a']) && this.x > 0) {
                    this.x -= this.speed;
                }
                if ((keys['ArrowRight'] || keys['d']) && this.x < canvas.width - this.width) {
                    this.x += this.speed;
                }
                if (touchX !== null) {
                    if (touchX < this.x + this.width / 2 && this.x > 0) {
                        this.x -= this.speed;
                    }
                    if (touchX > this.x + this.width / 2 && this.x < canvas.width - this.width) {
                        this.x += this.speed;
                    }
                }
            }
        }

        class Bullet {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.width = 4;
                this.height = 15;
                this.speed = 7;
            }

            draw() {
                ctx.fillStyle = '#ffff00';
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#ffff00';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.shadowBlur = 0;
            }

            update() {
                this.y -= this.speed;
            }
        }

        class Enemy {
            constructor() {
                this.width = 40;
                this.height = 40;
                this.x = Math.random() * (canvas.width - this.width);
                this.y = -this.height;
                this.speed = 1 + Math.random() * 2 + level * 0.3;
            }

            draw() {
                ctx.fillStyle = '#ff4444';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ff4444';
                ctx.beginPath();
                ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(this.x + 15, this.y + 15, 5, 0, Math.PI * 2);
                ctx.arc(this.x + 25, this.y + 15, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            update() {
                this.y += this.speed;
            }
        }

        class Star {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2;
                this.speed = Math.random() * 1 + 0.5;
            }

            draw() {
                ctx.fillStyle = '#fff';
                ctx.fillRect(this.x, this.y, this.size, this.size);
            }

            update() {
                this.y += this.speed;
                if (this.y > canvas.height) {
                    this.y = 0;
                    this.x = Math.random() * canvas.width;
                }
            }
        }

        const player = new Player();
        const bullets = [];
        const enemies = [];
        const stars = [];

        for (let i = 0; i < 100; i++) {
            stars.push(new Star());
        }

        function spawnEnemy() {
            if (Math.random() < 0.02 + level * 0.005) {
                enemies.push(new Enemy());
            }
        }

        function shoot() {
            const now = Date.now();
            if (now - lastShot > 250) {
                bullets.push(new Bullet(player.x + player.width / 2 - 2, player.y));
                lastShot = now;
            }
        }

        function checkCollision(rect1, rect2) {
            return rect1.x < rect2.x + rect2.width &&
                   rect1.x + rect1.width > rect2.x &&
                   rect1.y < rect2.y + rect2.height &&
                   rect1.y + rect1.height > rect2.y;
        }

        function updateScore() {
            document.getElementById('scoreValue').textContent = score;
            document.getElementById('healthValue').textContent = health;
            document.getElementById('levelValue').textContent = level;
        }

        function gameOver() {
            gameRunning = false;
            document.getElementById('finalScore').textContent = score;
            gameOverScreen.style.display = 'flex';
        }

        function gameLoop() {
            if (!gameRunning) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            stars.forEach(star => {
                star.update();
                star.draw();
            });

            player.move();
            player.draw();

            if (keys[' '] || touchX !== null) {
                shoot();
            }

            bullets.forEach((bullet, bIndex) => {
                bullet.update();
                bullet.draw();

                if (bullet.y < 0) {
                    bullets.splice(bIndex, 1);
                }

                enemies.forEach((enemy, eIndex) => {
                    if (checkCollision(bullet, enemy)) {
                        bullets.splice(bIndex, 1);
                        enemies.splice(eIndex, 1);
                        score += 10;
                        updateScore();

                        if (score % 100 === 0) {
                            level++;
                            updateScore();
                        }
                    }
                });
            });

            spawnEnemy();

            enemies.forEach((enemy, index) => {
                enemy.update();
                enemy.draw();

                if (enemy.y > canvas.height) {
                    enemies.splice(index, 1);
                }

                if (checkCollision(player, enemy)) {
                    enemies.splice(index, 1);
                    health--;
                    updateScore();

                    if (health <= 0) {
                        gameOver();
                    }
                }
            });

            requestAnimationFrame(gameLoop);
        }

        function startGame() {
            gameRunning = true;
            score = 0;
            health = 3;
            level = 1;
            bullets.length = 0;
            enemies.length = 0;
            player.x = canvas.width / 2 - player.width / 2;
            updateScore();
            startScreen.style.display = 'none';
            gameOverScreen.style.display = 'none';
            gameLoop();
        }

        startBtn.addEventListener('click', startGame);
        restartBtn.addEventListener('click', startGame);

        document.addEventListener('keydown', (e) => {
            keys[e.key] = true;
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
        });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            touchX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
        });

        canvas.addEventListener('touchend', () => {
            touchX = null;
        });

        canvas.addEventListener('click', (e) => {
            if (gameRunning) {
                touchX = e.clientX - canvas.getBoundingClientRect().left;
                setTimeout(() => touchX = null, 100);
            }
        });