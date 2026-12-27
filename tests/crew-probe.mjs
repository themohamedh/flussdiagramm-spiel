export function observeCrewPixels() {
  // Inspect submitted pixels before the browser discards the back buffer.
  const api = WebGL2RenderingContext.prototype;
  const draw = api.drawElementsInstanced;
  window.frames3d = [];
  api.drawElementsInstanced = function (...args) {
    draw.apply(this, args);
    const c = this.canvas;
    if (c.className !== "crew") return;
    const now = performance.now();
    const frames = window.frames3d;
    frames.push(now);
    if (!window.firstImage || (!window.changed && now - frames[0] > 420)) {
      const pixels = new Uint8Array(c.width*c.height*4);
      this.readPixels(0,0,c.width,c.height,this.RGBA,this.UNSIGNED_BYTE,pixels);
      // Locate the red print and check for light lettering inside it.
      // Changes to the face alone cannot satisfy the movement check.
      let left = c.width, right = 0, bottom = c.height, top = 0;
      for (let i=0; i<pixels.length; i+=4) {
        if (pixels[i]<165 || pixels[i+1]>52 || pixels[i+2]>82 || pixels[i+3]<220) continue;
        const x = i/4%c.width, y = Math.floor(i/4/c.width);
        left = Math.min(left,x); right = Math.max(right,x);
        bottom = Math.min(bottom,y); top = Math.max(top,y);
      }
      let letters = 0;
      for (let y=bottom+4; y<top-3; y++) for (let x=left+5; x<right-4; x++) {
        const i = (y*c.width+x)*4;
        if (pixels[i]>210 && pixels[i+1]>170 && pixels[i+3]>220) letters++;
      }
      if (right-left < c.height*.5 || letters < 24) return;
      if (!window.firstImage) {
        window.signLeft = left;
        if (pixels.filter((v,i) => i%4===3 && v>150).length > 400) window.firstImage = pixels;
      } else if (pixels.length === firstImage.length) {
        window.changed = Math.abs(left-window.signLeft) > c.height*.04 &&
          pixels.filter((v,i) => Math.abs(v-firstImage[i])>50).length > 320;
      }
    }
  };
}
