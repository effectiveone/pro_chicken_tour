# 3D Models Download Instructions

Due to GitHub's file size limitations (100MB max), the 3D models and animations are hosted separately on Google Drive.

## 📦 Download Models

**Google Drive Link**: [Download 3D Models](https://drive.google.com/drive/folders/1DDQXNAthxzzl2tdFn2tyjWDXopxcseRq?usp=sharing)

### File Size Information

| Folder | Total Size | Files |
|--------|------------|-------|
| Player1 | ~320MB | Space Chicken (OBJ + 3x FBX animations) |
| Player2 | ~280MB | Rooster Warrior (OBJ + 3x FBX animations) |
| Player3 | ~15MB | Avian Aviator (OBJ + 3x FBX animations) ⚡ |
| poly | ~100MB | Small fence obstacle |
| gam | ~110MB | Large wall obstacle |
| coin | ~165MB | Collectible coin |

**Total**: ~990MB of 3D assets

## 🚀 Quick Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/chicken-endless-runner.git
cd chicken-endless-runner
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Download 3D Models

1. Go to [Google Drive folder](https://drive.google.com/drive/folders/1DDQXNAthxzzl2tdFn2tyjWDXopxcseRq?usp=sharing)
2. Download all folders:
   - `Player1/`
   - `Player2/`
   - `Player3/`
   - `poly/`
   - `gam/`
   - `coin/`

### Step 4: Extract Models

Extract/move all downloaded folders to: `public/models/`

Your final structure should look like:

```
public/
├── models/
│   ├── Player1/
│   │   ├── Space_Chicken_Hero_1102184031_texture.obj
│   │   ├── Space_Chicken_Hero_1102184031_texture.mtl
│   │   ├── Space_Chicken_Hero_1102184031_texture.png
│   │   ├── run.fbx
│   │   ├── jump.fbx
│   │   └── dance.fbx
│   ├── Player2/
│   │   ├── Rooster_Warrior_1102183934_texture.obj
│   │   ├── Rooster_Warrior_1102183934_texture.mtl
│   │   ├── Rooster_Warrior_1102183934_texture.png
│   │   ├── run.fbx
│   │   ├── jump.fbx
│   │   └── dance.fbx
│   ├── Player3/
│   │   ├── Avian_Aviator_1102182016_texture.obj
│   │   ├── Avian_Aviator_1102182016_texture.mtl
│   │   ├── run.fbx
│   │   ├── jump.fbx
│   │   └── dance.fbx
│   ├── poly/
│   │   ├── Create_a_low_poly_3D__1103114425_texture.obj
│   │   ├── Create_a_low_poly_3D__1103114425_texture.mtl
│   │   └── Create_a_low_poly_3D__1103114425_texture.png
│   ├── gam/
│   │   ├── Create_a_humorous_gam_1103113114_texture.obj
│   │   ├── Create_a_humorous_gam_1103113114_texture.mtl
│   │   └── Create_a_humorous_gam_1103113114_texture.png
│   ├── coin/
│   │   ├── Create_a_3D_game_coll_1103114448_texture.obj
│   │   ├── Create_a_3D_game_coll_1103114448_texture.mtl
│   │   └── Create_a_3D_game_coll_1103114448_texture.png
│   └── screen/
│       ├── Panel.png
│       ├── Game.png
│       └── Final.png
└── screenshots/
    ├── Panel.png
    ├── Game.png
    └── Final.png
```

### Step 5: Run the Game

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚠️ Important Notes

- **Don't commit models to Git**: Models are already in `.gitignore`
- **Player 3 recommended**: Fastest loading time (~3-5 seconds)
- **Player 1 & 2**: Larger files, loading takes 30-60 seconds
- **Missing models**: Game will show error in console if models not found

## 🔧 Troubleshooting

### Models not loading?

1. Check that folders are in correct location: `public/models/`
2. Verify folder names match exactly (case-sensitive)
3. Check browser console (F12) for loading errors
4. Ensure all files (.obj, .mtl, .fbx, .png) are present

### Still having issues?

- Try with Player 3 first (smallest files)
- Clear browser cache and reload
- Check that your local server is running (`npm run dev`)

## 📊 Why External Hosting?

GitHub has file size limits:
- Maximum file size: 100MB
- Recommended max: 50MB
- Our models: 58-164MB per file

By hosting models separately, we keep the repository lightweight and fast to clone!

## 🎮 Alternative: Use Player 3 Only

For the fastest setup, you can download only **Player3** folder (~15MB):
- Quickest download
- Fastest loading in-game (3-5 seconds)
- Full animation support

Just skip Player1 and Player2 folders if you want a quick demo!

---

**Need help?** Open an issue on GitHub or contact the developer.
