import Phaser from "phaser";

class PreloadScene extends Phaser.Scene {
    constructor() {
        super("PreloadScene");
    }

    preload() {
        this.load.image("road", "assets/road.png");
        this.load.image("car", "assets/car.png");
        this.load.image("obstacle", "assets/obstacle.png");
    }

    create() {
        this.scene.start("Menu");
    }
}

export default PreloadScene;