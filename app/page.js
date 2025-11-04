'use client';

import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    let game = null;

    // Dynamic import of Three.js and game logic
    const initGame = async () => {
      const THREE = await import('three');
      const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
      const { MTLLoader } = await import('three/examples/jsm/loaders/MTLLoader.js');
      const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');

      class ChickenEndlessRunner {
        constructor() {
          this.scene = null;
          this.camera = null;
          this.renderer = null;
          this.player = null;
          this.selectedPlayer = null;
          this.mixer = null;
          this.animations = {};
          this.currentAction = null;

          // Game state
          this.gameStarted = false;
          this.gameOver = false;
          this.coinCount = 0;
          this.distance = 0;
          this.maxDistance = 150; // Finish line at 150m
          this.gameSpeed = 0.2;
          this.playerLane = 0; // -1 (left), 0 (center), 1 (right)
          this.laneWidth = 3;

          // Jump physics (adjusted for bigger player)
          this.isJumping = false;
          this.jumpVelocity = 0;
          this.gravity = -0.04;
          this.jumpPower = 0.6; // Higher jump for bigger obstacles
          this.groundLevel = 3; // Player's ground level (matches yOffset)

          // Obstacles and coins
          this.obstacles = [];
          this.coins = [];
          this.jumpedObstacles = new Set();

          // Models
          this.polyModel = null;
          this.gamModel = null;
          this.coinModel = null;

          // Controls
          this.keys = {};

          // Loading progress
          this.modelsLoaded = 0;
          this.totalModels = 3; // Only obstacle models initially (poly, gam, coin)

          // Player configurations (increased scale 3x for better visibility)
          this.playerConfigs = {
            1: {
              path: '/models/Player1/',
              obj: 'Space_Chicken_Hero_1102184031_texture.obj',
              mtl: 'Space_Chicken_Hero_1102184031_texture.mtl',
              scale: 2.4, // 3x bigger
              yOffset: 3, // Raised so player is fully visible
              loadTime: '~30-60s' // Approximate loading time
            },
            2: {
              path: '/models/Player2/',
              obj: 'Rooster_Warrior_1102183934_texture.obj',
              mtl: 'Rooster_Warrior_1102183934_texture.mtl',
              scale: 2.4, // 3x bigger
              yOffset: 3, // Raised so player is fully visible
              loadTime: '~25-50s' // Approximate loading time
            },
            3: {
              path: '/models/Player3/',
              obj: 'Avian_Aviator_1102182016_texture.obj',
              mtl: 'Avian_Aviator_1102182016_texture.mtl',
              scale: 2.4, // 3x bigger
              yOffset: 3, // Raised so player is fully visible
              loadTime: '~3-5s' // Approximate loading time - FASTEST!
            }
          };

          this.init();
          this.setupEventListeners();
        }

        init() {
          // Create scene
          this.scene = new THREE.Scene();
          this.scene.background = new THREE.Color(0x87CEEB);
          this.scene.fog = new THREE.Fog(0x87CEEB, 50, 300);

          // Create camera
          this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
          );
          this.camera.position.set(0, 5, 10);

          // Create renderer
          const canvas = document.getElementById('gameCanvas');
          if (!canvas) return;

          this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            powerPreference: 'high-performance', // Optimize for performance
            stencil: false, // Disable if not needed
            depth: true
          });
          this.renderer.setSize(window.innerWidth, window.innerHeight);
          this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x for performance
          this.renderer.shadowMap.enabled = true;
          this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

          // Add lights
          this.addLights();

          // Create environment
          this.createEnvironment();
        }

        addLights() {
          // Ambient light
          const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
          this.scene.add(ambientLight);

          // Directional light (sun)
          const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
          directionalLight.position.set(50, 50, 50);
          directionalLight.castShadow = true;
          directionalLight.shadow.camera.left = -50;
          directionalLight.shadow.camera.right = 50;
          directionalLight.shadow.camera.top = 50;
          directionalLight.shadow.camera.bottom = -50;
          // Optimize shadow map size (1024 is enough for this game)
          directionalLight.shadow.mapSize.width = 1024;
          directionalLight.shadow.mapSize.height = 1024;
          this.scene.add(directionalLight);
        }

        createEnvironment() {
          // Ground - endless road
          const groundGeometry = new THREE.PlaneGeometry(20, 200);
          const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x90EE90,
            roughness: 0.8
          });
          const ground = new THREE.Mesh(groundGeometry, groundMaterial);
          ground.rotation.x = -Math.PI / 2;
          ground.position.z = -50;
          ground.receiveShadow = true;
          this.scene.add(ground);
          this.ground = ground;

          // Road - 3 lanes
          const roadGeometry = new THREE.PlaneGeometry(this.laneWidth * 3 + 2, 200);
          const roadMaterial = new THREE.MeshStandardMaterial({
            color: 0x555555,
            roughness: 0.9
          });
          const road = new THREE.Mesh(roadGeometry, roadMaterial);
          road.rotation.x = -Math.PI / 2;
          road.position.y = 0.01;
          road.position.z = -50;
          road.receiveShadow = true;
          this.scene.add(road);
          this.road = road;

          // Lane lines
          const lineGeometry = new THREE.PlaneGeometry(0.2, 200);
          const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });

          const line1 = new THREE.Mesh(lineGeometry, lineMaterial);
          line1.rotation.x = -Math.PI / 2;
          line1.position.set(-this.laneWidth, 0.02, -50);
          this.scene.add(line1);

          const line2 = new THREE.Mesh(lineGeometry, lineMaterial);
          line2.rotation.x = -Math.PI / 2;
          line2.position.set(this.laneWidth, 0.02, -50);
          this.scene.add(line2);

          this.line1 = line1;
          this.line2 = line2;

          // Sidewalks
          const sidewalkGeometry = new THREE.PlaneGeometry(5, 200);
          const sidewalkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B7355 });

          const sidewalk1 = new THREE.Mesh(sidewalkGeometry, sidewalkMaterial);
          sidewalk1.rotation.x = -Math.PI / 2;
          sidewalk1.position.set(-8, 0, -50);
          sidewalk1.receiveShadow = true;
          this.scene.add(sidewalk1);
          this.sidewalk1 = sidewalk1;

          const sidewalk2 = new THREE.Mesh(sidewalkGeometry, sidewalkMaterial);
          sidewalk2.rotation.x = -Math.PI / 2;
          sidewalk2.position.set(8, 0, -50);
          sidewalk2.receiveShadow = true;
          this.scene.add(sidewalk2);
          this.sidewalk2 = sidewalk2;

          // Load obstacle and coin models
          this.loadObstacleModels();
        }

        updateLoadingProgress(message = null, hideWhenComplete = true, customProgress = null) {
          if (customProgress === null) {
            this.modelsLoaded++;
          }
          const progress = customProgress !== null ? customProgress : Math.floor((this.modelsLoaded / this.totalModels) * 100);

          const loadingScreen = document.getElementById('loadingScreen');
          const progressBar = document.getElementById('progressBar');
          const progressText = document.getElementById('progressText');

          if (loadingScreen) {
            if (progressBar) progressBar.style.width = `${progress}%`;
            if (progressText) progressText.textContent = message || `Ładowanie... ${progress}%`;
          }

          if (this.modelsLoaded >= this.totalModels && hideWhenComplete) {
            if (loadingScreen) loadingScreen.style.display = 'none';
            // Only show character selection after initial load (not during player loading)
            if (!this.selectedPlayer) {
              const charSelect = document.getElementById('characterSelection');
              if (charSelect) charSelect.style.display = 'flex';
              // Start rendering environment immediately
              this.renderEnvironment();
            }
          }
        }

        renderEnvironment() {
          // Render loop for environment before game starts
          if (!this.gameStarted && this.renderer && this.scene && this.camera) {
            requestAnimationFrame(() => this.renderEnvironment());
            this.renderer.render(this.scene, this.camera);
          }
        }

        checkAllAssetsLoaded() {
          // Check if ESSENTIAL assets are loaded (player + run animation)
          // Jump and dance will load in background
          if (this.loadedAssets &&
              this.loadedAssets.playerModel &&
              this.loadedAssets.runAnimation) {
            console.log('Essential assets loaded! Starting game...');
            console.log('Jump and dance animations will load in background');
            this.startGame();
          }
        }

        loadObstacleModels() {
          // Load poly (fence)
          const polyMtlLoader = new MTLLoader();
          polyMtlLoader.setPath('/models/poly/');
          polyMtlLoader.load('Create_a_low_poly_3D__1103114425_texture.mtl', (materials) => {
            materials.preload();
            const polyObjLoader = new OBJLoader();
            polyObjLoader.setMaterials(materials);
            polyObjLoader.setPath('/models/poly/');
            polyObjLoader.load('Create_a_low_poly_3D__1103114425_texture.obj', (object) => {
              this.polyModel = object;
              this.polyModel.traverse((child) => {
                if (child.isMesh) {
                  child.castShadow = true;
                }
              });
              this.updateLoadingProgress();
            }, undefined, (error) => {
              console.error('Error loading poly OBJ:', error);
              this.updateLoadingProgress();
            });
          }, undefined, (error) => {
            console.error('Error loading poly MTL:', error);
            this.updateLoadingProgress();
          });

          // Load gam (large obstacle)
          const gamMtlLoader = new MTLLoader();
          gamMtlLoader.setPath('/models/gam/');
          gamMtlLoader.load('Create_a_humorous_gam_1103113114_texture.mtl', (materials) => {
            materials.preload();
            const gamObjLoader = new OBJLoader();
            gamObjLoader.setMaterials(materials);
            gamObjLoader.setPath('/models/gam/');
            gamObjLoader.load('Create_a_humorous_gam_1103113114_texture.obj', (object) => {
              this.gamModel = object;
              this.gamModel.traverse((child) => {
                if (child.isMesh) {
                  child.castShadow = true;
                }
              });
              this.updateLoadingProgress();
            }, undefined, (error) => {
              console.error('Error loading gam OBJ:', error);
              this.updateLoadingProgress();
            });
          }, undefined, (error) => {
            console.error('Error loading gam MTL:', error);
            this.updateLoadingProgress();
          });

          // Load coin
          const coinMtlLoader = new MTLLoader();
          coinMtlLoader.setPath('/models/coin/');
          coinMtlLoader.load('Create_a_3D_game_coll_1103114448_texture.mtl', (materials) => {
            materials.preload();
            const coinObjLoader = new OBJLoader();
            coinObjLoader.setMaterials(materials);
            coinObjLoader.setPath('/models/coin/');
            coinObjLoader.load('Create_a_3D_game_coll_1103114448_texture.obj', (object) => {
              this.coinModel = object;
              this.coinModel.traverse((child) => {
                if (child.isMesh) {
                  child.castShadow = true;
                }
              });
              this.updateLoadingProgress();
            }, undefined, (error) => {
              console.error('Error loading coin OBJ:', error);
              this.updateLoadingProgress();
            });
          }, undefined, (error) => {
            console.error('Error loading coin MTL:', error);
            this.updateLoadingProgress();
          });
        }

        loadPlayer(playerNumber) {
          const config = this.playerConfigs[playerNumber];
          const fbxLoader = new FBXLoader();

          // Reset loading progress for player
          this.modelsLoaded = 0;
          this.totalModels = 2; // Only OBJ + run animation (jump/dance load in background)
          this.loadedAssets = {
            playerModel: false,
            runAnimation: false
          };

          // Show loading screen
          const loadingScreen = document.getElementById('loadingScreen');
          if (loadingScreen) {
            loadingScreen.style.display = 'flex';
            const progressText = document.getElementById('progressText');
            if (progressText) progressText.textContent = 'Loading character... 0%';
          }

          // Load FBX animations from selected player's folder
          const animationPath = config.path;

          // Load run animation first with player model
          fbxLoader.load(animationPath + 'run.fbx', (object) => {
            this.updateLoadingProgress('Loading animations... 50%', false);
            this.loadedAssets.runAnimation = true;

            console.log(`✅ Run animation loaded for Player ${playerNumber}:`, {
              hasAnimations: !!object.animations,
              animationCount: object.animations?.length,
              hasMesh: !!object.children?.length,
              children: object.children?.length
            });

            // Setup animations with FBX skeleton
            this.mixer = new THREE.AnimationMixer(object);
            this.animations.run = this.mixer.clipAction(object.animations[0]);
            this.animations.run.play();
            this.currentAction = this.animations.run;

            // Use FBX model as player (it contains mesh + animations!)
            this.player = object;
            this.player.scale.set(config.scale * 0.01, config.scale * 0.01, config.scale * 0.01); // FBX models are usually 100x bigger
            this.player.position.set(0, config.yOffset, 5);
            this.player.rotation.y = Math.PI;

            this.player.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            this.scene.add(this.player);
            this.updateLoadingProgress('Ready! Starting game... 100%', false);
            this.loadedAssets.playerModel = true;
            this.checkAllAssetsLoaded();

            // Load jump and dance animations IN BACKGROUND (after game starts)
            setTimeout(() => {
              console.log(`🔄 Loading jump animation for Player ${playerNumber}...`);
              fbxLoader.load(animationPath + 'jump.fbx', (jumpObj) => {
                console.log(`✅ Jump animation loaded for Player ${playerNumber}:`, {
                  hasAnimations: !!jumpObj.animations,
                  animationCount: jumpObj.animations?.length
                });
                this.animations.jump = this.mixer.clipAction(jumpObj.animations[0]);
                this.animations.jump.setLoop(THREE.LoopOnce);
                this.animations.jump.clampWhenFinished = true;
              }, undefined, (error) => {
                console.error(`❌ Jump animation failed for Player ${playerNumber}:`, error);
              });
            }, 100);

            setTimeout(() => {
              console.log(`🔄 Loading dance animation for Player ${playerNumber}...`);
              fbxLoader.load(animationPath + 'dance.fbx', (danceObj) => {
                console.log(`✅ Dance animation loaded for Player ${playerNumber}:`, {
                  hasAnimations: !!danceObj.animations,
                  animationCount: danceObj.animations?.length
                });
                this.animations.dance = this.mixer.clipAction(danceObj.animations[0]);
              }, undefined, (error) => {
                console.error(`❌ Dance animation failed for Player ${playerNumber}:`, error);
              });
            }, 200);
          }, undefined, (error) => {
            console.error('Error loading run.fbx:', error);
            this.updateLoadingProgress('Animation loading error - please try again', false);
            this.loadedAssets.runAnimation = true;
            this.loadedAssets.playerModel = true;
            this.checkAllAssetsLoaded();
          });
        }

        startGame() {
          this.gameStarted = true;
          this.startTime = Date.now();

          // Hide loading screen
          const loadingScreen = document.getElementById('loadingScreen');
          if (loadingScreen) loadingScreen.style.display = 'none';

          // Hide character selection
          const charSelect = document.getElementById('characterSelection');
          if (charSelect) charSelect.style.display = 'none';

          // Show game UI
          const gameUI = document.getElementById('gameUI');
          if (gameUI) gameUI.style.display = 'block';

          const controls = document.getElementById('controls');
          if (controls) controls.style.display = 'block';

          console.log('Game started successfully!');

          // Start animation loop
          this.animate();
        }

        setupEventListeners() {
          // Character selection
          document.querySelectorAll('.character-card').forEach(card => {
            card.addEventListener('click', (e) => {
              const playerNumber = parseInt(e.currentTarget.dataset.player);
              this.selectedPlayer = playerNumber;

              // Remove selected class from all cards
              document.querySelectorAll('.character-card').forEach(c => {
                c.classList.remove('selected');
              });

              // Add selected class to clicked card
              e.currentTarget.classList.add('selected');

              // Show start button
              const startBtn = document.getElementById('startGameBtn');
              if (startBtn) startBtn.style.display = 'block';
            });
          });

          // Start game button
          const startBtn = document.getElementById('startGameBtn');
          if (startBtn) {
            startBtn.addEventListener('click', () => {
              if (this.selectedPlayer) {
                // Hide character selection
                const charSelect = document.getElementById('characterSelection');
                if (charSelect) charSelect.style.display = 'none';

                this.loadPlayer(this.selectedPlayer);
              }
            });
          }

          // Back to menu button
          const backToMenuBtn = document.getElementById('backToMenuBtn');
          if (backToMenuBtn) {
            backToMenuBtn.addEventListener('click', () => {
              location.reload();
            });
          }

          // Keyboard controls
          window.addEventListener('keydown', (e) => {
            if (!this.gameStarted || this.gameOver) return;

            switch (e.key) {
              case ' ':
              case 'Spacebar':
                if (!this.isJumping) {
                  this.jump();
                }
                e.preventDefault();
                break;
              case 'ArrowLeft':
                if (this.playerLane > -1) {
                  this.playerLane--;
                }
                break;
              case 'ArrowRight':
                if (this.playerLane < 1) {
                  this.playerLane++;
                }
                break;
              case 'Escape':
                if (this.gameStarted && !this.gameOver) {
                  location.reload();
                }
                break;
            }
          });

          window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
          });

          // Restart button
          const restartBtn = document.getElementById('restartBtn');
          if (restartBtn) {
            restartBtn.addEventListener('click', () => {
              location.reload();
            });
          }

          // Window resize
          window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
          });
        }

        jump() {
          if (!this.isJumping && this.player) {
            this.isJumping = true;
            this.jumpVelocity = this.jumpPower;

            // Switch to jump animation (if loaded, otherwise just jump without animation)
            if (this.animations.jump && this.currentAction !== this.animations.jump) {
              const previousAction = this.currentAction;
              this.currentAction = this.animations.jump;
              previousAction.fadeOut(0.2);
              this.currentAction.reset();
              this.currentAction.fadeIn(0.2);
              this.currentAction.play();

              // Return to run animation after jump
              setTimeout(() => {
                if (this.gameStarted && !this.gameOver && this.animations.run) {
                  this.currentAction.fadeOut(0.2);
                  this.currentAction = this.animations.run;
                  this.currentAction.reset();
                  this.currentAction.fadeIn(0.2);
                  this.currentAction.play();
                }
              }, 600);
            } else if (!this.animations.jump) {
              // Jump animation not loaded yet, just do physics
              console.log('Jump animation loading...');
            }
          }
        }

        updatePlayer() {
          if (!this.player || this.gameOver) return;

          // Jump physics
          if (this.isJumping) {
            this.jumpVelocity += this.gravity;
            this.player.position.y += this.jumpVelocity;

            if (this.player.position.y <= this.groundLevel) {
              this.player.position.y = this.groundLevel;
              this.isJumping = false;
              this.jumpVelocity = 0;
            }
          }

          // Smooth lane transition
          const targetX = this.playerLane * this.laneWidth;
          this.player.position.x += (targetX - this.player.position.x) * 0.2;

          // Update animation mixer
          if (this.mixer) {
            this.mixer.update(0.016);
          }

          // Update camera to follow player
          this.camera.position.x = this.player.position.x * 0.3;
          this.camera.position.z = this.player.position.z + 12;
          this.camera.position.y = this.player.position.y + 6;
          this.camera.lookAt(new THREE.Vector3(this.player.position.x, this.player.position.y + 1, this.player.position.z - 5));

          // Update distance
          this.distance += this.gameSpeed;

          // Check if reached finish line
          if (this.distance >= this.maxDistance) {
            this.endGame();
            return;
          }

          // Increase speed over time
          this.gameSpeed = Math.min(0.2 + this.distance * 0.00005, 0.4);

          // Update UI
          this.updateUI();
        }

        updateUI() {
          const coinsEl = document.getElementById('coins');
          const distanceEl = document.getElementById('distance');
          if (coinsEl) coinsEl.textContent = this.coinCount;
          if (distanceEl) distanceEl.textContent = `${Math.floor(this.distance)}/${this.maxDistance}m`;
        }

        updateGround() {
          // Scroll effect for endless runner
          if (this.ground) this.ground.position.z += this.gameSpeed;
          if (this.road) this.road.position.z += this.gameSpeed;
          if (this.line1) this.line1.position.z += this.gameSpeed;
          if (this.line2) this.line2.position.z += this.gameSpeed;
          if (this.sidewalk1) this.sidewalk1.position.z += this.gameSpeed;
          if (this.sidewalk2) this.sidewalk2.position.z += this.gameSpeed;

          // Reset position for seamless loop
          if (this.ground && this.ground.position.z > 50) {
            this.ground.position.z = -50;
            this.road.position.z = -50;
            this.line1.position.z = -50;
            this.line2.position.z = -50;
            this.sidewalk1.position.z = -50;
            this.sidewalk2.position.z = -50;
          }
        }

        spawnObstacle() {
          const type = Math.random() < 0.5 ? 'poly' : 'gam';
          const model = type === 'poly' ? this.polyModel : this.gamModel;

          if (!model) return;

          const obstacle = model.clone();
          const lane = Math.floor(Math.random() * 3) - 1;

          obstacle.position.set(lane * this.laneWidth, 0, -30);
          obstacle.scale.set(1.5, 1.5, 1.5); // 3x bigger obstacles

          this.scene.add(obstacle);
          this.obstacles.push({
            mesh: obstacle,
            type: type,
            lane: lane,
            passed: false,
            jumpChecked: false
          });
        }

        spawnCoin() {
          if (!this.coinModel) return;

          const coin = this.coinModel.clone();
          const lane = Math.floor(Math.random() * 3) - 1;

          coin.position.set(lane * this.laneWidth, 4.5, -30); // Higher for bigger player
          coin.scale.set(0.9, 0.9, 0.9); // 3x bigger coins

          this.scene.add(coin);
          this.coins.push({
            mesh: coin,
            lane: lane,
            collected: false,
            rotation: 0
          });
        }

        updateObstacles() {
          // Don't spawn new obstacles near finish line
          if (this.distance < this.maxDistance - 30) {
            // Spawn new obstacles
            if (Math.random() < 0.02) {
              this.spawnObstacle();
            }

            // Spawn coins
            if (Math.random() < 0.015) {
              this.spawnCoin();
            }
          }

          // Update obstacles
          for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.mesh.position.z += this.gameSpeed;

            // Check collision
            if (this.player && !obstacle.passed) {
              const distance = Math.abs(obstacle.mesh.position.z - this.player.position.z);
              const laneMatch = Math.abs(obstacle.lane - this.playerLane) < 0.5;

              if (distance < 1.5 && laneMatch) {
                const playerHeight = this.player.position.y;
                const jumpHeight = obstacle.type === 'poly' ? 2.4 : 4.5; // 3x higher for bigger obstacles

                if (playerHeight > jumpHeight) {
                  // Jumped over obstacle
                  if (!obstacle.jumpChecked) {
                    this.coinCount++;
                    this.updateUI();
                    obstacle.jumpChecked = true;
                  }
                } else {
                  // Collision
                  if (obstacle.type === 'poly') {
                    this.coinCount = Math.floor(this.coinCount * 0.5);
                  } else {
                    this.coinCount = 0;
                  }
                  this.updateUI();
                  obstacle.passed = true;
                }
              }

              if (obstacle.mesh.position.z > this.player.position.z + 2) {
                obstacle.passed = true;
              }
            }

            // Remove obstacles behind player
            if (obstacle.mesh.position.z > 15) {
              this.scene.remove(obstacle.mesh);
              this.obstacles.splice(i, 1);
            }
          }

          // Update coins
          for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            coin.mesh.position.z += this.gameSpeed;

            // Rotate coin
            coin.rotation += 0.05;
            coin.mesh.rotation.y = coin.rotation;

            // Check collection
            if (this.player && !coin.collected) {
              const distance = Math.abs(coin.mesh.position.z - this.player.position.z);
              const laneMatch = Math.abs(coin.lane - this.playerLane) < 0.5;
              const heightMatch = Math.abs(coin.mesh.position.y - this.player.position.y) < 2;

              if (distance < 1.5 && laneMatch && heightMatch) {
                this.coinCount++;
                this.updateUI();
                coin.collected = true;
                this.scene.remove(coin.mesh);
                this.coins.splice(i, 1);
              }
            }

            // Remove coins behind player
            if (coin.mesh.position.z > 15) {
              this.scene.remove(coin.mesh);
              this.coins.splice(i, 1);
            }
          }
        }

        endGame() {
          this.gameOver = true;
          this.gameStarted = false;

          // Play dance animation (if loaded)
          if (this.animations.dance && this.mixer) {
            this.currentAction.fadeOut(0.5);
            this.currentAction = this.animations.dance;
            this.currentAction.reset();
            this.currentAction.fadeIn(0.5);
            this.currentAction.play();
          } else {
            console.log('Dance animation not loaded yet');
          }

          // Move camera to show dancing player better
          if (this.player) {
            this.camera.position.set(
              this.player.position.x + 8,
              this.player.position.y + 5,
              this.player.position.z + 15
            );
            this.camera.lookAt(new THREE.Vector3(
              this.player.position.x,
              this.player.position.y + 3,
              this.player.position.z
            ));
          }

          // Show finish screen
          const finalCoins = document.getElementById('finalCoins');
          const finalDistance = document.getElementById('finalDistance');
          const finishScreen = document.getElementById('finishScreen');
          const finishTitle = finishScreen?.querySelector('h1');
          const gameUI = document.getElementById('gameUI');
          const controls = document.getElementById('controls');

          if (finalCoins) finalCoins.textContent = this.coinCount;
          if (finalDistance) finalDistance.textContent = Math.floor(this.distance);

          // Change title based on whether player finished
          if (finishTitle && this.distance >= this.maxDistance) {
            finishTitle.textContent = '🎉 Congratulations! Finish Line Reached!';
          }

          if (finishScreen) finishScreen.style.display = 'flex';
          if (gameUI) gameUI.style.display = 'none';
          if (controls) controls.style.display = 'none';

          // Keep rendering to show dance animation
          this.renderDanceScene();
        }

        renderDanceScene() {
          // Continue rendering to show dance animation
          if (this.gameOver && this.renderer && this.scene && this.camera) {
            requestAnimationFrame(() => this.renderDanceScene());

            // Update animation mixer for dance
            if (this.mixer) {
              this.mixer.update(0.016);
            }

            // Slowly rotate camera around player for better view
            if (this.player) {
              const time = Date.now() * 0.0005;
              this.camera.position.x = this.player.position.x + Math.cos(time) * 15;
              this.camera.position.z = this.player.position.z + Math.sin(time) * 15;
              this.camera.lookAt(new THREE.Vector3(
                this.player.position.x,
                this.player.position.y + 3,
                this.player.position.z
              ));
            }

            this.renderer.render(this.scene, this.camera);
          }
        }

        animate() {
          if (!this.gameStarted && !this.gameOver) return;

          requestAnimationFrame(() => this.animate());

          if (this.gameStarted && !this.gameOver) {
            this.updatePlayer();
            this.updateObstacles();
            this.updateGround();
          }

          // Continue mixer update for dance animation
          if (this.mixer) {
            this.mixer.update(0.016);
          }

          this.renderer.render(this.scene, this.camera);
        }
      }

      game = new ChickenEndlessRunner();
    };

    initGame();

    return () => {
      // Cleanup on unmount
      if (game && game.renderer) {
        game.renderer.dispose();
      }
    };
  }, []);

  return (
    <>
      <div id="loadingScreen" className="loading">
        <div style={{width: '300px', textAlign: 'center'}}>
          <div id="progressText" style={{marginBottom: '15px', fontSize: '1.2em'}}>Loading...</div>
          <div style={{width: '100%', height: '30px', background: 'rgba(0,0,0,0.3)', borderRadius: '15px', overflow: 'hidden'}}>
            <div id="progressBar" style={{width: '0%', height: '100%', background: 'linear-gradient(90deg, #4CAF50, #8BC34A)', transition: 'width 0.3s ease', borderRadius: '15px'}}></div>
          </div>
        </div>
      </div>

      <div id="characterSelection">
        <h1>Choose Your Character</h1>
        <p style={{color: '#ffd700', fontSize: '1.2em', marginBottom: '20px'}}>⚡ Recommended: Player 3 (fastest loading!)</p>
        <div className="character-grid">
          <div className="character-card" data-player="1">
            <div className="character-preview">
              <img src="/models/Player1/player1.png" alt="Space Chicken" />
            </div>
            <h2>Space Chicken</h2>
            <p>Cosmic Hero</p>
            <p style={{fontSize: '0.8em', color: '#ff9999'}}>⏱️ Load Time: ~30-60s</p>
          </div>
          <div className="character-card" data-player="2">
            <div className="character-preview">
              <img src="/models/Player2/Player2.png" alt="Rooster Warrior" />
            </div>
            <h2>Rooster Warrior</h2>
            <p>Battle Rooster</p>
            <p style={{fontSize: '0.8em', color: '#ffcc99'}}>⏱️ Load Time: ~25-50s</p>
          </div>
          <div className="character-card" data-player="3">
            <div className="character-preview">
              <img src="/models/Player3/Player3.png" alt="Avian Aviator" />
            </div>
            <h2>Avian Aviator</h2>
            <p>Sky Pilot</p>
            <p style={{fontSize: '0.8em', color: '#99ff99'}}>⚡ Load Time: ~3-5s</p>
          </div>
        </div>
        <button id="startGameBtn" style={{display: 'none'}}>START GAME</button>
      </div>

      <div id="gameUI">
        <button id="backToMenuBtn" className="back-btn">← Back to Menu</button>
        <div className="stat">🪙 Coins: <span id="coins">0</span></div>
        <div className="stat">📏 Distance: <span id="distance">0</span>m</div>
      </div>

      <div id="controls">
        <p><strong>Controls:</strong></p>
        <p>SPACE - Jump</p>
        <p>← → - Change Lane</p>
        <p>ESC - Back to Menu</p>
      </div>

      <div id="finishScreen">
        <h1>Game Over!</h1>
        <p>🪙 Coins Collected: <span id="finalCoins">0</span></p>
        <p>📏 Distance: <span id="finalDistance">0</span>m</p>
        <button id="restartBtn">Play Again</button>
      </div>

      <canvas id="gameCanvas"></canvas>
    </>
  );
}
