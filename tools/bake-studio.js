// Renders the photo studio that the 3D phones reflect, and saves it as src/three/studio.webp.
// Doing this once here, not in every visitor's browser, saves them a long pause.
// Usage: npx -y -p playwright-core node tools/bake-studio.js   (needs Google Chrome)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  await page.route('http://bake/**', (route) => {
    const file = new URL(route.request().url()).pathname;
    if (file === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Bake</title>' });
    return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(root, 'node_modules/three/build', path.basename(file))) });
  });
  await page.goto('http://bake/');
  const picture = await page.evaluate(async () => {
    const { BoxGeometry, Color, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, WebGLRenderer } = await import('http://bake/three.module.js');
    // A bright ceiling, two strip lights and a dark floor
    const room = new Scene();
    room.background = new Color(0x626664);
    const wall = (color, power, size, [x, y, z]) => {
      const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
      mesh.position.set(-x, y, z); // three mirrors a cube map it loads from pictures, so the room is built mirrored
      room.add(mesh);
    };
    wall(0xffffff, 5, [9, 0.2, 6], [0, 7, 2]);
    wall(0xffffff, 9, [0.6, 9, 3.4], [-8, 1, 3]);
    wall(0xffffff, 6, [0.6, 8, 1.4], [8, 2, 1]);
    wall(0xffffff, 2.2, [5, 5, 0.2], [2, 3, 9]);
    wall(0x141716, 1, [16, 0.2, 16], [0, -7, 0]);
    const renderer = new WebGLRenderer();
    const { texture } = new PMREMGenerator(renderer).fromScene(room, 0.03, 0.1, 100);

    // Six faces side by side; under them the same six at half the size and blurrier, and so on.
    const sizes = texture.mipmaps.map((m) => m.width);
    const canvas = Object.assign(document.createElement('canvas'), { width: sizes[0] * 6, height: sizes.reduce((a, b) => a + b) });
    const ctx = canvas.getContext('2d');
    const gl = renderer.getContext();
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    // Light runs from 0 to 9. Stored as 0 to 1, and multiplied back by `environmentIntensity` in engine.ts.
    const srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
    let y = 0;
    sizes.forEach((size, level) => {
      for (let face = 0; face < 6; face++) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, renderer.properties.get(texture).__webglTexture, level);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error(`Can't read size ${size}`);
        const light = new Float32Array(size * size * 4);
        gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, light);
        const image = ctx.createImageData(size, size);
        light.forEach((v, i) => { image.data[i] = i % 4 === 3 ? 255 : Math.round(srgb(Math.min(1, v / 9))); });
        ctx.putImageData(image, face * size, y);
      }
      y += size;
    });
    return { sizes, data: canvas.toDataURL('image/webp', 0.96).split(',')[1] };
  });
  fs.writeFileSync(path.join(root, 'src/three/studio.webp'), Buffer.from(picture.data, 'base64'));
  console.log(`src/three/studio.webp, sizes ${picture.sizes.join(', ')}`);
  await browser.close();
})();
