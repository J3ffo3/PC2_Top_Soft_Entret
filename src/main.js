import Phaser from "phaser";
import GameScene from "./scenes/GameScene";
import MenuScene from "./scenes/MenuScene";
import PreloadScene from "./scenes/PreloadScene";

let config = {
    width: 640,
    height: 960,
    type: Phaser.AUTO,
    scene: [PreloadScene,MenuScene,GameScene],
    scale:{
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.ALIGN
    },
    physics:{
        default : 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false,
        },
    },
};
new Phaser.Game(config);