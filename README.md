# 🐔 Chicken Endless Runner

> Modern 3D endless runner game built with Next.js and Three.js featuring animated characters, dynamic obstacles, and smooth gameplay.

[![Next.js](https://img.shields.io/badge/Next.js-14.0-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.160-blue?style=flat-square&logo=three.js)](https://threejs.org/)
[![React](https://img.shields.io/badge/React-18.0-61dafb?style=flat-square&logo=react)](https://reactjs.org/)

> ⚠️ **Note**: 3D models must be downloaded separately from [Google Drive](https://drive.google.com/drive/folders/1DDQXNAthxzzl2tdFn2tyjWDXopxcseRq?usp=sharing) (see [MODELS.md](MODELS.md) for instructions)

## 🎮 About The Project

Chicken Endless Runner is a modern 3D browser-based endless runner game where players control animated chicken characters through an obstacle-filled track. The game features smooth FBX animations, procedural obstacle generation, coin collection mechanics, and a finish line challenge system.

### ✨ Key Features

- **🎨 Three Unique Characters**: Choose from Space Chicken Hero, Rooster Warrior, or Avian Aviator
- **🏃 Realistic Animations**: Smooth FBX-based animations for running, jumping, and victory dance
- **🎯 Dynamic Gameplay**: Procedurally generated obstacles and collectible coins
- **📏 Finish Line Challenge**: Reach 150m to complete the game
- **💎 Advanced Graphics**: Real-time shadows, fog effects, and optimized rendering
- **📱 Responsive Design**: Adapts to different screen sizes and pixel ratios
- **⚡ Performance Optimized**: Progressive loading, efficient texture management, and capped rendering

## 📸 Screenshots

### Character Selection
![Character Selection Screen](public/screenshots/Panel.png)
*Choose from 3 unique animated chicken characters with different load times*

### Gameplay
![Gameplay](public/screenshots/Game.png)
*Navigate through 3 lanes, jump over obstacles, and collect coins*

### Victory Screen
![Victory Dance](public/screenshots/Final.png)
*Reach the finish line to see your character perform a victory dance!*

## 🛠️ Technologies

**Frontend:**
- **Next.js 14.0** - React meta-framework for production-grade applications
- **React 18** - Component-based UI library
- **Three.js 0.160** - WebGL-based 3D rendering engine

**3D Assets:**
- **FBXLoader** - Loading animated FBX character models
- **OBJLoader** - Loading 3D obstacle and environment models
- **MTLLoader** - Material/texture management

**Build Tools:**
- **Turbopack** - Next-generation bundler for fast development
- **ESLint** - Code quality and consistency

## 📦 Installation

### Prerequisites

- Node.js 16.x or higher
- npm or yarn package manager

### Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd Pro
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **Download 3D Models** ⚠️ **IMPORTANT**

The 3D models are hosted separately due to GitHub's file size limits.

📦 **[Download Models from Google Drive](https://drive.google.com/drive/folders/1DDQXNAthxzzl2tdFn2tyjWDXopxcseRq?usp=sharing)**

Extract all folders to `public/models/`

See **[MODELS.md](MODELS.md)** for detailed instructions.

**Quick option**: Download only `Player3` folder (~15MB) for fastest setup!

4. **Run development server**
```bash
npm run dev
# or
yarn dev
```

5. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🎮 How to Play

### Controls

| Key | Action |
|-----|--------|
| **SPACE** | Jump over obstacles |
| **← (Left Arrow)** | Move to left lane |
| **→ (Right Arrow)** | Move to right lane |
| **ESC** | Return to menu |

### Gameplay

1. **Select Your Character** - Choose from 3 unique chicken heroes
2. **Run and Jump** - Navigate through 3 lanes, avoiding obstacles
3. **Collect Coins** - Gather coins for points
4. **Jump Over Obstacles** -
   - Small obstacles (fence): Jump for +1 coin bonus
   - Large obstacles (wall): Must jump or lose all coins
5. **Reach the Finish** - Complete 150m to win and see victory dance!

### Scoring System

- **Coin Collection**: +1 point per coin
- **Successful Jump**: +1 bonus coin for jumping small obstacles
- **Collision Penalties**:
  - Small obstacle: -50% coins
  - Large obstacle: Lose all coins

## 🚀 Performance Optimizations

This project implements several performance best practices:

### Rendering Optimizations
- ✅ **Pixel Ratio Capping**: Limited to 2x for balanced quality/performance
- ✅ **Power Preference**: GPU configured for high-performance mode
- ✅ **Shadow Map Optimization**: 1024x1024 resolution (reduced from 2048)
- ✅ **Fog Distance Culling**: Objects beyond 300 units aren't rendered
- ✅ **Efficient Animation Updates**: Fixed 60 FPS animation mixer updates

### Asset Loading Strategy
- ✅ **Progressive Loading**: Essential assets load first (run animation + model)
- ✅ **Background Loading**: Jump/dance animations load after game starts
- ✅ **Visual Progress Bar**: Real-time loading feedback with percentage
- ✅ **Graceful Degradation**: Game starts even if non-essential assets fail

### Code Optimizations
- ✅ **Lazy Imports**: Three.js loaded dynamically on component mount
- ✅ **Object Pooling**: Obstacles/coins reused instead of recreated
- ✅ **Efficient Cleanup**: Proper disposal of geometry and materials
- ✅ **Request Animation Frame**: Smooth 60 FPS rendering loop

### Model Size Comparison

| Player | FBX Size | Load Time | Recommended |
|--------|----------|-----------|-------------|
| Player 1 (Space Chicken) | ~68MB/file | 30-60s | ⚠️ |
| Player 2 (Rooster Warrior) | ~58MB/file | 25-50s | ⚠️ |
| Player 3 (Avian Aviator) | ~4MB/file | 3-5s | ✅ **FASTEST** |

## 📁 Project Structure

```
Pro/
├── app/
│   ├── page.js           # Main game component and logic
│   ├── globals.css       # Global styles
│   └── layout.js         # Root layout
├── public/
│   └── models/
│       ├── Player1/      # Space Chicken (run/jump/dance FBX)
│       ├── Player2/      # Rooster Warrior
│       ├── Player3/      # Avian Aviator (RECOMMENDED)
│       ├── poly/         # Small fence obstacle
│       ├── gam/          # Large wall obstacle
│       └── coin/         # Collectible coin model
├── package.json
└── README.md
```

## 🎯 Game Architecture

### Class: `ChickenEndlessRunner`

**Core Systems:**
- **Animation System**: FBX-based skeletal animations with smooth transitions
- **Physics System**: Custom gravity and jump mechanics
- **Collision Detection**: Lane-based spatial partitioning
- **Procedural Generation**: Random obstacle and coin spawning
- **Camera System**: Follow-cam with smooth position interpolation

**Animation States:**
```
IDLE → RUN (game start)
RUN → JUMP (spacebar) → RUN (auto-return after 600ms)
RUN → DANCE (finish line reached)
```

## 🔧 Configuration

### Player Configuration (page.js:62-87)

```javascript
playerConfigs = {
  1: {
    path: '/models/Player1/',
    obj: 'Space_Chicken_Hero_1102184031_texture.obj',
    mtl: 'Space_Chicken_Hero_1102184031_texture.mtl',
    scale: 2.4,
    yOffset: 3
  },
  // ... Player 2 and 3
}
```

### Game Parameters

```javascript
maxDistance: 150       // Finish line distance (meters)
gameSpeed: 0.2         // Initial speed (increases over time)
laneWidth: 3           // Distance between lanes
jumpPower: 0.6         // Jump velocity
gravity: -0.04         // Downward acceleration
```

## 🐛 Known Issues & Solutions

### 3D Models Not Included in Repository
**Why**: GitHub limits files to 100MB max. Our models range from 58-164MB each.
**Solution**: Download models from [Google Drive](https://drive.google.com/drive/folders/1DDQXNAthxzzl2tdFn2tyjWDXopxcseRq?usp=sharing) - see [MODELS.md](MODELS.md)
**Quick Start**: Download only Player3 folder (~15MB) for fastest setup!

### Player 3 Animation Issues
**Problem**: Run/dance animations may not display for Player 3
**Cause**: FBX files are significantly smaller (~4MB vs 68MB), possibly exported differently
**Solution**: Check browser console (F12) for detailed loading logs. Files may need re-export with embedded mesh.

### Loading Performance
**Problem**: Player 1/2 take 30-60 seconds to load
**Solution**: Use Player 3 (3-5s load time) or compress FBX files using Blender

## 🔮 Future Enhancements

- [ ] **GLTF/GLB Conversion**: Reduce model sizes by 80-90%
- [ ] **WebP Textures**: Compress texture images
- [ ] **Service Worker**: Enable offline gameplay
- [ ] **Leaderboard System**: Track high scores with localStorage
- [ ] **Mobile Touch Controls**: Swipe gestures for lane changes
- [ ] **Power-ups**: Speed boost, invincibility, magnet for coins
- [ ] **Multiple Levels**: Different environments and themes
- [ ] **Sound Effects & Music**: Audio feedback system
- [ ] **Particle Effects**: Coin collection sparkles, dust trails

## 📊 Performance Metrics

**Target Performance:**
- 60 FPS on desktop (Chrome, Firefox, Safari)
- 30+ FPS on mobile devices
- < 5 second load time (Player 3)
- < 100ms input latency

**Tested On:**
- ✅ Chrome 120+ (Desktop)
- ✅ Firefox 120+ (Desktop)
- ✅ Safari 17+ (macOS)
- ⚠️ Mobile browsers (performance varies with model sizes)

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Developer

**Konrad** - Portfolio Project

---

### 🎓 Learning Outcomes

This project demonstrates:
- ✅ Advanced Three.js rendering techniques
- ✅ FBX animation integration and state management
- ✅ Game physics implementation (gravity, collision detection)
- ✅ Performance optimization strategies
- ✅ React + Next.js for game development
- ✅ Procedural content generation
- ✅ Progressive asset loading patterns

---

**Built with ❤️ using Next.js and Three.js**

*If you found this project helpful, please consider giving it a ⭐!*
