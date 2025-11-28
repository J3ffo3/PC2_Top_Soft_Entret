# 🏎️ Road Fighter - PC2

> Un juego de carreras infinito vertical desarrollado con el framework Phaser 3. Esquiva enemigos, recolecta vidas y sobrevive tanto como puedas mientras la dificultad aumenta.

## 🎮 Descripción

Este proyecto es una recreación moderna estilo "Endless Runner" del clásico Road Fighter. El objetivo es controlar un vehículo en una carretera infinita, esquivando obstáculos y recogiendo ítems de ayuda. El juego cuenta con sistemas de física arcade, dificultad progresiva y una interfaz de usuario completa.

## ✨ Características Principales

* **Generación Infinita:** Fondo de carretera con efecto de movimiento (parallax/scrolling) y textura de ruido procedural para sensación de velocidad.
* **Sistema de Vidas:** HUD dinámico que muestra las vidas restantes.
    * 🚗 **Carro Verde:** +1 Vida.
    * 🛢️ **Obstáculo:** -1 Vida.
* **Dificultad Progresiva:** El tiempo de aparición (spawn) de los enemigos disminuye si dejas pasar los ítems de ayuda.
* **Controles Híbridos:** Soporte para Teclado (Flechas) y Mouse.
* **Interfaz de Usuario (UI):**
    * Menú Principal estilizado.
    * Sistema de Pausa/Reanudar.
    * Pantalla de Game Over con contadores regresivos.
    * Indicadores visuales de próximo spawn.

## 🕹️ Controles

| Acción | Teclado | Mouse |
| :--- | :---: | :---: |
| **Mover Izquierda** | `⬅️ Flecha Izq` | Mover cursor a la izq |
| **Mover Derecha** | `➡️ Flecha Der` | Mover cursor a la der |
| **Pausar** | Clic en botón UI | Clic en botón UI |
