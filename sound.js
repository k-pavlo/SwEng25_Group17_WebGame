// Make sure you include Howler.js in your HTML or project
// <script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.3/howler.min.js"></script>

export class sound {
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
      this.sounds[name].isPlaying = false;
    }
  
    play(name, sprite = null) {
      if (this.sounds[name]) {
        this.sounds[name].isPlaying = true;
        return sprite ? this.sounds[name].play(sprite) : this.sounds[name].play();
      }
    }
  
    pause(name) {
      if (this.sounds[name]) {
        this.sounds[name].isPlaying = false;
        this.sounds[name].pause();
      }
    }
  
    stop(name) {
      if (this.sounds[name]) {
        this.sounds[name].isPlaying = false;
        this.sounds[name].stop();
      }
    }
  
    setVolume(name, volume) {
      if (this.sounds[name]) {
        this.sounds[name].volume(volume);
      }
    }
  
    playBackgroundMusic(src, volume = 0.5) {
      this.music = new Howl({
        src: [src],
        loop: true,
        volume: volume
      });
      this.music.play();
    }
    
    playingSound(name) {
      return this.sounds[name].isPlaying;
    }

    state(name){
      return this.sounds[name].state();
    }
  }
  