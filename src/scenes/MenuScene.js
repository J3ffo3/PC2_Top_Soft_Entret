import Phaser from "phaser";

class MenuScene extends Phaser.Scene {
    constructor() {
        super("Menu");
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        // 1. Fondo (Road)
        this.backgroundSpeed = 3; 
        this.road = this.add
            .tileSprite(0, 0, width, height, "road")
            .setOrigin(0, 0);

        // 2. Overlay oscuro semitransparente
        this.add.rectangle(0, 0, width, height, 0x000000, 0.6).setOrigin(0, 0);

        // 3. Título del Juego
        this.add.text(width / 2, height * 0.2, "ROAD FIGHTER", {
            fontFamily: "Arial Black",
            fontSize: "48px",
            color: "#ffffff",
            align: "center",
            stroke: "#000000",
            strokeThickness: 6,
        }).setOrigin(0.5);

        // 4. Nombre + Apellido
        this.add
            .text(width / 2, height * 0.45, "By: Jeffrey Diaz", {
                fontFamily: "Arial",
                fontSize: "24px",
                color: "#ffff00",
                fontStyle: "italic"
            })
            .setOrigin(0.5);

        // 5. Botón Jugar
        this.playButton = this.add
            .text(width / 2, height * 0.7, "JUGAR AHORA", {
                fontFamily: "Arial Black",
                fontSize: "32px",
                color: "#ffffff",
                backgroundColor: "#c92a2a",
                padding: { x: 20, y: 10 },
                shadow: { offsetX: 3, offsetY: 3, color: '#000', blur: 5, fill: true }
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        // Efecto simple al pasar el mouse por encima
        this.playButton.on('pointerover', () => {
            this.playButton.setStyle({ backgroundColor: '#ff4f4f' });
        });
        this.playButton.on('pointerout', () => {
            this.playButton.setStyle({ backgroundColor: '#c92a2a' });
        });

        this.playButton.on("pointerup", () => {
            this.scene.start("Game");
        });
    }

    update() {
        this.road.tilePositionY += this.backgroundSpeed;
    }
}

export default MenuScene;