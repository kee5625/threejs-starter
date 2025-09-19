import './style.css'
import * as THREE from 'three';
import { REVISION } from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { GLTFLoader } from 'three/examples/jsm/Addons.js';
import { DRACOLoader } from 'three/examples/jsm/Addons.js';
import gsap from 'gsap';
import fragmentShader from './shaders/fragment.glsl?raw';
import vertexShader from './shaders/vertex.glsl?raw';


export default class Sketch{

  constructor(options) {
    this.scene = new THREE.Scene();

    // Use options.dom if provided, else fallback to #container
    this.container = options?.dom || document.getElementById('container');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.width, this.height);

    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(70, this.width / this.height, 0.01, 10);
    this.camera.position.set(0, 0, 1);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.time = 0;

    // Set up loaders for 3D models
    const THREE_PATH = `https://unpkg.com/three@0.${REVISION}.x`;
    this.dracoLoader = new DRACOLoader(new THREE.LoadingManager()).setDecoderPath(
      `${THREE_PATH}/examples/jsm/libs/draco/gltf/`
    );
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(this.dracoLoader);

    this.isPlaying = true; // Animation state

    this.render = this.render.bind(this);
    
    this.addMesh();
    this.resize();
    this.render();
    this.setupResize();
  }

  // Listen for window resize events
  setupResize() {
    window.addEventListener("resize", this.resize.bind(this));
  }

  resize() {
    this.width = this.container.offsetWidth;
    this.height = this.container.offsetHeight;
    this.renderer.setSize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  addMesh(){
    this.geometry = new THREE.BoxGeometry( 0.2, 0.2, 0.2 );
    // Use custom shader instead of MeshNormalMaterial
    this.material = new THREE.ShaderMaterial({
      fragmentShader: fragmentShader,
      vertexShader: vertexShader,
      uniforms:{
        progress: {type: "f", value: 0}
      }
    })

    // Render as a solid cube (triangles), not points
    this.mesh = new THREE.Mesh( this.geometry, this.material );
    this.scene.add( this.mesh );
  };

  render(){
    this.time++;
    this.mesh.rotation.x += 0.01;
    this.mesh.rotation.y += 0.02;
    // console.log(this.time);
    this.renderer.render(this.scene, this.camera);
    window.requestAnimationFrame(this.render);
  };
}

// Pass the container element to Sketch
new Sketch({
  dom: document.getElementById('container')
});


