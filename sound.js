// Make sure you include Howler.js in your HTML or project
// <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.3/howler.min.js"></script>

class sound {
    constructor() {
      this.sounds = {};
      this.music = null;
    }
  
    load(name, src, options = {}) {
      this.sounds[name] = new Howl({
        src: [src],
        volume: options.volume || 1.0,
        loop: options.loop || false,
        sprite: options.sprite || undefined,
        ...options
      });
    }
  
    play(name, sprite = null) {
      if (this.sounds[name]) {
        return sprite ? this.sounds[name].play(sprite) : this.sounds[name].play();
      }
    }
  
    stop(name) {
      if (this.sounds[name]) {
        this.sounds[name].stop();
      }
    }
  
    setVolume(name, volume) {
      if (this.sounds[name]) {
        this.sounds[name].volume(volume);
      }
    }
  
    playBackgroundMusic(src, volume = 0.5) {
      this.music?.stop();
      this.music = new Howl({
        src: [src],
        loop: true,
        volume: volume
      });
      this.music.play();
    }
  
    stopBackgroundMusic() {
      this.music?.stop();
    }
  }
  