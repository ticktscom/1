// جديد
// Behavior summary:
// - Show poster image initially.
// - On first tap/click anywhere, start the video and hide nothing (video overlays poster).
// - When video ends, keep it paused on the last frame (do NOT restore poster).
// - Clicking toggles play/pause. If video ended and user clicks, restart from 0 and play.
// - Make it easy to swap the video file: script will try /video.mp4 first (so you can replace file without editing code).
//   If /video.mp4 not present it falls back to embedded asset path (provided in project assets) and then to additional common names.

(function(){
  const VIDEO_CANDIDATES = [
    '/video.mp4', // primary override file - place your new video with this name to replace without editing code
    '/km_20251105_1080p_30f_20251105_121943.mp4', // fallback to provided project asset

  ];

  const player = document.getElementById('player');
  const poster = document.getElementById('poster');
  let isStarted = false;
  let isEnded = false;

  // helper: test if a URL exists (HEAD)
  async function exists(url){
    try{
      const res = await fetch(url, { method: 'HEAD' });
      return res.ok;
    }catch(e){
      return false;
    }
  }

  // choose first available candidate
  async function chooseSource(){
    for(const c of VIDEO_CANDIDATES){
      if(await exists(c)){
        return c;
      }
    }
    // as last resort try the second candidate even if HEAD failed (some servers block HEAD)
    return VIDEO_CANDIDATES[1];
  }

  async function init(){
    const src = await chooseSource();
    player.src = src;
    player.preload = 'auto';
    player.playsInline = true;
    player.muted = false;
    player.controls = false;

    // keep poster visible while not started; video will overlay once playing
    player.addEventListener('play', () => {
      isStarted = true;
      isEnded = false;
      // poster remains underneath; video shows over it due to stacking
    });

    player.addEventListener('pause', () => {
      // nothing to show (hint removed)
    });

    player.addEventListener('ended', () => {
      // pause remains at last frame; don't revert poster
      isEnded = true;
      player.pause();
    });

    // global click/tap handler: toggle play/pause; if ended, restart from 0 and play
    function onUserInteract(e){
      e.preventDefault();
      if(!isStarted){
        player.currentTime = 0;
        player.play().catch(()=>{ /* autoplay may be blocked; user initiated click so should succeed */ });
        return;
      }
      if(isEnded){
        // restart
        player.currentTime = 0;
        isEnded = false;
        player.play();
        return;
      }
      if(player.paused){
        player.play();
      }else{
        player.pause();
      }
    }

    // attach both touch and mouse events to cover mobile
    document.addEventListener('click', onUserInteract, {passive:false});
    document.addEventListener('touchstart', onUserInteract, {passive:false});
  }

  // run init
  init();
})();
  }

  // run init
  init();
})();