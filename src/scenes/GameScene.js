import Phaser from "phaser";
import FallingEntity from "../prefabs/FallingEntity";
import FallingVehicle from "../prefabs/FallingVehicle";
import PlayerVehicle from "../prefabs/PlayerVehicle";

class GameScene extends Phaser.Scene {
    constructor() {
        super("Game");
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        // 1. FONDO
        this.road = this.add
            .tileSprite(0, 0, width, height, "road")
            .setOrigin(0, 0);
        // A) Textura de ruido
        this.createNoiseTexture(width, height);
        // B) TileSprite con esa textura nueva ('asphalt')
        // Lo ponemos en (0,0) igual que la pista
        this.roadNoise = this.add
            .tileSprite(0, 0, width, height, 'asphalt')
            .setOrigin(0, 0);

        this.backgroundSpeed = 6;

        // Variables de estado
        this.isGameOver = false;
        this.isPaused = false;
        this.maxLives = 5;
        this.lives = 3;
        this.currentSpawnDelay = 10000; 

        // 2. JUGADOR
        this.player = new PlayerVehicle(
            this,
            width / 2,
            height - 60,
            220
        );

        // 3. GRUPO DE VIDAS (HUD)
        this.hudGroup = this.add.group();
        this.drawHUD();

        this.fallingGroup = this.physics.add.group();

        // 4. Leyenda, Botones, Timer (HUD)
        this.createUIElements(width);

        // 5. INPUTS
        this.cursors = this.input.keyboard.createCursorKeys();
        
        // Control mouse
        this.input.on("pointermove", (pointer) => {
            if (!this.player || this.isGameOver || this.isPaused) return;
            this.player.followPointerX(pointer.x, width);
        });

        // 6. SPAWN EVENT
        this.spawnEvent = this.time.addEvent({
            delay: this.currentSpawnDelay,
            loop: true,
            callback: () => this.spawnFallingObject(),
        });
        
        // Invocamos el primero
        this.spawnFallingObject();

        // 7. COLISIONES
        this.physics.add.overlap(
            this.player,
            this.fallingGroup,
            (player, obj) => this.handleCollision(player, obj),
            null,
            this
        );
    }

    // FUNCIÓN PARA CREAR TODA LA INTERFAZ
    createUIElements(width) {
        // A) LEYENDA (Instrucciones visuales) - Esquina superior derecha
        const legendBg = this.add.rectangle(width - 60, 50, 110, 80, 0x000000, 0.5);

        // Icono Auto = + Vida
        this.add.image(width - 90, 30, "car").setScale(0.4);
        this.add.text(width - 70, 20, "+ Vida", { fontSize: "14px", color: "#00ff00", fontStyle: "bold" });

        // Icono Enemigo = - Vida
        this.add.image(width - 90, 70, "obstacle").setScale(0.4); // Asegurate que 'obstacle' es la key de tu enemigo
        this.add.text(width - 70, 60, "- Vida", { fontSize: "14px", color: "#ff0000", fontStyle: "bold" });

        // B) CONTADOR DE SPAWN (Centro)
        this.spawnTimerText = this.add.text(width / 2, 100, "Prox: 10s", {
            fontFamily: "Arial",
            fontSize: "28px",
            color: "#ffffff",
            backgroundColor: "#000000",
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setAlpha(0.8); 

        // C) BOTÓN PAUSA
        this.pauseButton = this.add.text(width - 80, 110, "PAUSA", {
            fontSize: "20px", backgroundColor: "#333", color: "#fff", padding: { x: 10, y: 5 }
        })
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.togglePause());

        // D) BOTÓN MENU
        this.menuButton = this.add.text(width - 80, 150, "MENU", {
            fontSize: "20px", backgroundColor: "#333", color: "#fff", padding: { x: 10, y: 5 }
        })
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.scene.start("Menu"));
    }

    togglePause() {
        if (this.isGameOver) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.physics.world.pause();
            if (this.spawnEvent) this.spawnEvent.paused = true; // Pausar el timer de spawn
            this.pauseButton.setText("SEGUIR");
            this.pauseButton.setStyle({ backgroundColor: "#00aa00" }); // Verde para indicar reanudar
        } else {
            this.physics.world.resume();
            if (this.spawnEvent) this.spawnEvent.paused = false; // Reanudar timer
            this.pauseButton.setText("PAUSA");
            this.pauseButton.setStyle({ backgroundColor: "#333" });
        }
    }

    drawHUD() {
        this.hudGroup.clear(true, true);
        for (let i = 0; i < this.lives; i++) {
            const icon = this.add
                .image(30 + i * 35, 40, "car")
                .setOrigin(0.5)
                .setScale(0.4);
            this.hudGroup.add(icon);
        }
    }

    spawnFallingObject() {
        if (this.isGameOver || this.isPaused) return;

        const width = this.scale.width;
        const isEnemy = Phaser.Math.Between(0, 1) === 0;
        const x = Phaser.Math.Between(40, width - 40);
        let obj;

        if (isEnemy) {
            obj = new FallingEntity(this, x, -50, "obstacle", "enemy");
        } else {
            obj = new FallingVehicle(this, x, -50);
        }
        this.fallingGroup.add(obj);
    }

    increaseDifficulty() {
        if (this.currentSpawnDelay <= 4000) return;
        this.currentSpawnDelay = Math.max(4000, this.currentSpawnDelay - 200);

        // Reiniciar el evento con el nuevo tiempo
        if (this.spawnEvent) {
            this.spawnEvent.remove(false);
        }
        this.spawnEvent = this.time.addEvent({
            delay: this.currentSpawnDelay,
            loop: true,
            callback: () => this.spawnFallingObject(),
        });
    }

    handleCollision(player, obj) {
        if (!obj || this.isGameOver) return;
        const type = obj.getData("type");

        if (type === "enemy") {
            this.loseLife();
        } else if (type === "vehicle") {
            this.gainLife();
        }
        obj.destroy();
    }

    loseLife() {
        if (this.isGameOver) return;
        this.lives = Math.max(0, this.lives - 1);
        this.drawHUD();

        // Feedback visual de daño (Cámara tiembla)
        this.cameras.main.shake(200, 0.01);

        if (this.lives === 0) {
            this.triggerGameOver();
        }
    }

    gainLife() {
        if (this.isGameOver) return;
        if (this.lives < this.maxLives) {
            this.lives++;
            this.drawHUD();
        }
    }

    triggerGameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        this.physics.world.pause();
        if (this.spawnEvent) this.spawnEvent.remove(false);

        // Ocultar UI del juego
        this.spawnTimerText.setVisible(false);
        this.pauseButton.setVisible(false);
        this.menuButton.setVisible(false);

        this.fallingGroup.clear(true, true);
        this.hudGroup.clear(true, true);
        if (this.player) this.player.destroy();

        const width = this.scale.width;
        const height = this.scale.height;

        // FASE 1
        let count1 = 4;
        const textPhase1 = this.add.text(width / 2, height / 2, `GameOver en: ${count1}`, {
            fontFamily: "Arial", fontSize: "32px", color: "#ffffff"
        }).setOrigin(0.5);

        const timer1 = this.time.addEvent({
            delay: 1000,
            repeat: 4,
            callback: () => {
                count1--;
                if (count1 > 0) {
                    textPhase1.setText(`GameOver en: ${count1}`);
                } else {
                    timer1.remove(false);
                    textPhase1.destroy();
                    this.showGameOverPhase2();
                }
            }
        });
    }

    showGameOverPhase2() {
        const width = this.scale.width;
        const height = this.scale.height;

        this.add.text(width / 2, height / 2 - 40, "GAME OVER", {
            fontFamily: "Arial Black", fontSize: "50px", color: "#ff0000"
        }).setOrigin(0.5);

        let count2 = 5;
        const textPhase2 = this.add.text(width / 2, height / 2 + 40, `Menú en: ${count2}`, {
            fontFamily: "Arial", fontSize: "24px", color: "#ffffff"
        }).setOrigin(0.5);

        const timer2 = this.time.addEvent({
            delay: 1000,
            repeat: 5,
            callback: () => {
                count2--;
                if (count2 > 0) {
                    textPhase2.setText(`Menú en: ${count2}`);
                } else {
                    timer2.remove(false);
                    this.scene.start("Menu");
                }
            }
        });
    }

    // Función auxiliar para crear textura de ruido
    createNoiseTexture(width, height) {
        // 1. Objeto gráfico temporal
        const graphics = this.make.graphics();

        // 2. Definimos un color (blanco) y una transparencia baja (0.15)
        // Esto hará que se vean como manchitas claras suaves
        graphics.fillStyle(0xffffff, 0.15);

        // 3. Dibujamos 2000 puntitos al azar
        for (let i = 0; i < 2000; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            
            // Dibujamos un rectángulo pequeño de 2x2 píxeles
            graphics.fillRect(x, y, 2, 2);
        }

        // 4. También agregamos puntitos negros para dar contraste (brea)
        graphics.fillStyle(0x000000, 0.15);
        for (let i = 0; i < 2000; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            graphics.fillRect(x, y, 2, 2);
        }

        // 5. Convertimos ese dibujo en una Textura reutilizable llamada 'asphalt'
        graphics.generateTexture('asphalt', width, height);
        
        // 6. Destruimos el gráfico porque ya tenemos la textura en memoria
        graphics.destroy();
    }

    update(time, delta) {
        // LÓGICA DE PAUSA
        if (this.isPaused) return; // Si está pausado, no movemos nada en update

        if (!this.isGameOver) {
            this.road.tilePositionY -= this.backgroundSpeed;

            //Movemos el ruido EXACTAMENTE igual
            this.roadNoise.tilePositionY -= this.backgroundSpeed;
            
            // ACTUALIZAR CONTADOR VISUAL
            if (this.spawnEvent) {
                // Obtenemos milisegundos restantes
                const remaining = this.spawnEvent.getRemaining();
                // Convertimos a segundos (con 1 decimal)
                const seconds = (remaining / 1000).toFixed(1);
                this.spawnTimerText.setText(`Prox: ${seconds}s`);
            }
        }

        if (this.isGameOver || !this.player) return;

        const width = this.scale.width;
        const dt = delta / 1000;

        this.player.updateMovement(this.cursors, dt, width);

        this.fallingGroup.getChildren().forEach((obj) => {
            if (!obj) return;
            obj.y += 200 * dt;

            if (obj.y > this.scale.height + 50) {
                const type = obj.getData("type");
                if (type === "vehicle") {
                    this.increaseDifficulty();
                }
                obj.destroy();
            }
        });
    }
}

export default GameScene;